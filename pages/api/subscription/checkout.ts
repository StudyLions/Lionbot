// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-16
// Purpose: API route for creating Stripe Checkout sessions for
//          LionHeart subscriptions. Requires Discord auth.
// ============================================================
import type { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";
// --- AI-MODIFIED (2026-03-20) ---
// Purpose: Switch from raw getToken (no rate limit) to requireAuth (rate-limited)
import { requireAuth } from "@/utils/adminAuth";
// --- End original code ---
// import { getToken } from "next-auth/jwt";
// --- END AI-MODIFIED ---

import { prisma } from "@/utils/prisma";
import { NavigationPaths } from "@/constants/types";

const stripe = new Stripe(`${process.env.STRIPE_SECRET_KEY}`, {
  apiVersion: "2020-08-27",
});

const VALID_TIERS = ["LIONHEART", "LIONHEART_PLUS", "LIONHEART_PLUS_PLUS"] as const;
type SubscriptionTier = (typeof VALID_TIERS)[number];

// --- AI-REPLACED (2026-03-25) ---
// Reason: Use dedicated _USD env vars (actual USD Stripe Prices), _EUR for EUR
// What the new code does better: correctly maps to Stripe Price objects in the right currency
// --- Original code (commented out for rollback) ---
// const PRICE_ENV_MAP: Record<SubscriptionTier, string> = {
//   LIONHEART: (process.env.STRIPE_PRICE_LIONHEART ?? "price_1TBgSYAJ9zOg7wY9L8C9IEt5").trim(),
//   LIONHEART_PLUS: (process.env.STRIPE_PRICE_LIONHEART_PLUS ?? "price_1TBgSZAJ9zOg7wY9Z55T26ae").trim(),
//   LIONHEART_PLUS_PLUS: (process.env.STRIPE_PRICE_LIONHEART_PLUS_PLUS ?? "price_1TBgSbAJ9zOg7wY9wmMbpVd3").trim(),
// };
// --- End original code ---
const PRICE_USD_MAP: Record<SubscriptionTier, string> = {
  LIONHEART: (process.env.STRIPE_PRICE_LIONHEART_USD ?? "").trim(),
  LIONHEART_PLUS: (process.env.STRIPE_PRICE_LIONHEART_PLUS_USD ?? "").trim(),
  LIONHEART_PLUS_PLUS: (process.env.STRIPE_PRICE_LIONHEART_PLUS_PLUS_USD ?? "").trim(),
};
const PRICE_EUR_MAP: Record<SubscriptionTier, string> = {
  LIONHEART: (process.env.STRIPE_PRICE_LIONHEART_EUR ?? process.env.STRIPE_PRICE_LIONHEART ?? "").trim(),
  LIONHEART_PLUS: (process.env.STRIPE_PRICE_LIONHEART_PLUS_EUR ?? process.env.STRIPE_PRICE_LIONHEART_PLUS ?? "").trim(),
  LIONHEART_PLUS_PLUS: (process.env.STRIPE_PRICE_LIONHEART_PLUS_PLUS_EUR ?? process.env.STRIPE_PRICE_LIONHEART_PLUS_PLUS ?? "").trim(),
};
// --- END AI-REPLACED ---

const rateLimits = new Map<string, { count: number; resetAt: number }>();

async function findOrCreateStripeCustomer(
  stripe: Stripe,
  discordId: string,
  discordName: string
): Promise<string> {
  const existing = await prisma.user_subscriptions.findUnique({
    where: { userid: BigInt(discordId) },
    select: { stripe_customer_id: true },
  });
  if (existing?.stripe_customer_id) {
    return existing.stripe_customer_id;
  }

  const customers = await stripe.customers.list({ limit: 100 });
  const match = customers.data.find((c) => c.metadata?.discordId === discordId);
  if (match) return match.id;

  const customer = await stripe.customers.create({
    metadata: { discordId, discordName },
  });
  return customer.id;
}

// --- AI-MODIFIED (2026-12-22) ---
/** Does Stripe still run a LionHeart plan that this person pays for themselves? */
async function hasOwnPlan(customer: string): Promise<boolean> {
  const { data } = await stripe.subscriptions.list({ customer, status: "all", limit: 100 });
  // Gifts and Server Premium say so in metadata.type; older Server Premium plans are only in our table.
  const running = data
    .filter((plan) => ["active", "past_due", "trialing"].includes(plan.status) && !plan.metadata?.type)
    .map((plan) => plan.id);
  const serverPlans = await prisma.server_premium_subscriptions.findMany({
    where: { stripe_subscription_id: { in: running } },
    select: { stripe_subscription_id: true },
  });
  return running.some((id) => !serverPlans.some((plan) => plan.stripe_subscription_id === id));
}
// --- END AI-MODIFIED ---

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // --- AI-MODIFIED (2026-03-20) ---
    // Purpose: Use requireAuth for rate limiting (replaces inline rate limiter)
    const auth = await requireAuth(req, res);
    if (!auth) return;
    const discordId = auth.discordId;
    const discordName = "User";
    // --- END AI-MODIFIED ---

    // --- AI-MODIFIED (2026-03-25) ---
    // Purpose: Accept currency parameter for dual-currency checkout (default USD)
    const { tier, currency: rawCurrency } = req.body ?? {};
    const currency = rawCurrency === "eur" ? "eur" : "usd";
    // --- END AI-MODIFIED ---
    if (!tier || !VALID_TIERS.includes(tier)) {
      return res.status(400).json({
        error: "Invalid tier. Must be one of: LIONHEART, LIONHEART_PLUS, LIONHEART_PLUS_PLUS",
      });
    }

    // --- AI-MODIFIED (2026-03-24) ---
    // Purpose: Select Price ID based on currency choice
    const priceId = currency === "eur" ? PRICE_EUR_MAP[tier] : PRICE_USD_MAP[tier];
    if (!priceId) {
      return res.status(500).json({ error: "Subscription price not configured for selected currency." });
    }
    // --- END AI-MODIFIED ---

    const subscription = await prisma.user_subscriptions.findUnique({
      where: { userid: BigInt(discordId) },
    });

    // --- AI-MODIFIED (2026-03-21) ---
    // Purpose: Block checkout for CANCELLING/PAST_DUE too, preventing double subscriptions
    if (subscription?.status === "ACTIVE" || subscription?.status === "CANCELLING" || subscription?.status === "PAST_DUE") {
      // --- AI-MODIFIED (2026-12-22) ---
      // Purpose: a row with tier "NONE" that belongs to Server Premium is no
      //          LionHeart plan and does not stop the member buying one.
      //          Stripe is asked whether a plan of their own still runs.
      const isServerPremiumRow =
        subscription.tier === "NONE" &&
        !!subscription.stripe_subscription_id &&
        (await prisma.server_premium_subscriptions.findFirst({
          where: { stripe_subscription_id: subscription.stripe_subscription_id },
          select: { id: true },
        })) !== null &&
        !(await hasOwnPlan(subscription.stripe_customer_id));
      if (!isServerPremiumRow)
      // --- END AI-MODIFIED ---
      return res.status(409).json({
        error: "You already have an active subscription. Manage it at /donate.",
      });
    }
    // --- END AI-MODIFIED ---

    const customerId = await findOrCreateStripeCustomer(
      stripe,
      discordId,
      discordName
    );

    const baseUrl =
      req.headers.origin ||
      process.env.NEXTAUTH_URL ||
      "https://lionbot-website.vercel.app";

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { discordId, discordName, tier },
      // Ari files taxes manually; lock automatic tax off at the API layer
      // so a future Stripe Dashboard toggle can't silently start collecting.
      automatic_tax: { enabled: false },
      success_url: `${baseUrl}${NavigationPaths.donate}?subscription=success`,
      cancel_url: `${baseUrl}${NavigationPaths.donate}?subscription=cancelled`,
    });

    return res.status(200).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (err: unknown) {
    console.error("Subscription checkout error:", err);
    return res.status(500).json({ error: "Failed to create checkout session" });
  }
}
