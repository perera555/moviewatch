import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthHeading } from "@/components/forms/auth-form";
import { Field } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <AuthHeading
        title="Welcome back"
        subtitle={<>New to CINEFLIX? <Link href="/register" className="font-medium text-gold-400 hover:text-gold-300">Create an account</Link></>}
      />
      <AuthForm submitLabel="Sign in">
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-ink-300 hover:text-gold-300">Forgot password?</Link>
        </div>
      </AuthForm>
    </>
  );
}
