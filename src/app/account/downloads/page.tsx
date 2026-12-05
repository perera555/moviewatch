import type { Metadata } from "next";
import { DownloadsList } from "@/components/pwa/downloads-list";

export const metadata: Metadata = { title: "Downloads" };

export default function DownloadsPage() {
  return (
    <>
      <h1 className="font-display text-5xl tracking-wide text-white">Downloads</h1>
      <p className="mt-1 mb-8 text-ink-300">Saved on this device for offline viewing, where licences allow.</p>
      <DownloadsList />
    </>
  );
}
