"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getStorageStatus } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import {
  compressVideo,
  formatBitrate,
  formatBytes,
  planCompression,
  readVideoInfo,
  type Codec,
  type VideoInfo,
} from "@/lib/compress-video";
import { cn } from "@/lib/utils";

const MB = 1024 ** 2;

const QUALITY_TONE: Record<string, string> = {
  "Same as original": "text-mint-500",
  Excellent: "text-mint-500",
  "Very good": "text-mint-500",
  Good: "text-gold-300",
  Fair: "text-gold-400",
  Low: "text-ruby-500",
};

/**
 * Shown after a film is chosen: checks free storage and, if needed, shrinks the
 * film in the browser to fit — the original file on the computer is untouched.
 * Calls `onReady` with the file to upload (original or compressed).
 */
export function FitToStorage({ file, onReady, onCancel }: { file: File; onReady: (f: File) => void; onCancel: () => void }) {
  const [status, setStatus] = useState<{ free: number; limit: number; used: number; perFile?: boolean; plan?: string } | null | undefined>(undefined);
  const [info, setInfo] = useState<VideoInfo | null | undefined>(undefined);
  const [mode, setMode] = useState<"original" | "compress">("compress");
  const [targetMb, setTargetMb] = useState(0);
  const [codec, setCodec] = useState<Codec>("avc");
  const [progress, setProgress] = useState<number | null>(null);
  const [eta, setEta] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ file: File; url: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([getStorageStatus().catch(() => null), readVideoInfo(file).catch(() => null)]).then(([s, i]) => {
      if (!live) return;
      setStatus(s);
      setInfo(i);
      const free = s ? s.free : Infinity;
      const fits = file.size <= free * 0.98;
      setMode(fits ? "original" : "compress");
      const max = Math.min(free * 0.97, file.size * 0.9);
      // Default: the biggest size that fits (best quality), capped at 1 GB per film.
      setTargetMb(Math.max(50, Math.floor(Math.min(max, 1024 * MB * 0.97) / MB)));
    });
    return () => {
      live = false;
      abortRef.current?.abort();
    };
  }, [file]);

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const free = status ? status.free : Infinity;
  const fits = file.size <= free * 0.98;
  const maxMb = Math.max(50, Math.floor(Math.min(free * 0.97, file.size * 0.9) / MB));
  const plan = useMemo(() => (info && targetMb ? planCompression(info, targetMb * MB, codec) : null), [info, targetMb, codec]);
  const storageFull = status !== undefined && free < 60 * MB;

  async function start() {
    if (mode === "original" || !plan) return onReady(file);
    setError(null);
    setProgress(0);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const started = Date.now();
    try {
      const out = await compressVideo(file, plan, {
        signal: ctrl.signal,
        onProgress: (p) => {
          setProgress(p);
          if (p > 0.01) {
            const left = ((Date.now() - started) / p) * (1 - p) / 1000;
            setEta(left > 90 ? `about ${Math.round(left / 60)} min left` : `about ${Math.round(left)} s left`);
          }
        },
      });
      if (out.size > free) throw new Error(`The compressed film (${formatBytes(out.size)}) is still bigger than the space left. Choose a smaller size.`);
      setResult({ file: out, url: URL.createObjectURL(out) });
    } catch (err) {
      if (ctrl.signal.aborted) setError("Compression cancelled.");
      else setError(err instanceof Error ? err.message : "Compression failed.");
    } finally {
      setProgress(null);
      abortRef.current = null;
    }
  }

  if (status === undefined || info === undefined) {
    return <Box><p className="animate-pulse text-sm text-ink-300">Checking the film and your storage…</p></Box>;
  }

  return (
    <Box>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs tracking-wider text-ink-400 uppercase">Your film</p>
          <p className="mt-1 text-white">
            {formatBytes(file.size)}
            {info && ` · ${info.width}×${info.height} · ${formatBitrate(info.bitrate)} · ${Math.round(info.seconds / 60)} min`}
          </p>
          <p className="mt-0.5 text-xs text-ink-400">The original file on your computer is never changed.</p>
        </div>
        <div>
          <p className="text-xs tracking-wider text-ink-400 uppercase">Storage</p>
          <p className={cn("mt-1", storageFull ? "text-ruby-500" : "text-white")}>
            {!status ? "Unknown" : status.perFile ? `Up to ${formatBytes(status.limit)} per film` : `${formatBytes(status.free)} free of ${formatBytes(status.limit)}`}
          </p>
          {status?.perFile && (
            <p className="mt-0.5 text-xs text-ink-400">Cloudinary {status.plan ?? ""} plan limit — a paid plan accepts bigger films.</p>
          )}
        </div>
      </div>

      {storageFull ? (
        <p className="mt-4 rounded-xl bg-ruby-500/10 p-3 text-sm text-ruby-500">
          Storage is full. Delete files you don&apos;t need in Admin → Video assets → Uploaded files, or upgrade your storage plan, then choose the film again.
        </p>
      ) : result ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-mint-500">
            Compressed to {formatBytes(result.file.size)} ({plan?.width}×{plan?.height}). Watch a moment below to check the picture, then upload.
          </p>
          <video src={result.url} controls muted className="aspect-video w-full rounded-xl bg-black" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={() => onReady(result.file)}>Upload this version</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setResult(null)}>Change size</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Choice active={mode === "original"} disabled={!fits} onClick={() => setMode("original")} title="Upload original" detail={fits ? "Best quality · uses " + formatBytes(file.size) : `Too big — ${formatBytes(file.size)} needs more space than is left`} />
            <Choice active={mode === "compress"} disabled={!info} onClick={() => setMode("compress")} title="Compress to fit" detail={info ? "Shrinks the copy that's uploaded" : "This browser can't read this file type — convert it to MP4 first"} />
          </div>

          {mode === "compress" && plan && (
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="flex justify-between text-sm text-ink-100">
                  <span>Size of uploaded film</span>
                  <span className="font-semibold text-white tabular-nums">{formatBytes(targetMb * MB)}</span>
                </span>
                <input type="range" min={50} max={maxMb} step={10} value={Math.min(targetMb, maxMb)} onChange={(e) => setTargetMb(Number(e.target.value))} className="mt-2 w-full accent-gold-500" />
                <span className="flex justify-between text-[11px] text-ink-400"><span>Smaller</span><span>Bigger = better picture</span></span>
              </label>

              <div className="grid gap-2 sm:grid-cols-2">
                <Choice active={codec === "avc"} onClick={() => setCodec("avc")} title="H.264 — plays everywhere" detail="Every phone, TV, browser and computer" />
                <Choice active={codec === "hevc"} onClick={() => setCodec("hevc")} title="H.265 — sharper at same size" detail="Most devices from the last few years; not some older ones" />
              </div>

              <p className="rounded-xl bg-white/5 p-3 text-sm text-ink-200">
                Result: <span className="text-white">{plan.width}×{plan.height}</span> · {formatBitrate(plan.videoBitrate + plan.audioBitrate)} · about {formatBytes(plan.bytes)} · Quality:{" "}
                <span className={cn("font-semibold", QUALITY_TONE[plan.quality])}>{plan.quality}</span>
                {info && plan.height < info.height && (
                  <span className="mt-1 block text-xs text-ink-400">
                    Lowered from {info.height}p because {formatBytes(targetMb * MB)} can&apos;t hold {info.height}p cleanly for {Math.round(info.seconds / 60)} minutes — a sharp {plan.height}p looks better than a blocky {info.height}p.
                  </span>
                )}
              </p>
            </div>
          )}

          {progress !== null ? (
            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-xs text-ink-400">
                <span>Compressing on this computer · {Math.round(progress * 100)}% {eta && `· ${eta}`} · keep this tab open</span>
                <button type="button" onClick={() => abortRef.current?.abort()} className="text-ruby-500 hover:underline">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={start} disabled={mode === "original" ? !fits : !plan}>
                {mode === "original" ? "Upload original" : "Compress & preview"}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Skip upload</Button>
            </div>
          )}
        </>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-ruby-500">{error}</p>}
    </Box>
  );
}

function Box({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-2xl bg-ink-900/60 p-5 ring-1 ring-gold-500/20">
      <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">Fit to your storage</p>
      {children}
    </div>
  );
}

function Choice({ active, disabled, onClick, title, detail }: { active: boolean; disabled?: boolean; onClick: () => void; title: string; detail: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "rounded-xl p-3 text-left ring-1 transition disabled:cursor-not-allowed disabled:opacity-50",
        active ? "bg-gold-500/10 ring-gold-500" : "ring-white/10 hover:ring-white/30",
      )}
    >
      <span className="block text-sm font-semibold text-white">{title}</span>
      <span className="mt-0.5 block text-xs text-ink-400">{detail}</span>
    </button>
  );
}
