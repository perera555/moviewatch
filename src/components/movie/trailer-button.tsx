"use client";

import { useEffect, useState } from "react";
import { PlayIcon } from "@/components/ui/icons";

/** "Watch trailer" — plays the official YouTube trailer in a full-screen overlay. */
export function TrailerButton({ youtubeKey, title }: { youtubeKey: string; title: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-13 items-center gap-2 rounded-full bg-white/10 px-6 text-base font-semibold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20"
      >
        <PlayIcon className="size-5" /> Watch trailer
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} trailer`}
          className="fixed inset-0 z-[60] grid place-items-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close trailer"
              className="absolute -top-11 right-0 rounded-full px-3 py-1 text-sm text-ink-300 hover:bg-white/10 hover:text-white"
            >
              Close ✕
            </button>
            <div className="aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeKey)}?autoplay=1&rel=0&modestbranding=1`}
                title={`${title} — official trailer`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="size-full"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
