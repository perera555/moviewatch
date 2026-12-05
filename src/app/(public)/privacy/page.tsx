import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <ProsePage
      eyebrow="Legal"
      title="Privacy notice"
      note="Draft for planning purposes — have this reviewed by a qualified legal professional before launch."
      sections={[
        { heading: "Information we collect", body: "Account details (name, email), profile preferences, viewing activity (watchlist, history, playback progress), device information and payment records processed by our payment provider." },
        { heading: "How we use it", body: "To provide and secure the service, resume playback, personalise recommendations (which you can switch off), process subscriptions and meet legal obligations." },
        { heading: "Sharing", body: "We share data only with service providers that help us operate CINEFLIX (hosting, video delivery, payments, email) under appropriate agreements. We do not sell personal data." },
        { heading: "Your choices", body: "You can access, correct, export or delete your data, and manage recommendation and marketing preferences in Account → Settings." },
        { heading: "Retention & security", body: "We keep data only as long as needed and protect it with encryption in transit, hashed passwords, access controls and audit logging." },
      ]}
    />
  );
}
