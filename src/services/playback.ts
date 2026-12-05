import "server-only";
import { isAdminRequest } from "@/lib/viewer";
import type { Tier, Title } from "@/types/catalog";

/**
 * Playback entitlement (blueprint §6). Before issuing a playback token the
 * server must confirm: licence window, territory, membership tier and age rating.
 * Token issuing is a stub until a streaming provider (e.g. Cloudflare Stream)
 * is configured — never expose permanent storage URLs to the browser.
 */

const TIER_RANK: Record<Tier, number> = { free: 0, standard: 1, premium: 2 };

export interface Viewer {
  signedIn: boolean;
  tier: Tier;
  country: string;
  age?: number;
  /** Admins can preview every licensed title free of charge, in any region. */
  isAdmin?: boolean;
}

export type EntitlementResult =
  | { ok: true; adminPreview?: boolean }
  | { ok: false; reason: "not-licensed" | "coming-soon" | "region" | "tier" | "age" | "auth" };

export function checkEntitlement(title: Title, viewer: Viewer): EntitlementResult {
  // No licence means no video asset exists — nobody, including admins, can stream it.
  if (title.availability === "unavailable" || title.availability === "trailer")
    return { ok: false, reason: "not-licensed" };
  if (viewer.isAdmin) return { ok: true, adminPreview: true };

  if (title.availability === "coming-soon") return { ok: false, reason: "coming-soon" };
  if (title.availability === "not-in-region") return { ok: false, reason: "region" };
  if (TIER_RANK[viewer.tier] < TIER_RANK[title.tier]) return { ok: false, reason: "tier" };
  if (!viewer.signedIn && title.tier !== "free") return { ok: false, reason: "auth" };
  if (viewer.age !== undefined && viewer.age < 18 && /^(R|TV-MA|NC-17)$/.test(title.rating))
    return { ok: false, reason: "age" };
  return { ok: true };
}

/**
 * The current viewer. Until Auth.js and subscriptions are connected, every
 * visitor is a guest on the Free tier (free titles play; Standard/Premium
 * titles ask to upgrade). Admins are detected from their signed session cookie.
 * TODO(phase 5/8): read the Auth.js session and the user's active Subscription.
 */
export async function getViewer(): Promise<Viewer> {
  const isAdmin = await isAdminRequest();
  return { signedIn: false, tier: "free", country: "LK", isAdmin };
}

/** Subtitle tracks for a title. Later: the Subtitle table / provider captions. */
export function getSubtitleTracks(_titleId: string) {
  return [
    { lang: "en", label: "English" },
    { lang: "si", label: "සිංහල (Sinhala)" },
    { lang: "ta", label: "தமிழ் (Tamil)" },
    { lang: "hi", label: "हिन्दी (Hindi)" },
  ];
}

export async function issuePlaybackToken(_titleId: string): Promise<string | null> {
  // TODO: request a signed, short-lived token from the streaming provider.
  return null;
}
