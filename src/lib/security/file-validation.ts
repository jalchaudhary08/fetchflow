export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const EXTENSION_BY_MIME: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Validates file magic bytes (first 12 bytes) against claimed MIME type
 * to prevent spoofed executables, HTML, or SVG XSS payloads.
 */
export function validateMagicBytes(headerBytes: Uint8Array, claimedMime: string): boolean {
  if (!ALLOWED_MIME_TYPES.has(claimedMime) || headerBytes.length < 4) {
    return false;
  }

  if (claimedMime === "application/pdf") {
    // %PDF
    return (
      headerBytes[0] === 0x25 &&
      headerBytes[1] === 0x50 &&
      headerBytes[2] === 0x44 &&
      headerBytes[3] === 0x46
    );
  }

  if (claimedMime === "image/png") {
    // 89 50 4E 47 0D 0A 1A 0A
    return (
      headerBytes.length >= 8 &&
      headerBytes[0] === 0x89 &&
      headerBytes[1] === 0x50 &&
      headerBytes[2] === 0x4e &&
      headerBytes[3] === 0x47 &&
      headerBytes[4] === 0x0d &&
      headerBytes[5] === 0x0a &&
      headerBytes[6] === 0x1a &&
      headerBytes[7] === 0x0a
    );
  }

  if (claimedMime === "image/jpeg") {
    // FF D8 FF
    return headerBytes[0] === 0xff && headerBytes[1] === 0xd8 && headerBytes[2] === 0xff;
  }

  if (claimedMime === "image/webp") {
    // RIFF....WEBP
    return (
      headerBytes.length >= 12 &&
      headerBytes[0] === 0x52 &&
      headerBytes[1] === 0x49 &&
      headerBytes[2] === 0x46 &&
      headerBytes[3] === 0x46 &&
      headerBytes[8] === 0x57 &&
      headerBytes[9] === 0x45 &&
      headerBytes[10] === 0x42 &&
      headerBytes[11] === 0x50
    );
  }

  return false;
}

export function validateUploadMetadata(params: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}): { ok: boolean; error?: string } {
  if (!params.filename || params.filename.length > 200) {
    return { ok: false, error: "Invalid filename length." };
  }
  if (!ALLOWED_MIME_TYPES.has(params.mimeType)) {
    return {
      ok: false,
      error: "Unsupported file type. Only PDF, JPG, PNG, and WebP files are allowed.",
    };
  }
  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, error: "File cannot be empty." };
  }
  if (params.sizeBytes > MAX_FILE_SIZE_BYTES) {
    return { ok: false, error: "File exceeds the 25 MB maximum size limit." };
  }
  return { ok: true };
}

export function buildAutoRenamedFilename(params: {
  clientName: string;
  itemTitle: string;
  mimeType: string;
  date?: Date;
}): string {
  const clean = (s: string) =>
    s
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40) || "Document";
  const d = params.date ?? new Date();
  const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const ext = EXTENSION_BY_MIME[params.mimeType] || "bin";
  return `${clean(params.clientName)}_${clean(params.itemTitle)}_${ym}.${ext}`;
}