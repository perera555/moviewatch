import "server-only";
import { cacheLife } from "next/cache";
import type { Title, TitleKind } from "@/types/catalog";

/**
 * TMDB metadata client (blueprint §2, §4). TMDB supplies descriptions, cast and
 * artwork only — never streaming rights or video. Every TMDB title is therefore
 * marked "unavailable" unless it is matched to a licensed CINEFLIX record.
 *
 * Set TMDB_READ_TOKEN (v4 read access token) or TMDB_API_KEY (v3 key).
 * Attribution is required by TMDB's terms — see the site footer.
 */

const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";

export const tmdbEnabled = Boolean(process.env.TMDB_READ_TOKEN || process.env.TMDB_API_KEY);

interface TmdbItem {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  genre_ids?: number[];
  original_language?: string;
  origin_country?: string[];
  media_type?: string;
  adult?: boolean;
}

interface TmdbDetail extends TmdbItem {
  tagline?: string;
  runtime?: number;
  genres?: { id: number; name: string }[];
  production_countries?: { iso_3166_1: string }[];
  credits?: {
    cast?: { name: string }[];
    crew?: { name: string; job: string }[];
  };
  created_by?: { name: string }[];
  release_dates?: {
    results: { iso_3166_1: string; release_dates: { certification: string }[] }[];
  };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
}

const GENRES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
  10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western",
  10759: "Action & Adventure", 10762: "Kids", 10763: "News", 10764: "Reality",
  10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk", 10768: "War & Politics",
};

const LANGUAGES: Record<string, string> = {
  en: "English", si: "Sinhala", ta: "Tamil", hi: "Hindi", ml: "Malayalam", te: "Telugu",
  kn: "Kannada", bn: "Bengali", ja: "Japanese", ko: "Korean", zh: "Chinese", fr: "French",
  es: "Spanish", de: "German", it: "Italian", pt: "Portuguese", ru: "Russian", tr: "Turkish",
};

const PALETTES: [string, string][] = [
  ["#1b1035", "#d4a24c"], ["#0f3d3e", "#9ad1d4"], ["#3d0c11", "#f6bd60"],
  ["#001d3d", "#00b4d8"], ["#2b2118", "#c49a6c"], ["#14213d", "#e63946"],
];

async function request<T>(path: string, params: Record<string, string> = {}): Promise<T | null> {
  if (!tmdbEnabled) return null;
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("include_adult", "false");
  const headers: HeadersInit = { accept: "application/json" };
  if (process.env.TMDB_READ_TOKEN) headers.authorization = `Bearer ${process.env.TMDB_READ_TOKEN}`;
  else url.searchParams.set("api_key", process.env.TMDB_API_KEY!);

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function tmdbSlug(kind: TitleKind, id: number, name: string) {
  const s = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `tmdb-${id}${s ? `-${s}` : ""}`;
}

export function parseTmdbSlug(slug: string): number | null {
  const m = /^tmdb-(\d+)/.exec(slug);
  return m ? Number(m[1]) : null;
}

function toTitle(item: TmdbItem | TmdbDetail, kind: TitleKind): Title {
  const d = item as TmdbDetail;
  const name = item.title ?? item.name ?? "Untitled";
  const date = item.release_date || item.first_air_date || "";
  const genres = d.genres?.map((g) => g.name) ?? item.genre_ids?.map((g) => GENRES[g]).filter(Boolean) ?? [];
  const director =
    d.credits?.crew?.find((c) => c.job === "Director")?.name ?? d.created_by?.[0]?.name ?? "";
  const rating =
    d.release_dates?.results
      .find((r) => r.iso_3166_1 === "US")
      ?.release_dates.find((x) => x.certification)?.certification ??
    d.content_ratings?.results.find((r) => r.iso_3166_1 === "US")?.rating ??
    "NR";

  return {
    id: `tmdb-${kind}-${item.id}`,
    slug: tmdbSlug(kind, item.id, name),
    kind,
    title: name,
    tagline: d.tagline ?? "",
    synopsis: item.overview || "No synopsis available.",
    year: date ? Number(date.slice(0, 4)) : 0,
    releaseDate: date || undefined,
    runtime: d.runtime || undefined,
    rating,
    score: Math.round((item.vote_average ?? 0) * 10) / 10,
    genres: genres.slice(0, 3),
    language: LANGUAGES[item.original_language ?? ""] ?? item.original_language?.toUpperCase() ?? "",
    country: d.production_countries?.[0]?.iso_3166_1 ?? item.origin_country?.[0] ?? "",
    cast: d.credits?.cast?.slice(0, 8).map((c) => c.name) ?? [],
    director,
    availability: "unavailable",
    tier: "free",
    palette: PALETTES[item.id % PALETTES.length],
    posterUrl: item.poster_path ? `${IMG}/w342${item.poster_path}` : undefined,
    backdropUrl: item.backdrop_path ? `${IMG}/w1280${item.backdrop_path}` : undefined,
    tmdbId: item.id,
  };
}

const list = (data: { results?: TmdbItem[] } | null, kind: TitleKind) =>
  (data?.results ?? []).filter((i) => !i.adult).map((i) => toTitle(i, kind));

export type TmdbCollection = "trending" | "popular" | "top_rated" | "now_playing" | "upcoming";

export async function tmdbCollection(kind: TitleKind, collection: TmdbCollection, page = 1) {
  "use cache";
  cacheLife("hours");
  const type = kind === "movie" ? "movie" : "tv";
  const path =
    collection === "trending"
      ? `/trending/${type}/week`
      : kind === "series" && collection === "now_playing"
        ? "/tv/on_the_air"
        : `/${type}/${collection}`;
  return list(await request<{ results: TmdbItem[] }>(path, { page: String(page) }), kind);
}

export async function tmdbDiscover(
  kind: TitleKind,
  filters: { genreId?: number; language?: string; page?: number },
) {
  "use cache";
  cacheLife("hours");
  const params: Record<string, string> = { sort_by: "popularity.desc", page: String(filters.page ?? 1) };
  if (filters.genreId) params.with_genres = String(filters.genreId);
  if (filters.language) params.with_original_language = filters.language;
  return list(await request(`/discover/${kind === "movie" ? "movie" : "tv"}`, params), kind);
}

export async function tmdbSearch(query: string, page = 1) {
  "use cache";
  cacheLife("hours");
  const data = await request<{ results: TmdbItem[] }>("/search/multi", { query, page: String(page) });
  return (data?.results ?? [])
    .filter((i) => !i.adult && (i.media_type === "movie" || i.media_type === "tv"))
    .map((i) => toTitle(i, i.media_type === "movie" ? "movie" : "series"));
}

export async function tmdbDetail(kind: TitleKind, id: number) {
  "use cache";
  cacheLife("days");
  const type = kind === "movie" ? "movie" : "tv";
  const extra = kind === "movie" ? "credits,release_dates" : "credits,content_ratings";
  const data = await request<TmdbDetail>(`/${type}/${id}`, { append_to_response: extra });
  return data ? toTitle(data, kind) : null;
}

export interface WatchProvider {
  name: string;
  logo: string;
}

export interface WatchOptions {
  /** Country the list is for (ISO 3166-1), e.g. "LK". */
  region: string;
  /** TMDB / JustWatch page listing every option for this title in the region. */
  link?: string;
  stream: WatchProvider[];
  free: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
}

export interface TitleExtras {
  /** YouTube video key of the official trailer, if there is one. */
  trailerKey?: string;
  watch: WatchOptions | null;
}

interface TmdbVideo {
  key: string;
  site: string;
  type: string;
  official?: boolean;
  iso_639_1?: string;
  published_at?: string;
}
interface TmdbProviderEntry {
  provider_name: string;
  logo_path: string;
}
interface TmdbProviderRegion {
  link?: string;
  flatrate?: TmdbProviderEntry[];
  free?: TmdbProviderEntry[];
  ads?: TmdbProviderEntry[];
  rent?: TmdbProviderEntry[];
  buy?: TmdbProviderEntry[];
}

/**
 * Official trailer (YouTube) and where to watch a title legally, by country —
 * streaming services, free-with-ads, rent and buy. Provider data comes from
 * TMDB in partnership with JustWatch (attribution shown wherever it's used).
 * Falls back to India, then the US, when there's nothing listed for `region`.
 */
export async function tmdbExtras(kind: TitleKind, id: number, region = "LK"): Promise<TitleExtras> {
  "use cache";
  cacheLife("days");
  const type = kind === "movie" ? "movie" : "tv";
  const [videos, providers] = await Promise.all([
    request<{ results: TmdbVideo[] }>(`/${type}/${id}/videos`),
    request<{ results: Record<string, TmdbProviderRegion> }>(`/${type}/${id}/watch/providers`),
  ]);

  const yt = (videos?.results ?? []).filter((v) => v.site === "YouTube");
  const trailer =
    yt.find((v) => v.type === "Trailer" && v.official && v.iso_639_1 === "en") ??
    yt.find((v) => v.type === "Trailer" && v.official) ??
    yt.find((v) => v.type === "Trailer") ??
    yt.find((v) => v.type === "Teaser");

  const regions = providers?.results ?? {};
  const code = [region, "IN", "US"].find((r) => {
    const p = regions[r];
    return p && (p.flatrate?.length || p.free?.length || p.ads?.length || p.rent?.length || p.buy?.length);
  });
  const toList = (items?: TmdbProviderEntry[]) =>
    (items ?? []).map((p) => ({ name: p.provider_name, logo: `${IMG}/w92${p.logo_path}` }));
  const r = code ? regions[code] : undefined;

  return {
    trailerKey: trailer?.key,
    watch: r
      ? {
          region: code!,
          link: r.link,
          stream: toList(r.flatrate),
          free: [...toList(r.free), ...toList(r.ads)],
          rent: toList(r.rent),
          buy: toList(r.buy),
        }
      : null,
  };
}

export const TMDB_GENRE_IDS: Record<string, number> = Object.fromEntries(
  Object.entries(GENRES).map(([id, name]) => [name, Number(id)]),
);

export const TMDB_LANGUAGE_CODES: Record<string, string> = Object.fromEntries(
  Object.entries(LANGUAGES).map(([code, name]) => [name, code]),
);
