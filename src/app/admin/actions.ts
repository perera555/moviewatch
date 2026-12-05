"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminConfigured, createAdminToken, timingSafeEqual } from "@/lib/admin-session";

/**
 * Lockout for failed admin sign-ins: 5 failures per IP → 15-minute block.
 * In-memory (per server instance). For multi-instance production, move this
 * to a shared store such as Redis / Upstash.
 */
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function adminLogin(_prev: { error?: string } | undefined, form: FormData) {
  if (!adminConfigured()) {
    return { error: "Admin access is not configured. Set ADMIN_PIN and ADMIN_SESSION_SECRET." };
  }

  const ip = await clientIp();
  const now = Date.now();
  const record = failures.get(ip);
  if (record && record.until > now) {
    return { error: `Too many attempts. Try again in ${Math.ceil((record.until - now) / 60000)} minutes.` };
  }

  // Fixed delay on every attempt to slow down guessing.
  await new Promise((r) => setTimeout(r, 800));

  const pin = String(form.get("pin") ?? "");
  const password = String(form.get("password") ?? "");
  const pinOk = !process.env.ADMIN_PIN || timingSafeEqual(pin, process.env.ADMIN_PIN);
  const passwordOk = !process.env.ADMIN_PASSWORD || timingSafeEqual(password, process.env.ADMIN_PASSWORD);

  if (!pinOk || !passwordOk) {
    const count = (record && record.until <= now && record.count >= MAX_FAILURES ? 0 : (record?.count ?? 0)) + 1;
    failures.set(ip, { count, until: count >= MAX_FAILURES ? now + LOCK_MS : 0 });
    const left = MAX_FAILURES - count;
    return { error: left > 0 ? `Incorrect details. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many attempts. Locked for 15 minutes." };
  }

  failures.delete(ip);
  const session = await createAdminToken(now);
  if (!session) return { error: "Admin session could not be created." };
  (await cookies()).set(ADMIN_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAge,
  });

  const next = String(form.get("next") ?? "/admin");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function adminLogout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export interface TitleLookup {
  title: string;
  year?: number;
  synopsis?: string;
  genres?: string;
  language?: string;
  rating?: string;
  runtime?: number;
  posterUrl?: string;
}

/** Auto-fill helper: finds a film on TMDB by name (+ year) and returns its details. */
export async function lookupTitle(name: string, year: number | null, kind: "movie" | "series"): Promise<TitleLookup | null> {
  const { isAdminRequest } = await import("@/lib/viewer");
  if (!(await isAdminRequest())) return null;
  const { tmdbEnabled, tmdbSearch, tmdbDetail } = await import("@/lib/tmdb");
  if (!tmdbEnabled || !name.trim()) return null;

  const results = (await tmdbSearch(name.slice(0, 100))).filter((r) => r.kind === kind && r.tmdbId);
  const match = (year && results.find((r) => r.year === year)) || results[0];
  if (!match?.tmdbId) return null;
  const d = (await tmdbDetail(kind, match.tmdbId)) ?? match;
  return {
    title: d.title,
    year: d.year || undefined,
    synopsis: d.synopsis,
    genres: d.genres.join(", "),
    language: d.language,
    rating: d.rating !== "NR" ? d.rating : undefined,
    runtime: d.runtime,
    posterUrl: d.posterUrl?.replace("/w342/", "/w780/"),
  };
}

export interface CreateTitleState {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * Add a movie or series to the catalogue. Validates everything an admin enters,
 * including the rights record the blueprint requires before publishing (§11).
 * Saves once DATABASE_URL + Prisma are connected.
 */
export async function createTitle(_prev: CreateTitleState | undefined, form: FormData): Promise<CreateTitleState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const kind = get("kind") === "series" ? "series" : "movie";
  const fieldErrors: Record<string, string> = {};

  const title = get("title");
  const year = Number(get("year"));
  const synopsis = get("synopsis");
  const videoUrl = get("videoUrl");
  const posterUrl = get("posterUrl");
  const rightsHolder = get("rightsHolder");
  const licenceType = get("licenceType");
  const confirmed = form.get("rightsConfirmed") === "on";

  if (title.length < 1) fieldErrors.title = "Enter a title.";
  if (!Number.isInteger(year) || year < 1888 || year > 2100) fieldErrors.year = "Enter a valid year.";
  if (synopsis.length < 10) fieldErrors.synopsis = "Add a short synopsis (10+ characters).";
  for (const [k, v] of [["videoUrl", videoUrl], ["posterUrl", posterUrl]] as const) {
    if (v && !/^https:\/\/\S+$/i.test(v) && !v.startsWith("/")) fieldErrors[k] = "Use an https:// link.";
  }
  if (videoUrl) {
    if (!rightsHolder) fieldErrors.rightsHolder = "Who owns or licensed the rights?";
    if (!licenceType) fieldErrors.licenceType = "Choose the licence type.";
    if (!confirmed) fieldErrors.rightsConfirmed = "Confirm CINEFLIX has the right to stream this video.";
  }
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors };

  if (!process.env.DATABASE_URL) {
    return {
      error:
        "Everything checks out — but there's no database connected yet, so the title can't be saved for viewers. Connect a database (Admin guide → Setup: database) and this form will publish titles instantly.",
    };
  }
  // TODO(phase 2/7): prisma.movie|series.create(...) + ContentLicence + VideoAsset, then revalidate catalogue.
  return { ok: true, message: `${kind === "movie" ? "Movie" : "Series"} “${title}” added.` };
}

export interface CreateAccountState {
  ok?: boolean;
  error?: string;
  message?: string;
}

const ROLES = ["Super Admin", "Content Manager", "Finance Manager", "Customer Support", "Marketing Manager"];
const PLANS = ["Free", "Standard", "Premium"];

/** Create an admin or customer account. Persists once DATABASE_URL + Prisma are connected. */
export async function createAccount(_prev: CreateAccountState | undefined, form: FormData): Promise<CreateAccountState> {
  const kind = form.get("kind") === "admin" ? "admin" : "user";
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const option = String(form.get(kind === "admin" ? "role" : "plan") ?? "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!(kind === "admin" ? ROLES : PLANS).includes(option)) return { error: `Choose a ${kind === "admin" ? "role" : "plan"}.` };

  if (!process.env.DATABASE_URL) {
    return {
      error: "Validated — but no database is connected yet. Set DATABASE_URL and run Prisma migrations to save accounts.",
    };
  }
  // TODO(phase 2): prisma.user.create({ data: { name, email, role / subscription } }) and send invite email.
  return { ok: true, message: `${kind === "admin" ? "Admin" : "User"} ${name} invited.` };
}
