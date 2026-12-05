import Link from "next/link";
import { Container, Logo } from "@/components/ui/primitives";
import { FOOTER_LINKS, SITE } from "@/constants/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5 bg-ink-950/80">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-300">{SITE.description}</p>
            <p className="mt-6 text-xs text-ink-400">
              Available in English, Sinhala, Tamil, Hindi and more as rights and subtitles permit.
            </p>
          </div>
          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-xs font-semibold tracking-[0.2em] text-ink-400 uppercase">{group}</h3>
              <ul className="mt-4 space-y-2.5">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-ink-300 transition-colors hover:text-gold-300">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/5 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {SITE.name}. Title availability varies by country and membership.</p>
          <p>
            Metadata and artwork provided by{" "}
            <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="text-ink-300 hover:text-gold-300">
              TMDB
            </a>
            . This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </Container>
    </footer>
  );
}
