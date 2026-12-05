import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-400">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, delta, tone = "gold" }: { label: string; value: string; delta?: string; tone?: "gold" | "green" | "blue" | "red" }) {
  const tones = { gold: "text-gold-300", green: "text-mint-500", blue: "text-sky-500", red: "text-ruby-500" };
  return (
    <div className="rounded-2xl bg-ink-800/70 p-5 ring-1 ring-white/5">
      <p className="text-xs font-semibold tracking-wider text-ink-400 uppercase">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-white tabular-nums">{value}</p>
      {delta && <p className={cn("mt-1 text-xs font-medium", tones[tone])}>{delta}</p>}
    </div>
  );
}

export function Table({ head, children, className }: { head: string[]; children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto rounded-2xl ring-1 ring-white/5", className)}>
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-ink-800/90 text-xs tracking-wider text-ink-400 uppercase">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 bg-ink-900/40">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("px-4 py-3 whitespace-nowrap text-ink-100", className)}>{children}</td>;
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active: "bg-mint-500/15 text-mint-500",
    Paid: "bg-mint-500/15 text-mint-500",
    Running: "bg-mint-500/15 text-mint-500",
    Ready: "bg-mint-500/15 text-mint-500",
    Licensed: "bg-mint-500/15 text-mint-500",
    Pending: "bg-gold-500/15 text-gold-300",
    "Pending verification": "bg-gold-500/15 text-gold-300",
    Scheduled: "bg-sky-500/15 text-sky-500",
    Processing: "bg-sky-500/15 text-sky-500",
    "Coming soon": "bg-sky-500/15 text-sky-500",
    Suspended: "bg-ruby-500/15 text-ruby-500",
    Failed: "bg-ruby-500/15 text-ruby-500",
    Expired: "bg-ruby-500/15 text-ruby-500",
    "Region-limited": "bg-ruby-500/15 text-ruby-500",
    Refunded: "bg-white/10 text-ink-300",
    "No licence": "bg-white/10 text-ink-300",
  };
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", map[status] ?? "bg-white/10 text-ink-300")}>
      {status}
    </span>
  );
}

export function BarChart({ values, labels, unit = "" }: { values: number[]; labels: string[]; unit?: string }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-48 items-end gap-3">
      {values.map((v, i) => (
        <div key={labels[i]} className="group flex flex-1 flex-col items-center gap-2">
          <span className="text-xs text-ink-400 opacity-0 transition group-hover:opacity-100">{v}{unit}</span>
          <div
            className="w-full rounded-t-lg bg-gradient-to-t from-gold-600 to-gold-400 transition group-hover:from-gold-500 group-hover:to-gold-300"
            style={{ height: `${(v / max) * 100}%` }}
          />
          <span className="text-xs text-ink-400">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function Panel({ title, children, className, action }: { title: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("rounded-2xl bg-ink-800/60 p-6 ring-1 ring-white/5", className)}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-semibold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function SampleDataNote() {
  return (
    <p className="mb-6 rounded-xl bg-sky-500/10 px-4 py-2.5 text-xs text-sky-500 ring-1 ring-sky-500/20">
      Showing sample data. Connect PostgreSQL (DATABASE_URL) and run Prisma migrations to manage live records.
    </p>
  );
}
