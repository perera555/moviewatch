import Link from "next/link";
import { ContinueWatching } from "@/components/account/saved-lists";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";

const TILES = [
  { href: "/account/watchlist", title: "Watchlist", text: "Titles you saved for later" },
  { href: "/account/downloads", title: "Downloads", text: "Watch offline on this device" },
  { href: "/account/subscription", title: "Subscription", text: "Your plan and billing" },
  { href: "/account/profiles", title: "Profiles", text: "Profiles & parental controls" },
  { href: "/account/devices", title: "Devices", text: "Where you're signed in" },
  { href: "/account/settings", title: "Settings", text: "Language, subtitles, privacy" },
];

export default function AccountOverview() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-wide text-white">My CINEFLIX</h1>
          <p className="mt-1 text-ink-300">You&apos;re browsing as a guest on the Free plan.</p>
        </div>
        <ButtonLink href="/pricing">Upgrade plan</ButtonLink>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TILES.map((t) => (
          <Link key={t.href} href={t.href}>
            <Card className="h-full transition hover:ring-gold-500/40">
              <p className="font-semibold text-white">{t.title}</p>
              <p className="mt-1 text-sm text-ink-400">{t.text}</p>
            </Card>
          </Link>
        ))}
      </div>
      <h2 className="mt-12 mb-5 text-xl font-bold text-white">Continue watching</h2>
      <ContinueWatching />
    </>
  );
}
