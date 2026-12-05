import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthHeading } from "@/components/forms/auth-form";
import { Field } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <AuthHeading
        title="Join CINEFLIX"
        subtitle={<>Already a member? <Link href="/login" className="font-medium text-gold-400 hover:text-gold-300">Sign in</Link></>}
      />
      <AuthForm submitLabel="Create free account">
        <Field label="Name" name="name" autoComplete="name" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <p className="text-xs text-ink-400">At least 8 characters. We&apos;ll send a link to verify your email.</p>
      </AuthForm>
    </>
  );
}
