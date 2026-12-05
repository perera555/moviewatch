import type { Metadata } from "next";
import { PlusIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Profiles" };

const PROFILES = [
  { name: "Me", color: "#d4a24c", rating: "All ratings", pin: true },
  { name: "Family", color: "#52a9ff", rating: "Up to PG-13", pin: false },
  { name: "Kids", color: "#3dd68c", rating: "Up to PG", pin: false },
];

export default function ProfilesPage() {
  return (
    <>
      <h1 className="font-display text-5xl tracking-wide text-white">Profiles</h1>
      <p className="mt-1 mb-10 text-ink-300">Separate watchlists, recommendations and parental controls for everyone.</p>
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        {PROFILES.map((p) => (
          <button key={p.name} type="button" className="group text-center">
            <span className="mx-auto grid aspect-square w-full max-w-36 place-items-center rounded-3xl font-display text-6xl text-ink-950 ring-4 ring-transparent transition group-hover:ring-white/60" style={{ background: p.color }}>
              {p.name[0]}
            </span>
            <span className="mt-3 block font-semibold text-white">{p.name}</span>
            <span className="block text-xs text-ink-400">{p.rating}{p.pin ? " · PIN" : ""}</span>
          </button>
        ))}
        <button type="button" className="group text-center">
          <span className="mx-auto grid aspect-square w-full max-w-36 place-items-center rounded-3xl border-2 border-dashed border-ink-600 text-ink-400 transition group-hover:border-gold-500 group-hover:text-gold-400">
            <PlusIcon className="size-10" />
          </span>
          <span className="mt-3 block font-semibold text-ink-300">Add profile</span>
        </button>
      </div>
    </>
  );
}
