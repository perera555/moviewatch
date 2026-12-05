import Link from "next/link";
import { Artwork } from "@/components/movie/artwork";
import { PlayIcon, StarIcon } from "@/components/ui/icons";
import { cn, titleHref } from "@/lib/utils";
import type { Title } from "@/types/catalog";

export function PosterCard({ title, className, rank }: { title: Title; className?: string; rank?: number }) {
  const playable = title.availability === "watch-now";
  return (
    <Link
      href={titleHref(title)}
      className={cn("group relative block shrink-0 focus-visible:outline-none", className)}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-ink-800 ring-1 ring-white/5 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-gold-500/50 group-hover:shadow-[0_20px_50px_-15px_rgb(212_162_76/0.35)] group-focus-visible:ring-2 group-focus-visible:ring-gold-400">
        <Artwork title={title} className="transition-transform duration-500 group-hover:scale-105" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute top-2 left-2 flex gap-1">
          {playable && (
            <span className="rounded-md bg-mint-500/90 px-1.5 py-0.5 text-[10px] font-bold text-ink-950 uppercase">
              Stream
            </span>
          )}
          {title.kind === "series" && (
            <span className="rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white uppercase backdrop-blur">
              Series
            </span>
          )}
        </div>

        {title.score > 0 && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-semibold text-gold-300 backdrop-blur">
            <StarIcon className="size-3" /> {title.score.toFixed(1)}
          </span>
        )}

        {playable && (
          <span className="absolute inset-0 m-auto grid size-12 scale-75 place-items-center rounded-full bg-gold-500 text-ink-950 opacity-0 shadow-xl transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
            <PlayIcon className="ml-0.5 size-5" />
          </span>
        )}
        {rank !== undefined && (
          <span className="pointer-events-none absolute right-2 bottom-1 font-display text-6xl leading-none text-gold-400 drop-shadow-[0_4px_10px_rgb(0_0_0/0.9)]">
            {rank}
          </span>
        )}
      </div>

      <div className="mt-2.5 px-0.5">
        <p className="truncate text-sm font-semibold text-ink-100 group-hover:text-white">{title.title}</p>
        <p className="mt-0.5 truncate text-xs text-ink-400">
          {[title.year || null, title.language, title.genres[0]].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
}

export function PosterGrid({ titles }: { titles: Title[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {titles.map((t) => (
        <PosterCard key={t.id} title={t} />
      ))}
    </div>
  );
}

export function PosterGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[2/3] rounded-xl" />
          <div className="skeleton mt-3 h-3 w-3/4 rounded" />
          <div className="skeleton mt-2 h-2.5 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}
