import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VideoPlayer } from "@/components/player/video-player";
import { ButtonLink } from "@/components/ui/button";
import { LockIcon } from "@/components/ui/icons";
import { titles } from "@/lib/data/catalog";
import { TMDB_LANGUAGE_CODES } from "@/lib/tmdb";
import { titleHref } from "@/lib/utils";
import { getTitleById } from "@/services/catalog";
import { checkEntitlement, getSubtitleTracks, getViewer, issuePlaybackToken } from "@/services/playback";

export const metadata: Metadata = { title: "Watch" };

export function generateStaticParams() {
  return titles.map((t) => ({ id: t.id }));
}

const REASONS = {
  "not-licensed": ["Not available to stream", "CINEFLIX doesn't hold streaming rights for this title yet."],
  "coming-soon": ["Coming soon", "This title is licensed and will be available shortly."],
  region: ["Not available in your region", "Streaming rights for this title don't cover your country."],
  tier: ["Upgrade to watch", "This title is included with a higher membership plan."],
  age: ["Restricted by parental controls", "This profile's age settings don't allow this title."],
  auth: ["Sign in to watch", "Create a free account or sign in to continue."],
} as const;

async function Watch({
  params,
  searchParams,
}: {
  params: PageProps<"/watch/[id]">["params"];
  searchParams: PageProps<"/watch/[id]">["searchParams"];
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const title = await getTitleById(id);
  if (!title) notFound();

  const entitlement = checkEntitlement(title, await getViewer());
  if (!entitlement.ok) {
    const [heading, text] = REASONS[entitlement.reason];
    return (
      <div className="grid min-h-dvh place-items-center px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-gold-500/10 text-gold-400 ring-1 ring-gold-500/30">
            <LockIcon className="size-7" />
          </div>
          <h1 className="font-display text-5xl tracking-wide text-white">{heading}</h1>
          <p className="mt-3 text-ink-300">{text}</p>
          <div className="mt-8 flex justify-center gap-3">
            <ButtonLink href={titleHref(title)} variant="outline">Back to title</ButtonLink>
            {entitlement.reason === "tier" && <ButtonLink href={`/checkout?plan=${title.tier}`}>Upgrade to {title.tier === "premium" ? "Premium" : "Standard"}</ButtonLink>}
            {entitlement.reason === "auth" && <ButtonLink href="/login">Sign in</ButtonLink>}
          </div>
        </div>
      </div>
    );
  }

  const src = await issuePlaybackToken(title);
  const episodeId = Array.isArray(sp.episode) ? sp.episode[0] : sp.episode;
  const episode = title.seasons?.flatMap((s) => s.episodes.map((e) => ({ ...e, season: s.number }))).find((e) => e.id === episodeId)
    ?? title.seasons?.[0]?.episodes.map((e) => ({ ...e, season: 1 }))[0];
  const { seasons: _seasons, ...saved } = title;

  return (
    <>
    {entitlement.adminPreview && (
      <div className="pointer-events-none fixed top-4 right-4 z-50 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-ink-950 uppercase shadow-lg">
        Admin preview · free
      </div>
    )}
    <VideoPlayer
      src={src}
      title={saved}
      subtitle={episode ? `S${episode.season} E${episode.number} · ${episode.title}` : `${title.year} · ${title.rating}`}
      durationHint={(title.videoUrl ? title.runtime ?? 100 : episode?.runtime ?? title.runtime ?? 100) * 60}
      backHref={titleHref(title)}
      tracks={getSubtitleTracks(title)}
      audioLang={TMDB_LANGUAGE_CODES[title.language] ?? "en"}
      poster={title.backdropUrl ?? title.posterUrl}
      credit={title.credit}
    />
    </>
  );
}

export default function WatchPage({ params, searchParams }: PageProps<"/watch/[id]">) {
  return (
    <main className="min-h-dvh bg-black">
      <Suspense fallback={<div className="skeleton h-dvh w-full" />}>
        <Watch params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
