import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <ProsePage
      eyebrow="Legal"
      title="Terms of service"
      note="Draft for planning purposes — have this reviewed by a qualified legal professional before launch."
      sections={[
        { heading: "Your account", body: "You must provide accurate information and keep your password secure. Each account may have multiple profiles within plan limits." },
        { heading: "Content & availability", body: "Titles are licensed for specific territories and time windows. Availability may change, and some titles may not be available in your country." },
        { heading: "Permitted use", body: "Content is for personal, non-commercial viewing only. You may not copy, redistribute, circumvent protection or publicly perform content." },
        { heading: "Subscriptions & billing", body: "Paid plans renew automatically until cancelled. Cancellation takes effect at the end of the current billing period." },
        { heading: "Copyright complaints", body: "If you believe content infringes your rights, contact us through the Contact page with details of the work and your claim." },
      ]}
    />
  );
}
