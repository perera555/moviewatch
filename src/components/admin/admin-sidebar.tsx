"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/primitives";
import { ADMIN_NAV } from "@/constants/site";
import { cn } from "@/lib/utils";

export function AdminSidebar({ logout }: { logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups = [...new Set(ADMIN_NAV.map((n) => n.group))];

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-6">
        <Link href="/admin"><Logo className="text-2xl" /></Link>
        <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[10px] font-bold text-gold-300 uppercase">Admin</span>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-3 pb-6">
        {groups.map((g) => (
          <div key={g}>
            <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.18em] text-ink-400 uppercase">{g}</p>
            <ul className="space-y-0.5">
              {ADMIN_NAV.filter((n) => n.group === g).map((n) => {
                const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-sm transition",
                        active ? "bg-gold-500/10 font-medium text-gold-300" : "text-ink-300 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="space-y-1 border-t border-white/5 p-3">
        <Link href="/" className="block rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-white/5 hover:text-white">← Back to site</Link>
        <form action={logout}>
          <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink-300 hover:bg-white/5 hover:text-ruby-500">Sign out</button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-white/5 bg-ink-900/80 lg:block">{nav}</aside>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/5 bg-ink-900/95 px-4 py-3 backdrop-blur lg:hidden">
        <Logo className="text-2xl" />
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Admin menu" className="grid size-10 place-items-center rounded-lg text-white hover:bg-white/10">
          <MenuIcon />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink-900" onClick={(e) => e.stopPropagation()}>{nav}</aside>
        </div>
      )}
    </>
  );
}
