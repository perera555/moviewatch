import type { Metadata } from "next";
import { InstallButton } from "@/components/pwa/pwa";
import { Card, Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Get the app" };

const PLATFORMS = [
  {
    name: "Windows",
    icon: "⊞",
    steps: ["Open CINEFLIX in Microsoft Edge or Google Chrome.", "Click “Install app” above, or the install icon in the address bar.", "CINEFLIX opens in its own window and appears in the Start menu."],
  },
  {
    name: "Mac",
    icon: "⌘",
    steps: ["Safari (macOS Sonoma or later): File → Add to Dock.", "Chrome or Edge: click the install icon in the address bar.", "Launch CINEFLIX from the Dock or Launchpad."],
  },
  {
    name: "iPhone & iPad",
    icon: "📱",
    steps: ["Open CINEFLIX in Safari.", "Tap the Share button, then “Add to Home Screen”.", "Tap Add — CINEFLIX opens full screen like a native app."],
  },
  {
    name: "Android",
    icon: "🤖",
    steps: ["Open CINEFLIX in Chrome.", "Tap “Install app” above, or ⋮ → Install app.", "Find CINEFLIX in your app drawer."],
  },
];

export default function InstallPage() {
  return (
    <>
      <PageHeader
        eyebrow="Apps"
        title="CINEFLIX on every screen"
        description="Install CINEFLIX on Windows, Mac, iPhone, iPad and Android — full screen, launch from your home screen, and watch downloads offline."
      >
        <InstallButton className="inline-flex h-11 items-center gap-2 rounded-full bg-gold-500 px-5 text-sm font-semibold text-ink-950 hover:bg-gold-400" />
      </PageHeader>
      <Container className="grid gap-6 pt-12 md:grid-cols-2">
        {PLATFORMS.map((p) => (
          <Card key={p.name} className="p-8">
            <div className="flex items-center gap-4">
              <span className="grid size-14 place-items-center rounded-2xl bg-gold-500/10 text-2xl ring-1 ring-gold-500/30">{p.icon}</span>
              <h2 className="font-display text-4xl tracking-wide text-white">{p.name}</h2>
            </div>
            <ol className="mt-6 space-y-3">
              {p.steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-ink-300">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/5 text-xs font-bold text-gold-300">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </Container>
    </>
  );
}
