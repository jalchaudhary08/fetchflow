import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "@/lib/security/redirect";

describe("Safe post-auth redirect", () => {
  const origin = "https://fetchflow.example";

  it("keeps valid same-origin paths and query strings", () => {
    expect(getSafeRedirectPath("/dashboard?welcome=1", origin)).toBe("/dashboard?welcome=1");
  });

  it("falls back for protocol-relative external URLs", () => {
    expect(getSafeRedirectPath("//evil.example/login", origin)).toBe("/dashboard");
  });

  it("falls back for absolute external URLs", () => {
    expect(getSafeRedirectPath("https://evil.example/login", origin)).toBe("/dashboard");
  });

  it("falls back for invalid or missing destinations", () => {
    expect(getSafeRedirectPath(null, origin)).toBe("/dashboard");
    expect(getSafeRedirectPath("http://[", origin)).toBe("/dashboard");
  });
});
