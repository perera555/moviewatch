import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthHeading } from "@/components/forms/auth-form";
import { Field } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset your password" subtitle="Enter your email and we'll send you a reset link." />
      <AuthForm submitLabel="Send reset link">
        <Field label="Email" name="email" type="email" autoComplete="email" required />
      </AuthForm>
      <p className="mt-6 text-sm text-ink-400">
        Remembered it? <Link href="/login" className="text-gold-400 hover:text-gold-300">Back to sign in</Link>
      </p>
    </>
  );
}
