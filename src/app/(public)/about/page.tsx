import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <ProsePage
      eyebrow="Company"
      title="About CINEFLIX"
      description="A global home for films and series — built on fair licensing and great storytelling."
      sections={[
        {
          heading: "Our mission",
          body: "CINEFLIX helps viewers everywhere discover films and series, and watch every title we are authorised to offer in their country. We champion independent filmmakers and regional cinema alongside global favourites.",
        },
        {
          heading: "Every language",
          body: "We launch with English, Sinhala, Tamil and Hindi, and add languages and subtitles as rights allow.",
        },
        {
          heading: "Licensed, always",
          body: [
            "Each title on CINEFLIX is backed by a documented streaming licence or verified public-domain status. Availability can vary by country because licences cover specific territories.",
            "If a film you want isn't streaming yet, use “Request this title” on its page. Requests help us prioritise what to license next.",
          ],
        },
        {
          heading: "For filmmakers",
          body: "Independent producers and distributors can partner with CINEFLIX through written distribution agreements with transparent revenue sharing. Contact us to learn more.",
        },
      ]}
    />
  );
}
