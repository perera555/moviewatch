import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Artwork } from "@/components/movie/artwork";
import { AvailabilityBadge } from "@/components/movie/availability-badge";
import { PosterGridSkeleton } from "@/components/movie/poster-card";
import { SearchForm } from "@/components/forms/search-form";
import { SearchIcon, StarIcon } from "@/components/ui/icons";
import { Container, EmptyState } from "@/components/ui/primitives";
import { titleHref } from "@/lib/utils";
import { search } from "@/services/catalog";

export const metadata: Metadata = { title: "Search" };

const SUGGESTIONS = ["Drama", "Sinhala", "Thriller", "Tamil", "Sci-Fi", "Hindi", "Comedy"];

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";

  if (!q) {
    return (
      <div className="mt-10">
        <p className="text-sm text-ink-400">Try searching for</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <Link key={s} href={`/search?q=${s}`} className="rounded-full bg-white/5 px-4 py-2 text-sm text-ink-100 ring-1 ring-white/10 hover:ring-gold-500/50">
              {s}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const results = await search(q);
  const streamable = results.filter((r) => r.availability === "watch-now").length;

  if (!results.length) {
    return (
      <div className="mt-10">
        <EmptyState
          icon={<SearchIcon />}
          title={`No results for “${q}”`}
          description="Check the spelling or try an actor, director or genre instead."
        />
      </div>
    );
  }

  return (
    <div className="mt-10">
      <p className="text-sm text-ink-400">
        {results.length} result{results.length === 1 ? "" : "s"} for <span className="text-white">“{q}”</span>
        {" · "}
        <span className="text-mint-500">{streamable} streaming on CINEFLIX</span>
      </p>
      <ul className="mt-6 grid gap-4 lg:grid-cols-2">
        {results.map((t) => (
          <li key={t.id}>
            <Link
              href={titleHref(t)}
              className="group flex gap-4 rounded-2xl bg-ink-800/50 p-3 ring-1 ring-white/5 transition hover:bg-ink-800 hover:ring-gold-500/40"
            >
              <div className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-xl sm:w-28">
                <Artwork title={t} sizes="112px" />
              </div>
              <div className="min-w-0 py-1">
                <div className="flex flex-wrap items-center gap-2">
                  <AvailabilityBadge availability={t.availability} />
                  <span className="text-[11px] font-semibold tracking-wider text-ink-400 uppercase">
                    {t.kind === "series" ? "Series" : "Movie"}
                  </span>
                </div>
                <h3 className="mt-2 truncate text-lg font-semibold text-white group-hover:text-gold-300">{t.title}</h3>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-400">
                  {t.year > 0 && <span>{t.year}</span>}
                  {t.language && <span>· {t.language}</span>}
                  {t.genres.length > 0 && <span>· {t.genres.slice(0, 2).join(", ")}</span>}
                  {t.score > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-gold-300">
                      · <StarIcon className="size-3" /> {t.score.toFixed(1)}
                    </span>
                  )}
                </p>
                <p className="mt-2 line-clamp-3 text-sm text-ink-300">{t.synopsis}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function SearchBox({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const sp = await searchParams;
  return <SearchForm defaultValue={Array.isArray(sp.q) ? sp.q[0] : sp.q} />;
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <section className="relative overflow-hidden pt-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(700px_260px_at_50%_0%,rgb(212_162_76/0.14),transparent)]" />
      <Container className="relative">
        <p className="text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Search</p>
        <h1 className="mt-3 font-display text-5xl tracking-wide text-white sm:text-6xl">Find any movie or series</h1>
        <p className="mt-3 mb-8 max-w-2xl text-ink-300">
          Search the world&apos;s catalogue and see instantly whether a title is streaming on CINEFLIX in your region.
        </p>
        <Suspense fallback={<SearchForm />}>
          <SearchBox searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<div className="mt-10"><PosterGridSkeleton count={6} /></div>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}
