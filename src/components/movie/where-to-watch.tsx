/* eslint-disable @next/next/no-img-element */
import { TrailerButton } from "@/components/movie/trailer-button";
import { tmdbEnabled, tmdbExtras, type WatchProvider } from "@/lib/tmdb";
import type { Title } from "@/types/catalog";

const REGION_NAME: Record<string, string> = { LK: "Sri Lanka", IN: "India", US: "the United States" };

/** Official trailer button (TMDB → YouTube). Renders nothing when there's no trailer. */
export async function TrailerSlot({ title }: { title: Title }) {
  if (!tmdbEnabled || !title.tmdbId) return null;
  const { trailerKey } = await tmdbExtras(title.kind, title.tmdbId);
  return trailerKey ? <TrailerButton youtubeKey={trailerKey} title={title.title} /> : null;
}

/**
 * Where to watch this title legally — streaming services, free-with-ads,
 * rent and buy — for the viewer's country. Data: TMDB + JustWatch.
 */
export async function WhereToWatch({ title }: { title: Title }) {
  if (!tmdbEnabled || !title.tmdbId) return null;
  const { watch } = await tmdbExtras(title.kind, title.tmdbId);

  const groups: { label: string; items: WatchProvider[] }[] = watch
    ? [
        { label: "Stream", items: watch.stream },
        { label: "Free", items: watch.free },
        { label: "Rent", items: watch.rent },
        { label: "Buy", items: watch.buy },
      ].filter((g) => g.items.length)
    : [];

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold text-white">Where to watch</h2>
      {groups.length ? (
        <>
          <p className="mt-1 text-sm text-ink-400">
            Legal options in {REGION_NAME[watch!.region] ?? watch!.region}
            {watch!.region !== "LK" && " (nothing is listed for Sri Lanka yet)"}.
          </p>
          <div className="mt-5 space-y-4">
            {groups.map((g) => (
              <div key={g.label} className="flex flex-wrap items-center gap-3">
                <span className="w-14 shrink-0 text-xs font-semibold tracking-wider text-ink-400 uppercase">{g.label}</span>
                {g.items.map((p) => (
                  <a
                    key={p.name}
                    href={watch!.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${g.label} on ${p.name}`}
                    className="flex items-center gap-2 rounded-xl bg-ink-800/80 py-1.5 pr-3 pl-1.5 text-sm text-ink-100 ring-1 ring-white/10 transition hover:ring-gold-500/60"
                  >
                    <img src={p.logo} alt="" width={28} height={28} className="size-7 rounded-lg" loading="lazy" />
                    {p.name}
                  </a>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-ink-400">
            Streaming availability by{" "}
            <a href="https://www.justwatch.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink-200">JustWatch</a>
            , via TMDB. Services and prices can change.
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-ink-400">
          No streaming, rental or purchase options are listed for this title yet. Add it to your watchlist and request it below.
        </p>
      )}
    </section>
  );
}
