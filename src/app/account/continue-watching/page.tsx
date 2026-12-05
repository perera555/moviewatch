import type { Metadata } from "next";
import { ContinueWatching } from "@/components/account/saved-lists";

export const metadata: Metadata = { title: "Continue watching" };

export default function ContinueWatchingPage() {
  return (
    <>
      <h1 className="mb-8 font-display text-5xl tracking-wide text-white">Continue watching</h1>
      <ContinueWatching />
    </>
  );
}
