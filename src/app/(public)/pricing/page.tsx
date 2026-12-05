import type { Metadata } from "next";
import { PlanCard } from "@/components/subscription/plan-card";
import { Container, PageHeader } from "@/components/ui/primitives";
import { PLANS } from "@/constants/plans";

export const metadata: Metadata = { title: "Plans & pricing" };

const COMPARE = [
  ["Content", "Selected free titles", "Expanded eligible catalogue", "Full eligible catalogue"],
  ["Advertising", "Ad-supported", "Reduced or none", "None"],
  ["Quality", "Basic", "HD where available", "Highest available"],
  ["Watchlist & history", "✓", "✓", "✓"],
  ["Screens / devices", "1", "2", "4"],
];

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Plans"
        title="Choose how you watch"
        description="Start free and upgrade whenever you like. Pricing is being finalised and may vary by country."
      />
      <Container className="pt-16">
        <div className="grid gap-6 lg:grid-cols-3">
          {PLANS.map((p) => (
            <PlanCard key={p.tier} plan={p} />
          ))}
        </div>

        <div className="mt-20 overflow-x-auto rounded-3xl ring-1 ring-white/5">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ink-800/80 text-ink-300">
              <tr>
                <th className="px-6 py-4 font-semibold">Feature</th>
                {PLANS.map((p) => (
                  <th key={p.tier} className="px-6 py-4 font-semibold text-white">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {COMPARE.map(([feature, ...vals]) => (
                <tr key={feature} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-4 text-ink-300">{feature}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="px-6 py-4 text-ink-100">{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-center text-xs text-ink-400">
          Illustrative plans. Title availability depends on licensing in your country.
        </p>
      </Container>
    </>
  );
}
