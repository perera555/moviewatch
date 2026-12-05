/* CINEFLIX service worker — offline app shell, page cache and downloads. */
const VERSION = "v1";
const STATIC = `cineflix-static-${VERSION}`;
const PAGES = `cineflix-pages-${VERSION}`;
const DOWNLOADS = "cineflix-downloads"; // not versioned: survives app updates
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PAGES).then((c) => c.addAll([OFFLINE_URL, "/manifest.webmanifest"])).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("cineflix-") && k !== DOWNLOADS && !k.endsWith(VERSION))
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function fromDownloads(request) {
  const cache = await caches.open(DOWNLOADS);
  const hit = await cache.match(request, { ignoreSearch: false, ignoreVary: true });
  if (!hit) return null;

  // Support range requests so downloaded videos can seek.
  const range = request.headers.get("range");
  if (!range) return hit;
  const buf = await hit.arrayBuffer();
  const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
  const start = Number(startStr);
  const end = endStr ? Number(endStr) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": hit.headers.get("Content-Type") || "video/mp4",
      "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`,
      "Content-Length": String(end - start + 1),
    },
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Downloaded media and pages always win when present.
  event.respondWith(
    (async () => {
      const downloaded = await fromDownloads(request);
      if (downloaded) return downloaded;

      // Hashed build assets: cache-first.
      if (url.origin === self.location.origin && url.pathname.startsWith("/_next/static/")) {
        const cached = await caches.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res.ok) (await caches.open(STATIC)).put(request, res.clone());
        return res;
      }

      // Page navigations: network-first, then cache, then offline page.
      if (request.mode === "navigate") {
        try {
          const res = await fetch(request);
          if (res.ok) (await caches.open(PAGES)).put(request, res.clone());
          return res;
        } catch {
          return (await caches.match(request)) || (await caches.match(OFFLINE_URL));
        }
      }

      return fetch(request);
    })(),
  );
});

// Download / remove requests from the app.
self.addEventListener("message", (event) => {
  const { type, id, urls } = event.data || {};
  const port = event.ports[0];
  if (type === "download") {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(DOWNLOADS);
        try {
          for (const u of urls) {
            const res = await fetch(u, { credentials: "same-origin" });
            if (!res.ok) throw new Error(`${res.status} for ${u}`);
            await cache.put(u, res);
          }
          port?.postMessage({ ok: true, id });
        } catch (err) {
          port?.postMessage({ ok: false, id, error: String(err) });
        }
      })(),
    );
  }
  if (type === "remove") {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(DOWNLOADS);
        await Promise.all(urls.map((u) => cache.delete(u)));
        port?.postMessage({ ok: true, id });
      })(),
    );
  }
});
