import type { Metadata } from "next";
import Link from "next/link";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { AdminHeader, Panel, StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { UploadActions } from "@/components/admin/row-actions";
import { cn } from "@/lib/utils";
import { getAdminTitles } from "@/services/catalog";
import { getStorageSummary, listUploads } from "@/services/uploads";

export const metadata: Metadata = { title: "Video assets" };

/** Vercel Blob storage included in the free (Hobby) plan. */
const FREE_PLAN_BYTES = 1024 ** 3;

const fmt = (bytes: number) =>
  bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(2)} GB` : bytes >= 1024 ** 2 ? `${Math.round(bytes / 1024 ** 2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default async function AdminVideoAssetsPage() {
  const [movies, series, uploads] = await Promise.all([getAdminTitles("movie"), getAdminTitles("series"), listUploads()]);
  const assets = [...movies, ...series].filter((t) => t.videoUrl);
  const s = await getStorageSummary(uploads.files);
  const used = s.used;
  const pct = s.perFile ? Math.min(100, ((s.credits?.used ?? 0) / (s.credits?.limit || 1)) * 100) : Math.min(100, (used / (s.limit || FREE_PLAN_BYTES)) * 100);
  const full = pct >= 99;

  return (
    <>
      <AdminHeader
        title="Video assets"
        description="Uploaded files and the videos linked to titles. Every licensed video is free for admins to watch."
        actions={<AddTitleForm kind="movie" />}
      />

      <Panel title="Uploaded files (storage)" className="mb-8">
        <div className="mb-5">
          <div className="flex items-baseline justify-between text-sm">
            <span className={cn("font-medium", full ? "text-ruby-500" : "text-white")}>
              {s.perFile
                ? `${s.provider} ${s.plan} · ${fmt(used)} stored · up to ${fmt(s.limit)} per film${s.credits ? ` · ${s.credits.used.toFixed(1)}/${s.credits.limit} monthly credits` : ""}`
                : `${fmt(used)} used of ${fmt(s.limit)} (${s.provider})`}
            </span>
            <span className="text-xs text-ink-400">{uploads.files.length} file{uploads.files.length === 1 ? "" : "s"}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
            <div className={cn("h-full rounded-full", full ? "bg-ruby-500" : pct > 80 ? "bg-gold-500" : "bg-mint-500")} style={{ width: `${pct}%` }} />
          </div>
          {full && (
            <p className="mt-2 text-xs text-ruby-500">
              Storage is full, so new uploads fail. Delete files you don&apos;t need below, or upgrade your storage plan.
            </p>
          )}
        </div>

        {uploads.error ? (
          <p className="text-sm text-ink-400">{uploads.error}</p>
        ) : uploads.files.length ? (
          <ul className="divide-y divide-white/5">
            {uploads.files.map((f) => (
              <li key={f.url} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate text-white" title={f.name}>{f.name}</p>
                  <p className="text-xs text-ink-400">
                    {f.folder === "films" ? "Video" : f.folder === "posters" ? "Poster" : "File"} · {fmt(f.size)} · {f.uploadedAt} ·{" "}
                    {f.usedBy ? <span className="text-mint-500">Used by “{f.usedBy}”</span> : <span className="text-gold-400">Not used by any title</span>}
                  </p>
                </div>
                {f.usedBy ? (
                  <span className="text-xs text-ink-400">Delete the title to remove</span>
                ) : (
                  <UploadActions url={f.url} name={f.name} />
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-400">No files uploaded yet.</p>
        )}
      </Panel>

      <Table head={["Title", "Source", "Status", "Subtitles", "Audio", "Visible", ""]}>
        {assets.map((t) => (
          <tr key={t.id} className="hover:bg-white/2">
            <Td className="text-white">{t.title}</Td>
            <Td className="text-xs text-ink-400">{t.id.startsWith("db-") ? "Uploaded" : "Built-in"}</Td>
            <Td><StatusPill status="Ready" /></Td>
            <Td>{t.subtitles?.length ? t.subtitles.map((s) => s.lang.toUpperCase()).join(" · ") : "—"}</Td>
            <Td>{t.language}</Td>
            <Td>{t.hidden ? <span className="text-xs text-ruby-500">Hidden</span> : <span className="text-xs text-mint-500">Visible</span>}</Td>
            <Td>
              <Link href={`/watch/${t.id}`} className="rounded-full bg-gold-500 px-3 py-1.5 text-xs font-semibold text-ink-950 hover:bg-gold-400">Watch free</Link>
            </Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
