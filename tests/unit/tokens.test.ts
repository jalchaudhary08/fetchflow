import { describe, expect, it } from "vitest";
import {
  generateMagicToken,
  hashToken,
  isTokenUsable,
  timingSafeEqualHex,
} from "@/lib/security/tokens";

describe("Magic Link Token Security", () => {
  it("generates a high-entropy URL-safe token and deterministic SHA-256 hash", () => {
    const { rawToken, tokenHash } = generateMagicToken();
    expect(rawToken.length).toBeGreaterThanOrEqual(40);
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(hashToken(rawToken)).toBe(tokenHash);
  });

  it("compares hex digests in constant time", () => {
    const { tokenHash } = generateMagicToken();
    expect(timingSafeEqualHex(tokenHash, tokenHash)).toBe(true);
    expect(timingSafeEqualHex(tokenHash, "0".repeat(64))).toBe(false);
    expect(timingSafeEqualHex("abc", "abcd")).toBe(false);
  });

  it("rejects revoked, expired, and consumed single-use tokens", () => {
    const future = new Date(Date.now() + 3600_000).toISOString();
    const past = new Date(Date.now() - 3600_000).toISOString();

    expect(
      isTokenUsable({ status: "pending", expiresAt: future, singleUse: false, usedAt: null }).valid
    ).toBe(true);

    expect(
      isTokenUsable({ status: "revoked", expiresAt: future, singleUse: false, usedAt: null }).valid
    ).toBe(false);

    expect(
      isTokenUsable({ status: "pending", expiresAt: past, singleUse: false, usedAt: null }).valid
    ).toBe(false);

    expect(
      isTokenUsable({
        status: "pending",
        expiresAt: future,
        singleUse: true,
        usedAt: new Date().toISOString(),
      }).valid
    ).toBe(false);
  });
});