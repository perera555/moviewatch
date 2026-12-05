"use client";

import { useActionState, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/forms/fields";
import { adminLogin } from "../actions";

const PIN_LENGTH = 4;

export function AdminLoginForm({ next, needsPassword }: { next: string; needsPassword: boolean }) {
  const [state, action, pending] = useActionState(adminLogin, undefined);
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const formRef = useRef<HTMLFormElement>(null);

  function setDigit(i: number, value: string) {
    const v = value.replace(/\D/g, "");
    if (v.length > 1) {
      // Pasted the whole PIN
      const all = v.slice(0, PIN_LENGTH).split("");
      setDigits([...all, ...Array(PIN_LENGTH - all.length).fill("")]);
      refs.current[Math.min(all.length, PIN_LENGTH - 1)]?.focus();
      return;
    }
    const nextDigits = [...digits];
    nextDigits[i] = v;
    setDigits(nextDigits);
    if (v && i < PIN_LENGTH - 1) refs.current[i + 1]?.focus();
    if (v && i === PIN_LENGTH - 1 && !needsPassword && nextDigits.every(Boolean)) {
      setTimeout(() => formRef.current?.requestSubmit(), 50);
    }
  }

  return (
    <form ref={formRef} action={action} className="mt-6 space-y-5">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="pin" value={digits.join("")} />
      {needsPassword && <Field label="Admin password" name="password" type="password" autoComplete="current-password" required />}

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-100">Admin PIN</legend>
        <div className="flex justify-between gap-3">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus();
              }}
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={PIN_LENGTH}
              aria-label={`PIN digit ${i + 1}`}
              autoFocus={i === 0 && !needsPassword}
              className="h-16 w-full rounded-2xl bg-ink-900/80 text-center text-2xl font-bold text-white ring-1 ring-white/10 focus:ring-2 focus:ring-gold-500/70 focus:outline-none"
            />
          ))}
        </div>
      </fieldset>

      {state?.error && <p role="alert" className="text-sm text-ruby-500">{state.error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={pending || digits.some((d) => !d)}>
        {pending ? "Checking…" : "Unlock admin"}
      </Button>
    </form>
  );
}
