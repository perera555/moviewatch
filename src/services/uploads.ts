import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, dbEnabled } from "@/lib/db";

export interface StoredFile {
  url: string;
  name: string;
  folder: string;
  size: number;
  uploadedAt: string;
  /** Title using this file, if any. */
  usedBy?: string;
}

/** Every file in Vercel Blob storage, with the title that uses it. deleteUpload calls updateTag("uploads"). */
export async function listUploads(): Promise<{ files: StoredFile[]; error?: string }> {
  "use cache";
  cacheTag("uploads", "catalog");
  cacheLife("minutes");
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { files: [], error: "File storage isn't connected." };

  try {
    const { list } = await import("@vercel/blob");
    const blobs = [];
    let cursor: string | undefined;
    do {
      const page = await list({ cursor, limit: 1000 });
      blobs.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    // Which title uses each file (video asset or poster)?
    const usedBy = new Map<string, string>();
    if (dbEnabled) {
      const [assets, movies, series] = await Promise.all([
        db.videoAsset.findMany({
          where: { provider: "url" },
          select: { providerId: true, movie: { select: { title: true } }, episode: { select: { season: { select: { series: { select: { title: true } } } } } } },
        }),
        db.movie.findMany({ where: { posterUrl: { not: null } }, select: { posterUrl: true, title: true } }),
        db.series.findMany({ where: { posterUrl: { not: null } }, select: { posterUrl: true, title: true } }),
      ]);
      for (const a of assets) usedBy.set(a.providerId, a.movie?.title ?? a.episode?.season.series.title ?? "A title");
      for (const t of [...movies, ...series]) if (t.posterUrl) usedBy.set(t.posterUrl, t.title);
    }

    const files = blobs
      .map((b) => ({
        url: b.url,
        name: b.pathname.split("/").pop() ?? b.pathname,
        folder: b.pathname.includes("/") ? b.pathname.split("/")[0] : "",
        size: b.size,
        uploadedAt: new Date(b.uploadedAt).toISOString().slice(0, 16).replace("T", " "),
        usedBy: usedBy.get(b.url),
      }))
      .sort((a, b) => b.size - a.size);
    return { files };
  } catch (err) {
    console.error("[uploads] list failed", err);
    return { files: [], error: "Couldn't read file storage right now." };
  }
}
