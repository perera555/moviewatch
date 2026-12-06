import "server-only";
import { createHash } from "node:crypto";

/**
 * Cloudinary media storage for admin film and poster uploads.
 * Uploads go straight from the admin's browser to Cloudinary using a short-lived
 * signature from the server, so the API secret never leaves the server.
 * Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.
 */

const cloud = () => process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? "";
const key = () => process.env.CLOUDINARY_API_KEY?.trim() ?? "";
const secret = () => process.env.CLOUDINARY_API_SECRET?.trim() ?? "";

export const cloudinaryEnabled = () => Boolean(cloud() && key() && secret());

export const CLOUDINARY_FOLDER = "cineflix";

/** True for URLs of files stored in this Cloudinary account. */
export const isCloudinaryUrl = (url: string) =>
  cloudinaryEnabled() && url.startsWith(`https://res.cloudinary.com/${cloud()}/`);

/** Cloudinary signature: SHA-1 of the alphabetically sorted params plus the API secret. */
function sign(params: Record<string, string | number>) {
  const base = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(base + secret()).digest("hex");
}

export interface SignedUpload {
  provider: "cloudinary";
  url: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
}

/** Signed parameters for one browser upload (valid for about an hour). */
export function signUpload(kind: "film" | "poster"): SignedUpload {
  const folder = `${CLOUDINARY_FOLDER}/${kind === "film" ? "films" : "posters"}`;
  const timestamp = Math.floor(Date.now() / 1000);
  return {
    provider: "cloudinary",
    url: `https://api.cloudinary.com/v1_1/${cloud()}/${kind === "film" ? "video" : "image"}/upload`,
    apiKey: key(),
    timestamp,
    signature: sign({ folder, timestamp }),
    folder,
  };
}

async function admin<T>(path: string, init: RequestInit = {}): Promise<T> {
  const auth = Buffer.from(`${key()}:${secret()}`).toString("base64");
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud()}${path}`, {
    ...init,
    headers: { Authorization: `Basic ${auth}`, ...init.headers },
  });
  const json = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(json.error?.message ?? `Cloudinary request failed (${res.status})`);
  return json;
}

export interface CloudinaryUsage {
  plan: string;
  /** Bytes stored. */
  storageBytes: number;
  /** Largest single video the plan accepts, in bytes. */
  maxVideoBytes: number;
  maxImageBytes: number;
  creditsUsed: number;
  creditsLimit: number;
}

export async function getUsage(): Promise<CloudinaryUsage> {
  const u = await admin<{
    plan: string;
    storage?: { usage?: number };
    credits?: { usage?: number; limit?: number };
    media_limits?: { video_max_size_bytes?: number; image_max_size_bytes?: number };
  }>("/usage");
  return {
    plan: u.plan,
    storageBytes: u.storage?.usage ?? 0,
    maxVideoBytes: u.media_limits?.video_max_size_bytes ?? 100 * 1024 ** 2,
    maxImageBytes: u.media_limits?.image_max_size_bytes ?? 10 * 1024 ** 2,
    creditsUsed: u.credits?.usage ?? 0,
    creditsLimit: u.credits?.limit ?? 0,
  };
}

export interface CloudinaryFile {
  url: string;
  publicId: string;
  resourceType: "video" | "image";
  bytes: number;
  createdAt: string;
}

/** Every file CINEFLIX uploaded (videos and posters). */
export async function listFiles(): Promise<CloudinaryFile[]> {
  const out: CloudinaryFile[] = [];
  for (const type of ["video", "image"] as const) {
    let cursor: string | undefined;
    do {
      const q = new URLSearchParams({ prefix: `${CLOUDINARY_FOLDER}/`, max_results: "500", type: "upload" });
      if (cursor) q.set("next_cursor", cursor);
      const page = await admin<{
        resources: { secure_url: string; public_id: string; bytes: number; created_at: string }[];
        next_cursor?: string;
      }>(`/resources/${type}?${q}`);
      for (const r of page.resources) {
        out.push({ url: r.secure_url, publicId: r.public_id, resourceType: type, bytes: r.bytes, createdAt: r.created_at });
      }
      cursor = page.next_cursor;
    } while (cursor);
  }
  return out;
}

/** "https://res.cloudinary.com/<cloud>/video/upload/v123/cineflix/films/x.mp4" → { type: "video", publicId: "cineflix/films/x" } */
export function parseUrl(url: string): { type: "video" | "image"; publicId: string } | null {
  const m = /^https:\/\/res\.cloudinary\.com\/[^/]+\/(video|image)\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(cineflix\/.+?)(?:\.[a-z0-9]+)?$/i.exec(url);
  return m ? { type: m[1].toLowerCase() as "video" | "image", publicId: decodeURIComponent(m[2]) } : null;
}

/** Permanently delete uploaded files by URL (ignores URLs from elsewhere). */
export async function deleteByUrls(urls: string[]) {
  const byType: Record<"video" | "image", string[]> = { video: [], image: [] };
  for (const u of urls) {
    const p = parseUrl(u);
    if (p) byType[p.type].push(p.publicId);
  }
  for (const type of ["video", "image"] as const) {
    if (!byType[type].length) continue;
    const q = new URLSearchParams();
    for (const id of byType[type]) q.append("public_ids[]", id);
    await admin(`/resources/${type}/upload?${q}`, { method: "DELETE" });
  }
}
