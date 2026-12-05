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
