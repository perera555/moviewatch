import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, dbEnabled } from "@/lib/db";
import type { AdminUser } from "@/lib/data/admin";

/** Cache tag for account lists; createAccount calls updateTag(ACCOUNTS_TAG). */
export const ACCOUNTS_TAG = "accounts";

const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
const day = (d: Date) => d.toISOString().slice(0, 10);

/** Customer accounts from PostgreSQL, newest first. */
export async function getCustomers(): Promise<AdminUser[]> {
  "use cache";
  cacheTag(ACCOUNTS_TAG);
  cacheLife("minutes");
  if (!dbEnabled) return [];
  try {
    const users = await db.user.findMany({
      where: { role: "CUSTOMER" },
      orderBy: { createdAt: "desc" },
      take: 500,
      include: {
        subscriptions: { where: { status: "ACTIVE" }, include: { plan: true }, take: 1 },
        _count: { select: { profiles: true, devices: true } },
      },
    });
    return users.map((u) => ({
      id: u.id,
      name: u.name ?? u.email,
      email: u.email,
      plan: (u.subscriptions[0] ? titleCase(u.subscriptions[0].plan.tier) : "Free") as AdminUser["plan"],
      status: titleCase(u.status) as AdminUser["status"],
      country: u.country ?? "—",
      joined: day(u.createdAt),
      lastActive: day(u.updatedAt),
      profiles: u._count.profiles,
      devices: u._count.devices,
      watchHours: 0,
    }));
  } catch (err) {
    console.error("[accounts] customers read failed", err);
    return [];
  }
}

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: string;
  mfa: boolean;
  status: string;
  last: string;
}

/** Admin / staff accounts from PostgreSQL. */
export async function getStaff(): Promise<StaffAccount[]> {
  "use cache";
  cacheTag(ACCOUNTS_TAG);
  cacheLife("minutes");
  if (!dbEnabled) return [];
  try {
    const staff = await db.user.findMany({ where: { role: { not: "CUSTOMER" } }, orderBy: { createdAt: "asc" } });
    return staff.map((s) => ({
      id: s.id,
      name: s.name ?? s.email,
      email: s.email,
      role: s.role.split("_").map(titleCase).join(" "),
      mfa: s.mfaEnabled,
      status: titleCase(s.status),
      last: s.status === "PENDING" ? "Invited" : day(s.updatedAt),
    }));
  } catch (err) {
    console.error("[accounts] staff read failed", err);
    return [];
  }
}
