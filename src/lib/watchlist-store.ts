"use client";

/**
 * Browser-side watchlist + progress store. Used until accounts and the
 * Watchlist / WatchProgress tables are connected (roadmap phase 5).
 */

export interface SavedTitle {
  id: string;
  slug: string;
  kind: "movie" | "series";
  title: string;
  year: number;
  language: string;
  genres: string[];
  score: number;
  palette: [string, string];
  posterUrl?: string;
  availability: string;
  tier: string;
  tagline: string;
  synopsis: string;
  rating: string;
  country: string;
  cast: string[];
  director: string;
}

const WATCHLIST = "cineflix:watchlist";
const PROGRESS = "cineflix:progress";
const EVENT = "cineflix:store";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(localStorage.getItem(key) ?? "") as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

export const watchlist = {
  all: () => read<SavedTitle[]>(WATCHLIST, []),
  has: (id: string) => watchlist.all().some((t) => t.id === id),
  toggle(t: SavedTitle) {
    const list = watchlist.all();
    write(WATCHLIST, list.some((x) => x.id === t.id) ? list.filter((x) => x.id !== t.id) : [t, ...list]);
  },
  remove: (id: string) => write(WATCHLIST, watchlist.all().filter((x) => x.id !== id)),
};

export interface Progress {
  title: SavedTitle;
  seconds: number;
  duration: number;
  updatedAt: number;
}

export const progress = {
  all: () => Object.values(read<Record<string, Progress>>(PROGRESS, {})).sort((a, b) => b.updatedAt - a.updatedAt),
  get: (id: string) => read<Record<string, Progress>>(PROGRESS, {})[id],
  save(p: Progress) {
    const map = read<Record<string, Progress>>(PROGRESS, {});
    map[p.title.id] = p;
    write(PROGRESS, map);
  },
  clear: () => write(PROGRESS, {}),
};

export function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
