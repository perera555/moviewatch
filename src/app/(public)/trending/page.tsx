import type { Metadata } from "next";
import { CollectionPage } from "@/components/movie/collection-page";

export const metadata: Metadata = { title: "Trending" };

export default function TrendingPage() {
  return (
    <CollectionPage
      eyebrow="This week"
      title="Trending"
      description="The films and series everyone is talking about right now."
      collection="trending"
    />
  );
}
