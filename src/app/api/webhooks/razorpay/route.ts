import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/security/webhook";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit/logger";

type RazorpaySubscription = {
  id?: string;
  customer_id?: string;
  current_end?: number | null;
  notes?: Record<string, string> | null;
  status?: string;
};

function toDbStatus(eventType: string): "active" | "past_due" | "unpaid" | "canceled" | "paused" | null {
  switch (eventType) {
    case "subscription.activated":
    case "subscription.charged":
    case "subscription.resumed":
      return "active";
    case "subscription.pending":
      return "past_due";
    case "subscription.halted":
      return "unpaid";
    case "subscription.cancelled":
    case "subscription.completed":
      return "canceled";
    case "subscription.paused":
      return "paused";
    default:
      return null;
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "RAZORPAY_WEBHOOK_SECRET is not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const signatureHeader = request.headers.get("x-razorpay-signature");
  const valid = verifyRazorpayWebhookSignature({ rawBody, signatureHeader, webhookSecret });
  if (!valid) return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });

  let payload: {
    event?: string;
    payload?: { subscription?: { entity?: RazorpaySubscription } };
  };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  const eventType = payload.event;
  if (!eventType) return NextResponse.json({ error: "Missing webhook event type." }, { status: 400 });

  const admin = createAdminSupabaseClient();
  if (!admin) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const eventId = request.headers.get("x-razorpay-event-id")?.trim()
    || crypto.createHash("sha256").update(rawBody).digest("hex");
  const payloadHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  const { data: inserted, error: insertError } = await admin.from("webhook_events").insert({
    provider: "razorpay",
    event_id: eventId,
    event_type: eventType,
    payload_sha256: payloadHash,
  }).select("id").maybeSingle();

  let eventRowId = inserted?.id as string | undefined;
  if (insertError?.code === "23505") {
    const { data: existing } = await admin.from("webhook_events")
      .select("id,status,attempts").eq("provider", "razorpay").eq("event_id", eventId).maybeSingle();
    if (!existing) return NextResponse.json({ error: "Could not verify webhook event state." }, { status: 500 });
    if (existing.status === "processed") return NextResponse.json({ received: true, duplicate: true });
    eventRowId = existing.id;
    await admin.from("webhook_events").update({
      attempts: (existing.attempts ?? 1) + 1,
      status: "received",
      last_error: null,
    }).eq("id", eventRowId);
  } else if (insertError || !eventRowId) {
    return NextResponse.json({ error: "Could not record webhook event." }, { status: 500 });
  }

  try {
    const sub = payload.payload?.subscription?.entity;
    const eventStatus = toDbStatus(eventType);
    const workspaceId = sub?.notes?.workspace_id;
    const subscriptionId = sub?.id;

    if (eventStatus && subscriptionId) {
      const { data: existing } = await admin.from("subscriptions")
        .select("workspace_id,plan").eq("provider_subscription_id", subscriptionId).maybeSingle();
      const resolvedWorkspaceId = workspaceId || existing?.workspace_id;
      if (!resolvedWorkspaceId) throw new Error("Subscription event is missing a known workspace mapping.");

      const requestedPlan = sub?.notes?.plan;
      const plan = requestedPlan === "agency" || requestedPlan === "pro"
        ? requestedPlan
        : existing?.plan === "agency" ? "agency" : "pro";

      const { error: upsertError } = await admin.from("subscriptions").upsert({
        workspace_id: resolvedWorkspaceId,
        provider: "razorpay",
        provider_customer_id: sub?.customer_id ?? null,
        provider_subscription_id: subscriptionId,
        plan,
        status: eventStatus,
        current_period_end: sub?.current_end ? new Date(sub.current_end * 1000).toISOString() : null,
      }, { onConflict: "workspace_id" });
      if (upsertError) throw upsertError;

      if (eventStatus === "active" || eventStatus === "past_due") {
        const { error } = await admin.from("workspaces").update({ plan }).eq("id", resolvedWorkspaceId);
        if (error) throw error;
      } else {
        const { error } = await admin.from("workspaces").update({ plan: "free" }).eq("id", resolvedWorkspaceId);
        if (error) throw error;
      }

      await recordAuditLog({
        workspaceId: resolvedWorkspaceId,
        actorType: "webhook",
        action: `razorpay_${eventType}`,
        metadata: { plan, subscriptionId, eventId },
      });
    }

    await admin.from("webhook_events").update({
      status: "processed",
      processed_at: new Date().toISOString(),
      last_error: null,
    }).eq("id", eventRowId);
    return NextResponse.json({ received: true });
  } catch (error) {
    await admin.from("webhook_events").update({
      status: "failed",
      last_error: error instanceof Error ? error.message.slice(0, 1000) : "Webhook processing failed.",
    }).eq("id", eventRowId);
    return NextResponse.json({ error: "Webhook processing failed. Provider may retry this event." }, { status: 500 });
  }
}
