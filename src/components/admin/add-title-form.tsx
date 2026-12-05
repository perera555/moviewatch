"use client";

import { upload } from "@vercel/blob/client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { createTitle, lookupTitle } from "@/app/admin/actions";
import { FitToStorage } from "@/components/admin/fit-to-storage";
import { Button } from "@/components/ui/button";
import { CheckIcon, FilmIcon, PlusIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { Title } from "@/types/catalog";

const input =
  "w-full rounded-xl bg-ink-900/80 px-4 text-sm text-white ring-1 ring-white/10 placeholder:text-ink-400 focus:ring-2 focus:ring-gold-500/70 focus:outline-none";
const LANGS = ["English", "Sinhala", "Tamil", "Hindi", "Other"];

function F({ label, name, error, hint, children }: { label: string; name: string; error?: string; hint?: string; children?: React.ReactNode }) {
  return (
    <label className="block" htmlFor={name}>
      <span className="mb-1.5 block text-sm font-medium text-ink-100">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-400">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-ruby-500">{error}</span>}
    </label>
  );
}

/** "The.Last.Monsoon.2025.1080p.WEB-DL.x264.mp4" → { title: "The Last Monsoon", year: 2025 } */
function parseFileName(name: string) {
  const base = name.replace(/\.[^.]+$/, "").replace(/[._]+/g, " ");
  const yearMatch = base.match(/\b(19\d{2}|20\d{2})\b/);
  const cut = base.search(/\b(19\d{2}|20\d{2}|480p|720p|1080p|2160p|4k|web|webrip|web-dl|bluray|brrip|hdrip|dvdrip|x264|x265|hevc|aac)\b/i);
  const title = (cut > 0 ? base.slice(0, cut) : base).replace(/[\[\](){}-]+$/g, "").replace(/\s+/g, " ").trim();
  return { title: title.replace(/\b\w/g, (c) => c.toUpperCase()), year: yearMatch ? Number(yearMatch[1]) : null };
}

/** Reads duration and grabs a poster frame from a local video file. */
function inspectVideo(file: File): Promise<{ minutes: number | null; frame: Blob | null }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.muted = true;
    v.playsInline = true;
    v.src = url;
    const done = (minutes: number | null, frame: Blob | null) => {
      URL.revokeObjectURL(url);
      resolve({ minutes, frame });
    };
    const timeout = setTimeout(() => done(null, null), 15000);
    v.onerror = () => {
      clearTimeout(timeout);
      done(null, null);
    };
    v.onloadedmetadata = () => {
      const minutes = Number.isFinite(v.duration) ? Math.max(1, Math.round(v.duration / 60)) : null;
      v.currentTime = Math.min(v.duration * 0.15 || 5, 300);
      v.onseeked = () => {
        clearTimeout(timeout);
        try {
          const canvas = document.createElement("canvas");
          canvas.width = 720;
          canvas.height = Math.round((720 * (v.videoHeight || 405)) / (v.videoWidth || 720));
          canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((b) => done(minutes, b), "image/jpeg", 0.85);
        } catch {
          done(minutes, null);
        }
      };
    };
  });
}

type Step = { label: string; state: "todo" | "busy" | "done" | "skip" | "error"; detail?: string };

/** Add a new title, or edit one added earlier (pass `edit`). */
export function AddTitleForm({ kind, edit }: { kind: "movie" | "series"; edit?: Title }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(createTitle, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(edit?.posterUrl ?? null);
  const [fileName, setFileName] = useState<string | null>(null);
  // Film waiting for the "Fit to your storage" choice before upload.
  const [pendingUpload, setPendingUpload] = useState<{ file: File; frame: Blob | null; hasPoster: boolean } | null>(null);
  const fe = state?.fieldErrors ?? {};

  // After a successful save: close the editor, or clear the form ready for the next film.
  useEffect(() => {
    if (!state?.ok) return;
    if (edit) {
      setOpen(false);
      return;
    }
    formRef.current?.reset();
    setSteps([]);
    setPendingUpload(null);
    setPosterPreview(null);
    setFileName(null);
  }, [state, edit]);
  const noun = kind === "movie" ? "movie" : "series";

  function setField(name: string, value: string | number | undefined | null, overwrite = true) {
    const el = formRef.current?.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
    if (!el || value === undefined || value === null || value === "") return;
    if (!overwrite && el.value) return;
    if (el instanceof HTMLSelectElement && !Array.from(el.options).some((o) => o.value === String(value))) {
      if (name === "language") el.value = "Other";
      return;
    }
    el.value = String(value);
  }

  function step(i: number, patch: Partial<Step>) {
    setSteps((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  }

  async function onFile(file: File) {
    setFileName(`${file.name} · ${(file.size / 1024 ** 3 >= 1 ? `${(file.size / 1024 ** 3).toFixed(2)} GB` : `${Math.round(file.size / 1024 ** 2)} MB`)}`);
    if (edit) {
      // Editing: just upload the replacement video and keep the details.
      setSteps([
        { label: "Fit to your storage", state: "busy" },
        { label: "Upload replacement video", state: "todo" },
      ]);
      return setPendingUpload({ file, frame: null, hasPoster: true });
    }
    setSteps([
      { label: "Read title & year from file name", state: "busy" },
      { label: "Read runtime & capture poster frame", state: "todo" },
      { label: "Look up details on TMDB", state: "todo" },
      { label: "Fit to your storage", state: "todo" },
      { label: "Upload film", state: "todo" },
    ]);

    // 1. File name
    const parsed = parseFileName(file.name);
    setField("title", parsed.title);
    setField("year", parsed.year);
    step(0, { state: "done", detail: `${parsed.title}${parsed.year ? ` (${parsed.year})` : ""}` });

    // 2. Runtime + poster frame
    step(1, { state: "busy" });
    const { minutes, frame } = await inspectVideo(file);
    if (kind === "movie") setField("runtime", minutes);
    if (frame) setPosterPreview(URL.createObjectURL(frame));
    step(1, { state: minutes || frame ? "done" : "skip", detail: minutes ? `${minutes} min` : "Format not readable in this browser" });

    // 3. TMDB lookup
    step(2, { state: "busy" });
    let tmdbPoster: string | undefined;
    try {
      const found = await lookupTitle(parsed.title, parsed.year, kind);
      if (found) {
        setField("title", found.title);
        setField("year", found.year);
        setField("synopsis", found.synopsis);
        setField("genres", found.genres);
        setField("language", LANGS.includes(found.language ?? "") ? found.language : "Other");
        setField("rating", found.rating);
        if (kind === "movie") setField("runtime", found.runtime);
        if (found.posterUrl) {
          tmdbPoster = found.posterUrl;
          setField("posterUrl", found.posterUrl);
          setPosterPreview(found.posterUrl);
        }
        step(2, { state: "done", detail: `Matched “${found.title}”` });
      } else {
        step(2, { state: "skip", detail: "No match, or TMDB not connected — fill the rest manually" });
      }
    } catch {
      step(2, { state: "skip", detail: "Lookup unavailable" });
    }

    // 4. Fit to storage (choose original or compressed), then 5. upload
    step(3, { state: "busy" });
    setPendingUpload({ file, frame, hasPoster: Boolean(tmdbPoster) });
  }

  /** Index of the "Fit to your storage" step (upload is the next one). */
  const fitStep = edit ? 0 : 3;

  function onReadyToUpload(f: File) {
    const pendingFile = pendingUpload;
    setPendingUpload(null);
    if (!pendingFile) return;
    const compressed = f !== pendingFile.file;
    step(fitStep, { state: "done", detail: compressed ? `Compressed to ${(f.size / 1024 ** 2).toFixed(0)} MB — original kept on your computer` : "Original file" });
    void uploadFile(f, pendingFile.frame, pendingFile.hasPoster);
  }

  async function uploadFile(file: File, frame: Blob | null, hasPoster: boolean) {
    const i = fitStep + 1;
    step(i, { state: "busy" });
    try {
      setProgress(0);
      const safe = file.name.replace(/[^\w.\-]+/g, "_");
      const blob = await upload(`films/${safe}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        multipart: file.size > 100 * 1024 ** 2,
        onUploadProgress: ({ percentage }) => setProgress(percentage),
      });
      setField("videoUrl", blob.url);
      if (!hasPoster && frame) {
        const p = await upload(`posters/${safe.replace(/\.[^.]+$/, "")}.jpg`, frame, { access: "public", handleUploadUrl: "/api/upload" });
        setField("posterUrl", p.url);
      }
      step(i, { state: "done", detail: "Uploaded" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      // Show the real reason; only a missing storage token gets the setup hint.
      step(i, {
        state: "error",
        detail: /need Vercel Blob storage|BLOB_READ_WRITE_TOKEN/i.test(msg)
          ? "File storage isn't connected yet — see Admin guide → Setup: file uploads"
          : /unauthori[sz]ed|401/i.test(msg)
            ? "Your admin session expired — sign in again at /admin, then choose the file again"
            : `Upload failed: ${msg.replace(/^Vercel Blob:\s*/i, "")}`,
      });
    } finally {
      setProgress(null);
    }
  }

  if (!open) {
    return edit ? (
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg px-2 py-1 text-xs text-ink-300 hover:bg-white/5 hover:text-white">
        Edit
      </button>
    ) : (
      <Button size="sm" onClick={() => setOpen(true)}>
        <PlusIcon className="size-4" /> Add {noun}
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <form
        ref={formRef}
        // Submit manually: a plain form action resets every field after submit,
        // which wiped the auto-filled values whenever something needed fixing.
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
        onClick={(e) => e.stopPropagation()}
        className="mx-auto my-8 w-full max-w-3xl animate-fade-up rounded-3xl bg-ink-800 p-7 ring-1 ring-white/10"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">{edit ? `Edit “${edit.title}”` : `Add a ${noun}`}</h2>
            <p className="mt-1 text-sm text-ink-400">
              {edit ? "Change any detail, or choose a new file to replace the video." : "Choose the film file from your computer — the form fills itself in."}
            </p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full px-3 py-1 text-ink-400 hover:bg-white/5 hover:text-white">✕</button>
        </div>
        <input type="hidden" name="kind" value={kind} />
        {edit && <input type="hidden" name="id" value={edit.id} />}

        {/* ── Upload from computer ── */}
        <label
          className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold-500/40 bg-gold-500/5 px-6 py-8 text-center transition hover:border-gold-400 hover:bg-gold-500/10"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) void onFile(f);
          }}
        >
          <FilmIcon className="size-9 text-gold-400" />
          <span className="mt-3 font-semibold text-white">{fileName ?? (edit ? "Replace the video (optional)" : "Choose a film from your computer")}</span>
          <span className="mt-1 text-xs text-ink-400">or drag & drop · MP4 recommended (plays on every device) · up to 20 GB</span>
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/x-matroska,.mkv"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onFile(f);
            }}
          />
        </label>

        {pendingUpload && (
          <FitToStorage
            file={pendingUpload.file}
            onReady={onReadyToUpload}
            onCancel={() => {
              setPendingUpload(null);
              step(fitStep, { state: "skip", detail: "Upload skipped — you can paste a video link instead" });
              step(fitStep + 1, { state: "skip" });
            }}
          />
        )}

        {steps.length > 0 && (
          <ol className="mt-4 space-y-2 rounded-2xl bg-ink-900/60 p-4 text-sm">
            {steps.map((s) => (
              <li key={s.label} className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px]",
                    s.state === "done" && "bg-mint-500 text-ink-950",
                    s.state === "busy" && "animate-pulse bg-gold-500",
                    s.state === "todo" && "bg-white/10",
                    s.state === "skip" && "bg-white/20 text-ink-300",
                    s.state === "error" && "bg-ruby-500 text-white",
                  )}
                >
                  {s.state === "done" ? <CheckIcon className="size-3" /> : s.state === "error" ? "!" : s.state === "skip" ? "–" : ""}
                </span>
                <span className="min-w-0">
                  <span className={cn(s.state === "todo" ? "text-ink-400" : "text-white")}>{s.label}</span>
                  {s.detail && <span className={cn("block text-xs", s.state === "error" ? "text-ruby-500" : "text-ink-400")}>{s.detail}</span>}
                </span>
              </li>
            ))}
            {progress !== null && (
              <li className="pt-1">
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-1 text-right text-xs text-ink-400 tabular-nums">{Math.round(progress)}%</p>
              </li>
            )}
          </ol>
        )}

        <div className="mt-6 grid gap-6 md:grid-cols-[160px_1fr]">
          {/* Poster preview */}
          <div className="relative hidden aspect-[2/3] overflow-hidden rounded-xl bg-ink-900 ring-1 ring-white/10 md:block">
            {posterPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={posterPreview} alt="Poster preview" className="size-full object-cover" />
            ) : (
              <span className="absolute inset-0 grid place-items-center p-3 text-center text-xs text-ink-400">Poster appears here</span>
            )}
          </div>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">Details</legend>
            <div className="sm:col-span-2">
              <F label="Title" name="title" error={fe.title}><input id="title" name="title" defaultValue={edit?.title} className={cn(input, "h-11")} /></F>
            </div>
            <F label="Year" name="year" error={fe.year} hint="Optional"><input id="year" name="year" defaultValue={edit?.year || undefined} inputMode="numeric" placeholder="2025" className={cn(input, "h-11")} /></F>
            <F label={kind === "movie" ? "Runtime (minutes)" : "Seasons"} name="runtime"><input id="runtime" name="runtime" defaultValue={edit?.runtime} inputMode="numeric" className={cn(input, "h-11")} /></F>
            <F label="Language" name="language">
              <select id="language" name="language" defaultValue={edit ? (LANGS.includes(edit.language) ? edit.language : "Other") : undefined} className={cn(input, "h-11")}>
                {LANGS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </F>
            <F label="Genres" name="genres" hint="Optional · comma separated"><input id="genres" name="genres" defaultValue={edit?.genres.join(", ")} className={cn(input, "h-11")} /></F>
            <F label="Plan" name="tier">
              <select id="tier" name="tier" defaultValue={edit?.tier} className={cn(input, "h-11")}>
                <option value="free">Free</option>
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
              </select>
            </F>
            <F label="Age rating" name="rating" hint="Optional"><input id="rating" name="rating" defaultValue={edit && edit.rating !== "NR" ? edit.rating : undefined} placeholder="PG-13" className={cn(input, "h-11")} /></F>
            <div className="sm:col-span-2">
              <F label="Synopsis" name="synopsis" error={fe.synopsis} hint="Optional"><textarea id="synopsis" name="synopsis" defaultValue={edit?.synopsis} rows={3} className={cn(input, "py-3")} /></F>
            </div>
          </fieldset>
        </div>

        <fieldset className="mt-6 grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">Artwork & video links</legend>
          <F label="Poster URL" name="posterUrl" error={fe.posterUrl} hint="Optional · filled automatically · a Google Images link works too">
            <input id="posterUrl" name="posterUrl" defaultValue={edit?.posterUrl} placeholder="https://…" className={cn(input, "h-11")} />
          </F>
          <F label="Video URL" name="videoUrl" error={fe.videoUrl} hint="Filled automatically after upload — or paste a provider link">
            <input id="videoUrl" name="videoUrl" defaultValue={edit?.videoUrl} placeholder="https://…/film.mp4" className={cn(input, "h-11")} />
          </F>
        </fieldset>

        <fieldset className="mt-6 grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">Rights & licence</legend>
          <F label="Rights holder" name="rightsHolder" error={fe.rightsHolder} hint="Optional"><input id="rightsHolder" name="rightsHolder" placeholder="Studio / filmmaker / distributor" className={cn(input, "h-11")} /></F>
          <F label="Licence type" name="licenceType" error={fe.licenceType} hint="Optional">
            <select id="licenceType" name="licenceType" defaultValue="" className={cn(input, "h-11")}>
              <option value="">Not specified</option>
              <option>Signed distribution agreement</option>
              <option>Own production</option>
              <option>Creative Commons (commercial use allowed)</option>
              <option>Public domain (verified per territory)</option>
            </select>
          </F>
          <F label="Territories" name="territories" hint="Optional · default Worldwide · or LK, IN"><input id="territories" name="territories" className={cn(input, "h-11")} /></F>
          <F label="Licence ends" name="licenceEnd" hint="Optional"><input id="licenceEnd" name="licenceEnd" type="date" className={cn(input, "h-11")} /></F>
          <label className="flex items-start gap-3 sm:col-span-2">
            <input type="checkbox" name="rightsConfirmed" className="mt-1 size-4 accent-gold-500" />
            <span className="text-sm text-ink-300">
              I confirm CINEFLIX holds the rights to stream this film in the territories above. Having a copy of a film on a computer is not permission to stream it.
              {fe.rightsConfirmed && <span className="mt-1 block text-xs text-ruby-500">{fe.rightsConfirmed}</span>}
            </span>
          </label>
        </fieldset>

        {state?.error && <p role="alert" className="mt-6 rounded-xl bg-gold-500/10 p-3 text-sm text-gold-300 ring-1 ring-gold-500/30">{state.error}</p>}
        {state?.ok && <p role="status" className="mt-6 rounded-xl bg-mint-500/10 p-3 text-sm text-mint-500">{state.message}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="ghost" size="md" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" size="md" disabled={pending || progress !== null || pendingUpload !== null}>
            {progress !== null ? "Uploading…" : pending ? "Saving…" : edit ? "Save changes" : `Add ${noun}`}
          </Button>
        </div>
      </form>
    </div>
  );
}
