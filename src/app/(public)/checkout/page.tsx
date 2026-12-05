import type { Metadata } from "next";
import { Suspense } from "react";
import { Checkout } from "@/components/subscription/checkout";
import { CheckIcon } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { PLANS } from "@/constants/plans";
import { cardPaymentsEnabled, getBankDetails } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout" };

async function CheckoutBody({ searchParams }: { searchParams: PageProps<"/checkout">["searchParams"] }) {
  const sp = await searchParams;
  const requested = Array.isArray(sp.plan) ? sp.plan[0] : sp.plan;
  const plan = PLANS.find((p) => p.tier === requested && p.tier !== "free") ?? PLANS[1];

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
      <Checkout
        plan={plan.tier}
        planName={plan.name}
        price={plan.price === "TBD" ? "the plan price" : plan.price}
        cardEnabled={cardPaymentsEnabled()}
        bank={getBankDetails()}
      />
      <aside className="h-fit rounded-3xl bg-gradient-to-b from-gold-500/10 to-ink-900 p-8 ring-1 ring-gold-500/30">
        <p className="text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Your plan</p>
        <h2 className="mt-2 font-display text-5xl tracking-wide text-white">{plan.name}</h2>
        <p className="mt-1 text-3xl font-bold text-white">
          {plan.price}
          {plan.price !== "TBD" && <span className="text-sm font-normal text-ink-400"> / month</span>}
        </p>
        <ul className="mt-6 space-y-2.5">
          {plan.features.map((f) => (
            <li key={f} className="flex gap-2.5 text-sm text-ink-100">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-gold-400" /> {f}
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-white/10 pt-4 text-xs text-ink-400">
          Cancel any time from Account → Subscription. Taxes may apply depending on your country.
        </p>
      </aside>
    </div>
  );
}

export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <Container className="max-w-6xl pt-32">
      <p className="text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Checkout</p>
      <h1 className="mt-3 mb-10 font-display text-5xl tracking-wide text-white sm:text-6xl">Complete your membership</h1>
      <Suspense fallback={<div className="skeleton h-96 rounded-3xl" />}>
        <CheckoutBody searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
