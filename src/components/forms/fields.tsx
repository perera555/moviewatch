import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const input =
  "w-full rounded-xl bg-ink-900/80 px-4 text-sm text-white ring-1 ring-white/10 transition placeholder:text-ink-400 focus:ring-2 focus:ring-gold-500/70 focus:outline-none";

export function Field({ label, className, ...props }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-100">{label}</span>
      <input className={cn(input, "h-12", className)} {...props} />
    </label>
  );
}

export function Textarea({ label, className, ...props }: { label: string } & ComponentProps<"textarea">) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-100">{label}</span>
      <textarea className={cn(input, "py-3", className)} {...props} />
    </label>
  );
}

export function Select({
  label,
  options,
  className,
  ...props
}: { label: string; options: string[] } & ComponentProps<"select">) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-100">{label}</span>
      <select className={cn(input, "h-12", className)} {...props}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function Toggle({ label, description, defaultChecked }: { label: string; description?: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6 py-4">
      <span>
        <span className="block font-medium text-white">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-ink-400">{description}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" defaultChecked={defaultChecked} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-ink-600 transition peer-checked:bg-gold-500" />
        <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
