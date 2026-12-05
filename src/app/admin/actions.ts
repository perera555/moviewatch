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

const LANGUAGE_CODES: Record<string, { code: string; native: string }> = {
  English: { code: "en", native: "English" },
  Sinhala: { code: "si", native: "සිංහල" },
  Tamil: { code: "ta", native: "தமிழ்" },
  Hindi: { code: "hi", native: "हिन्दी" },
};

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 80) || "title";

/**
 * Turns a pasted link into a direct image URL. Google Images result links
 * (google.com/imgres?imgurl=…) carry the real image in the imgurl parameter.
 */
function directImageUrl(raw: string) {
  try {
    const u = new URL(raw);
    const inner = u.searchParams.get("imgurl") ?? u.searchParams.get("mediaurl");
    if (inner && /^https?:\/\//i.test(inner)) return inner.replace(/^http:/i, "https:");
  } catch {
    /* not an absolute URL — validated below */
  }
  return raw;
}

const isPrismaError = (err: unknown, code: string) =>
  typeof err === "object" && err !== null && "code" in err && (err as { code: unknown }).code === code;

/**
 * Add a movie or series to the catalogue and publish it. Only the title is
 * required; everything else is optional and falls back to sensible defaults.
 * A streamable video still needs the admin's rights confirmation (blueprint §11).
 */
export async function createTitle(_prev: CreateTitleState | undefined, form: FormData): Promise<CreateTitleState> {
  const { isAdminRequest } = await import("@/lib/viewer");
  if (!(await isAdminRequest())) return { error: "Your admin session has expired. Sign in again." };

  const get = (k: string) => String(form.get(k) ?? "").trim();
  const kind = get("kind") === "series" ? "series" : "movie";
  const fieldErrors: Record<string, string> = {};

  const title = get("title");
  const yearRaw = get("year");
  const year = Number(yearRaw);
  const runtime = Number(get("runtime"));
  const synopsis = get("synopsis");
  const videoUrl = get("videoUrl");
  const posterUrl = directImageUrl(get("posterUrl"));
  const rightsHolder = get("rightsHolder");
  const licenceType = get("licenceType");
  const territories = get("territories");
  const licenceEnd = get("licenceEnd");
  const confirmed = form.get("rightsConfirmed") === "on";
  const tier = (["FREE", "STANDARD", "PREMIUM"] as const).find((t) => t === get("tier").toUpperCase()) ?? "FREE";

  if (!title) fieldErrors.title = "Enter a title (choosing a file fills it in).";
  if (yearRaw && (!Number.isInteger(year) || year < 1888 || year > 2100)) fieldErrors.year = "Enter a valid year, or leave it empty.";
  for (const [k, v] of [["videoUrl", videoUrl], ["posterUrl", posterUrl]] as const) {
    if (v && !/^https:\/\/\S+$/i.test(v) && !v.startsWith("/")) fieldErrors[k] = "Use an https:// link, or leave it empty.";
  }
  if (videoUrl && !confirmed) fieldErrors.rightsConfirmed = "Tick this box to publish a playable video.";
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors };

  const { db, dbEnabled } = await import("@/lib/db");
  if (!dbEnabled) {
    return { error: "No database is connected, so the title can't be saved. Set DATABASE_URL (Admin guide → Setup: database)." };
  }

  // Unique slug: "the-last-monsoon-2025", then "-2", "-3"… if taken.
  const base = slugify(yearRaw ? `${title} ${year}` : title);
  let slug = base;
  for (let i = 2; await (kind === "movie" ? db.movie.findUnique({ where: { slug } }) : db.series.findUnique({ where: { slug } })); i++) {
    slug = `${base}-${i}`;
  }

  const lang = LANGUAGE_CODES[get("language")];
  const genres = get("genres").split(",").map((g) => g.trim()).filter(Boolean).slice(0, 8);
  const shared = {
    slug,
    title,
    synopsis: synopsis || `${title}${yearRaw ? ` (${year})` : ""}.`,
    ageRating: get("rating") || null,
    posterUrl: posterUrl || null,
    tier,
    status: "PUBLISHED" as const,
    language: lang
      ? { connectOrCreate: { where: { code: lang.code }, create: { code: lang.code, name: get("language"), native: lang.native } } }
      : undefined,
    genres: {
      connectOrCreate: genres.map((name) => ({ where: { name }, create: { name, slug: slugify(name) } })),
    },
    licences: videoUrl
      ? {
          create: {
            rightsHolder: rightsHolder || "Not recorded",
            agreementRef: licenceType || "Confirmed by admin on upload",
            subscriptionUse: tier !== "FREE",
            territories: {
              create: (territories || "WW")
                .split(/[,\s]+/)
                .filter(Boolean)
                .map((c) => ({ countryCode: /^world/i.test(c) ? "WW" : c.toUpperCase().slice(0, 2), languages: [] })),
            },
            windows: licenceEnd ? { create: { startsAt: new Date(), endsAt: new Date(licenceEnd) } } : undefined,
          },
        }
      : undefined,
  };
  const asset = videoUrl ? { create: { provider: "url", providerId: videoUrl, status: "READY" as const, durationSec: runtime > 0 ? runtime * 60 : null } } : undefined;

  try {
    if (kind === "movie") {
      await db.movie.create({
        data: {
          ...shared,
          releaseDate: yearRaw ? new Date(Date.UTC(year, 0, 1)) : null,
          runtime: runtime > 0 ? Math.round(runtime) : null,
          videoAssets: asset,
        },
      });
    } else {
      await db.series.create({
        data: {
          ...shared,
          firstAired: yearRaw ? new Date(Date.UTC(year, 0, 1)) : null,
          seasons: asset
            ? { create: { number: 1, episodes: { create: { number: 1, title: "Episode 1", videoAssets: asset } } } }
            : undefined,
        },
      });
    }
  } catch (err) {
    if (isPrismaError(err, "P2002")) return { error: "This video file is already linked to another title." };
    console.error("[admin] createTitle failed", err);
    return { error: "The database didn't accept this title. Try again in a moment." };
  }

  const { updateTag } = await import("next/cache");
  const { CATALOG_TAG } = await import("@/services/catalog-db");
  updateTag(CATALOG_TAG);
  return {
    ok: true,
    message: `${kind === "movie" ? "Movie" : "Series"} “${title}” is published${videoUrl ? " and ready to watch" : ""}.`,
  };
}

export interface CreateAccountState {
  ok?: boolean;
  error?: string;
  message?: string;
}

const ROLES = ["Super Admin", "Content Manager", "Finance Manager", "Customer Support", "Marketing Manager"];
const PLANS = ["Free", "Standard", "Premium"];

/** Create an admin or customer account in PostgreSQL. */
export async function createAccount(_prev: CreateAccountState | undefined, form: FormData): Promise<CreateAccountState> {
  const { isAdminRequest } = await import("@/lib/viewer");
  if (!(await isAdminRequest())) return { error: "Your admin session has expired. Sign in again." };

  const kind = form.get("kind") === "admin" ? "admin" : "user";
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const option = String(form.get(kind === "admin" ? "role" : "plan") ?? "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!(kind === "admin" ? ROLES : PLANS).includes(option)) return { error: `Choose a ${kind === "admin" ? "role" : "plan"}.` };

  const { db, dbEnabled } = await import("@/lib/db");
  if (!dbEnabled) return { error: "No database is connected. Set DATABASE_URL to save accounts." };

  const role = kind === "admin" ? (option.toUpperCase().replace(/ /g, "_") as "SUPER_ADMIN") : "CUSTOMER";
  try {
    const user = await db.user.create({ data: { name, email, role, status: "PENDING" } });
    if (kind === "user" && option !== "Free") {
      const plan = await db.subscriptionPlan.findUnique({ where: { tier: option.toUpperCase() as "STANDARD" | "PREMIUM" } });
      if (plan) {
        const periodEnd = new Date();
        periodEnd.setMonth(periodEnd.getMonth() + 1);
        await db.subscription.create({ data: { userId: user.id, planId: plan.id, currentPeriodEnd: periodEnd } });
      }
    }
  } catch (err) {
    if (isPrismaError(err, "P2002")) return { error: "An account with this email already exists." };
    console.error("[admin] createAccount failed", err);
    return { error: "The database didn't accept this account. Try again in a moment." };
  }

  const { updateTag } = await import("next/cache");
  const { ACCOUNTS_TAG } = await import("@/services/accounts");
  updateTag(ACCOUNTS_TAG);
  return { ok: true, message: `${kind === "admin" ? "Admin" : "User"} ${name} added.` };
}
