import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, dbEnabled } from "@/lib/db";
import type { Tier, Title } from "@/types/catalog";

/** Cache tag for every catalogue read from PostgreSQL; admin changes call updateTag(CATALOG_TAG). */
export const CATALOG_TAG = "catalog";

const PALETTES: [string, string][] = [
  ["#3b1d4a", "#d4a24c"],
  ["#0f2c3f", "#46b3c9"],
  ["#3a1414", "#e0634d"],
  ["#14321f", "#5fc48a"],
  ["#2b2140", "#9d7bea"],
  ["#3d2a12", "#f0b45a"],
];

function paletteFor(seed: string): [string, string] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) | 0;
  return PALETTES[Math.abs(h) % PALETTES.length];
}

const tierOf = (t: string) => t.toLowerCase() as Tier;

/** IDs of built-in titles an admin has hidden (SiteSetting "hidden-titles"). */
export async function getHiddenBuiltIns(): Promise<string[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!dbEnabled) return [];
  try {
    const row = await db.siteSetting.findUnique({ where: { key: "hidden-titles" } });
    return Array.isArray(row?.value) ? (row.value as string[]) : [];
  } catch {
    return [];
  }
}

/**
 * Movies and series added by admins (Admin → Movies / Series → Add), including
 * unpublished ones (marked hidden). Cached and tagged, so changes show at once.
 */
export async function getDbTitles(): Promise<Title[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!dbEnabled) return [];

  try {
    const [movies, series] = await Promise.all([
      db.movie.findMany({
        where: { status: { in: ["PUBLISHED", "UNPUBLISHED"] } },
        orderBy: { createdAt: "desc" },
        include: {
          genres: true,
          language: true,
          licences: { select: { downloadsAllowed: true }, take: 1 },
          videoAssets: { where: { status: "READY" }, orderBy: { createdAt: "desc" }, take: 1 },
        },
      }),
      db.series.findMany({
        where: { status: { in: ["PUBLISHED", "UNPUBLISHED"] } },
        orderBy: { createdAt: "desc" },
        include: {
          genres: true,
          language: true,
          seasons: {
            orderBy: { number: "asc" },
            include: {
              episodes: {
                orderBy: { number: "asc" },
                include: { videoAssets: { where: { status: "READY" }, take: 1 } },
              },
            },
          },
        },
      }),
    ]);

    const fromMovies: Title[] = movies.map((m) => {
      const video = m.videoAssets[0];
      return {
        id: `db-${m.id}`,
        slug: m.slug,
        kind: "movie",
        title: m.title,
        tagline: m.tagline ?? "",
        synopsis: m.synopsis,
        year: m.releaseDate?.getUTCFullYear() ?? m.createdAt.getUTCFullYear(),
        releaseDate: m.releaseDate?.toISOString().slice(0, 10),
        runtime: m.runtime ?? undefined,
        rating: m.ageRating ?? "NR",
        score: 0,
        genres: m.genres.map((g) => g.name),
        language: m.language?.name ?? "English",
        country: "",
        cast: [],
        director: "",
        availability: video ? "watch-now" : "coming-soon",
        tier: tierOf(m.tier),
        palette: paletteFor(m.slug),
        posterUrl: m.posterUrl ?? undefined,
        backdropUrl: m.backdropUrl ?? m.posterUrl ?? undefined,
        videoUrl: video?.provider === "url" ? video.providerId : undefined,
        credit: m.credit ?? undefined,
        downloadable: m.licences[0]?.downloadsAllowed ?? false,
        tmdbId: m.tmdbId ?? undefined,
        hidden: m.status !== "PUBLISHED",
      };
    });

    const fromSeries: Title[] = series.map((s) => {
      const firstVideo = s.seasons.flatMap((x) => x.episodes).find((e) => e.videoAssets[0])?.videoAssets[0];
      return {
        id: `db-${s.id}`,
        slug: s.slug,
        kind: "series",
        title: s.title,
        tagline: s.tagline ?? "",
        synopsis: s.synopsis,
        year: s.firstAired?.getUTCFullYear() ?? s.createdAt.getUTCFullYear(),
        releaseDate: s.firstAired?.toISOString().slice(0, 10),
        rating: s.ageRating ?? "NR",
        score: 0,
        genres: s.genres.map((g) => g.name),
        language: s.language?.name ?? "English",
        country: "",
        cast: [],
        director: "",
        availability: firstVideo ? "watch-now" : "coming-soon",
        tier: tierOf(s.tier),
        palette: paletteFor(s.slug),
        posterUrl: s.posterUrl ?? undefined,
        backdropUrl: s.backdropUrl ?? s.posterUrl ?? undefined,
        videoUrl: firstVideo?.provider === "url" ? firstVideo.providerId : undefined,
        credit: s.credit ?? undefined,
        tmdbId: s.tmdbId ?? undefined,
        hidden: s.status !== "PUBLISHED",
        seasons: s.seasons.map((x) => ({
          number: x.number,
          episodes: x.episodes.map((e) => ({
            id: e.id,
            number: e.number,
            title: e.title,
            runtime: e.runtime ?? 0,
            synopsis: e.synopsis ?? "",
          })),
        })),
      };
    });

    return [...fromMovies, ...fromSeries];
  } catch (err) {
    console.error("[catalog] database read failed", err);
    return [];
  }
}
