import type { Metadata } from "next";
import Link from "next/link";
import { DevicesIcon } from "@/components/ui/icons";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Devices" };

export default function DevicesPage() {
  return (
    <>
      <h1 className="font-display text-5xl tracking-wide text-white">Devices</h1>
      <p className="mt-1 mb-8 text-ink-300">Devices signed in to your account, within your plan&apos;s screen limit.</p>
      <Card className="flex items-center gap-4">
        <span className="grid size-12 place-items-center rounded-xl bg-gold-500/10 text-gold-400"><DevicesIcon /></span>
        <div className="flex-1">
          <p className="font-semibold text-white">This device</p>
          <p className="text-sm text-ink-400">Active now</p>
        </div>
      </Card>
      <p className="mt-8 text-sm text-ink-400">
        Want CINEFLIX on Windows, Mac, iPhone or Android? <Link href="/install" className="text-gold-400 hover:text-gold-300">Install the app →</Link>
      </p>
    </>
  );
}
