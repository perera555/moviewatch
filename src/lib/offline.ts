"use client";

import type { SavedTitle } from "@/lib/watchlist-store";

/**
 * Offline downloads. Files are stored by the service worker in Cache Storage
 * ("cineflix-downloads"); this module keeps the list of downloaded titles.
 * Only titles whose licence permits downloads may be saved (blueprint §11).
 */

const KEY = "cineflix:downloads";
const EVENT = "cineflix:downloads";

export interface Download {
  title: SavedTitle;
  urls: string[];
  savedAt: number;
}

export const downloads = {
  all(): Download[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Download[];
    } catch {
      return [];
    }
  },
  has: (id: string) => downloads.all().some((d) => d.title.id === id),
};

function save(list: Download[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeDownloads(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

async function postToWorker(message: object): Promise<{ ok: boolean; error?: string }> {
  if (!("serviceWorker" in navigator)) return { ok: false, error: "Offline downloads are not supported in this browser." };
  const reg = await navigator.serviceWorker.ready;
  if (!reg.active) return { ok: false, error: "Offline support is still starting. Try again in a moment." };
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = (e) => resolve(e.data);
    reg.active!.postMessage(message, [channel.port2]);
  });
}

export async function downloadTitle(title: SavedTitle, mediaUrls: string[] = []) {
  // The watch page and the title page are cached alongside any media files.
  const pageUrls = [`/watch/${title.id}`, title.kind === "movie" ? `/movie/${title.slug}` : `/series/${title.slug}`];
  const urls = [...pageUrls, ...mediaUrls];
  const res = await postToWorker({ type: "download", id: title.id, urls });
  if (res.ok) save([{ title, urls, savedAt: Date.now() }, ...downloads.all().filter((d) => d.title.id !== title.id)]);
  return res;
}

export async function removeDownload(id: string) {
  const entry = downloads.all().find((d) => d.title.id === id);
  if (entry) await postToWorker({ type: "remove", id, urls: entry.urls });
  save(downloads.all().filter((d) => d.title.id !== id));
}

export async function storageEstimate() {
  if (!navigator.storage?.estimate) return null;
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  return { usage, quota };
}
