"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { buttonClasses } from "@/components/ui/button";
import { PlayIcon, PlusIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/primitives";
import { titleHref } from "@/lib/utils";
import { progress, subscribe, watchlist, type Progress, type SavedTitle } from "@/lib/watchlist-store";

// Snapshot caches so useSyncExternalStore gets stable references.
function cached<T>(key: string, read: () => T, empty: T) {
  let raw: string | null = null;
  let value = empty;
  return () => {
    const next = localStorage.getItem(key);
    if (next !== raw) {
      raw = next;
      value = read();
    }
    return value;
  };
}
const EMPTY_T: SavedTitle[] = [];
const EMPTY_P: Progress[] = [];
const watchlistSnap = cached("cineflix:watchlist", watchlist.all, EMPTY_T);
const progressSnap = cached("cineflix:progress", progress.all, EMPTY_P);

function Poster({ t }: { t: SavedTitle }) {
  return (
    <div className="relative aspect-[2/3] overflow-hidden rounded-xl ring-1 ring-white/5">
      {t.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={t.posterUrl} alt={t.title} className="size-full object-cover" loading="lazy" />
      ) : (
        <div className="grain absolute inset-0" style={{ background: `radial-gradient(120% 80% at 80% 10%, ${t.palette[1]}cc, transparent 55%), linear-gradient(160deg, ${t.palette[0]}, #07070a 85%)` }}>
          <p className="absolute bottom-3 left-3 font-display text-2xl leading-none text-white">{t.title}</p>
        </div>
      )}
    </div>
  );
}

export function WatchlistGrid() {
  const list = useSyncExternalStore(subscribe, watchlistSnap, () => EMPTY_T);
  if (!list.length)
    return (
      <EmptyState
        icon={<PlusIcon />}
        title="Your watchlist is empty"
        description="Tap “Watchlist” on any title to save it here."
        action={<Link href="/movies" className={buttonClasses("primary", "md")}>Browse movies</Link>}
      />
    );
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {list.map((t) => (
        <div key={t.id} className="group">
          <Link href={titleHref(t)}><Poster t={t} /></Link>
          <div className="mt-2 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{t.title}</p>
              <p className="text-xs text-ink-400">{t.year} · {t.language}</p>
            </div>
            <button type="button" onClick={() => watchlist.remove(t.id)} className="text-xs text-ink-400 hover:text-ruby-500">Remove</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ContinueWatching({ history = false }: { history?: boolean }) {
  const items = useSyncExternalStore(subscribe, progressSnap, () => EMPTY_P);
  const list = history ? items : items.filter((p) => p.seconds < p.duration - 30);
  if (!list.length)
    return (
      <EmptyState
        icon={<PlayIcon />}
        title={history ? "No viewing history yet" : "Nothing in progress"}
        description="Start watching something and it will show up here so you can pick up where you left off."
        action={<Link href="/" className={buttonClasses("primary", "md")}>Find something to watch</Link>}
      />
    );
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => {
          const pct = Math.min(100, (p.seconds / p.duration) * 100);
          return (
            <li key={p.title.id}>
              <Link href={`/watch/${p.title.id}`} className="group block overflow-hidden rounded-2xl bg-ink-800/60 ring-1 ring-white/5 transition hover:ring-gold-500/40">
                <div className="relative aspect-video" style={{ background: `radial-gradient(100% 80% at 80% 20%, ${p.title.palette[1]}aa, transparent 60%), linear-gradient(160deg, ${p.title.palette[0]}, #07070a)` }}>
                  <p className="absolute bottom-3 left-4 font-display text-3xl text-white">{p.title.title}</p>
                  <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-gold-500 text-ink-950 opacity-0 transition group-hover:opacity-100">
                    <PlayIcon className="ml-0.5 size-5" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                    <div className="h-full bg-gold-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="flex justify-between px-4 py-3 text-xs text-ink-400">
                  <span>{pct >= 99 ? "Watched" : `${Math.round(pct)}% watched`}</span>
                  <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {history && (
        <button type="button" onClick={() => progress.clear()} className="mt-6 text-sm text-ink-400 hover:text-ruby-500">
          Clear viewing history
        </button>
      )}
    </>
  );
}
