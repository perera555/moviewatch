"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { CheckIcon, DevicesIcon } from "@/components/ui/icons";
import { downloadTitle, downloads, removeDownload, subscribeDownloads } from "@/lib/offline";
import type { SavedTitle } from "@/lib/watchlist-store";

/** Registers the service worker once, in production builds. */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);
  return null;
}

/** Shows a banner when the device goes offline. */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    (cb) => {
      window.addEventListener("online", cb);
      window.addEventListener("offline", cb);
      return () => {
        window.removeEventListener("online", cb);
        window.removeEventListener("offline", cb);
      };
    },
    () => navigator.onLine,
    () => true,
  );
  if (online) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-4 z-[60] mx-auto w-fit rounded-full bg-ink-800 px-5 py-2.5 text-sm text-white shadow-2xl ring-1 ring-gold-500/40">
      You&apos;re offline — <a href="/offline" className="font-semibold text-gold-300 underline">watch your downloads</a>
    </div>
  );
}

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Install button: native prompt on Windows/Android/ChromeOS/macOS Chrome & Edge, help link elsewhere. */
export function InstallButton({ className }: { className?: string }) {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  if (prompt) {
    return (
      <Button
        size="sm"
        variant="outline"
        className={className}
        onClick={async () => {
          await prompt.prompt();
          await prompt.userChoice;
          setPrompt(null);
        }}
      >
        <DevicesIcon className="size-4" /> Install app
      </Button>
    );
  }

  return (
    <a href="/install" className={className ?? "text-sm text-ink-300 hover:text-gold-300"}>
      Get the app
    </a>
  );
}

const DownloadIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
    <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
  </svg>
);

/** Download-for-offline button for titles whose licence permits downloads. */
export function DownloadButton({ title, mediaUrls }: { title: SavedTitle; mediaUrls?: string[] }) {
  const saved = useSyncExternalStore(subscribeDownloads, () => downloads.has(title.id), () => false);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setState("busy");
    setError(null);
    const res = saved ? (await removeDownload(title.id), { ok: true }) : await downloadTitle(title, mediaUrls);
    if (!res.ok) {
      setError("error" in res && res.error ? res.error : "Download failed");
      setState("error");
    } else setState("idle");
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <Button variant="secondary" size="lg" onClick={onClick} disabled={state === "busy"}>
        {saved ? <CheckIcon className="size-5 text-mint-500" /> : <DownloadIcon />}
        {state === "busy" ? "Saving…" : saved ? "Downloaded" : "Download"}
      </Button>
      {error && <span className="max-w-xs text-xs text-ruby-500">{error}</span>}
    </span>
  );
}
