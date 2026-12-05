/**
 * Admin session tokens, signed with HMAC-SHA256 (Web Crypto, so it runs in
 * proxy.ts and in server components). Interim protection for /admin until
 * Auth.js roles are connected (blueprint §8).
 *
 * Env: ADMIN_PIN and/or ADMIN_PASSWORD (both are required at sign-in when both
 * are set), ADMIN_SESSION_SECRET (≥32 random chars). Never commit these values.
 */

export const ADMIN_COOKIE = "cineflix_admin";
const MAX_AGE_S = 60 * 60 * 8; // 8 hours

const enc = new TextEncoder();

function b64url(bytes: ArrayBuffer | Uint8Array) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function key() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export function adminConfigured() {
  return Boolean(
    (process.env.ADMIN_PIN || process.env.ADMIN_PASSWORD) && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32,
  );
}

export async function createAdminToken(nowMs: number) {
  const k = await key();
  if (!k) return null;
  const payload = b64url(enc.encode(JSON.stringify({ role: "admin", exp: Math.floor(nowMs / 1000) + MAX_AGE_S })));
  const sig = b64url(await crypto.subtle.sign("HMAC", k, enc.encode(payload)));
  return { token: `${payload}.${sig}`, maxAge: MAX_AGE_S };
}

export async function verifyAdminToken(token: string | undefined, nowMs: number) {
  if (!token) return false;
  const k = await key();
  if (!k) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = b64url(await crypto.subtle.sign("HMAC", k, enc.encode(payload)));
  if (!timingSafeEqual(expected, sig)) return false;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { role?: string; exp?: number };
    return json.role === "admin" && typeof json.exp === "number" && json.exp > nowMs / 1000;
  } catch {
    return false;
  }
}

/** Constant-time string comparison. */
export function timingSafeEqual(a: string, b: string) {
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}
