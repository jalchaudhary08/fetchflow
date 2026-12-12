import { GoogleGenAI } from "@google/genai";

export interface PrecheckResult {
  executed: boolean;
  status: "not_run" | "pass" | "warning" | "fail";
  detectedType: string;
  issues: string[];
  summary: string;
  humanReviewRequired: true;
}

/**
 * Runs Gemini AI document pre-check on an uploaded file buffer.
 * Always flags humanReviewRequired: true so AI assists but never replaces final approval.
 */
export async function runDocumentPrecheck(params: {
  expectedItemTitle: string;
  mimeType: string;
  fileBase64: string;
}): Promise<PrecheckResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      executed: false,
      status: "not_run",
      detectedType: "Unknown",
      issues: ["GEMINI_API_KEY is not configured on the server."],
      summary: "AI pre-check skipped because GEMINI_API_KEY is not configured.",
      humanReviewRequired: true,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a document quality pre-check assistant.
Expected document: "${params.expectedItemTitle}".
Inspect this uploaded file and return ONLY valid JSON with keys:
{
  "status": "pass" | "warning" | "fail",
  "detectedType": "short string",
  "issues": ["list of concrete quality/mismatch issues, empty if pass"],
  "summary": "1 concise sentence for the uploader"
}
Check for: blurriness, cropped edges, wrong document type, or unreadable text.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            { inlineData: { mimeType: params.mimeType, data: params.fileBase64 } },
          ],
        },
      ],
    });

    const rawText = response.text?.trim() || "";
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        executed: true,
        status: "warning",
        detectedType: "Unparsed",
        issues: ["Could not parse structured AI response; manual review advised."],
        summary: "Uploaded file requires manual review.",
        humanReviewRequired: true,
      };
    }

    const parsed = JSON.parse(jsonMatch[0]) as {
      status?: "pass" | "warning" | "fail";
      detectedType?: string;
      issues?: string[];
      summary?: string;
    };

    return {
      executed: true,
      status: parsed.status ?? "warning",
      detectedType: parsed.detectedType ?? "Unknown",
      issues: Array.isArray(parsed.issues) ? parsed.issues : [],
      summary: parsed.summary ?? "Pre-check completed.",
      humanReviewRequired: true,
    };
  } catch (err) {
    return {
      executed: false,
      status: "not_run",
      detectedType: "Error",
      issues: [err instanceof Error ? err.message : "AI pre-check failed"],
      summary: "AI pre-check could not be completed; file queued for manual review.",
      humanReviewRequired: true,
    };
  }
}