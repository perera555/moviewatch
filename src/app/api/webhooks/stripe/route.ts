import { stripe } from "@/lib/payments";

/**
 * Stripe webhook. Verifies the signature, then (phase 8) activates or cancels
 * the Subscription idempotently using event.id.
 * Env: STRIPE_WEBHOOK_SECRET
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return Response.json({ error: "Not configured" }, { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature" }, { status: 400 });

  let event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "invoice.payment_failed":
      // TODO(phase 8): upsert Subscription / Payment rows keyed by event.id.
      break;
  }
  return Response.json({ received: true });
}
