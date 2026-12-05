import type { Metadata } from "next";
import { AuthHeading } from "@/components/forms/auth-form";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <div className="text-center">
      <div className="mx-auto mb-6 grid size-20 place-items-center rounded-3xl bg-gold-500/10 text-4xl ring-1 ring-gold-500/30">✉</div>
      <AuthHeading title="Check your inbox" subtitle="We've sent a verification link to your email. Click it to activate your account." />
      <ButtonLink href="/login" variant="outline" size="lg">Back to sign in</ButtonLink>
    </div>
  );
}
