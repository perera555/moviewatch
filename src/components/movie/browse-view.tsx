import Link from "next/link";
import { PosterGrid } from "@/components/movie/poster-card";
import { ChevronLeft, ChevronRight, FilmIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/primitives";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { tmdbEnabled } from "@/lib/tmdb";
import { browse, getAllGenres, LANGUAGES } from "@/services/catalog";
import type { TitleKind } from "@/types/catalog";

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

const BROWSE_GENRES = ["Action", "Adventure", "Comedy", "Crime", "Drama", "Family", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller"];

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      className={cn(
        "rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap ring-1 transition",
        active
          ? "bg-gold-500 text-ink-950 ring-gold-500"
          : "bg-white/[0.03] text-ink-300 ring-white/10 hover:text-white hover:ring-white/30",
      )}
    >
      {children}
    </Link>
  );
}

export async function BrowseView({ kind, searchParams }: { kind: TitleKind; searchParams: SP }) {
  const sp = await searchParams;
  const genre = one(sp.genre);
  const language = one(sp.language);
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const base = kind === "movie" ? "/movies" : "/series";

  const href = (next: { genre?: string | null; language?: string | null; page?: number }) => {
    const p = new URLSearchParams();
    const g = next.genre === undefined ? genre : next.genre;
    const l = next.language === undefined ? language : next.language;
    if (g) p.set("genre", g);
    if (l) p.set("language", l);
    if (next.page && next.page > 1) p.set("page", String(next.page));
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };

  const titles = await browse(kind, { genre, language, page });
  const genres = tmdbEnabled ? BROWSE_GENRES : getAllGenres();

  return (
    <>
      <div className="sticky top-16 z-30 -mx-4 mb-8 space-y-3 border-b border-white/5 bg-ink-950/85 px-4 py-4 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:top-18 lg:-mx-10 lg:px-10">
        <div className="scroll-row flex gap-2 overflow-x-auto">
          <Chip href={href({ genre: null, page: 1 })} active={!genre}>All genres</Chip>
          {genres.map((g) => (
            <Chip key={g} href={href({ genre: g, page: 1 })} active={genre === g}>{g}</Chip>
          ))}
        </div>
        <div className="scroll-row flex gap-2 overflow-x-auto">
          <Chip href={href({ language: null, page: 1 })} active={!language}>All languages</Chip>
          {LANGUAGES.map((l) => (
            <Chip key={l} href={href({ language: l, page: 1 })} active={language === l}>{l}</Chip>
          ))}
        </div>
      </div>

      {titles.length ? (
        <PosterGrid titles={titles} />
      ) : (
        <EmptyState
          icon={<FilmIcon />}
          title="No titles match these filters"
          description="Try a different genre or language."
          action={<Link href={base} className={buttonClasses("outline", "sm")}>Clear filters</Link>}
        />
      )}

      {tmdbEnabled && titles.length > 0 && (
        <nav className="mt-12 flex items-center justify-center gap-3" aria-label="Pagination">
          {page > 1 && (
            <Link href={href({ page: page - 1 })} className={buttonClasses("outline", "md")}>
              <ChevronLeft className="size-4" /> Previous
            </Link>
          )}
          <span className="px-3 text-sm text-ink-400">Page {page}</span>
          <Link href={href({ page: page + 1 })} className={buttonClasses("outline", "md")}>
            Next <ChevronRight className="size-4" />
          </Link>
        </nav>
      )}
    </>
  );
}
