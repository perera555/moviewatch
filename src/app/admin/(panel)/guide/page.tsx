import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";

export const metadata: Metadata = { title: "Admin guide" };

const SECTIONS: { heading: string; items: string[] }[] = [
  {
    heading: "Signing in & security",
    items: [
      "Open Admin in the top bar (or go to /admin) and enter the admin PIN. If ADMIN_PASSWORD is also set, the password is required too.",
      "5 wrong attempts lock that connection for 15 minutes. Sessions last 8 hours; use Sign out at the bottom of the sidebar on shared computers.",
      "The PIN and session secret live only in environment variables (.env.local locally, Vercel → Settings → Environment Variables in production). Never put them in code or GitHub. To change the PIN, update ADMIN_PIN in Vercel and redeploy.",
    ],
  },
  {
    heading: "Dashboard",
    items: [
      "Headline numbers: registered users, active subscriptions, monthly revenue and hours watched, plus plays and revenue per day.",
      "Bank transfers awaiting verification and recent admin activity appear here — click through to Payments or the audit log.",
    ],
  },
  {
    heading: "Watching any video free (admin preview)",
    items: [
      "Every licensed video plays free for admins — in any region and regardless of plan or age limits. Use Watch free in Movies, Series, Episodes or Video assets.",
      "A gold “Admin preview · free” badge shows on the player. Titles with no licence have no video, so they can't be played by anyone.",
    ],
  },
  {
    heading: "Movies, Series & Episodes",
    items: [
      "Movies and Series list every catalogue title with language, plan tier, licence status, video status and whether it's visible to viewers.",
      "Edit (titles you added): change any detail, or choose a new file to replace the video — the old file is removed from storage.",
      "Hide / Show: takes a title off the site without deleting it (works for built-in titles too). Delete (titles you added): removes the title, its video and poster permanently.",
      "Users: Suspend / Reinstate or Delete an account (accounts with payments can only be suspended). Admins & roles: change a role from the dropdown, or Remove.",
      "Video assets → Uploaded files shows how much storage is used and lets you delete files no title uses (for example a failed upload).",
      "Episodes lists every season/episode of every series with a Watch free link.",
      "Publishing rule: a title may only be marked Watch now after its licence (Rights) and video asset are in place.",
    ],
  },
  {
    heading: "Genres & Languages",
    items: [
      "Genres organise browsing and recommendations. Languages control audio and subtitle options (English, Sinhala, Tamil, Hindi) — subtitles auto-select in the viewer's device language.",
    ],
  },
  {
    heading: "Rights & licences",
    items: [
      "Before publishing any title, record: rights holder and signed agreement, territories, start/end dates, whether subscription, advertising and downloads are permitted, revenue share and takedown contact.",
      "When a licence window ends, playback must be blocked. Region-limited titles show “Not available in your region” elsewhere.",
      "A poster, trailer or TMDB metadata record is never permission to stream the full film.",
    ],
  },
  {
    heading: "Video assets",
    items: [
      "Upload authorised videos to the streaming provider, link them to a movie or episode, and add subtitle (WebVTT) and audio tracks.",
      "Until the provider (e.g. Cloudflare Stream) is connected, the player runs in preview mode so the full flow can be tested.",
    ],
  },
  {
    heading: "Users",
    items: [
      "Users lists every customer account. Search by name, email or ID; filter by plan (Free / Standard / Premium) and status (Active / Pending / Suspended).",
      "Add user creates a customer account and sends an invitation. Suspend / Reinstate controls access.",
    ],
  },
  {
    heading: "Admins & roles",
    items: [
      "Staff accounts are managed separately from customers under Admins & roles. Add admin and choose a role.",
      "Roles: Super Admin (everything) · Content Manager (catalogue, rights, video) · Finance Manager (payments, subscriptions, refunds) · Customer Support (tickets, limited account help) · Marketing Manager (promotions, ads).",
      "Give each person the least access they need, and turn on MFA for every admin.",
    ],
  },
  {
    heading: "Subscriptions",
    items: ["Member counts per plan and the features each plan includes. Prices are set in Stripe and in the plan settings."],
  },
  {
    heading: "Payments — card & bank transfer",
    items: [
      "Card payments arrive through Stripe and are confirmed automatically by the Stripe webhook.",
      "Bank transfers: the customer sends money with a unique CFX-XXXXXX reference and uploads a receipt. You receive an email (PAYMENTS_NOTIFY_EMAIL) with the details and receipt attached.",
      "Check the bank statement for the exact reference and amount, then Approve (activates the plan) or Reject. Refund paid transactions where your policy allows.",
    ],
  },
  {
    heading: "Advertising & Reports",
    items: [
      "Advertising: campaigns, placements (pre-roll, mid-roll, home banner), impressions and click-through rate for ad-supported plans.",
      "Reports: catalogue performance, titles by language, viewing and revenue trends.",
    ],
  },
  {
    heading: "Settings & audit",
    items: [
      "Integrations shows which services are connected: TMDB, database, Stripe, bank details, streaming provider and email.",
      "Platform switches: registrations, free tier, offline downloads and maintenance mode. The audit log records admin actions.",
    ],
  },
  {
    heading: "Setup: adding keys to Vercel",
    items: [
      "Every key below goes in Vercel, never in code: vercel.com → your CINEFLIX project → Settings → Environment Variables.",
      "Enter the Name (e.g. TMDB_READ_TOKEN) and Value, tick Production, Preview and Development, then Save.",
      "Go to Deployments → ⋯ on the latest deployment → Redeploy. New values only apply after a redeploy.",
      "Check Admin → Settings & audit → Integrations: each connected service shows “Connected”.",
    ],
  },
  {
    heading: "Setup: TMDB (posters + all movies)",
    items: [
      "1. Go to themoviedb.org and click Join TMDB. Create a free account and confirm your email.",
      "2. Click your avatar (top right) → Settings → API (left menu).",
      "3. Click “Create” / “Request an API key”, choose Developer, accept the terms.",
      "4. Fill the form: type of use “Website”, application name “CINEFLIX”, a short description (e.g. “Movie discovery and streaming website”), your website URL (your Vercel URL is fine) and your contact details. Submit.",
      "5. The API page now shows two values. Copy the long “API Read Access Token” (starts with eyJ…).",
      "6. In Vercel add TMDB_READ_TOKEN = that token, then redeploy. Real posters, cast, ratings and the full movie & TV catalogue (including Sinhala, Tamil and Hindi films) appear automatically, and new releases are picked up every few hours.",
      "TMDB's terms require attribution — the site footer already credits TMDB. Commercial use may need a separate agreement with TMDB; check their terms before launch.",
    ],
  },
  {
    heading: "Setup: card payments (Stripe)",
    items: [
      "1. Create an account at stripe.com and complete business verification (check Stripe supports your business country; if not, use bank transfer or a local gateway).",
      "2. Product catalogue → Add product: “CINEFLIX Standard”, recurring monthly price. Repeat for “CINEFLIX Premium”. Copy each price ID (price_…).",
      "3. Developers → API keys: copy the Secret key (sk_live_… or sk_test_… for testing).",
      "4. Developers → Webhooks → Add endpoint: https://YOUR-SITE/api/webhooks/stripe, events checkout.session.completed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed. Copy the signing secret (whsec_…).",
      "5. In Vercel add STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_STANDARD, STRIPE_PRICE_PREMIUM and redeploy.",
    ],
  },
  {
    heading: "Setup: bank transfer & email",
    items: [
      "Bank details: add BANK_ACCOUNT_NAME, BANK_NAME, BANK_ACCOUNT_NUMBER, BANK_BRANCH (and BANK_SWIFT for international payers). They appear on the checkout page.",
      "Email: create a free account at resend.com → API Keys → Create. Add RESEND_API_KEY, and PAYMENTS_NOTIFY_EMAIL (the inbox that receives transfer receipts). Verify your domain in Resend and set EMAIL_FROM (e.g. “CINEFLIX <payments@yourdomain.com>”).",
    ],
  },
  {
    heading: "Adding movies & uploading films from your computer",
    items: [
      "Movies (or Series) → Add movie. Click the upload box or drag a film file onto it. MP4 (H.264) plays on every phone, tablet and computer.",
      "The form fills itself in: title and year from the file name, runtime and a poster frame from the video, and — when TMDB is connected — synopsis, genres, language, rating and the official poster.",
      "Fit to your storage: if the film fits, upload the original. If not (or to save space), choose Compress to fit — pick a size with the slider, choose H.264 (plays everywhere) or H.265 (sharper at the same size), and the panel shows the resolution and quality you'll get. Compress & preview makes the smaller copy on your computer (Chrome or Edge, keep the tab open); watch a moment, then Upload this version. Your original file is never changed.",
      "Smaller always means a softer picture: a 2-hour 1080p film in 1 GB comes out around 720p — sharp on phones and laptops, softer on a big TV. No tool can shrink a film a lot and keep every detail, or add detail a low-quality file never had.",
      "The film uploads straight from your browser to storage with a progress bar; the Video URL is filled in when it finishes. Check the details, complete the rights section and press Add movie.",
      "Only upload films CINEFLIX has the rights to stream (own productions, signed distribution deals, Creative Commons commercial or verified public domain). Owning a copy, a DVD or a download is not streaming permission.",
    ],
  },
  {
    heading: "Setup: file uploads (Vercel Blob)",
    items: [
      "1. vercel.com → your project → Storage → Create → Blob → name it (e.g. cineflix-media) → Connect to the project (all environments).",
      "2. This adds BLOB_READ_WRITE_TOKEN automatically. Redeploy.",
      "3. Free (Hobby) storage is small — full-length films need a Pro plan, or use Cloudflare Stream for large libraries (better for streaming at scale: adaptive quality, signed URLs, captions).",
    ],
  },
  {
    heading: "Setup: admin PIN, database & video",
    items: [
      "ADMIN_PIN — your admin PIN. ADMIN_SESSION_SECRET — 32+ random characters (generate with `openssl rand -base64 48`). Optional ADMIN_PASSWORD for two-step sign-in.",
      "DATABASE_URL — a PostgreSQL database (Vercel Marketplace → Neon/Postgres, or Supabase). Then run `npx prisma migrate deploy` so users, payments and admin changes are saved.",
      "CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_STREAM_TOKEN — Cloudflare dashboard → Stream, for hosting licensed videos, captions and signed playback.",
    ],
  },
];

export default function AdminGuidePage() {
  return (
    <>
      <AdminHeader title="Admin guide" description="How to run CINEFLIX, section by section." />
      <div className="grid gap-8 xl:grid-cols-[220px_1fr]">
        <nav aria-label="Guide sections" className="hidden xl:block">
          <ul className="sticky top-8 space-y-1.5 border-l border-white/10 text-sm">
            {SECTIONS.map((s, i) => (
              <li key={s.heading}>
                <a href={`#g${i}`} className="-ml-px block border-l border-transparent pl-4 text-ink-400 hover:border-gold-500 hover:text-white">{s.heading}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl space-y-6">
          {SECTIONS.map((s, i) => (
            <section key={s.heading} id={`g${i}`} className="scroll-mt-8 rounded-2xl bg-ink-800/60 p-6 ring-1 ring-white/5">
              <h2 className="flex items-center gap-3 text-lg font-bold text-white">
                <span className="grid size-7 place-items-center rounded-full bg-gold-500/15 text-xs text-gold-300">{i + 1}</span>
                {s.heading}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {s.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink-300">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
