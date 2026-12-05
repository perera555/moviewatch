import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card, Container, PageHeader } from "@/components/ui/primitives";
import { Field, Select, Textarea } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Support" title="Contact us" description="Questions, partnerships or a takedown request — we're here to help." />
      <Container className="grid gap-8 pt-12 lg:grid-cols-[1fr_360px]">
        <Card className="p-8">
          <form className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" name="name" autoComplete="name" required />
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <div className="sm:col-span-2">
              <Select label="Topic" name="topic" options={["Account & billing", "Playback help", "Content partnership", "Copyright / takedown", "Other"]} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Message" name="message" rows={6} required />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" size="lg">Send message</Button>
            </div>
          </form>
        </Card>
        <div className="space-y-4">
          {[
            ["Help centre", "Browse answers to common questions in our FAQ."],
            ["Filmmakers & distributors", "Partner with us to bring your titles to a global audience."],
            ["Copyright complaints", "Report content you believe infringes your rights. We review every notice."],
          ].map(([t, d]) => (
            <Card key={t}>
              <p className="font-semibold text-white">{t}</p>
              <p className="mt-1 text-sm text-ink-300">{d}</p>
            </Card>
          ))}
        </div>
      </Container>
    </>
  );
}
