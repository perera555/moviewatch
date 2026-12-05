import type { Metadata } from "next";
import { ContinueWatching } from "@/components/account/saved-lists";

export const metadata: Metadata = { title: "Watch history" };

export default function HistoryPage() {
  return (
    <>
      <h1 className="mb-8 font-display text-5xl tracking-wide text-white">Watch history</h1>
      <ContinueWatching history />
    </>
  );
}
