import Link from "next/link";
import { PlayIcon } from "@/components/ui/icons";
import type { Season } from "@/types/catalog";

export function EpisodeList({
  seasons,
  titleId,
  playable,
}: {
  seasons: Season[];
  titleId: string;
  playable: boolean;
}) {
  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold text-white">Episodes</h2>
      <div className="mt-5 space-y-3">
        {seasons.map((season) => (
          <details
            key={season.number}
            open={season.number === 1}
            className="group overflow-hidden rounded-2xl bg-ink-800/60 ring-1 ring-white/5 open:ring-gold-500/20"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold text-white hover:bg-white/[0.02]">
              <span>Season {season.number}</span>
              <span className="text-sm font-normal text-ink-400">
                {season.episodes.length} episodes
                <span className="ml-3 inline-block transition group-open:rotate-180">⌄</span>
              </span>
            </summary>
            <ol className="divide-y divide-white/5 border-t border-white/5">
              {season.episodes.map((ep) => (
                <li key={ep.id}>
                  <Link
                    href={playable ? `/watch/${titleId}?episode=${ep.id}` : "#"}
                    aria-disabled={!playable}
                    className="group/ep flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.03] aria-disabled:pointer-events-none"
                  >
                    <span className="w-6 text-center font-display text-2xl text-ink-400 group-hover/ep:text-gold-400">
                      {ep.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink-100">{ep.title}</p>
                      <p className="truncate text-sm text-ink-400">{ep.synopsis}</p>
                    </div>
                    <span className="shrink-0 text-sm text-ink-400">{ep.runtime}m</span>
                    {playable && (
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/5 text-white ring-1 ring-white/10 transition group-hover/ep:bg-gold-500 group-hover/ep:text-ink-950">
                        <PlayIcon className="ml-0.5 size-4" />
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </section>
  );
}
