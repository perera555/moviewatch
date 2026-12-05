import type { NextRequest } from "next/server";
import { stripe, stripePriceFor } from "@/lib/payments";
import type { Tier } from "@/types/catalog";

/** Start a Stripe Checkout session for a paid plan. */
export async function POST(request: NextRequest) {
  if (!stripe) return Response.json({ error: "Card payments are not configured yet." }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as { plan?: string };
  const plan = body.plan as Tier;
  const price = stripePriceFor(plan);
  if (!price) return Response.json({ error: "Unknown plan or price not configured." }, { status: 400 });

  const origin = request.nextUrl.origin;
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    success_url: `${origin}/account/subscription?checkout=success`,
    cancel_url: `${origin}/checkout?plan=${plan}&cancelled=1`,
    allow_promotion_codes: true,
    metadata: { plan },
  });
  return Response.json({ url: session.url });
}
