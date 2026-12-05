import type { Tier } from "@/types/catalog";

/** Illustrative plans (blueprint §9) — pricing is not final. */
export const PLANS: {
  tier: Tier;
  name: string;
  price: string;
  blurb: string;
  features: string[];
  highlighted?: boolean;
}[] = [
  {
    tier: "free",
    name: "Free",
    price: "$0",
    blurb: "Start watching today with selected free titles.",
    features: ["Selected free titles", "Ad-supported", "Basic quality", "Watchlist & history", "1 screen"],
  },
  {
    tier: "standard",
    name: "Standard",
    price: "TBD",
    blurb: "More of the catalogue, fewer interruptions.",
    features: ["Expanded catalogue", "Reduced ads", "HD where available", "Watchlist & history", "2 screens"],
    highlighted: true,
  },
  {
    tier: "premium",
    name: "Premium",
    price: "TBD",
    blurb: "The full CINEFLIX experience.",
    features: ["Full eligible catalogue", "No ads", "Highest available quality", "Up to 5 profiles", "4 screens"],
  },
];
