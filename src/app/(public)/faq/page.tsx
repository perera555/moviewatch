import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "FAQ" };

const FAQ = [
  ["What is CINEFLIX?", "CINEFLIX is a streaming service for films and series. Search the world's catalogue and watch every title that is licensed for your country and plan."],
  ["Can I watch any movie?", "You can search and discover almost any film, but you can only stream titles CINEFLIX holds rights for in your region. Titles we can't stream yet show “Not currently available” and a “Request this title” button."],
  ["Is there a free plan?", "Yes. The Free plan includes selected titles with advertising. Standard and Premium unlock more of the catalogue with fewer or no ads."],
  ["Why is a title not available in my country?", "Streaming licences are granted per territory. A title may be licensed in one country but not another."],
  ["Which languages are supported?", "We launch with English, Sinhala, Tamil and Hindi, with more languages and subtitles added as rights permit."],
  ["Can I watch on multiple devices?", "Yes, within your plan's screen limit. You can manage signed-in devices from your account."],
  ["How do parental controls work?", "Each profile can have an age rating limit and an optional PIN for mature content."],
  ["How do I cancel?", "Go to Account → Subscription and choose Cancel. You keep access until the end of your billing period."],
];

export default function FaqPage() {
  return (
    <>
      <PageHeader eyebrow="Help" title="Frequently asked questions" description="Everything you need to know about CINEFLIX." />
      <Container className="max-w-4xl pt-12">
        <div className="space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-2xl bg-ink-800/60 ring-1 ring-white/5 open:ring-gold-500/30">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-white">
                {q}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/5 text-gold-400 transition group-open:rotate-45">+</span>
              </summary>
              <p className="px-6 pb-6 leading-relaxed text-ink-300">{a}</p>
            </details>
          ))}
        </div>
      </Container>
    </>
  );
}
