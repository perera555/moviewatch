import { ButtonLink } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import type { PLANS } from "@/constants/plans";
import { cn } from "@/lib/utils";

export function PlanCard({ plan }: { plan: (typeof PLANS)[number] }) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-3xl p-8 ring-1 transition",
        plan.highlighted
          ? "bg-gradient-to-b from-gold-500/15 to-ink-900 ring-gold-500/50 shadow-[0_30px_80px_-30px_rgb(212_162_76/0.5)] lg:-translate-y-3"
          : "bg-ink-800/60 ring-white/5 hover:ring-white/20",
      )}
    >
      {plan.highlighted && (
        <span className="absolute -top-3 left-8 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold tracking-wider text-ink-950 uppercase">
          Most popular
        </span>
      )}
      <h3 className="font-display text-4xl tracking-wide text-white">{plan.name}</h3>
      <p className="mt-2 text-sm text-ink-300">{plan.blurb}</p>
      <p className="mt-6 flex items-baseline gap-1">
        <span className="text-5xl font-bold tracking-tight text-white">{plan.price}</span>
        {plan.price !== "TBD" && <span className="text-sm text-ink-400">/ month</span>}
      </p>
      <ul className="mt-8 flex-1 space-y-3">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm text-ink-100">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-gold-400" /> {f}
          </li>
        ))}
      </ul>
      <ButtonLink
        href={plan.tier === "free" ? "/register" : `/checkout?plan=${plan.tier}`}
        variant={plan.highlighted ? "primary" : "outline"}
        className="mt-8 w-full"
        size="lg"
      >
        {plan.tier === "free" ? "Start free" : `Choose ${plan.name}`}
      </ButtonLink>
    </div>
  );
}
