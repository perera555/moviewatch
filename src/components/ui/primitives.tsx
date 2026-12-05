import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10", className)}>{children}</div>;
}

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: "neutral" | "gold" | "green" | "red" | "blue";
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    neutral: "bg-white/8 text-ink-100 ring-white/10",
    gold: "bg-gold-500/15 text-gold-300 ring-gold-500/30",
    green: "bg-mint-500/15 text-mint-500 ring-mint-500/30",
    red: "bg-ruby-500/15 text-ruby-500 ring-ruby-500/30",
    blue: "bg-sky-500/15 text-sky-500 ring-sky-500/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ring-1",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden border-b border-white/5 pt-32 pb-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_300px_at_50%_0%,rgb(212_162_76/0.12),transparent)]" />
      <Container className="relative animate-fade-up">
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">{eyebrow}</p>
        )}
        <h1 className="font-display text-5xl tracking-wide text-white sm:text-6xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-base text-ink-300 sm:text-lg">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </header>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl bg-ink-800/70 p-6 ring-1 ring-white/5", className)}>{children}</div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-600 px-6 py-16 text-center">
      {icon && <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-gold-500/10 text-gold-400">{icon}</div>}
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-ink-300">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-3xl leading-none tracking-[0.08em]", className)}>
      <span className="text-gradient-gold">CINE</span>
      <span className="text-white">FLIX</span>
    </span>
  );
}
