# CINEFLIX

A movie & TV streaming platform built from the *CINEFLIX Complete Project Blueprint*: search the world's catalogue, and watch every title CINEFLIX is licensed to offer in the viewer's region.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Stripe · TMDB · Prisma/PostgreSQL (schema ready) · PWA

## Features

| Area | What's included |
| --- | --- |
| Discovery | Home with featured hero and rows, Movies/Series with genre & language filters, Trending, Popular, Latest (auto-updates as films release, with upcoming dates), Categories, Sinhala/Tamil/Hindi rows |
| Search | Search any movie or series; each result shows **Watch now / Coming soon / Not in your region / Not streaming**, with "Request this title" |
| Player | Play/pause, seek, ±10s, volume, speed, **fullscreen** (button, double-click, `F`), resume, keyboard shortcuts |
| Subtitles | **Auto-selected** in the device language (English, Sinhala, Tamil, Hindi), remembered per viewer, WebVTT-ready |
| Offline | Installable PWA (Windows, Mac, iPhone/iPad, Android), service worker, offline screen, **downloads** where the licence allows |
| Payments | Checkout with **card (Stripe)** or **bank transfer** (unique reference + receipt upload, emailed to finance) |
| Account | Watchlist, Continue watching, History, Downloads, Profiles, Devices, Subscription, Settings |
| Admin | PIN-protected portal: dashboard, users, **admins & roles (separate)**, movies, series, episodes, rights, video assets, payments (approve transfers), subscriptions, ads, reports, settings, **admin guide**. Admins watch every licensed video free |
| Guides | `/guide` (user guide) and `/admin/guide` (admin guide + setup steps for every service) |

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in values — see comments inside
npm run dev                  # http://localhost:3000
```

### Key environment variables

| Variable | Purpose |
| --- | --- |
| `TMDB_READ_TOKEN` | Real posters + the full movie/TV catalogue ([how to get it](#getting-a-tmdb-token)) |
| `ADMIN_PIN`, `ADMIN_SESSION_SECRET` | Admin portal access (`ADMIN_PASSWORD` optional second factor) |
| `STRIPE_*` | Card payments |
| `BANK_*` | Bank transfer details shown at checkout |
| `RESEND_API_KEY`, `PAYMENTS_NOTIFY_EMAIL` | Bank-transfer receipt notifications |
| `DATABASE_URL` | PostgreSQL (Prisma schema in `prisma/schema.prisma`) |

Never commit `.env.local`. In production set variables in **Vercel → Project → Settings → Environment Variables**, then redeploy.

### Getting a TMDB token

1. Sign up at [themoviedb.org](https://www.themoviedb.org/signup) and confirm your email.
2. Avatar → **Settings → API** → Create / Request an API key → **Developer**.
3. Fill in the form (Website, "CINEFLIX", your site URL) and submit.
4. Copy the **API Read Access Token** (starts with `eyJ…`) into `TMDB_READ_TOKEN`.

Without a token the app runs on a small built-in sample catalogue with generated artwork.

## Project structure

```
prisma/            schema.prisma (all blueprint §12 entities), seed.ts
public/            sw.js (offline service worker), static assets
src/
  app/
    (public)/      home, movies, series, trending, popular, latest, categories,
                   movie/[slug], series/[slug], search, pricing, checkout, install,
                   guide, about, contact, faq, privacy, terms, cookies
    (auth)/        login, register, forgot-password, reset-password, verify-email
    account/       overview, profile, profiles, watchlist, continue-watching,
                   history, downloads, subscription, payments, devices, settings
    watch/[id]/    rights-checked full-screen player
    admin/         login (PIN) + (panel)/ dashboard and all management pages
    api/           movies, series, search, playback, payments, webhooks, admin, …
    offline/       offline downloads screen
  components/      layout, navigation, movie, series, player, subscription,
                   forms, admin, account, pwa, ui
  lib/             tmdb, payments, admin-session, offline, watchlist store, data
  services/        catalog (licensed + TMDB), playback (entitlement)
  constants/ hooks/ types/
  proxy.ts         protects /admin and /api/admin
```

## Content rights

TMDB supplies metadata only — never streaming rights or video. A title may only be marked playable when it has a documented `ContentLicence` and a `VideoAsset`. See blueprint §11.

## Roadmap status

Done: phases 1, 3, 4 (UI), playback UX, PWA/offline, payments UI. Next: connect PostgreSQL + Prisma (phase 2), Auth.js accounts (phase 5), a streaming provider for licensed video (phase 6), and persisting admin actions (phase 7).
