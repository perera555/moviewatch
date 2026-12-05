import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui/primitives";
import { LANGUAGES } from "@/services/catalog";

export const metadata: Metadata = { title: "Categories" };

const GENRES: { name: string; colors: [string, string] }[] = [
  { name: "Action", colors: ["#3b0d0d", "#e63946"] },
  { name: "Adventure", colors: ["#0f3d3e", "#2a9d8f"] },
  { name: "Comedy", colors: ["#3a2a0b", "#f4d35e"] },
  { name: "Crime", colors: ["#1b1035", "#8338ec"] },
  { name: "Drama", colors: ["#3d0c11", "#f6bd60"] },
  { name: "Family", colors: ["#0b3a6b", "#ffb347"] },
  { name: "Horror", colors: ["#0d0d0d", "#6a040f"] },
  { name: "Mystery", colors: ["#14213d", "#9ad1d4"] },
  { name: "Romance", colors: ["#4a0e2e", "#ff6b9d"] },
  { name: "Sci-Fi", colors: ["#001d3d", "#00f5d4"] },
  { name: "Thriller", colors: ["#1b1b1b", "#ff3d7f"] },
  { name: "Documentary", colors: ["#123524", "#a7c957"] },
];

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Explore"
        title="Categories"
        description="Find something new by genre, language or region."
      />
      <Container className="pt-10">
        <h2 className="text-xl font-bold text-white">Genres</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {GENRES.map(({ name, colors: [a, b] }) => (
            <Link
              key={name}
              href={`/movies?genre=${encodeURIComponent(name)}`}
              className="group relative flex aspect-[16/9] items-end overflow-hidden rounded-2xl p-5 ring-1 ring-white/5 transition hover:-translate-y-1 hover:ring-white/30"
              style={{ background: `radial-gradient(100% 120% at 100% 0%, ${b}aa, transparent 60%), linear-gradient(160deg, ${a}, #07070a)` }}
            >
              <span className="font-display text-3xl tracking-wide text-white sm:text-4xl">{name}</span>
              <span className="absolute top-4 right-4 text-xs text-white/50 transition group-hover:text-white">
                Browse →
              </span>
            </Link>
          ))}
        </div>

        <h2 className="mt-16 text-xl font-bold text-white">Languages</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {LANGUAGES.map((lang) => (
            <Link
              key={lang}
              href={`/movies?language=${lang}`}
              className="rounded-2xl bg-ink-800/70 p-6 ring-1 ring-white/5 transition hover:ring-gold-500/50"
            >
              <p className="font-display text-3xl tracking-wide text-white">{lang}</p>
              <p className="mt-1 text-sm text-ink-400">Movies & series</p>
            </Link>
          ))}
        </div>
      </Container>
    </>
  );
}
