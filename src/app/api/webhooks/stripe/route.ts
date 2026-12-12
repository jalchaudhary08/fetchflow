import crypto from "node:crypto";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit/logger";

function isPlan(value: string | undefined): value is "pro" | "agency" {
  return value === "pro" || value === "agency";
}

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook secrets are not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing stripe-signature." }, { status: 400 });

  const stripe = new Stripe(secretKey);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const payloadHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  const { data: inserted, error: insertError } = await admin.from("webhook_events").insert({
    provider: "stripe",
    event_id: event.id,
    event_type: event.type,
    payload_sha256: payloadHash,
  }).select("id").maybeSingle();

  let eventRowId = inserted?.id as string | undefined;
  if (insertError?.code === "23505") {
    const { data: existing } = await admin.from("webhook_events")
      .select("id,status,attempts").eq("provider", "stripe").eq("event_id", event.id).maybeSingle();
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
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const workspaceId = session.metadata?.workspace_id;
      const plan = isPlan(session.metadata?.plan) ? session.metadata.plan : "pro";
      if (workspaceId && session.mode === "subscription") {
        const { error: workspaceError } = await admin.from("workspaces").update({ plan }).eq("id", workspaceId);
        if (workspaceError) throw workspaceError;
        const { error: subscriptionError } = await admin.from("subscriptions").upsert({
          workspace_id: workspaceId,
          provider: "stripe",
          provider_customer_id: typeof session.customer === "string" ? session.customer : null,
          provider_subscription_id: typeof session.subscription === "string" ? session.subscription : null,
          plan,
          status: "active",
        }, { onConflict: "workspace_id" });
        if (subscriptionError) throw subscriptionError;
        await recordAuditLog({ workspaceId, actorType: "webhook", action: "stripe_checkout_completed", metadata: { plan, sessionId: session.id, eventId: event.id } });
      }
    }

    if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      const { data: existing } = await admin.from("subscriptions")
        .select("workspace_id,plan").eq("provider_subscription_id", subscription.id).maybeSingle();
      const workspaceId = subscription.metadata?.workspace_id || existing?.workspace_id;
      if (workspaceId) {
        const plan = isPlan(subscription.metadata?.plan) ? subscription.metadata.plan : (isPlan(existing?.plan) ? existing.plan : "pro");
        const status = (subscription.status === "incomplete_expired" ? "canceled" : subscription.status) as "incomplete" | "trialing" | "active" | "past_due" | "canceled" | "unpaid" | "paused";
        const { error: subscriptionError } = await admin.from("subscriptions").upsert({
          workspace_id: workspaceId,
          provider: "stripe",
          provider_customer_id: typeof subscription.customer === "string" ? subscription.customer : null,
          provider_subscription_id: subscription.id,
          plan,
          status,
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        }, { onConflict: "workspace_id" });
        if (subscriptionError) throw subscriptionError;

        const workspacePlan = status === "active" || status === "trialing" || status === "past_due" ? plan : "free";
        const { error: workspaceError } = await admin.from("workspaces").update({ plan: workspacePlan }).eq("id", workspaceId);
        if (workspaceError) throw workspaceError;
        await recordAuditLog({
          workspaceId,
          actorType: "webhook",
          action: `stripe_subscription_${status}`,
          metadata: { plan, subscriptionId: subscription.id, eventId: event.id },
        });
      }
    }

    const { error: markError } = await admin.from("webhook_events").update({
      status: "processed",
      processed_at: new Date().toISOString(),
      last_error: null,
    }).eq("id", eventRowId);
    if (markError) throw markError;
    return NextResponse.json({ received: true });
  } catch (error) {
    await admin.from("webhook_events").update({
      status: "failed",
      last_error: error instanceof Error ? error.message.slice(0, 1000) : "Webhook processing failed.",
    }).eq("id", eventRowId);
    return NextResponse.json({ error: "Webhook processing failed. Provider may retry this event." }, { status: 500 });
  }
}
