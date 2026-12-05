"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { CheckIcon, LockIcon } from "@/components/ui/icons";
import { Field } from "@/components/forms/fields";
import { cn } from "@/lib/utils";

interface Bank {
  accountName: string;
  bankName: string;
  accountNumber: string;
  branch: string;
  swift?: string;
}

function makeReference() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `CFX-${Array.from(bytes, (b) => chars[b % chars.length]).join("")}`;
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-3 last:border-0">
      <span className="text-sm text-ink-400">{label}</span>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="group inline-flex items-center gap-2 text-right font-mono text-sm text-white hover:text-gold-300"
        title="Copy"
      >
        {value}
        <span className="text-xs text-ink-400 group-hover:text-gold-300">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

export function Checkout({
  plan,
  planName,
  price,
  cardEnabled,
  bank,
}: {
  plan: string;
  planName: string;
  price: string;
  cardEnabled: boolean;
  bank: Bank | null;
}) {
  const [method, setMethod] = useState<"card" | "bank">(cardEnabled || !bank ? "card" : "bank");
  const [reference] = useState(makeReference);
  const [status, setStatus] = useState<{ kind: "idle" | "busy" | "ok" | "error"; text?: string }>({ kind: "idle" });

  async function payByCard() {
    setStatus({ kind: "busy" });
    const res = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (data.url) window.location.href = data.url;
    else setStatus({ kind: "error", text: data.error ?? "Card payment could not be started." });
  }

  async function submitTransfer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "busy" });
    const form = new FormData(e.currentTarget);
    form.set("plan", plan);
    form.set("reference", reference);
    const res = await fetch("/api/payments/bank-transfer", { method: "POST", body: form });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) setStatus({ kind: "ok" });
    else setStatus({ kind: "error", text: data.error ?? "Could not submit your transfer." });
  }

  if (status.kind === "ok") {
    return (
      <div className="rounded-3xl bg-ink-800/70 p-10 text-center ring-1 ring-mint-500/30">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-mint-500/15 text-mint-500">
          <CheckIcon className="size-8" />
        </div>
        <h2 className="mt-6 font-display text-4xl tracking-wide text-white">Transfer submitted</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-300">
          We&apos;ll verify your payment (reference <span className="font-mono text-gold-300">{reference}</span>) and
          activate {planName}, usually within one business day. You&apos;ll get an email when it&apos;s done.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-ink-800/70 p-6 ring-1 ring-white/5 sm:p-8">
      <div role="tablist" className="grid grid-cols-2 gap-2 rounded-2xl bg-ink-950/60 p-1.5">
        {(["card", "bank"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={method === m}
            onClick={() => {
              setMethod(m);
              setStatus({ kind: "idle" });
            }}
            className={cn(
              "rounded-xl py-3 text-sm font-semibold transition",
              method === m ? "bg-gold-500 text-ink-950" : "text-ink-300 hover:text-white",
            )}
          >
            {m === "card" ? "💳 Card" : "🏦 Bank transfer"}
          </button>
        ))}
      </div>

      {method === "card" ? (
        <div className="mt-8">
          <p className="text-ink-300">
            Pay securely with Visa, Mastercard, Amex and supported wallets. You&apos;ll be redirected to our payment
            partner to complete checkout.
          </p>
          {!cardEnabled && (
            <p className="mt-4 rounded-xl bg-gold-500/10 p-3 text-sm text-gold-300 ring-1 ring-gold-500/30">
              Card payments are not configured yet. Add Stripe keys to enable them, or use bank transfer.
            </p>
          )}
          <Button size="lg" className="mt-6 w-full" onClick={payByCard} disabled={!cardEnabled || status.kind === "busy"}>
            <LockIcon className="size-5" /> {status.kind === "busy" ? "Redirecting…" : `Pay ${price} with card`}
          </Button>
        </div>
      ) : bank ? (
        <form onSubmit={submitTransfer} className="mt-8 space-y-6">
          <div>
            <p className="text-sm font-semibold text-white">1. Transfer {price} to</p>
            <div className="mt-3 rounded-2xl bg-ink-950/60 px-4 ring-1 ring-white/5">
              <CopyRow label="Account name" value={bank.accountName} />
              <CopyRow label="Bank" value={bank.bankName} />
              <CopyRow label="Account number" value={bank.accountNumber} />
              {bank.branch && <CopyRow label="Branch" value={bank.branch} />}
              {bank.swift && <CopyRow label="SWIFT" value={bank.swift} />}
              <CopyRow label="Reference" value={reference} />
            </div>
            <p className="mt-2 text-xs text-ink-400">Use the reference exactly so we can match your payment.</p>
          </div>
          <div className="space-y-4">
            <p className="text-sm font-semibold text-white">2. Tell us about your transfer</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Account holder name" name="payerName" required />
              <Field label="Email" name="email" type="email" autoComplete="email" required />
              <Field label="Transfer date" name="transferDate" type="date" required />
              <Field label="Amount paid" name="amount" inputMode="decimal" required />
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-100">Receipt or screenshot</span>
              <input
                type="file"
                name="receipt"
                accept="image/*,application/pdf"
                required
                className="block w-full rounded-xl bg-ink-900/80 p-3 text-sm text-ink-300 ring-1 ring-white/10 file:mr-4 file:rounded-full file:border-0 file:bg-gold-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink-950"
              />
            </label>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={status.kind === "busy"}>
            {status.kind === "busy" ? "Submitting…" : "Submit transfer for verification"}
          </Button>
        </form>
      ) : (
        <p className="mt-8 rounded-xl bg-gold-500/10 p-4 text-sm text-gold-300 ring-1 ring-gold-500/30">
          Bank transfer is not configured yet. Set the BANK_* environment variables to show your account details.
        </p>
      )}

      {status.kind === "error" && (
        <p role="alert" className="mt-4 rounded-xl bg-ruby-500/10 p-3 text-sm text-ruby-500 ring-1 ring-ruby-500/30">
          {status.text}
        </p>
      )}
    </div>
  );
}
