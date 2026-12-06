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
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors };

  const { db, dbEnabled } = await import("@/lib/db");
  if (!dbEnabled) {
    return { error: "No database is connected, so the title can't be saved. Set DATABASE_URL (Admin guide → Setup: database)." };
  }

  // Editing an existing database title? (id = "db-<cuid>")
  const editId = get("id").replace(/^db-/, "");
  const oldVideo = editId ? await currentVideoUrl(kind, editId) : null;
  // A new or replaced playable video needs the rights confirmation.
  if (videoUrl && videoUrl !== oldVideo && !confirmed) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: { rightsConfirmed: "Tick this box to publish a playable video." },
    };
  }

  const lang = LANGUAGE_CODES[get("language")];
  const genres = get("genres").split(",").map((g) => g.trim()).filter(Boolean).slice(0, 8);
  const licenceCreate = {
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
  };

  if (editId) {
    const date = yearRaw ? new Date(Date.UTC(year, 0, 1)) : null;
    const data = {
      title,
      synopsis: synopsis || `${title}${yearRaw ? ` (${year})` : ""}.`,
      ageRating: get("rating") || null,
      posterUrl: posterUrl || null,
      tier,
      language: lang
        ? { connectOrCreate: { where: { code: lang.code }, create: { code: lang.code, name: get("language"), native: lang.native } } }
        : { disconnect: true },
      genres: { set: [], connectOrCreate: genres.map((name) => ({ where: { name }, create: { name, slug: slugify(name) } })) },
    };
    try {
      const before =
        kind === "movie"
          ? await db.movie.update({ where: { id: editId }, data: { ...data, releaseDate: date, runtime: runtime > 0 ? Math.round(runtime) : null }, include: { licences: { select: { id: true } } } })
          : await db.series.update({ where: { id: editId }, data: { ...data, firstAired: date }, include: { licences: { select: { id: true } } } });

      if (videoUrl !== (oldVideo ?? "")) {
        // Replace (or remove) the video.
        await db.videoAsset.deleteMany({ where: kind === "movie" ? { movieId: editId } : { episode: { season: { seriesId: editId } } } });
        if (videoUrl) {
          const asset = { provider: "url", providerId: videoUrl, status: "READY" as const, durationSec: runtime > 0 ? runtime * 60 : null };
          if (kind === "movie") {
            await db.videoAsset.create({ data: { ...asset, movieId: editId } });
          } else {
            const season = await db.season.upsert({ where: { seriesId_number: { seriesId: editId, number: 1 } }, update: {}, create: { seriesId: editId, number: 1 } });
            const episode = await db.episode.upsert({ where: { seasonId_number: { seasonId: season.id, number: 1 } }, update: {}, create: { seasonId: season.id, number: 1, title: "Episode 1" } });
            await db.videoAsset.create({ data: { ...asset, episodeId: episode.id } });
          }
          if (!before.licences.length) {
            await db.contentLicence.create({ data: { ...licenceCreate, ...(kind === "movie" ? { movieId: editId } : { seriesId: editId }) } });
          }
        }
        await deleteStoredFiles([oldVideo]);
      }
    } catch (err) {
      if (isPrismaError(err, "P2025")) return { error: "This title no longer exists — it may have been deleted." };
      if (isPrismaError(err, "P2002")) return { error: "This video file is already linked to another title." };
      console.error("[admin] updateTitle failed", err);
      return { error: "The database didn't accept these changes. Try again in a moment." };
    }
    await refreshCatalogue();
    return { ok: true, message: `“${title}” updated.` };
  }

  // Unique slug: "the-last-monsoon-2025", then "-2", "-3"… if taken.
  const base = slugify(yearRaw ? `${title} ${year}` : title);
  let slug = base;
  for (let i = 2; await (kind === "movie" ? db.movie.findUnique({ where: { slug } }) : db.series.findUnique({ where: { slug } })); i++) {
    slug = `${base}-${i}`;
  }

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
    licences: videoUrl ? { create: licenceCreate } : undefined,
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

  await refreshCatalogue();
  return {
    ok: true,
    message: `${kind === "movie" ? "Movie" : "Series"} “${title}” is published${videoUrl ? " and ready to watch" : ""}.`,
  };
}

async function refreshCatalogue() {
  const { updateTag } = await import("next/cache");
  const { CATALOG_TAG } = await import("@/services/catalog-db");
  updateTag(CATALOG_TAG);
}

async function refreshAccounts() {
  const { updateTag } = await import("next/cache");
  const { ACCOUNTS_TAG } = await import("@/services/accounts");
  updateTag(ACCOUNTS_TAG);
}

/** Removes uploaded files (Cloudinary or Vercel Blob) — used when a video is replaced or a title deleted. */
async function deleteStoredFiles(urls: (string | null | undefined)[]) {
  const list = urls.filter((u): u is string => !!u);
  const c = await import("@/lib/cloudinary");
  const cloudinaryUrls = list.filter((u) => c.isCloudinaryUrl(u));
  const blobUrls = list.filter((u) => /^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(u));
  try {
    if (cloudinaryUrls.length) await c.deleteByUrls(cloudinaryUrls);
    if (blobUrls.length && process.env.BLOB_READ_WRITE_TOKEN) {
      const { del } = await import("@vercel/blob");
      await del(blobUrls);
    }
  } catch (err) {
    console.error("[admin] could not delete stored files", err);
  }
}

async function currentVideoUrl(kind: "movie" | "series", id: string) {
  const { db } = await import("@/lib/db");
  const asset = await db.videoAsset.findFirst({
    where: kind === "movie" ? { movieId: id } : { episode: { season: { seriesId: id } } },
    orderBy: { createdAt: "desc" },
  });
  return asset?.provider === "url" ? asset.providerId : null;
}

async function requireAdmin() {
  const { isAdminRequest } = await import("@/lib/viewer");
  if (!(await isAdminRequest())) throw new Error("Your admin session has expired. Sign in again.");
  const { db, dbEnabled } = await import("@/lib/db");
  if (!dbEnabled) throw new Error("No database is connected.");
  return db;
}

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

const fail = (err: unknown): ActionResult => ({ ok: false, error: err instanceof Error ? err.message : "Something went wrong." });

/** Delete a title added by an admin, with its video, licence and uploaded files. */
export async function deleteTitle(id: string, kind: "movie" | "series"): Promise<ActionResult> {
  try {
    const db = await requireAdmin();
    if (!id.startsWith("db-")) return { ok: false, error: "Built-in titles can't be deleted — use Hide instead." };
    const dbId = id.slice(3);
    const video = await currentVideoUrl(kind, dbId);

    let poster: string | null = null;
    if (kind === "movie") {
      const movie = await db.movie.findUnique({ where: { id: dbId }, select: { posterUrl: true } });
      if (!movie) return { ok: false, error: "This title no longer exists." };
      poster = movie.posterUrl;
      await db.$transaction([
        db.videoAsset.deleteMany({ where: { movieId: dbId } }),
        db.contentLicence.deleteMany({ where: { movieId: dbId } }),
        db.watchlist.deleteMany({ where: { movieId: dbId } }),
        db.watchHistory.deleteMany({ where: { movieId: dbId } }),
        db.watchProgress.deleteMany({ where: { movieId: dbId } }),
        db.movie.delete({ where: { id: dbId } }),
      ]);
    } else {
      const series = await db.series.findUnique({ where: { id: dbId }, select: { posterUrl: true } });
      if (!series) return { ok: false, error: "This title no longer exists." };
      poster = series.posterUrl;
      await db.$transaction([
        db.videoAsset.deleteMany({ where: { episode: { season: { seriesId: dbId } } } }),
        db.watchProgress.deleteMany({ where: { episode: { season: { seriesId: dbId } } } }),
        db.contentLicence.deleteMany({ where: { seriesId: dbId } }),
        db.watchlist.deleteMany({ where: { seriesId: dbId } }),
        db.series.delete({ where: { id: dbId } }),
      ]);
    }
    await deleteStoredFiles([video, poster]);
    await refreshCatalogue();
    return { ok: true, message: "Deleted." };
  } catch (err) {
    console.error("[admin] deleteTitle failed", err);
    return fail(err);
  }
}

const HIDDEN_KEY = "hidden-titles";

/** Hide a title from viewers (or show it again). Database titles are unpublished; built-in titles are listed in site settings. */
export async function setTitleHidden(id: string, kind: "movie" | "series", hidden: boolean): Promise<ActionResult> {
  try {
    const db = await requireAdmin();
    if (id.startsWith("db-")) {
      const status = hidden ? "UNPUBLISHED" : "PUBLISHED";
      if (kind === "movie") await db.movie.update({ where: { id: id.slice(3) }, data: { status } });
      else await db.series.update({ where: { id: id.slice(3) }, data: { status } });
    } else {
      const row = await db.siteSetting.findUnique({ where: { key: HIDDEN_KEY } });
      const list = new Set(Array.isArray(row?.value) ? (row.value as string[]) : []);
      if (hidden) list.add(id);
      else list.delete(id);
      await db.siteSetting.upsert({ where: { key: HIDDEN_KEY }, update: { value: [...list] }, create: { key: HIDDEN_KEY, value: [...list] } });
    }
    await refreshCatalogue();
    return { ok: true, message: hidden ? "Hidden from viewers." : "Visible to viewers again." };
  } catch (err) {
    console.error("[admin] setTitleHidden failed", err);
    return fail(err);
  }
}

/** Suspend, reinstate or change the role of an account. */
export async function updateAccount(
  userId: string,
  change: { status?: "ACTIVE" | "SUSPENDED"; role?: string },
): Promise<ActionResult> {
  try {
    const db = await requireAdmin();
    const role = change.role ? (change.role.toUpperCase().replace(/ /g, "_") as "SUPER_ADMIN") : undefined;
    if (change.role && !ROLES.includes(change.role)) return { ok: false, error: "Unknown role." };
    await db.user.update({ where: { id: userId }, data: { status: change.status, role } });
    await refreshAccounts();
    return { ok: true, message: "Saved." };
  } catch (err) {
    if (isPrismaError(err, "P2025")) return { ok: false, error: "This account no longer exists." };
    console.error("[admin] updateAccount failed", err);
    return fail(err);
  }
}

/** Permanently delete an account. Accounts with payment records are kept for the books — suspend them instead. */
export async function deleteAccount(userId: string): Promise<ActionResult> {
  try {
    const db = await requireAdmin();
    const payments = await db.payment.count({ where: { userId } });
    if (payments) return { ok: false, error: "This account has payment records, which must be kept. Suspend it instead." };
    await db.$transaction([
      db.subscription.deleteMany({ where: { userId } }),
      db.auditLog.deleteMany({ where: { actorId: userId } }),
      db.supportTicket.updateMany({ where: { userId }, data: { userId: null } }),
      db.titleRequest.updateMany({ where: { userId }, data: { userId: null } }),
      db.user.delete({ where: { id: userId } }),
    ]);
    await refreshAccounts();
    return { ok: true, message: "Account deleted." };
  } catch (err) {
    if (isPrismaError(err, "P2025")) return { ok: false, error: "This account no longer exists." };
    console.error("[admin] deleteAccount failed", err);
    return fail(err);
  }
}

export type UploadTarget =
  | { provider: "cloudinary"; url: string; apiKey: string; timestamp: number; signature: string; folder: string; maxBytes: number }
  | { provider: "blob" };

/** Where the admin's browser should upload a film or poster (signed Cloudinary params, or Vercel Blob). */
export async function getUploadTarget(kind: "film" | "poster"): Promise<UploadTarget | null> {
  const { isAdminRequest } = await import("@/lib/viewer");
  if (!(await isAdminRequest())) return null;
  const c = await import("@/lib/cloudinary");
  if (!c.cloudinaryEnabled()) return { provider: "blob" };
  let maxBytes = kind === "film" ? 100 * 1024 ** 2 : 10 * 1024 ** 2;
  try {
    const u = await c.getUsage();
    maxBytes = kind === "film" ? u.maxVideoBytes : u.maxImageBytes;
  } catch {
    /* keep free-plan defaults */
  }
  return { ...c.signUpload(kind), maxBytes };
}

/**
 * Space for fitting uploads. With Cloudinary: the largest video the plan accepts
 * (`perFile`). With Vercel Blob: total storage left — STORAGE_LIMIT_GB, default 1.
 */
export async function getStorageStatus(): Promise<{ used: number; limit: number; free: number; perFile?: boolean; plan?: string } | null> {
  const { isAdminRequest } = await import("@/lib/viewer");
  if (!(await isAdminRequest())) return null;
  const c = await import("@/lib/cloudinary");
  if (c.cloudinaryEnabled()) {
    try {
      const u = await c.getUsage();
      const creditsLeftBytes = Math.max(0, u.creditsLimit - u.creditsUsed) * 1024 ** 3; // 1 credit ≈ 1 GB
      return { used: u.storageBytes, limit: u.maxVideoBytes, free: Math.min(u.maxVideoBytes, creditsLeftBytes || u.maxVideoBytes), perFile: true, plan: u.plan };
    } catch {
      return null;
    }
  }
  const { listUploads } = await import("@/services/uploads");
  const { files, error } = await listUploads();
  if (error) return null;
  const limit = Number(process.env.STORAGE_LIMIT_GB || 1) * 1024 ** 3;
  const used = files.reduce((n, f) => n + f.size, 0);
  return { used, limit, free: Math.max(0, limit - used) };
}

/** Delete an uploaded file from storage (Admin → Video assets → Uploaded files). */
export async function deleteUpload(url: string): Promise<ActionResult> {
  try {
    const db = await requireAdmin();
    const { isCloudinaryUrl } = await import("@/lib/cloudinary");
    if (!isCloudinaryUrl(url) && !/^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(url)) return { ok: false, error: "Not an uploaded file." };
    const inUse = await db.videoAsset.findUnique({ where: { providerId: url } });
    if (inUse) return { ok: false, error: "This video belongs to a title. Delete or edit that title instead." };
    await deleteStoredFiles([url]);
    const { updateTag } = await import("next/cache");
    updateTag("uploads");
    return { ok: true, message: "File deleted." };
  } catch (err) {
    return fail(err);
  }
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

  await refreshAccounts();
  return { ok: true, message: `${kind === "admin" ? "Admin" : "User"} ${name} added.` };
}
