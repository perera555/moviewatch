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
 * CINEFLIX player (blueprint §6).
 * Real video: play/pause, seek with hover preview time, buffered bar, ±10s,
 * double-tap skip on touch, volume, speed, picture-in-picture, fullscreen
 * (button / double-click / F, and automatically on first Play), Fill screen
 * zoom (Z), auto-selected subtitles, resume, error recovery.
 * When `src` is null (no provider asset yet) it runs a simulated preview timeline.
 */

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SUBS_PREF = "cineflix:subtitles";
const VOL_PREF = "cineflix:volume";
const FILL_PREF = "cineflix:fill";
const AUTO_FS_PREF = "cineflix:auto-fullscreen";

export interface SubtitleTrack {
  /** BCP-47 code, e.g. "si", "ta", "hi", "en" */
  lang: string;
  label: string;
  /** WebVTT file URL. Omitted in preview mode. */
  src?: string;
}

const PREVIEW_CAPTION: Record<string, string> = {
  en: "Subtitles turn on automatically in your language.",
  si: "උපසිරැසි ඔබේ භාෂාවෙන් ස්වයංක්‍රීයව සක්‍රිය වේ.",
  ta: "வசனங்கள் உங்கள் மொழியில் தானாக இயங்கும்.",
  hi: "उपशीर्षक आपकी भाषा में अपने आप चालू हो जाते हैं।",
};

/** Saved choice first, then the first device language with a track; same-as-audio → off. */
function autoSelectSubtitles(tracks: { lang: string }[], audioLang: string): string {
  const saved = localStorage.getItem(SUBS_PREF);
  if (saved === "off") return "off";
  if (saved && tracks.some((t) => t.lang === saved)) return saved;
  for (const pref of navigator.languages ?? [navigator.language]) {
    const code = pref.toLowerCase().split("-")[0];
    if (code === audioLang) return "off";
    if (tracks.some((t) => t.lang === code)) return code;
  }
  return "off";
}

function fmt(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return h ? `${h}:${m.toString().padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

type FsDoc = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const ICON_BTN = "grid size-11 place-items-center rounded-full text-white transition hover:bg-white/15 active:scale-90";

export function VideoPlayer({
  src,
  title,
  subtitle,
  durationHint,
  backHref,
  tracks = [],
  audioLang = "en",
  poster,
  credit,
}: {
  src: string | null;
  title: SavedTitle;
  subtitle?: string;
  durationHint: number;
  backHref: string;
  tracks?: SubtitleTrack[];
  audioLang?: string;
  poster?: string;
  credit?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTap = useRef<{ t: number; x: number }>({ t: 0, x: 0 });

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(durationHint);
  const [buffered, setBuffered] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  /** Zoom the picture to fill the screen (crops the edges) instead of fitting it with black bars. */
  const [fill, setFill] = useState(false);
  /** Go full screen automatically the first time Play is pressed. */
  const [autoFs, setAutoFs] = useState(true);
  const [pipSupported, setPipSupported] = useState(false);
  const [showUi, setShowUi] = useState(true);
  const [menu, setMenu] = useState<null | "settings" | "subs">(null);
  const [subs, setSubs] = useState("off");
  const [toast, setToast] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ key: number; label: string } | null>(null);
  const [hover, setHover] = useState<{ x: number; t: number } | null>(null);

  const timeRef = useRef(time);
  timeRef.current = time;

  const showToast = useCallback((text: string) => {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);
  const showFlash = (label: string) => setFlash({ key: Date.now(), label });

  // ── Restore volume, resume position, auto subtitles ─────────
  useEffect(() => {
    const v = Number(localStorage.getItem(VOL_PREF));
    if (localStorage.getItem(VOL_PREF) !== null && Number.isFinite(v)) setVolume(Math.min(1, Math.max(0, v)));
    setPipSupported(Boolean(document.pictureInPictureEnabled));
    setFill(localStorage.getItem(FILL_PREF) === "1");
    setAutoFs(localStorage.getItem(AUTO_FS_PREF) !== "0");

    const saved = progress.get(title.id);
    if (saved && saved.seconds > 5 && saved.seconds < saved.duration - 10) {
      setTime(saved.seconds);
      if (video.current) video.current.currentTime = saved.seconds;
      showToast(`Resuming from ${fmt(saved.seconds)}`);
    }
  }, [title.id, showToast]);

  const trackKey = tracks.map((t) => `${t.lang}:${t.label}`).join("|");
  useEffect(() => {
    const list = trackKey ? trackKey.split("|").map((s) => ({ lang: s.split(":")[0], label: s.split(":").slice(1).join(":") })) : [];
    const pick = autoSelectSubtitles(list, audioLang);
    setSubs(pick);
    if (pick !== "off") showToast(`Subtitles: ${list.find((t) => t.lang === pick)?.label ?? pick} (auto)`);
  }, [trackKey, audioLang, showToast]);

  useEffect(() => {
    const list = video.current?.textTracks;
    if (!list) return;
    for (const track of Array.from(list)) track.mode = track.language === subs ? "showing" : "disabled";
  }, [subs, src]);

  function chooseSubs(lang: string) {
    setSubs(lang);
    localStorage.setItem(SUBS_PREF, lang);
  }

  // ── Preview-mode clock ──────────────────────────────────────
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

  // ── Save progress ───────────────────────────────────────────
  useEffect(() => {
    if (!playing) {
      if (timeRef.current > 0) progress.save({ title, seconds: timeRef.current, duration, updatedAt: Date.now() });
      return;
    }
    const id = setInterval(() => progress.save({ title, seconds: timeRef.current, duration, updatedAt: Date.now() }), 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  // ── Core controls ───────────────────────────────────────────
  const enterFullscreen = useCallback(() => {
    const el = wrap.current as FsEl | null;
    if (!el) return;
    const landscape = () => {
      // Phones: turn the picture sideways to use the whole screen (ignored where unsupported).
      const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
      o?.lock?.("landscape").catch(() => {});
    };
    if (el.requestFullscreen) void el.requestFullscreen({ navigationUI: "hide" }).then(landscape).catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else (video.current as IosVideo | null)?.webkitEnterFullscreen?.(); // iPhone Safari
  }, []);

  const togglePlay = useCallback(() => {
    const v = video.current;
    if (!started && autoFs) {
      const doc = document as FsDoc;
      if (!(doc.fullscreenElement ?? doc.webkitFullscreenElement) && !/iPhone|iPod/.test(navigator.userAgent)) enterFullscreen();
    }
    setStarted(true);
    if (v && src) {
      if (v.paused) {
        v.play().catch((err: DOMException) => {
          // AbortError = play interrupted by a pause/seek/load; NotAllowedError = autoplay policy.
          // Neither is a broken video — only a genuinely unsupported source is.
          if (err?.name === "NotSupportedError") setError(true);
        });
      } else v.pause();
    } else {
      setPlaying((p) => !p);
    }
  }, [src, started, autoFs, enterFullscreen]);

  const seek = useCallback(
    (to: number) => {
      const t = Math.max(0, Math.min(to, duration || 0));
      setTime(t);
      if (video.current && src) video.current.currentTime = t;
    },
    [duration, src],
  );

  const skip = useCallback(
    (delta: number) => {
      seek(timeRef.current + delta);
      showFlash(delta > 0 ? `+${delta}s` : `${delta}s`);
    },
    [seek],
  );

  const toggleFullscreen = useCallback(() => {
    const doc = document as FsDoc;
    if (doc.fullscreenElement ?? doc.webkitFullscreenElement) {
      if (doc.exitFullscreen) void doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
      return;
    }
    enterFullscreen();
  }, [enterFullscreen]);

  const toggleFill = useCallback(() => {
    setFill((f) => {
      localStorage.setItem(FILL_PREF, f ? "0" : "1");
      return !f;
    });
  }, []);

  function chooseAutoFs(on: boolean) {
    setAutoFs(on);
    localStorage.setItem(AUTO_FS_PREF, on ? "1" : "0");
  }

  const togglePip = useCallback(async () => {
    const v = video.current;
    if (!v || !src) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch {
      /* not allowed in this context */
    }
  }, [src]);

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
  const uiVisible = showUi || !playing || menu !== null || error;

  // ── Keyboard ────────────────────────────────────────────────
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
        case "z":
          e.preventDefault();
          toggleFill();
          break;
        case "arrowright":
        case "l":
          skip(10);
          break;
        case "arrowleft":
        case "j":
          skip(-10);
          break;
        case "arrowup":
          e.preventDefault();
          setVolume((v) => Math.min(1, v + 0.1));
          break;
        case "arrowdown":
          e.preventDefault();
          setVolume((v) => Math.max(0, v - 0.1));
          break;
        case "m":
          setVolume((v) => (v > 0 ? 0 : 1));
          break;
        case "c":
          if (tracks.length) chooseSubs(subs === "off" ? tracks[0].lang : "off");
          break;
        case "p":
          void togglePip();
          break;
        default:
          return;
      }
      poke();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [togglePlay, toggleFullscreen, toggleFill, skip, poke, togglePip, tracks, subs]);

  useEffect(() => {
    if (video.current) {
      video.current.volume = volume;
      video.current.muted = volume === 0;
      video.current.playbackRate = speed;
    }
    localStorage.setItem(VOL_PREF, String(volume));
  }, [volume, speed]);

  // ── Surface clicks: single = play/pause, double = fullscreen, double-tap sides = skip ──
  function onSurfaceClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.detail === 2) {
      toggleFullscreen();
      return;
    }
    if (e.detail === 1) togglePlay();
  }

  function onTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    const x = e.changedTouches[0]?.clientX ?? 0;
    const width = e.currentTarget.clientWidth;
    const now = Date.now();
    if (now - lastTap.current.t < 300) {
      e.preventDefault();
      if (x < width * 0.35) skip(-10);
      else if (x > width * 0.65) skip(10);
      else toggleFullscreen();
      lastTap.current = { t: 0, x };
    } else {
      lastTap.current = { t: now, x };
    }
    poke();
  }

  // ── Seek bar hover ──────────────────────────────────────────
  function onBarMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = bar.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHover({ x: ratio * 100, t: ratio * duration });
  }

  const pct = duration ? (time / duration) * 100 : 0;
  const bufPct = duration ? (buffered / duration) * 100 : 0;
  const activeTrack = tracks.find((t) => t.lang === subs);

  return (
    <div
      ref={wrap}
      onMouseMove={poke}
      className={cn("relative h-dvh w-full overflow-hidden bg-black select-none", !uiVisible && "cursor-none")}
    >
      {/* ── Picture ── */}
      {src ? (
        <video
          ref={video}
          src={src}
          poster={poster}
          playsInline
          preload="metadata"
          className={cn("absolute inset-0 size-full transition-[object-fit]", fill ? "object-cover" : "object-contain")}
          onPlay={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => setWaiting(false)}
          onError={(e) => {
            // Only the media element's own error (not subtitle tracks) means the film can't load.
            if (e.currentTarget.error) {
              setError(true);
              setWaiting(false);
            }
          }}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onProgress={(e) => {
            const b = e.currentTarget.buffered;
            if (b.length) setBuffered(b.end(b.length - 1));
          }}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || durationHint);
            if (timeRef.current > 0) e.currentTarget.currentTime = timeRef.current;
          }}
        >
          {tracks.filter((t) => t.src).map((t) => (
            <track key={t.lang} kind="subtitles" srcLang={t.lang} label={t.label} src={t.src} />
          ))}
        </video>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(80% 60% at 70% 30%, ${title.palette[1]}55, transparent 60%), linear-gradient(160deg, ${title.palette[0]}, #000 80%)`,
          }}
        >
          <div className="absolute inset-0 grid place-items-center px-6 text-center">
            <div>
              <p className={cn("font-display text-[12vw] leading-none tracking-wide text-white/10 transition-all duration-700 sm:text-[9vw]", playing && "scale-105 text-white/15")}>
                {title.title}
              </p>
              <p className="mx-auto mt-3 max-w-lg text-xs tracking-[0.2em] text-white/50 uppercase">
                Preview mode — this title&apos;s licensed video hasn&apos;t been uploaded yet.
              </p>
              <Link href="/movie/sintel" className="mt-4 inline-block text-sm text-gold-300 underline hover:text-gold-200">
                Watch a full film now →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Click / tap surface */}
      <div className="absolute inset-0" onClick={onSurfaceClick} onTouchEnd={onTouchEnd} aria-hidden />

      {/* Preview-mode captions */}
      {!src && subs !== "off" && playing && (
        <p className={cn("pointer-events-none absolute left-1/2 max-w-[90%] -translate-x-1/2 rounded-lg bg-black/75 px-4 py-2 text-center text-lg text-white transition-all sm:text-2xl", uiVisible ? "bottom-36" : "bottom-14")}>
          {PREVIEW_CAPTION[subs] ?? PREVIEW_CAPTION.en}
        </p>
      )}

      {/* Buffering spinner */}
      {waiting && !error && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="size-16 animate-spin rounded-full border-4 border-white/15 border-t-gold-400" />
        </div>
      )}

      {/* Centre flash (play/pause/skip feedback) */}
      {flash && (
        <div key={flash.key} className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="animate-[ping_0.6s_ease-out_1] rounded-full bg-black/50 px-5 py-3 text-lg font-bold text-white">{flash.label}</span>
        </div>
      )}

      {/* Big play button before start / when paused */}
      {!playing && !waiting && !error && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play"
          className="absolute inset-0 m-auto grid size-20 place-items-center rounded-full bg-gold-500 text-ink-950 shadow-[0_0_80px_rgb(212_162_76/0.55)] transition hover:scale-110 sm:size-24"
        >
          <PlayIcon className="ml-1 size-9" />
        </button>
      )}

      {/* Error state */}
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-black/70 px-6 text-center">
          <div>
            <p className="text-xl font-semibold text-white">This video couldn&apos;t load</p>
            <p className="mt-2 text-sm text-ink-300">Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => {
                setError(false);
                video.current?.load();
                video.current?.play().catch((err: DOMException) => {
                  if (err?.name === "NotSupportedError") setError(true);
                });
              }}
              className="mt-5 rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-ink-950 hover:bg-gold-400"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 animate-fade-up rounded-full bg-black/75 px-5 py-2 text-sm text-white ring-1 ring-gold-500/30 backdrop-blur">
          {toast}
        </div>
      )}

      {/* ── Top bar ── */}
      <div className={cn("absolute inset-x-0 top-0 flex items-start gap-4 bg-gradient-to-b from-black/85 to-transparent px-4 pt-4 pb-16 transition-opacity duration-300 sm:px-8", uiVisible ? "opacity-100" : "pointer-events-none opacity-0")}>
        <Link href={backHref} aria-label="Back" className={ICON_BTN}>
          <ChevronLeft className="size-6" />
        </Link>
        <div className="min-w-0 pt-1">
          <p className="truncate text-lg font-semibold text-white sm:text-xl">{title.title}</p>
          {subtitle && <p className="truncate text-sm text-ink-300">{subtitle}</p>}
        </div>
      </div>

      {/* ── Bottom controls ── */}
      <div className={cn("absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-4 pt-20 pb-[max(1rem,env(safe-area-inset-bottom))] transition-opacity duration-300 sm:px-8 sm:pb-6", uiVisible ? "opacity-100" : "pointer-events-none opacity-0")}>
        {/* Seek bar */}
        <div
          ref={bar}
          className="group relative flex h-6 cursor-pointer items-center"
          onMouseMove={onBarMove}
          onMouseLeave={() => setHover(null)}
        >
          <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/20 transition-all group-hover:h-1.5">
            <div className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${bufPct}%` }} />
            <div className="absolute inset-y-0 left-0 bg-gold-500" style={{ width: `${pct}%` }} />
          </div>
          <div className="pointer-events-none absolute size-4 -translate-x-1/2 scale-0 rounded-full bg-gold-400 shadow-lg ring-4 ring-gold-500/30 transition group-hover:scale-100" style={{ left: `${pct}%` }} />
          {hover && (
            <span className="pointer-events-none absolute -top-8 -translate-x-1/2 rounded-md bg-ink-900/95 px-2 py-1 text-xs font-semibold text-white tabular-nums ring-1 ring-white/10" style={{ left: `${hover.x}%` }}>
              {fmt(hover.t)}
            </span>
          )}
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.5}
            value={time}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek"
            className="absolute inset-0 w-full cursor-pointer opacity-0"
          />
        </div>

        <div className="mt-1 flex items-center gap-0.5 sm:gap-1.5">
          <button type="button" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className={ICON_BTN}>
            {playing ? <PauseIcon className="size-6" /> : <PlayIcon className="size-6" />}
          </button>
          <button type="button" onClick={() => skip(-10)} aria-label="Back 10 seconds" className={ICON_BTN}>
            <SkipIcon dir={-1} />
          </button>
          <button type="button" onClick={() => skip(10)} aria-label="Forward 10 seconds" className={ICON_BTN}>
            <SkipIcon dir={1} />
          </button>

          <div className="group/vol flex items-center">
            <button type="button" onClick={() => setVolume((v) => (v > 0 ? 0 : 1))} aria-label={volume ? "Mute" : "Unmute"} className={ICON_BTN}>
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
              className="hidden w-0 accent-gold-500 transition-all duration-300 group-hover/vol:w-24 sm:block"
            />
          </div>

          <span className="ml-1 text-sm text-ink-100 tabular-nums sm:ml-2">
            {fmt(time)} <span className="text-ink-400">/ {fmt(duration)}</span>
          </span>

          <div className="relative ml-auto flex items-center gap-0.5 sm:gap-1.5">
            {(tracks.length > 0 || !src) && (
              <button type="button" onClick={() => setMenu(menu === "subs" ? null : "subs")} aria-label="Subtitles" className={cn(ICON_BTN, subs !== "off" && "text-gold-400")}>
                <SubtitlesIcon className="size-6" />
              </button>
            )}
            <button type="button" onClick={() => setMenu(menu === "settings" ? null : "settings")} aria-label="Playback speed" className={ICON_BTN}>
              <SettingsIcon className="size-6" />
            </button>
            {pipSupported && src && (
              <button type="button" onClick={() => void togglePip()} aria-label="Picture in picture" title="Picture in picture (P)" className={cn(ICON_BTN, "hidden sm:grid")}>
                <PipIcon />
              </button>
            )}
            <button
              type="button"
              onClick={toggleFill}
              aria-pressed={fill}
              aria-label={fill ? "Fit picture to screen" : "Fill screen"}
              title={fill ? "Fit — show the whole picture (Z)" : "Fill screen — no black bars (Z)"}
              className={cn(ICON_BTN, fill && "text-gold-400")}
            >
              <FillIcon filled={fill} />
            </button>
            <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"} title={fullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"} className={ICON_BTN}>
              <MaximizeIcon className={cn("size-6 transition", fullscreen && "scale-90 text-gold-400")} />
            </button>

            {menu && (
              <div className="absolute right-0 bottom-14 w-56 overflow-hidden rounded-2xl bg-ink-900/95 py-2 text-sm shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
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
                {menu === "settings" && (
                  <>
                    <p className="mt-1 border-t border-white/10 px-4 pt-3 pb-2 text-xs font-semibold tracking-wider text-ink-400 uppercase">Screen</p>
                    <button
                      type="button"
                      onClick={() => chooseAutoFs(!autoFs)}
                      className="flex w-full items-center justify-between px-4 py-2 text-left text-ink-100 hover:bg-white/5"
                    >
                      Full screen on play
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", autoFs ? "bg-gold-500 text-ink-950" : "bg-white/10 text-ink-300")}>{autoFs ? "On" : "Off"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleFill}
                      className="flex w-full items-center justify-between px-4 py-2 text-left text-ink-100 hover:bg-white/5"
                    >
                      Fill screen (zoom)
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", fill ? "bg-gold-500 text-ink-950" : "bg-white/10 text-ink-300")}>{fill ? "On" : "Off"}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {(credit || activeTrack) && (
          <p className="mt-2 truncate text-[11px] text-ink-400">
            {credit}
          </p>
        )}
      </div>

      {!started && src && (
        <p className="pointer-events-none absolute right-6 bottom-28 hidden text-xs text-white/50 sm:block">
          Space play · F fullscreen · Z fill screen · ←/→ 10s · C subtitles · P picture-in-picture
        </p>
      )}
    </div>
  );
}

function SkipIcon({ dir }: { dir: 1 | -1 }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      {dir === -1 ? <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /> : <path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" />}
      <text x="12" y="15.5" textAnchor="middle" fontSize="7" fill="currentColor" stroke="none" fontWeight="700">10</text>
    </svg>
  );
}

/** Fill screen: arrows pushing outwards (off) / inwards (on). */
function FillIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      {filled ? <path d="M9 9 7 12l2 3M15 9l2 3-2 3" /> : <path d="M7 9 5 12l2 3M17 9l2 3-2 3" />}
    </svg>
  );
}

function PipIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <rect x="12" y="11" width="8" height="6" rx="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
