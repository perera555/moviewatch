import type { Metadata } from "next";
import { WatchlistGrid } from "@/components/account/saved-lists";

export const metadata: Metadata = { title: "Watchlist" };

export default function WatchlistPage() {
  return (
    <>
      <h1 className="mb-8 font-display text-5xl tracking-wide text-white">Watchlist</h1>
      <WatchlistGrid />
    </>
  );
}
