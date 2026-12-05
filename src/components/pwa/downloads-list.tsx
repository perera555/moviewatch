"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { PlayIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/primitives";
import { buttonClasses } from "@/components/ui/button";
import { downloads, removeDownload, storageEstimate, subscribeDownloads, type Download } from "@/lib/offline";

const EMPTY: Download[] = [];
let cache: { raw: string; list: Download[] } = { raw: "", list: EMPTY };
function snapshot() {
  const raw = localStorage.getItem("cineflix:downloads") ?? "";
  if (raw !== cache.raw) cache = { raw, list: downloads.all() };
  return cache.list;
}

export function DownloadsList() {
  const list = useSyncExternalStore(subscribeDownloads, snapshot, () => EMPTY);
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);

  useEffect(() => {
    void storageEstimate().then(setStorage);
  }, [list]);

  if (!list.length) {
    return (
      <EmptyState
        title="No downloads yet"
        description="Tap Download on any title that allows it, and watch it here with no internet connection."
        action={<Link href="/movies" className={buttonClasses("primary", "md")}>Find something to download</Link>}
      />
    );
  }

  return (
    <div>
      {storage && storage.quota > 0 && (
        <div className="mb-6">
          <div className="flex justify-between text-xs text-ink-400">
            <span>Storage used on this device</span>
            <span>{(storage.usage / 1e6).toFixed(0)} MB of {(storage.quota / 1e9).toFixed(1)} GB</span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gold-500" style={{ width: `${Math.max(1, (storage.usage / storage.quota) * 100)}%` }} />
          </div>
        </div>
      )}
      <ul className="grid gap-3">
        {list.map(({ title, savedAt }) => (
          <li key={title.id} className="flex items-center gap-4 rounded-2xl bg-ink-800/60 p-3 ring-1 ring-white/5">
            <div
              className="aspect-video w-32 shrink-0 rounded-xl"
              style={{ background: `linear-gradient(135deg, ${title.palette[0]}, ${title.palette[1]})` }}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-white">{title.title}</p>
              <p className="text-xs text-ink-400">
                {title.language} · Saved {new Date(savedAt).toLocaleDateString()}
              </p>
            </div>
            <Link href={`/watch/${title.id}`} className={buttonClasses("primary", "sm")}>
              <PlayIcon className="size-4" /> Play
            </Link>
            <button
              type="button"
              onClick={() => void removeDownload(title.id)}
              className="rounded-full px-3 py-2 text-sm text-ink-400 hover:bg-white/5 hover:text-ruby-500"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
