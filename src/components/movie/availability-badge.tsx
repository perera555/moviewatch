import { Badge } from "@/components/ui/primitives";
import type { Availability, Tier } from "@/types/catalog";

const MAP: Record<Availability, { label: string; tone: "green" | "gold" | "blue" | "red" | "neutral" }> = {
  "watch-now": { label: "Watch now", tone: "green" },
  trailer: { label: "Trailer", tone: "blue" },
  "coming-soon": { label: "Coming soon", tone: "gold" },
  "not-in-region": { label: "Not in your region", tone: "red" },
  unavailable: { label: "Not streaming", tone: "neutral" },
};

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  const { label, tone } = MAP[availability];
  return <Badge tone={tone}>{label}</Badge>;
}

export function TierBadge({ tier }: { tier: Tier }) {
  if (tier === "free") return <Badge tone="green">Free</Badge>;
  return <Badge tone="gold">{tier === "premium" ? "Premium" : "Standard"}</Badge>;
}
