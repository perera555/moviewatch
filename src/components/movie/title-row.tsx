import Link from "next/link";
import { PosterCard } from "@/components/movie/poster-card";
import { ChevronRight } from "@/components/ui/icons";
import type { Title } from "@/types/catalog";

export function TitleRow({
  heading,
  subheading,
  href,
  titles,
  ranked,
}: {
  heading: string;
  subheading?: string;
  href?: string;
  titles: Title[];
  ranked?: boolean;
}) {
  if (!titles.length) return null;
  return (
    <section className="relative py-5">
      <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">{heading}</h2>
          {subheading && <p className="mt-1 text-sm text-ink-400">{subheading}</p>}
        </div>
        {href && (
          <Link
            href={href}
            className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-ink-300 hover:text-gold-300"
          >
            See all <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      <div className="scroll-row mx-auto mt-4 flex max-w-[1440px] gap-4 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-10">
        {titles.map((t, i) => (
          <PosterCard
            key={t.id}
            title={t}
            rank={ranked ? i + 1 : undefined}
            className="w-[42vw] sm:w-44 lg:w-48"
          />
        ))}
      </div>
    </section>
  );
}

export function TitleRowSkeleton() {
  return (
    <section className="py-5">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="skeleton h-6 w-48 rounded" />
        <div className="mt-4 flex gap-4 overflow-hidden">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="skeleton aspect-[2/3] w-[42vw] shrink-0 rounded-xl sm:w-44 lg:w-48" />
          ))}
        </div>
      </div>
    </section>
  );
}
