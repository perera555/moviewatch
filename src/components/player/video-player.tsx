"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  MaximizeIcon,
  PauseIcon,
  PlayIcon,
  SettingsIcon,
  SubtitlesIcon,
  VolumeIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { progress, type SavedTitle } from "@/lib/watchlist-store";

/**
 * CINEFLIX player (blueprint §6): play/pause, seek, volume, fullscreen, speed,
 * subtitles menu and resume. When `src` is null (no streaming provider token
 * yet) it runs in preview mode on a simulated timeline so the UI, progress
 * saving and Continue Watching can be exercised end to end.
 */

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export interface SubtitleTrack {
  /** BCP-47 code, e.g. "si", "ta", "hi", "en" */
  lang: string;
  label: string;
  /** WebVTT file URL. Omitted in preview mode. */
  src?: string;
}

const SUBS_PREF = "cineflix:subtitles";

/** Demo caption lines shown in preview mode so automatic selection is visible. */
const PREVIEW_CAPTION: Record<string, string> = {
  en: "Subtitles turn on automatically in your language.",
  si: "උපසිරැසි ඔබේ භාෂාවෙන් ස්වයංක්‍රීයව සක්‍රිය වේ.",
  ta: "வசனங்கள் உங்கள் மொழியில் தானாக இயங்கும்.",
  hi: "उपशीर्षक आपकी भाषा में अपने आप चालू हो जाते हैं।",
};

/**
 * Pick a subtitle track automatically: the viewer's saved choice first, then
 * the first device language that has a track. Returns "off" if nothing matches
 * or the viewer previously turned subtitles off.
 */
function autoSelectSubtitles(tracks: SubtitleTrack[], audioLang: string): string {
  const saved = localStorage.getItem(SUBS_PREF);
  if (saved === "off") return "off";
  if (saved && tracks.some((t) => t.lang === saved)) return saved;
  for (const pref of navigator.languages ?? [navigator.language]) {
    const code = pref.toLowerCase().split("-")[0];
    // Same language as the audio — subtitles are not needed by default.
    if (code === audioLang) return "off";
    if (tracks.some((t) => t.lang === code)) return code;
  }
  return "off";
}

function fmt(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return h ? `${h}:${m.toString().padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

type FsDoc = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function VideoPlayer({
  src,
  title,
  subtitle,
  durationHint,
  backHref,
  tracks = [],
  audioLang = "en",
}: {
  src: string | null;
  title: SavedTitle;
  subtitle?: string;
  durationHint: number; // seconds
  backHref: string;
  tracks?: SubtitleTrack[];
  audioLang?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(durationHint);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [showUi, setShowUi] = useState(true);
  const [menu, setMenu] = useState<null | "settings" | "subs">(null);
  const [subs, setSubs] = useState("off");
  const [subsToast, setSubsToast] = useState<string | null>(null);
  const [resumed, setResumed] = useState(false);
  const timeRef = useRef(time);
  timeRef.current = time;

  // Automatic subtitle selection on load
  const trackKey = tracks.map((t) => `${t.lang}:${t.label}`).join("|");
  useEffect(() => {
    const list = trackKey ? trackKey.split("|").map((s) => ({ lang: s.split(":")[0], label: s.split(":")[1] })) : [];
    const pick = autoSelectSubtitles(list, audioLang);
    setSubs(pick);
    if (pick !== "off") {
      setSubsToast(list.find((t) => t.lang === pick)?.label ?? pick);
      const t = setTimeout(() => setSubsToast(null), 4000);
      return () => clearTimeout(t);
    }
  }, [trackKey, audioLang]);

  // Show the selected track on the real <video>
  useEffect(() => {
    const list = video.current?.textTracks;
    if (!list) return;
    for (const track of Array.from(list)) {
      track.mode = track.language === subs ? "showing" : "disabled";
    }
  }, [subs, src]);

  function chooseSubs(lang: string) {
    setSubs(lang);
    localStorage.setItem(SUBS_PREF, lang);
  }

  // Resume from saved progress
  useEffect(() => {
    const saved = progress.get(title.id);
    if (saved && saved.seconds > 5 && saved.seconds < saved.duration - 10) {
      setTime(saved.seconds);
      if (video.current) video.current.currentTime = saved.seconds;
      setResumed(true);
      const t = setTimeout(() => setResumed(false), 4000);
      return () => clearTimeout(t);
    }
  }, [title.id]);

  // Preview-mode clock
  useEffect(() => {
    if (src || !playing) return;
    const id = setInterval(() => {
      setTime((t) => {
        const next = Math.min(t + 0.25 * speed, duration);
        if (next >= duration) setPlaying(false);
        return next;
      });
    }, 250);
    return () => clearInterval(id);
  }, [src, playing, speed, duration]);

  // Save progress every few seconds while playing, and on pause
  useEffect(() => {
    if (!playing) {
      if (time > 0) progress.save({ title, seconds: time, duration, updatedAt: Date.now() });
      return;
    }
    const id = setInterval(() => {
      progress.save({ title, seconds: timeRef.current, duration, updatedAt: Date.now() });
    }, 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const togglePlay = useCallback(() => {
    const v = video.current;
    if (v && src) {
      if (v.paused) void v.play();
      else v.pause();
    } else {
      setPlaying((p) => !p);
    }
  }, [src]);

  const seek = useCallback(
    (to: number) => {
      const t = Math.max(0, Math.min(to, duration));
      setTime(t);
      if (video.current && src) video.current.currentTime = t;
    },
    [duration, src],
  );

  // ── Fullscreen ──────────────────────────────────────────────
  const toggleFullscreen = useCallback(() => {
    const doc = document as FsDoc;
    const el = wrap.current as FsEl | null;
    if (!el) return;
    const active = doc.fullscreenElement ?? doc.webkitFullscreenElement;
    if (active) {
      if (doc.exitFullscreen) void doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
      return;
    }
    if (el.requestFullscreen) {
      void el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    } else {
      // iOS Safari only allows fullscreen on the <video> element itself
      (video.current as IosVideo | null)?.webkitEnterFullscreen?.();
    }
  }, []);

  useEffect(() => {
    const onChange = () => {
      const doc = document as FsDoc;
      setFullscreen(Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement));
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  // ── Auto-hide controls ──────────────────────────────────────
  const poke = useCallback(() => {
    setShowUi(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowUi(false), 3000);
  }, []);
  useEffect(() => () => clearTimeout(hideTimer.current), []);
  const uiVisible = showUi || !playing || menu !== null;

  // ── Keyboard shortcuts ──────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlay();
          break;
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
        case "arrowright":
        case "l":
          seek(timeRef.current + 10);
          break;
        case "arrowleft":
        case "j":
          seek(timeRef.current - 10);
          break;
        case "m":
          setVolume((v) => (v > 0 ? 0 : 1));
          break;
        default:
          return;
      }
      poke();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, toggleFullscreen, seek, poke]);

  useEffect(() => {
    if (!video.current) return;
    video.current.volume = volume;
    video.current.playbackRate = speed;
  }, [volume, speed]);

  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div
      ref={wrap}
      onMouseMove={poke}
      onTouchStart={poke}
      className={cn(
        "relative h-dvh w-full overflow-hidden bg-black select-none",
        !uiVisible && "cursor-none",
      )}
    >
      {src ? (
        <video
          ref={video}
          src={src}
          playsInline
          className="absolute inset-0 size-full object-contain"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || durationHint)}
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
          crossOrigin="anonymous"
        >
          {tracks.filter((t) => t.src).map((t) => (
            <track key={t.lang} kind="subtitles" srcLang={t.lang} label={t.label} src={t.src} default={t.lang === subs} />
          ))}
        </video>
      ) : (
        <div
          className="absolute inset-0"
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
          style={{
            background: `radial-gradient(80% 60% at 70% 30%, ${title.palette[1]}55, transparent 60%), linear-gradient(160deg, ${title.palette[0]}, #000 80%)`,
          }}
        >
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p className={cn("font-display text-[12vw] leading-none tracking-wide text-white/10 transition-all duration-700 sm:text-[9vw]", playing && "scale-105 text-white/15")}>
                {title.title}
              </p>
              <p className="mt-2 text-xs tracking-[0.3em] text-white/40 uppercase">
                Preview mode · licensed stream loads here once the video provider is connected
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Preview-mode captions */}
      {!src && subs !== "off" && playing && (
        <p
          className={cn(
            "pointer-events-none absolute left-1/2 max-w-[90%] -translate-x-1/2 rounded-lg bg-black/75 px-4 py-2 text-center text-lg text-white transition-all sm:text-2xl",
            uiVisible ? "bottom-36" : "bottom-14",
          )}
        >
          {PREVIEW_CAPTION[subs] ?? PREVIEW_CAPTION.en}
        </p>
      )}

      {/* Toasts */}
      {(resumed || subsToast) && (
        <div className="absolute top-24 left-1/2 flex -translate-x-1/2 animate-fade-up flex-col items-center gap-2">
          {resumed && (
            <span className="rounded-full bg-black/70 px-5 py-2 text-sm text-white ring-1 ring-white/10 backdrop-blur">
              Resuming from {fmt(time)}
            </span>
          )}
          {subsToast && (
            <span className="rounded-full bg-black/70 px-5 py-2 text-sm text-white ring-1 ring-gold-500/30 backdrop-blur">
              Subtitles: <span className="text-gold-300">{subsToast}</span> (auto)
            </span>
          )}
        </div>
      )}

      {/* Big centre play button */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play"
          className="absolute inset-0 m-auto grid size-20 place-items-center rounded-full bg-gold-500 text-ink-950 shadow-[0_0_60px_rgb(212_162_76/0.5)] transition hover:scale-105 sm:size-24"
        >
          <PlayIcon className="ml-1 size-9" />
        </button>
      )}

      {/* Top bar */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 flex items-center gap-4 bg-gradient-to-b from-black/80 to-transparent px-4 pt-4 pb-12 transition-opacity duration-300 sm:px-8",
          uiVisible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <Link href={backHref} aria-label="Back" className="grid size-10 place-items-center rounded-full text-white hover:bg-white/10">
          <ChevronLeft className="size-6" />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-white">{title.title}</p>
          {subtitle && <p className="truncate text-sm text-ink-300">{subtitle}</p>}
        </div>
      </div>

      {/* Bottom controls */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pt-16 pb-4 transition-opacity duration-300 sm:px-8 sm:pb-6",
          uiVisible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        {/* Seek bar */}
        <div className="group relative flex h-5 items-center">
          <div className="h-1 w-full rounded-full bg-white/20 transition-all group-hover:h-1.5">
            <div className="h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
          </div>
          <div
            className="pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full bg-gold-400 opacity-0 shadow transition group-hover:opacity-100"
            style={{ left: `${pct}%` }}
          />
          <input
            type="range"
            min={0}
            max={duration}
            step={1}
            value={time}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek"
            className="absolute inset-0 w-full cursor-pointer opacity-0"
          />
        </div>

        <div className="mt-2 flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10">
            {playing ? <PauseIcon className="size-6" /> : <PlayIcon className="size-6" />}
          </button>
          <button type="button" onClick={() => seek(time - 10)} aria-label="Back 10 seconds" className="hidden h-11 rounded-full px-2 text-sm font-semibold text-white hover:bg-white/10 sm:block">
            −10
          </button>
          <button type="button" onClick={() => seek(time + 10)} aria-label="Forward 10 seconds" className="hidden h-11 rounded-full px-2 text-sm font-semibold text-white hover:bg-white/10 sm:block">
            +10
          </button>

          <div className="group/vol flex items-center">
            <button type="button" onClick={() => setVolume((v) => (v > 0 ? 0 : 1))} aria-label={volume ? "Mute" : "Unmute"} className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10">
              <VolumeIcon className={cn("size-6", volume === 0 && "opacity-40")} />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="hidden w-0 accent-gold-500 transition-all group-hover/vol:w-24 sm:block"
            />
          </div>

          <span className="ml-2 text-sm text-ink-100 tabular-nums">
            {fmt(time)} <span className="text-ink-400">/ {fmt(duration)}</span>
          </span>

          <div className="relative ml-auto flex items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => setMenu(menu === "subs" ? null : "subs")} aria-label="Subtitles" className={cn("grid size-11 place-items-center rounded-full text-white hover:bg-white/10", subs !== "off" && "text-gold-400")}>
              <SubtitlesIcon className="size-6" />
            </button>
            <button type="button" onClick={() => setMenu(menu === "settings" ? null : "settings")} aria-label="Playback speed" className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10">
              <SettingsIcon className="size-6" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              title={fullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
              className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10"
            >
              <MaximizeIcon className={cn("size-6 transition", fullscreen && "scale-90 text-gold-400")} />
            </button>

            {menu && (
              <div className="absolute right-0 bottom-14 w-52 overflow-hidden rounded-2xl bg-ink-900/95 py-2 text-sm ring-1 ring-white/10 backdrop-blur-xl">
                <p className="px-4 pt-1 pb-2 text-xs font-semibold tracking-wider text-ink-400 uppercase">
                  {menu === "subs" ? "Subtitles" : "Playback speed"}
                </p>
                {(menu === "subs"
                  ? [{ value: "off", label: "Off" }, ...tracks.map((t) => ({ value: t.lang, label: t.label }))]
                  : SPEEDS.map((s) => ({ value: String(s), label: s === 1 ? "Normal" : `${s}×` }))
                ).map((opt) => {
                  const active = menu === "subs" ? subs === opt.value : speed === Number(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        if (menu === "subs") chooseSubs(opt.value);
                        else setSpeed(Number(opt.value));
                        setMenu(null);
                      }}
                      className={cn("flex w-full items-center justify-between px-4 py-2 text-left hover:bg-white/5", active ? "text-gold-300" : "text-ink-100")}
                    >
                      {opt.label}
                      {active && <span>✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
