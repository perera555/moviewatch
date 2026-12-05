import type { Metadata } from "next";
import { AuthForm, AuthHeading } from "@/components/forms/auth-form";
import { Field } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading title="New password" subtitle="Choose a strong password you haven't used before." />
      <AuthForm submitLabel="Update password">
        <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </AuthForm>
    </>
  );
}
