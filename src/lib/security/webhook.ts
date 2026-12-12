import crypto from "node:crypto";
import { timingSafeEqualHex } from "@/lib/security/tokens";

export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signatureHeader: string | null;
  webhookSecret: string;
}): boolean {
  if (!params.signatureHeader || !params.webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", params.webhookSecret)
    .update(params.rawBody, "utf8")
    .digest("hex");
  return timingSafeEqualHex(expected, params.signatureHeader.trim());
}
