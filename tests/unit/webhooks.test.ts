import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyRazorpayWebhookSignature } from "@/lib/security/webhook";

describe("Razorpay Webhook Signature Verification", () => {
  it("accepts valid HMAC-SHA256 signatures and rejects tampered payloads", () => {
    const secret = "test_razorpay_secret_123";
    const rawBody = JSON.stringify({ event: "subscription.activated", payload: { id: "sub_1" } });
    const validSig = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signatureHeader: validSig,
        webhookSecret: secret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayWebhookSignature({
        rawBody: rawBody + " ",
        signatureHeader: validSig,
        webhookSecret: secret,
      })
    ).toBe(false);

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signatureHeader: null,
        webhookSecret: secret,
      })
    ).toBe(false);
  });
});