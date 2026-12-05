import "server-only";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-session";

export async function isAdminRequest() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  // Partial prefetching can resolve cookies() during a runtime prerender;
  // io() keeps the clock read (session expiry check) out of every prerender.
  await io();
  return verifyAdminToken(token, Date.now());
}
