import type { Metadata } from "next";
import { CollectionPage } from "@/components/movie/collection-page";

export const metadata: Metadata = { title: "Popular" };

export default function PopularPage() {
  return (
    <CollectionPage
      eyebrow="All-time favourites"
      title="Popular"
      description="Crowd favourites and the most-watched titles worldwide."
      collection="popular"
    />
  );
}
