"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ACCOUNT_NAV } from "@/constants/site";
import { cn } from "@/lib/utils";

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Account" className="scroll-row -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
      {ACCOUNT_NAV.map((n) => {
        const active = n.href === "/account" ? pathname === "/account" : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "rounded-xl px-4 py-2.5 text-sm whitespace-nowrap transition",
              active ? "bg-gold-500/10 font-medium text-gold-300" : "text-ink-300 hover:bg-white/5 hover:text-white",
            )}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
