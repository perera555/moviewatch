import Link from "next/link";
import { Logo } from "@/components/ui/primitives";
import { titles } from "@/lib/data/catalog";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const wall = titles.slice(0, 12);
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="relative flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="CINEFLIX home"><Logo /></Link>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-md animate-fade-up">{children}</div>
        </div>
        <p className="text-xs text-ink-400">
          By continuing you agree to our <Link href="/terms" className="underline hover:text-white">Terms</Link> and{" "}
          <Link href="/privacy" className="underline hover:text-white">Privacy notice</Link>.
        </p>
      </div>

      {/* Poster wall */}
      <div className="relative hidden overflow-hidden lg:block" aria-hidden>
        <div className="absolute inset-0 grid -rotate-6 scale-125 grid-cols-4 gap-4 p-4 opacity-70">
          {wall.map((t) => (
            <div
              key={t.id}
              className="grain relative aspect-[2/3] overflow-hidden rounded-xl"
              style={{ background: `radial-gradient(120% 80% at 80% 10%, ${t.palette[1]}cc, transparent 55%), linear-gradient(160deg, ${t.palette[0]}, #07070a 85%)` }}
            >
              <p className="absolute bottom-3 left-3 font-display text-2xl leading-none text-white">{t.title}</p>
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/40 to-ink-950/60" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="font-display text-6xl leading-none tracking-wide text-white">
            Stories from <span className="text-gradient-gold">everywhere.</span>
          </p>
          <p className="mt-3 max-w-md text-ink-300">Films and series in English, Sinhala, Tamil, Hindi and more.</p>
        </div>
      </div>
    </div>
  );
}
