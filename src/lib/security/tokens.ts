import crypto from "node:crypto";

/**
 * Generates a 256-bit cryptographically random URL-safe magic-link token.
 * Only the SHA-256 hash should be persisted in PostgreSQL.
 */
export function generateMagicToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isTokenUsable(params: {
  status: string;
  expiresAt: string;
  singleUse: boolean;
  usedAt: string | null;
}): { valid: boolean; reason?: string } {
  if (params.status === "revoked") {
    return { valid: false, reason: "This link has been revoked by the workspace." };
  }
  if (params.status === "expired" || new Date(params.expiresAt).getTime() <= Date.now()) {
    return { valid: false, reason: "This link has expired. Please request a new link." };
  }
  if (params.singleUse && params.usedAt) {
    return { valid: false, reason: "This single-use link has already been completed." };
  }
  return { valid: true };
}
