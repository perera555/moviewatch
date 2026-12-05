import { Suspense } from "react";
import { PosterGrid, PosterGridSkeleton } from "@/components/movie/poster-card";
import { TitleRow } from "@/components/movie/title-row";
import { Container, PageHeader } from "@/components/ui/primitives";
import type { TmdbCollection } from "@/lib/tmdb";
import { getCollection } from "@/services/catalog";

async function Grid({ collection }: { collection: TmdbCollection }) {
  const [movies, series] = await Promise.all([
    getCollection(collection, "movie"),
    getCollection(collection === "now_playing" || collection === "upcoming" ? "now_playing" : collection, "series"),
  ]);
  return (
    <>
      <PosterGrid titles={movies} />
      <div className="-mx-4 mt-14 sm:-mx-6 lg:-mx-10">
        <TitleRow heading="Series" titles={series} />
      </div>
    </>
  );
}

export function CollectionPage({
  eyebrow,
  title,
  description,
  collection,
}: {
  eyebrow: string;
  title: string;
  description: string;
  collection: TmdbCollection;
}) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <Container className="pt-10">
        <Suspense fallback={<PosterGridSkeleton />}>
          <Grid collection={collection} />
        </Suspense>
      </Container>
    </>
  );
}
