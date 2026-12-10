import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit/logger";

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook secrets are not configured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature." }, { status: 400 });
  }

  const stripe = new Stripe(secretKey);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const workspaceId = session.metadata?.workspace_id;
    const plan = session.metadata?.plan === "agency" ? "agency" : "pro";

    if (workspaceId) {
      await admin.from("workspaces").update({ plan }).eq("id", workspaceId);
      await admin.from("subscriptions").upsert({
        workspace_id: workspaceId,
        provider: "stripe",
        provider_customer_id:
          typeof session.customer === "string" ? session.customer : null,
        provider_subscription_id:
          typeof session.subscription === "string" ? session.subscription : null,
        plan,
        status: "active",
      });
      await recordAuditLog({
        workspaceId,
        actorType: "webhook",
        action: "stripe_checkout_completed",
        metadata: { plan, sessionId: session.id },
      });
    }
  } else if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const { data: existing } = await admin
      .from("subscriptions")
      .select("workspace_id")
      .eq("provider_subscription_id", sub.id)
      .single();

    if (existing?.workspace_id) {
      await admin
        .from("workspaces")
        .update({ plan: "free" })
        .eq("id", existing.workspace_id);
      await admin
        .from("subscriptions")
        .update({ status: "canceled", plan: "free" })
        .eq("workspace_id", existing.workspace_id);
    }
  }

  return NextResponse.json({ received: true });
}
