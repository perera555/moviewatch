import "server-only";
import { titles as localTitles } from "@/lib/data/catalog";
import {
  parseTmdbSlug,
  tmdbCollection,
  tmdbDetail,
  tmdbDiscover,
  tmdbEnabled,
  tmdbSearch,
  TMDB_GENRE_IDS,
  TMDB_LANGUAGE_CODES,
  type TmdbCollection,
} from "@/lib/tmdb";
import type { Title, TitleKind } from "@/types/catalog";

/**
 * Catalogue service. Licensed titles come from the CINEFLIX catalogue (today a
 * sample list, later PostgreSQL via Prisma). TMDB widens discovery to the
 * world's catalogue as metadata only.
 */

const byScore = (a: Title, b: Title) => b.score - a.score;
const byYear = (a: Title, b: Title) => b.year - a.year;

/** Merge lists, dropping duplicates by slug. */
function merge(...lists: Title[][]) {
  const seen = new Set<string>();
  return lists.flat().filter((t) => (seen.has(t.slug) ? false : (seen.add(t.slug), true)));
}

export async function getLicensedTitles(kind?: TitleKind) {
  return localTitles.filter((t) => !kind || t.kind === kind);
}

export async function getFeatured() {
  return localTitles.filter((t) => t.featured);
}

export async function getCollection(collection: TmdbCollection, kind: TitleKind = "movie") {
  const remote = await tmdbCollection(kind, collection);
  if (remote.length) return remote;

  const local = localTitles.filter((t) => t.kind === kind);
  switch (collection) {
    case "trending":
      return local.filter((t) => t.trending);
    case "top_rated":
    case "popular":
      return [...local].sort(byScore);
    default:
      return [...local].sort(byYear);
  }
}

export async function browse(
  kind: TitleKind,
  filters: { genre?: string; language?: string; page?: number } = {},
) {
  const local = localTitles.filter(
    (t) =>
      t.kind === kind &&
      (!filters.genre || t.genres.includes(filters.genre)) &&
      (!filters.language || t.language === filters.language),
  );
  if (!tmdbEnabled) return local;

  const remote = await tmdbDiscover(kind, {
    genreId: filters.genre ? TMDB_GENRE_IDS[filters.genre] : undefined,
    language: filters.language ? TMDB_LANGUAGE_CODES[filters.language] : undefined,
    page: filters.page,
  });
  // Licensed titles always lead on the first page.
  return merge(filters.page && filters.page > 1 ? [] : local, remote);
}

export async function search(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const local = localTitles.filter((t) =>
    [t.title, t.director, ...t.cast, ...t.genres, t.language, t.synopsis]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
  const remote = await tmdbSearch(q);
  return merge(local, remote);
}

export async function getTitle(kind: TitleKind, slug: string) {
  const local = localTitles.find((t) => t.kind === kind && t.slug === slug);
  if (local) return local;
  const tmdbId = parseTmdbSlug(slug);
  return tmdbId ? tmdbDetail(kind, tmdbId) : null;
}

export async function getTitleById(id: string) {
  return localTitles.find((t) => t.id === id) ?? null;
}

export async function getRelated(title: Title, limit = 12) {
  const local = localTitles.filter(
    (t) => t.id !== title.id && t.genres.some((g) => title.genres.includes(g)),
  );
  if (!tmdbEnabled) return local.slice(0, limit);
  const genreId = TMDB_GENRE_IDS[title.genres[0]];
  const remote = genreId ? await tmdbDiscover(title.kind, { genreId }) : [];
  return merge(local, remote.filter((t) => t.slug !== title.slug)).slice(0, limit);
}

export function getAllGenres() {
  return [...new Set(localTitles.flatMap((t) => t.genres))].sort();
}

export const LANGUAGES = ["English", "Sinhala", "Tamil", "Hindi"] as const;

export function localSlugs(kind: TitleKind) {
  return localTitles.filter((t) => t.kind === kind).map((t) => ({ slug: t.slug }));
}
