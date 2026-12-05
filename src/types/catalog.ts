export type TitleKind = "movie" | "series";

/** Rights-aware availability state shown to the viewer (blueprint §4, step 3). */
export type Availability =
  | "watch-now"
  | "trailer"
  | "coming-soon"
  | "not-in-region"
  /** Known title (e.g. from TMDB metadata) that CINEFLIX holds no streaming licence for. */
  | "unavailable";

export type Tier = "free" | "standard" | "premium";

export interface Episode {
  id: string;
  number: number;
  title: string;
  runtime: number; // minutes
  synopsis: string;
}

export interface Season {
  number: number;
  episodes: Episode[];
}

export interface Title {
  id: string;
  slug: string;
  kind: TitleKind;
  title: string;
  tagline: string;
  synopsis: string;
  year: number;
  /** ISO date (YYYY-MM-DD) of release or first air date, when known. */
  releaseDate?: string;
  runtime?: number; // minutes, movies only
  rating: string; // age rating, e.g. "PG-13"
  score: number; // 0–10
  genres: string[];
  language: string;
  country: string;
  cast: string[];
  director: string;
  availability: Availability;
  tier: Tier;
  /** Two colours used to render artwork when no poster image is available. */
  palette: [string, string];
  posterUrl?: string;
  backdropUrl?: string;
  /** Playable video source (MP4/WebM). Later: a signed URL from the streaming provider. */
  videoUrl?: string;
  /** WebVTT subtitle tracks available for this title. */
  subtitles?: { lang: string; label: string; src: string }[];
  /** Licence credit shown on the title page and player (e.g. Creative Commons attribution). */
  credit?: string;
  /** Licence permits offline downloads (ContentLicence.downloadsAllowed). */
  downloadable?: boolean;
  /** Set when the record comes from TMDB metadata. */
  tmdbId?: number;
  trending?: boolean;
  featured?: boolean;
  /** Hidden from viewers by an admin (still listed in the admin panel). */
  hidden?: boolean;
  seasons?: Season[];
}
