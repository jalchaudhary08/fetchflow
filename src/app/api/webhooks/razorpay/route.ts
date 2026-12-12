import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/security/webhook";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit/logger";

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signatureHeader = request.headers.get("x-razorpay-signature");

  const valid = verifyRazorpayWebhookSignature({
    rawBody,
    signatureHeader,
    webhookSecret,
  });

  if (!valid) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const payload = JSON.parse(rawBody) as {
    event?: string;
    payload?: {
      subscription?: {
        entity?: {
          id?: string;
          customer_id?: string;
          current_end?: number;
          notes?: { workspace_id?: string; plan?: string };
        };
      };
    };
  };

  const sub = payload.payload?.subscription?.entity;
  const workspaceId = sub?.notes?.workspace_id;
  const plan = sub?.notes?.plan === "agency" ? "agency" : "pro";

  if (workspaceId && (payload.event === "subscription.activated" || payload.event === "subscription.charged")) {
    await admin.from("workspaces").update({ plan }).eq("id", workspaceId);
    await admin.from("subscriptions").upsert({
      workspace_id: workspaceId,
      provider: "razorpay",
      provider_customer_id: sub?.customer_id ?? null,
      provider_subscription_id: sub?.id ?? null,
      plan,
      status: "active",
      current_period_end: sub?.current_end
        ? new Date(sub.current_end * 1000).toISOString()
        : null,
    });
    await recordAuditLog({
      workspaceId,
      actorType: "webhook",
      action: `razorpay_${payload.event}`,
      metadata: { plan, subscriptionId: sub?.id },
    });
  } else if (workspaceId && payload.event === "subscription.cancelled") {
    await admin.from("workspaces").update({ plan: "free" }).eq("id", workspaceId);
    await admin
      .from("subscriptions")
      .update({ status: "canceled", plan: "free" })
      .eq("workspace_id", workspaceId);
  }

  return NextResponse.json({ received: true });
}
