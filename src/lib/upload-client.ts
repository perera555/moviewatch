"use client";

import { getUploadTarget } from "@/app/admin/actions";

const CHUNK = 20 * 1024 * 1024; // Cloudinary chunked uploads: 5 MB minimum per chunk

/** POST with upload progress (fetch has no upload progress events). */
function xhrPost(url: string, body: FormData, headers: Record<string, string>, onProgress: (loaded: number) => void) {
  return new Promise<Record<string, unknown>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () => {
      let json: Record<string, unknown> = {};
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        /* non-JSON error page */
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(json);
      else reject(new Error((json.error as { message?: string } | undefined)?.message ?? `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload — check your connection and try again."));
    xhr.send(body);
  });
}

/**
 * Uploads a film or poster from the admin's computer and returns its public URL.
 * Uses Cloudinary when configured (chunked, signed by the server), otherwise Vercel Blob.
 */
export async function uploadMedia(file: Blob & { name?: string }, kind: "film" | "poster", onProgress?: (percent: number) => void): Promise<string> {
  const target = await getUploadTarget(kind);
  if (!target) throw new Error("Unauthorized — your admin session expired.");

  if (target.provider === "cloudinary") {
    if (file.size > target.maxBytes) {
      throw new Error(
        `This ${kind} is ${(file.size / 1024 ** 2).toFixed(0)} MB but your Cloudinary plan accepts up to ${(target.maxBytes / 1024 ** 2).toFixed(0)} MB per ${kind === "film" ? "video" : "image"}. Use “Compress to fit” or upgrade the plan.`,
      );
    }
    const id = crypto.randomUUID();
    let result: Record<string, unknown> = {};
    for (let start = 0; start < file.size || start === 0; start += CHUNK) {
      const end = Math.min(start + CHUNK, file.size);
      const body = new FormData();
      body.append("file", file.slice(start, end), file.name ?? `${kind}.bin`);
      body.append("api_key", target.apiKey);
      body.append("timestamp", String(target.timestamp));
      body.append("signature", target.signature);
      body.append("folder", target.folder);
      const headers: Record<string, string> = file.size > CHUNK ? { "X-Unique-Upload-Id": id, "Content-Range": `bytes ${start}-${end - 1}/${file.size}` } : {};
      result = await xhrPost(target.url, body, headers, (loaded) => onProgress?.(((start + loaded) / file.size) * 100));
      if (end >= file.size) break;
    }
    const url = result.secure_url;
    if (typeof url !== "string") throw new Error("Upload finished but Cloudinary returned no link. Try again.");
    onProgress?.(100);
    return url;
  }

  // Vercel Blob fallback
  const { upload } = await import("@vercel/blob/client");
  const safe = (file.name ?? kind).replace(/[^\w.\-]+/g, "_");
  const blob = await upload(`${kind === "film" ? "films" : "posters"}/${safe}`, file, {
    access: "public",
    handleUploadUrl: "/api/upload",
    multipart: file.size > 100 * 1024 ** 2,
    onUploadProgress: ({ percentage }) => onProgress?.(percentage),
  });
  return blob.url;
}
