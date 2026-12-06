import type { Metadata } from "next";
import Link from "next/link";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";
import { getStorageSummary, listUploads } from "@/services/uploads";

export const metadata: Metadata = { title: "Upload film" };

const fmt = (bytes: number) => (bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(2)} GB` : `${Math.round(bytes / 1024 ** 2)} MB`);

const STEPS = [
  { title: "Choose the file", text: "Pick a film from your computer (MP4, MOV, MKV or WebM) or drag it onto the box." },
  { title: "Details fill in", text: "Title, year and runtime come from the file; synopsis, genres and poster from TMDB when connected." },
  { title: "Fit to your storage", text: "Upload the original if it fits, or shrink a copy to the size you choose and preview it first. Your original file is never changed." },
  { title: "Publish", text: "Tick the rights box and press Add movie — it's on the site straight away." },
];

export default async function AdminUploadPage() {
  const { files, error } = await listUploads();
  const s = await getStorageSummary(files);
  const used = s.used;
  const limit = s.limit;
  const pct = s.perFile ? Math.min(100, ((s.credits?.used ?? 0) / (s.credits?.limit || 1)) * 100) : Math.min(100, (used / limit) * 100);
  const full = s.perFile ? pct >= 95 : used >= limit * 0.95;

  return (
    <>
      <AdminHeader title="Upload film" description="The easy way to put a film from your computer on CINEFLIX." />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Start here">
          <div className="flex flex-wrap items-center gap-3">
            <AddTitleForm kind="movie" />
            <AddTitleForm kind="series" />
          </div>
          <ol className="mt-6 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-500/15 text-xs font-bold text-gold-300">{i + 1}</span>
                <div>
                  <p className="font-medium text-white">{s.title}</p>
                  <p className="text-sm text-ink-400">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <div className="space-y-6">
          <Panel title="Storage">
            {error ? (
              <p className="text-sm text-ink-400">{error}</p>
            ) : (
              <>
                {s.perFile ? (
                  <>
                    <p className="text-2xl font-bold text-white">
                      {fmt(limit)} <span className="text-sm font-normal text-ink-400">max per film</span>
                    </p>
                    <p className="mt-1 text-xs text-ink-400">
                      {s.provider} {s.plan} plan · {fmt(used)} stored · {s.credits ? `${s.credits.used.toFixed(1)} of ${s.credits.limit} monthly credits used (storage + streaming)` : ""}
                    </p>
                  </>
                ) : (
                  <p className={cn("text-2xl font-bold", full ? "text-ruby-500" : "text-white")}>
                    {fmt(Math.max(0, limit - used))} <span className="text-sm font-normal text-ink-400">free of {fmt(limit)}</span>
                  </p>
                )}
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className={cn("h-full rounded-full", full ? "bg-ruby-500" : pct > 80 ? "bg-gold-500" : "bg-mint-500")} style={{ width: `${pct}%` }} />
                </div>
                {full && (
                  <p className="mt-3 text-sm text-ruby-500">
                    Almost no space left. <Link href="/admin/video-assets" className="underline">Delete unused files</Link> first.
                  </p>
                )}
              </>
            )}
          </Panel>

          <Panel title="Good to know">
            <ul className="space-y-2.5 text-sm text-ink-300">
              <li>Compressing happens on this computer — use Chrome or Edge, keep the tab open. A 2-hour film takes roughly 10–30 minutes.</li>
              <li>Smaller files mean softer pictures: the panel shows the resolution and quality before you start, and lets you preview the result.</li>
              <li>H.264 plays on every device. H.265 looks sharper at the same size but some older devices can&apos;t play it.</li>
              <li>Only upload films CINEFLIX has the rights to stream — own productions, licensed films, or verified public domain / Creative Commons.</li>
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
