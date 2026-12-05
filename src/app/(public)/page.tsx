import Link from "next/link";
import { Suspense } from "react";
import { Hero } from "@/components/movie/hero";
import { TitleRow, TitleRowSkeleton } from "@/components/movie/title-row";
import { ButtonLink } from "@/components/ui/button";
import { DevicesIcon, GlobeIcon, ShieldIcon, SparkIcon } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { browse, getCollection, getFeatured, getLicensedTitles, LANGUAGES } from "@/services/catalog";

async function CollectionRow({
  heading,
  subheading,
  collection,
  kind = "movie",
  href,
  ranked,
}: {
  heading: string;
  subheading?: string;
  collection: Parameters<typeof getCollection>[0];
  kind?: "movie" | "series";
  href?: string;
  ranked?: boolean;
}) {
  const titles = await getCollection(collection, kind);
  return (
    <TitleRow
      heading={heading}
      subheading={subheading}
      href={href}
      titles={ranked ? titles.slice(0, 10) : titles}
      ranked={ranked}
    />
  );
}

const NATIVE: Record<string, string> = { Sinhala: "සිංහල", Tamil: "தமிழ்", Hindi: "हिन्दी" };

async function LanguageRow({ language }: { language: "Sinhala" | "Tamil" | "Hindi" }) {
  const titles = await browse("movie", { language });
  return (
    <TitleRow
      heading={`${language} movies`}
      subheading={NATIVE[language]}
      href={`/movies?language=${language}`}
      titles={titles}
    />
  );
}

const FEATURES = [
  { icon: GlobeIcon, title: "Made for every language", text: "English, Sinhala, Tamil, Hindi and more, with subtitles where licensed." },
  { icon: DevicesIcon, title: "Watch anywhere", text: "Pick up where you left off on any device with Continue Watching." },
  { icon: ShieldIcon, title: "Fully licensed", text: "Every stream is rights-cleared for your region — no compromises." },
  { icon: SparkIcon, title: "Free to start", text: "Enjoy selected free titles today, upgrade any time for more." },
];

export default async function HomePage() {
  const [featured, licensed, series] = await Promise.all([
    getFeatured(),
    getLicensedTitles("movie"),
    getLicensedTitles("series"),
  ]);
  const hero = featured[0];
  const fullFilms = licensed.filter((t) => t.videoUrl);
  const streamable = [...licensed, ...series].filter((t) => t.availability === "watch-now" && !t.videoUrl);

  return (
    <>
      {hero && <Hero title={hero} />}

      <div className="relative z-10 -mt-24 space-y-2">
        <TitleRow
          heading="Watch full films now — free"
          subheading="Real films, licensed for streaming (Creative Commons & public domain)"
          href="/movies"
          titles={fullFilms}
        />
        <TitleRow
          heading="CINEFLIX originals — preview"
          subheading="Licensed titles whose video uploads are coming soon"
          href="/movies"
          titles={streamable}
        />
        <Suspense fallback={<TitleRowSkeleton />}>
          <CollectionRow heading="Top 10 this week" collection="trending" ranked href="/trending" />
        </Suspense>
        <Suspense fallback={<TitleRowSkeleton />}>
          <CollectionRow heading="Popular movies" subheading="What the world is watching" collection="popular" href="/popular" />
        </Suspense>
        <TitleRow heading="Original series" href="/series" titles={series} />
        <Suspense fallback={<TitleRowSkeleton />}>
          <CollectionRow heading="Trending series" collection="trending" kind="series" href="/series" />
        </Suspense>
        <Suspense fallback={<TitleRowSkeleton />}>
          <CollectionRow heading="New releases" subheading="Updated automatically as films release" collection="now_playing" href="/latest" />
        </Suspense>
        <Suspense fallback={<TitleRowSkeleton />}>
          <CollectionRow heading="Coming soon" collection="upcoming" href="/latest" />
        </Suspense>
        <Suspense fallback={<TitleRowSkeleton />}>
          <CollectionRow heading="Critically acclaimed" collection="top_rated" href="/popular" />
        </Suspense>
        {(["Sinhala", "Tamil", "Hindi"] as const).map((language) => (
          <Suspense key={language} fallback={<TitleRowSkeleton />}>
            <LanguageRow language={language} />
          </Suspense>
        ))}
      </div>

      {/* Languages */}
      <Container className="mt-16">
        <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Browse by language</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {LANGUAGES.map((lang, i) => (
            <Link
              key={lang}
              href={`/movies?language=${lang}`}
              className="group relative overflow-hidden rounded-2xl p-6 ring-1 ring-white/5 transition hover:ring-gold-500/50"
              style={{
                background: `linear-gradient(135deg, ${["#3d0c11", "#0f3d3e", "#1b1035", "#3a2a0b"][i]}, #0c0c11)`,
              }}
            >
              <p className="font-display text-4xl tracking-wide text-white">{lang}</p>
              <p className="mt-1 text-sm text-ink-300 group-hover:text-gold-300">Explore titles →</p>
              <span className="absolute -right-4 -bottom-8 font-display text-9xl text-white/5 transition group-hover:text-white/10">
                {lang.slice(0, 2)}
              </span>
            </Link>
          ))}
        </div>
      </Container>

      {/* Features + CTA */}
      <Container className="mt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink-900 p-8 ring-1 ring-white/5 sm:p-14">
          <div className="pointer-events-none absolute -top-40 -right-40 size-[500px] rounded-full bg-gold-500/15 blur-[120px]" />
          <div className="relative grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Join CINEFLIX</p>
              <h2 className="mt-3 font-display text-5xl leading-none tracking-wide text-white sm:text-6xl">
                Your next favourite story <span className="text-gradient-gold">starts here.</span>
              </h2>
              <p className="mt-5 max-w-lg text-ink-300">
                Create a free account to build your watchlist, resume where you left off and get
                recommendations made for you.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/register" size="lg">Create free account</ButtonLink>
                <ButtonLink href="/pricing" size="lg" variant="outline">Compare plans</ButtonLink>
              </div>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/5">
                  <Icon className="size-6 text-gold-400" />
                  <p className="mt-3 font-semibold text-white">{title}</p>
                  <p className="mt-1 text-sm text-ink-300">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </>
  );
}
