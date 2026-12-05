import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TitleDetail, TitleDetailSkeleton } from "@/components/movie/title-detail";
import { getTitle, localSlugs } from "@/services/catalog";

export function generateStaticParams() {
  return localSlugs("movie");
}

export async function generateMetadata({ params }: PageProps<"/movie/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const title = await getTitle("movie", slug);
  return title ? { title: title.title, description: title.synopsis } : { title: "Not found" };
}

async function Movie({ params }: { params: PageProps<"/movie/[slug]">["params"] }) {
  const { slug } = await params;
  const title = await getTitle("movie", slug);
  if (!title) notFound();
  return <TitleDetail title={title} />;
}

export default function MoviePage({ params }: PageProps<"/movie/[slug]">) {
  return (
    <Suspense fallback={<TitleDetailSkeleton />}>
      <Movie params={params} />
    </Suspense>
  );
}
