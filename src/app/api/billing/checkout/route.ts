import { NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import Razorpay from "razorpay";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { getPublicEnv } from "@/lib/env";

const checkoutSchema = z.object({
  plan: z.enum(["pro", "agency"]),
  provider: z.enum(["stripe", "razorpay"]),
});

export async function POST(request: Request) {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan or provider." }, { status: 400 });
  }

  const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;

  if (parsed.data.provider === "stripe") {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    const priceId =
      parsed.data.plan === "pro"
        ? process.env.STRIPE_PRICE_PRO
        : process.env.STRIPE_PRICE_AGENCY;

    if (!secretKey || !priceId) {
      return NextResponse.json(
        {
          error:
            "Stripe billing is not configured yet (STRIPE_SECRET_KEY / STRIPE_PRICE_PRO / STRIPE_PRICE_AGENCY).",
        },
        { status: 503 }
      );
    }

    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      customer_email: ctx.user.email,
      success_url: `${appUrl}/billing?checkout=success`,
      cancel_url: `${appUrl}/billing?checkout=canceled`,
      metadata: {
        workspace_id: ctx.workspace.id,
        plan: parsed.data.plan,
      },
      subscription_data: {
        metadata: {
          workspace_id: ctx.workspace.id,
          plan: parsed.data.plan,
        },
      },
    });

    return NextResponse.json({ checkoutUrl: session.url, provider: "stripe" });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const razorpayPlanId =
    parsed.data.plan === "pro"
      ? process.env.RAZORPAY_PLAN_PRO
      : process.env.RAZORPAY_PLAN_AGENCY;

  if (!keyId || !keySecret || !razorpayPlanId) {
    return NextResponse.json(
      {
        error:
          "Razorpay billing is not configured yet (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_PLAN_*).",
      },
      { status: 503 }
    );
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const subscription = await razorpay.subscriptions.create({
    plan_id: razorpayPlanId,
    total_count: 12,
    notes: {
      workspace_id: ctx.workspace.id,
      plan: parsed.data.plan,
    },
  });

  return NextResponse.json({
    checkoutUrl: subscription.short_url,
    subscriptionId: subscription.id,
    provider: "razorpay",
  });
}
