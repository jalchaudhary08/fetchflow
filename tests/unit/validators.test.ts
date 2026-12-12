import { describe, expect, it } from "vitest";
import {
  contactFormSchema,
  createRequestSchema,
  reviewItemSchema,
} from "@/lib/validators/requests";

describe("Zod Request & Review Validators", () => {
  it("validates a well-formed document request payload", () => {
    const result = createRequestSchema.safeParse({
      clientName: "Riya Sharma",
      clientEmail: "riya@example.com",
      title: "GST Onboarding",
      items: [{ title: "PAN Card", isRequired: true }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty checklist or invalid email", () => {
    const result = createRequestSchema.safeParse({
      clientName: "Riya",
      clientEmail: "not-an-email",
      title: "GST",
      items: [],
    });
    expect(result.success).toBe(false);
  });

  it("validates review decisions and contact form", () => {
    expect(
      reviewItemSchema.safeParse({
        itemId: "11111111-1111-4111-8111-111111111111",
        decision: "approved",
      }).success
    ).toBe(true);

    expect(
      contactFormSchema.safeParse({
        name: "Karan",
        email: "karan@agency.in",
        message: "Interested in the Agency plan for 15 clients.",
      }).success
    ).toBe(true);
  });
});