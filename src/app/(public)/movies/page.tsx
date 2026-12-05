import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseView } from "@/components/movie/browse-view";
import { PosterGridSkeleton } from "@/components/movie/poster-card";
import { Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Movies" };

export default function MoviesPage({ searchParams }: PageProps<"/movies">) {
  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Movies"
        description="Browse films from around the world. Titles marked “Stream” are licensed to play in your region."
      />
      <Container className="pt-6">
        <Suspense fallback={<PosterGridSkeleton />}>
          <BrowseView kind="movie" searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
