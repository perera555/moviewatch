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

export interface StorageSummary {
  provider: "Cloudinary" | "Vercel Blob";
  plan: string;
  /** Bytes stored. */
  used: number;
  /** Total storage (Vercel Blob) or largest file allowed (Cloudinary, perFile). */
  limit: number;
  perFile: boolean;
  /** Cloudinary only: monthly credits (storage + streaming + processing). */
  credits?: { used: number; limit: number };
}

/** Cloudinary plan usage, cached for a few minutes (refreshed when files change). */
async function cloudinaryUsageCached() {
  "use cache";
  cacheTag("uploads");
  cacheLife("minutes");
  const c = await import("@/lib/cloudinary");
  return c.getUsage();
}

/** Storage numbers for the admin pages. */
export async function getStorageSummary(files: StoredFile[]): Promise<StorageSummary> {
  const c = await import("@/lib/cloudinary");
  const used = files.reduce((n, f) => n + f.size, 0);
  if (c.cloudinaryEnabled()) {
    try {
      const u = await cloudinaryUsageCached();
      return { provider: "Cloudinary", plan: u.plan, used: u.storageBytes || used, limit: u.maxVideoBytes, perFile: true, credits: { used: u.creditsUsed, limit: u.creditsLimit } };
    } catch {
      return { provider: "Cloudinary", plan: "", used, limit: 100 * 1024 ** 2, perFile: true };
    }
  }
  return { provider: "Vercel Blob", plan: "Hobby", used, limit: Number(process.env.STORAGE_LIMIT_GB || 1) * 1024 ** 3, perFile: false };
}

/** Every file in Vercel Blob storage, with the title that uses it. deleteUpload calls updateTag("uploads"). */
export async function listUploads(): Promise<{ files: StoredFile[]; error?: string }> {
  "use cache";
  cacheTag("uploads", "catalog");
  cacheLife("minutes");
  const c = await import("@/lib/cloudinary");
  const useCloudinary = c.cloudinaryEnabled();
  if (!useCloudinary && !process.env.BLOB_READ_WRITE_TOKEN) return { files: [], error: "File storage isn't connected." };

  try {
    // Normalise both providers to { url, pathname, size, uploadedAt }.
    const blobs: { url: string; pathname: string; size: number; uploadedAt: string | Date }[] = [];
    if (useCloudinary) {
      for (const f of await c.listFiles()) {
        blobs.push({ url: f.url, pathname: f.publicId.replace(/^cineflix\//, "") + (f.url.match(/\.[a-z0-9]+$/i)?.[0] ?? ""), size: f.bytes, uploadedAt: f.createdAt });
      }
    } else {
      const { list } = await import("@vercel/blob");
      let cursor: string | undefined;
      do {
        const page = await list({ cursor, limit: 1000 });
        blobs.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
    }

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
