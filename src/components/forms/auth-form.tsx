"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * Client wrapper for auth forms. Submits nothing until Auth.js is connected
 * (roadmap phase 5) — credentials are never placed in the URL.
 */
export function AuthForm({ submitLabel, children }: { submitLabel: string; children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("Accounts are launching soon. Authentication will be enabled once Auth.js is connected.");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {children}
      <Button type="submit" size="lg" className="w-full">{submitLabel}</Button>
      {message && (
        <p role="status" className="rounded-xl bg-gold-500/10 p-3 text-sm text-gold-300 ring-1 ring-gold-500/30">
          {message}
        </p>
      )}
    </form>
  );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-5xl tracking-wide text-white">{title}</h1>
      {subtitle && <p className="mt-2 text-ink-300">{subtitle}</p>}
    </div>
  );
}
