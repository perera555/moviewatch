import type { Metadata } from "next";
import Link from "next/link";
import { DownloadsList } from "@/components/pwa/downloads-list";
import { Container, Logo } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="min-h-dvh py-10">
      <Container className="max-w-3xl">
        <Link href="/"><Logo /></Link>
        <div className="mt-16 mb-10">
          <p className="text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Offline mode</p>
          <h1 className="mt-3 font-display text-5xl tracking-wide text-white sm:text-6xl">You&apos;re offline</h1>
          <p className="mt-3 text-ink-300">
            No connection right now — your downloads are still ready to watch.
          </p>
        </div>
        <DownloadsList />
      </Container>
    </main>
  );
}
