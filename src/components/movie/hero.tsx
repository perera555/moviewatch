import { Artwork } from "@/components/movie/artwork";
import { AvailabilityBadge, TierBadge } from "@/components/movie/availability-badge";
import { ButtonLink } from "@/components/ui/button";
import { InfoIcon, PlayIcon, StarIcon } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { formatRuntime, titleHref } from "@/lib/utils";
import type { Title } from "@/types/catalog";

export function Hero({ title }: { title: Title }) {
  const meta = [
    title.year || null,
    title.rating,
    title.runtime ? formatRuntime(title.runtime) : title.seasons ? `${title.seasons.length} season${title.seasons.length > 1 ? "s" : ""}` : null,
    title.language,
  ].filter(Boolean);

  return (
    <section className="relative isolate flex min-h-[88vh] items-end overflow-hidden pb-20 sm:min-h-[92vh]">
      <div className="absolute inset-0 -z-10">
        <Artwork title={title} variant="backdrop" priority />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-black/40" />
        {/* Large decorative title for gradient-only artwork */}
        {!title.backdropUrl && (
          <p
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-[-2vw] hidden -translate-y-1/2 font-display text-[14vw] leading-[0.85] text-white/[0.06] select-none lg:block"
          >
            {title.title}
          </p>
        )}
      </div>

      <Container>
        <div className="max-w-2xl animate-fade-up">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">
              {title.kind === "series" ? "Series" : "Film"} · Featured
            </span>
            <AvailabilityBadge availability={title.availability} />
            <TierBadge tier={title.tier} />
          </div>
          <h1 className="font-display text-6xl leading-[0.9] tracking-wide text-white drop-shadow-2xl sm:text-7xl lg:text-8xl">
            {title.title}
          </h1>
          {title.tagline && <p className="mt-4 text-lg text-gold-300/90 italic sm:text-xl">{title.tagline}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-300">
            <span className="inline-flex items-center gap-1 font-semibold text-gold-300">
              <StarIcon className="size-4" /> {title.score.toFixed(1)}
            </span>
            {meta.map((m) => (
              <span key={String(m)} className="before:mr-3 before:text-ink-600 before:content-['•']">
                {m}
              </span>
            ))}
          </div>
          <p className="mt-5 line-clamp-3 max-w-xl text-base leading-relaxed text-ink-100/90 sm:text-lg">
            {title.synopsis}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {title.availability === "watch-now" ? (
              <ButtonLink href={`/watch/${title.id}`} size="lg">
                <PlayIcon className="size-5" /> Watch now
              </ButtonLink>
            ) : (
              <ButtonLink href={titleHref(title)} size="lg">
                <PlayIcon className="size-5" /> Watch trailer
              </ButtonLink>
            )}
            <ButtonLink href={titleHref(title)} size="lg" variant="secondary">
              <InfoIcon className="size-5" /> More info
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
