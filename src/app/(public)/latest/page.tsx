import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Artwork } from "@/components/movie/artwork";
import { PosterGrid, PosterGridSkeleton } from "@/components/movie/poster-card";
import { TitleRow } from "@/components/movie/title-row";
import { Container, PageHeader } from "@/components/ui/primitives";
import { titleHref } from "@/lib/utils";
import { getCollection } from "@/services/catalog";

export const metadata: Metadata = { title: "Latest releases" };

/**
 * New releases come from TMDB's "now playing" and "upcoming" lists, cached for
 * hours (see src/lib/tmdb.ts) — so new films appear automatically as they release.
 */

function formatDate(iso?: string) {
  if (!iso) return "";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

async function NowPlaying() {
  const [movies, series] = await Promise.all([getCollection("now_playing", "movie"), getCollection("now_playing", "series")]);
  return (
    <>
      <PosterGrid titles={movies} />
      <div className="-mx-4 mt-14 sm:-mx-6 lg:-mx-10">
        <TitleRow heading="New episodes on air" titles={series} />
      </div>
    </>
  );
}

async function Upcoming() {
  const upcoming = (await getCollection("upcoming", "movie"))
    .filter((t) => t.releaseDate)
    .sort((a, b) => (a.releaseDate! < b.releaseDate! ? -1 : 1));
  if (!upcoming.length) return null;
  return (
    <section className="mt-20">
      <h2 className="text-2xl font-bold text-white">Coming soon</h2>
      <p className="mt-1 text-sm text-ink-400">Release dates for upcoming films. Added automatically as they release.</p>
      <ol className="mt-6 grid gap-3 md:grid-cols-2">
        {upcoming.slice(0, 12).map((t) => (
          <li key={t.id}>
            <Link href={titleHref(t)} className="group flex items-center gap-4 rounded-2xl bg-ink-800/60 p-3 ring-1 ring-white/5 transition hover:ring-gold-500/40">
              <div className="relative aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-lg">
                <Artwork title={t} sizes="64px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-white group-hover:text-gold-300">{t.title}</p>
                <p className="truncate text-xs text-ink-400">{t.genres.join(", ")}</p>
              </div>
              <span className="shrink-0 rounded-xl bg-gold-500/10 px-3 py-2 text-center text-xs font-semibold text-gold-300 ring-1 ring-gold-500/30">
                {formatDate(t.releaseDate)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function LatestPage() {
  return (
    <>
      <PageHeader
        eyebrow="Fresh arrivals"
        title="Latest releases"
        description="New in cinemas and just released — updated automatically every few hours."
      />
      <Container className="pt-10">
        <Suspense fallback={<PosterGridSkeleton />}>
          <NowPlaying />
        </Suspense>
        <Suspense fallback={null}>
          <Upcoming />
        </Suspense>
      </Container>
    </>
  );
}
