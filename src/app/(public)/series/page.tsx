import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseView } from "@/components/movie/browse-view";
import { PosterGridSkeleton } from "@/components/movie/poster-card";
import { Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "TV Series" };

export default function SeriesPage({ searchParams }: PageProps<"/series">) {
  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="TV Series"
        description="Binge-worthy series, seasons and episodes — originals and favourites from every corner of the world."
      />
      <Container className="pt-6">
        <Suspense fallback={<PosterGridSkeleton />}>
          <BrowseView kind="series" searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
