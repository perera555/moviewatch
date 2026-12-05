import type { Metadata } from "next";
import { PlanCard } from "@/components/subscription/plan-card";
import { Card } from "@/components/ui/primitives";
import { PLANS } from "@/constants/plans";

export const metadata: Metadata = { title: "Subscription" };

export default function SubscriptionPage() {
  return (
    <>
      <h1 className="mb-8 font-display text-5xl tracking-wide text-white">Subscription</h1>
      <Card className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-ink-400 uppercase">Current plan</p>
          <p className="mt-1 text-2xl font-bold text-white">Free</p>
          <p className="text-sm text-ink-400">Selected titles with ads. Upgrade any time — pay by card or bank transfer.</p>
        </div>
      </Card>
      <div className="grid gap-6 xl:grid-cols-3">
        {PLANS.map((p) => <PlanCard key={p.tier} plan={p} />)}
      </div>
    </>
  );
}
