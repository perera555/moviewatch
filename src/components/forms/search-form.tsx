"use client";

import Form from "next/form";
import { SearchIcon } from "@/components/ui/icons";

export function SearchForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <Form action="/search" className="relative max-w-3xl" role="search">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-5 size-6 -translate-y-1/2 text-gold-400" />
      <input
        name="q"
        defaultValue={defaultValue}
        autoFocus
        placeholder="Search by title, actor, director, genre or keyword"
        aria-label="Search"
        className="h-16 w-full rounded-2xl bg-ink-800/80 pr-32 pl-14 text-lg text-white shadow-[0_20px_60px_-25px_rgb(212_162_76/0.4)] ring-1 ring-white/10 placeholder:text-ink-400 focus:ring-2 focus:ring-gold-500/70 focus:outline-none"
      />
      <button
        type="submit"
        className="absolute top-1/2 right-2.5 h-11 -translate-y-1/2 rounded-xl bg-gold-500 px-5 text-sm font-semibold text-ink-950 transition hover:bg-gold-400"
      >
        Search
      </button>
    </Form>
  );
}
