import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "Cookies" };

export default function CookiesPage() {
  return (
    <ProsePage
      eyebrow="Legal"
      title="Cookie policy"
      note="Draft for planning purposes — have this reviewed by a qualified legal professional before launch."
      sections={[
        { heading: "Essential cookies", body: "Required for sign-in, security and playback. These cannot be switched off." },
        { heading: "Preference cookies", body: "Remember your language, profile and player settings." },
        { heading: "Analytics cookies", body: "Help us understand how the service is used so we can improve it. Only set with your consent." },
        { heading: "Advertising cookies", body: "Used on ad-supported plans to limit ad repetition and measure campaigns. Only set with your consent where required." },
        { heading: "Managing cookies", body: "You can change your choices at any time in Account → Settings or through your browser." },
      ]}
    />
  );
}
