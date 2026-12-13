import { describe, expect, it } from "vitest";
import {
  buildAutoRenamedFilename,
  MAX_FILE_SIZE_BYTES,
  validateMagicBytes,
  validateUploadMetadata,
} from "@/lib/security/file-validation";

describe("File Validation & Magic Bytes", () => {
  it("accepts valid PDF, PNG, JPEG, and WebP magic bytes", () => {
    expect(
      validateMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), "application/pdf")
    ).toBe(true);
    expect(
      validateMagicBytes(
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        "image/png"
      )
    ).toBe(true);
    expect(
      validateMagicBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), "image/jpeg")
    ).toBe(true);
    expect(
      validateMagicBytes(
        new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]),
        "image/webp"
      )
    ).toBe(true);
  });

  it("rejects malformed PNG signatures", () => {
    expect(
      validateMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]), "image/png")
    ).toBe(false);
    expect(
      validateMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), "image/png")
    ).toBe(false);
  });

  it("rejects spoofed HTML/executable bytes disguised as PDF", () => {
    const htmlBytes = new TextEncoder().encode("<script>alert(1)</script>");
    expect(validateMagicBytes(htmlBytes, "application/pdf")).toBe(false);
    expect(validateMagicBytes(htmlBytes, "image/svg+xml")).toBe(false);
  });

  it("enforces MIME allowlist and 25 MB limit", () => {
    expect(
      validateUploadMetadata({
        filename: "pan.pdf",
        mimeType: "application/pdf",
        sizeBytes: 1024,
      }).ok
    ).toBe(true);

    expect(
      validateUploadMetadata({
        filename: "payload.exe",
        mimeType: "application/x-msdownload",
        sizeBytes: 1024,
      }).ok
    ).toBe(false);

    expect(
      validateUploadMetadata({
        filename: "huge.pdf",
        mimeType: "application/pdf",
        sizeBytes: MAX_FILE_SIZE_BYTES + 1,
      }).ok
    ).toBe(false);
  });

  it("auto-renames uploaded files deterministically", () => {
    const renamed = buildAutoRenamedFilename({
      clientName: "Aarav Mehta",
      itemTitle: "PAN Card",
      mimeType: "application/pdf",
      date: new Date("2026-12-10T00:00:00Z"),
    });
    expect(renamed).toBe("Aarav_Mehta_PAN_Card_2026-12.pdf");
  });
});
