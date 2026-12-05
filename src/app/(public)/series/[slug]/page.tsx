import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TitleDetail, TitleDetailSkeleton } from "@/components/movie/title-detail";
import { getTitle, localSlugs } from "@/services/catalog";

export function generateStaticParams() {
  return localSlugs("series");
}

export async function generateMetadata({ params }: PageProps<"/series/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const title = await getTitle("series", slug);
  return title ? { title: title.title, description: title.synopsis } : { title: "Not found" };
}

async function Series({ params }: { params: PageProps<"/series/[slug]">["params"] }) {
  const { slug } = await params;
  const title = await getTitle("series", slug);
  if (!title) notFound();
  return <TitleDetail title={title} />;
}

export default function SeriesDetailPage({ params }: PageProps<"/series/[slug]">) {
  return (
    <Suspense fallback={<TitleDetailSkeleton />}>
      <Series params={params} />
    </Suspense>
  );
}
