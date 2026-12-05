"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClasses } from "@/components/ui/button";
import { CloseIcon, MenuIcon, SearchIcon, ShieldIcon, UserIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/primitives";
import { MAIN_NAV } from "@/constants/site";
import { useScrolled } from "@/hooks/use-scrolled";
import { cn } from "@/lib/utils";

export function Navbar() {
  const scrolled = useScrolled();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  function onSearch(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "glass border-b border-white/5 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.8)]"
          : "bg-gradient-to-b from-black/70 to-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-4 sm:px-6 lg:h-18 lg:px-10">
        <Link href="/" aria-label="CINEFLIX home" className="shrink-0">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {MAIN_NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive(item.href) ? "text-white" : "text-ink-300 hover:text-white",
                )}
              >
                {item.label}
                {isActive(item.href) && (
                  <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-gold-500" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          <form onSubmit={onSearch} className="relative hidden md:block" role="search">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-300" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any movie or series…"
              aria-label="Search titles"
              className="h-10 w-56 rounded-full bg-white/5 pr-4 pl-10 text-sm text-white ring-1 ring-white/10 transition-all placeholder:text-ink-400 focus:w-72 focus:bg-white/10 focus:ring-gold-500/60 focus:outline-none xl:w-64 xl:focus:w-80"
            />
          </form>
          <Link
            href="/search"
            aria-label="Search"
            className="grid size-10 place-items-center rounded-full text-ink-100 hover:bg-white/10 md:hidden"
          >
            <SearchIcon />
          </Link>
          <Link
            href="/admin"
            className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide text-gold-300 uppercase ring-1 ring-gold-500/40 transition hover:bg-gold-500/10 sm:inline-flex"
          >
            <ShieldIcon className="size-3.5" /> Admin
          </Link>
          <Link href="/account" aria-label="My account" className="hidden size-10 place-items-center rounded-full text-ink-100 hover:bg-white/10 sm:grid">
            <UserIcon className="size-5" />
          </Link>
          <Link href="/login" className={buttonClasses("ghost", "sm", "hidden xl:inline-flex")}>
            Sign in
          </Link>
          <Link href="/register" className={buttonClasses("primary", "sm", "hidden sm:inline-flex")}>
            Join free
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/5 px-4 pt-2 pb-6 lg:hidden">
          <form onSubmit={onSearch} className="relative mb-3 md:hidden" role="search">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-300" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any movie or series…"
              aria-label="Search titles"
              className="h-11 w-full rounded-xl bg-white/5 pr-4 pl-10 text-sm text-white ring-1 ring-white/10 focus:ring-gold-500/60 focus:outline-none"
            />
          </form>
          <ul className="grid gap-1">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-xl px-4 py-3 text-base font-medium",
                    isActive(item.href) ? "bg-gold-500/10 text-gold-300" : "text-ink-100 hover:bg-white/5",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/account" onClick={() => setOpen(false)} className={buttonClasses("secondary", "md")}>
              <UserIcon className="size-4" /> My account
            </Link>
            <Link href="/admin" onClick={() => setOpen(false)} className={buttonClasses("outline", "md", "text-gold-300")}>
              <ShieldIcon className="size-4" /> Admin
            </Link>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:hidden">
            <Link href="/login" onClick={() => setOpen(false)} className={buttonClasses("secondary", "md")}>
              Sign in
            </Link>
            <Link href="/register" onClick={() => setOpen(false)} className={buttonClasses("primary", "md")}>
              Join free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
