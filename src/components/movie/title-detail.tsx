import { Suspense } from "react";
import { Artwork } from "@/components/movie/artwork";
import { AvailabilityBadge, TierBadge } from "@/components/movie/availability-badge";
import { RequestTitleButton, WatchlistButton } from "@/components/movie/title-actions";
import { TitleRow, TitleRowSkeleton } from "@/components/movie/title-row";
import { TrailerSlot, WhereToWatch } from "@/components/movie/where-to-watch";
import { DownloadButton } from "@/components/pwa/pwa";
import { EpisodeList } from "@/components/series/episode-list";
import { ButtonLink } from "@/components/ui/button";
import { ClockIcon, GlobeIcon, LockIcon, PlayIcon, StarIcon } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { formatRuntime } from "@/lib/utils";
import { getRelated } from "@/services/catalog";
import type { Title } from "@/types/catalog";

const NOTICE: Partial<Record<Title["availability"], { title: string; text: string }>> = {
  unavailable: {
    title: "Not currently available to stream on CINEFLIX",
    text: "We show details for this title so you can discover it, but we don't hold streaming rights for it yet. Request it and we'll let rights holders know there's demand.",
  },
  "not-in-region": {
    title: "Not available in your region",
    text: "Streaming rights for this title don't cover your country yet. Availability may change as licences expand.",
  },
  "coming-soon": {
    title: "Coming soon",
    text: "This title is licensed and arriving on CINEFLIX shortly. Add it to your watchlist to be notified.",
  },
  trailer: {
    title: "Trailer only",
    text: "The full title isn't streaming yet. Request it to help us prioritise licensing.",
  },
};

async function Related({ title }: { title: Title }) {
  const related = await getRelated(title);
  return <TitleRow heading="More like this" titles={related} />;
}

export function TitleDetail({ title }: { title: Title }) {
  const playable = title.availability === "watch-now";
  const notice = NOTICE[title.availability];
  const { seasons: _seasons, ...saved } = title;

  const facts = [
    { label: "Director", value: title.director },
    { label: "Language", value: title.language },
    { label: "Country", value: title.country },
    { label: "Age rating", value: title.rating },
    { label: "Released", value: title.year ? String(title.year) : "" },
  ].filter((f) => f.value);

  return (
    <article>
      {/* Backdrop header */}
      <section className="relative isolate overflow-hidden pt-28 pb-14 sm:pt-36">
        <div className="absolute inset-0 -z-10">
          <Artwork title={title} variant="backdrop" priority className="opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-ink-950/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/90 to-transparent" />
        </div>

        <Container className="grid gap-10 md:grid-cols-[260px_1fr] md:items-end lg:grid-cols-[300px_1fr]">
          <div className="relative mx-auto aspect-[2/3] w-52 overflow-hidden rounded-2xl shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] ring-1 ring-white/10 md:mx-0 md:w-full">
            <Artwork title={title} sizes="300px" priority />
          </div>

          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">
                {title.kind === "series" ? "Series" : "Film"}
              </span>
              <AvailabilityBadge availability={title.availability} />
              {title.availability !== "unavailable" && <TierBadge tier={title.tier} />}
            </div>
            <h1 className="mt-3 font-display text-5xl leading-[0.9] tracking-wide text-white sm:text-7xl">
              {title.title}
            </h1>
            {title.tagline && <p className="mt-3 text-lg text-gold-300/90 italic">{title.tagline}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-300">
              {title.score > 0 && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-gold-300">
                  <StarIcon className="size-4" /> {title.score.toFixed(1)} / 10
                </span>
              )}
              {title.year > 0 && <span>{title.year}</span>}
              {title.runtime && (
                <span className="inline-flex items-center gap-1.5"><ClockIcon className="size-4" />{formatRuntime(title.runtime)}</span>
              )}
              {title.language && (
                <span className="inline-flex items-center gap-1.5"><GlobeIcon className="size-4" />{title.language}</span>
              )}
              <span className="rounded border border-ink-400 px-1.5 text-xs">{title.rating}</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {title.genres.map((g) => (
                <span key={g} className="rounded-full bg-white/5 px-3 py-1 text-xs text-ink-100 ring-1 ring-white/10">{g}</span>
              ))}
            </div>

            <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink-100/90 sm:text-lg">{title.synopsis}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {playable ? (
                <ButtonLink href={`/watch/${title.id}`} size="lg">
                  <PlayIcon className="size-5" /> {title.kind === "series" ? "Play S1 E1" : "Watch now"}
                </ButtonLink>
              ) : title.availability === "unavailable" || title.availability === "trailer" ? (
                <RequestTitleButton titleId={title.id} name={title.title} />
              ) : (
                <ButtonLink href="#" size="lg" variant="outline" aria-disabled className="pointer-events-none opacity-70">
                  <LockIcon className="size-5" /> {title.availability === "coming-soon" ? "Coming soon" : "Unavailable here"}
                </ButtonLink>
              )}
              <Suspense fallback={null}>
                <TrailerSlot title={title} />
              </Suspense>
              <WatchlistButton title={saved} />
              {playable && title.downloadable && <DownloadButton title={saved} />}
            </div>

            {title.credit && <p className="mt-5 max-w-2xl text-xs text-ink-400">{title.credit}</p>}

            {notice && (
              <div className="mt-6 max-w-2xl rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm">
                <p className="font-semibold text-white">{notice.title}</p>
                <p className="mt-1 text-ink-300">{notice.text}</p>
              </div>
            )}
          </div>
        </Container>
      </section>

      <Container className="grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          {title.seasons && <EpisodeList seasons={title.seasons} titleId={title.id} playable={playable} />}

          {!playable && (
            <Suspense fallback={<div className="skeleton mt-10 h-28 rounded-2xl" />}>
              <WhereToWatch title={title} />
            </Suspense>
          )}

          {title.cast.length > 0 && (
            <section className="mt-2">
              <h2 className="text-xl font-bold text-white">Cast</h2>
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {title.cast.map((name) => (
                  <li key={name} className="flex items-center gap-3 rounded-xl bg-ink-800/60 p-3 ring-1 ring-white/5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-500/40 to-ink-700 text-sm font-bold text-white">
                      {name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                    </span>
                    <span className="truncate text-sm text-ink-100">{name}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="h-fit rounded-2xl bg-ink-800/60 p-6 ring-1 ring-white/5 lg:sticky lg:top-24">
          <h2 className="text-sm font-semibold tracking-[0.2em] text-ink-400 uppercase">Details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-4 border-b border-white/5 pb-3 last:border-0">
                <dt className="text-ink-400">{f.label}</dt>
                <dd className="text-right text-ink-100">{f.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </Container>

      <div className="mt-14">
        <Suspense fallback={<TitleRowSkeleton />}>
          <Related title={title} />
        </Suspense>
      </div>
    </article>
  );
}

export function TitleDetailSkeleton() {
  return (
    <div className="pt-36">
      <Container className="grid gap-10 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr]">
        <div className="skeleton mx-auto aspect-[2/3] w-52 rounded-2xl md:w-full" />
        <div className="space-y-4 self-end">
          <div className="skeleton h-4 w-32 rounded" />
          <div className="skeleton h-16 w-3/4 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded" />
          <div className="skeleton h-20 w-full max-w-2xl rounded-lg" />
          <div className="flex gap-3">
            <div className="skeleton h-13 w-40 rounded-full" />
            <div className="skeleton h-13 w-36 rounded-full" />
          </div>
        </div>
      </Container>
    </div>
  );
}
