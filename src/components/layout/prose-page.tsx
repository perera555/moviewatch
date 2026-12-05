import { Container, PageHeader } from "@/components/ui/primitives";

export function ProsePage({
  eyebrow,
  title,
  description,
  sections,
  note,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  sections: { heading: string; body: string | string[] }[];
  note?: string;
}) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <Container className="grid gap-12 pt-14 lg:grid-cols-[220px_1fr]">
        <nav className="hidden lg:block" aria-label="On this page">
          <ul className="sticky top-28 space-y-2 border-l border-white/10 text-sm">
            {sections.map((s, i) => (
              <li key={s.heading}>
                <a href={`#s${i}`} className="-ml-px block border-l border-transparent pl-4 text-ink-400 hover:border-gold-500 hover:text-white">
                  {s.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl space-y-10">
          {note && (
            <p className="rounded-2xl border border-gold-500/30 bg-gold-500/5 p-4 text-sm text-gold-300">{note}</p>
          )}
          {sections.map((s, i) => (
            <section key={s.heading} id={`s${i}`} className="scroll-mt-28">
              <h2 className="text-2xl font-bold text-white">{s.heading}</h2>
              {(Array.isArray(s.body) ? s.body : [s.body]).map((p, j) => (
                <p key={j} className="mt-3 leading-relaxed text-ink-300">{p}</p>
              ))}
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
