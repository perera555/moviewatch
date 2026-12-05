import Link from "next/link";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { AdminHeader, BarChart, Panel, SampleDataNote, StatCard, StatusPill } from "@/components/admin/admin-ui";
import { Artwork } from "@/components/movie/artwork";
import { adminAudit, adminPayments, adminStats } from "@/lib/data/admin";
import { getLicensedTitles } from "@/services/catalog";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function AdminDashboard() {
  const pending = adminPayments.filter((p) => p.status === "Pending verification");
  const movies = await getLicensedTitles("movie");
  const licensed = movies.filter((t) => t.availability === "watch-now").length;

  return (
    <>
      <AdminHeader title="Dashboard" description="Platform overview for the last 7 days." actions={<AddTitleForm kind="movie" />} />

      <Panel
        title={`Movies · ${movies.length} in catalogue · ${licensed} playable`}
        action={<Link href="/admin/movies" className="text-sm text-gold-400 hover:text-gold-300">Manage all →</Link>}
        className="mb-6"
      >
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-8">
          {movies.slice(0, 16).map((m) => (
            <li key={m.id}>
              <Link href={`/watch/${m.id}`} className="group block" title={`Watch “${m.title}” free`}>
                <div className="relative aspect-[2/3] overflow-hidden rounded-lg ring-1 ring-white/10 transition group-hover:ring-gold-500/60">
                  <Artwork title={m} sizes="140px" className="size-full" />
                  {m.id.startsWith("db-") && (
                    <span className="absolute top-1.5 left-1.5 rounded bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold text-ink-950">NEW</span>
                  )}
                  {!m.videoUrl && (
                    <span className="absolute inset-x-0 bottom-0 bg-black/70 py-1 text-center text-[10px] text-ink-300">No video</span>
                  )}
                </div>
                <p className="mt-1.5 truncate text-xs text-ink-100 group-hover:text-white">{m.title}</p>
                <p className="text-[11px] text-ink-400">{m.year} · {m.tier}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <SampleDataNote />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered users" value={adminStats.users.toLocaleString()} delta="+4.2% this week" tone="green" />
        <StatCard label="Active subscriptions" value={adminStats.activeSubscriptions.toLocaleString()} delta="+1.8% this week" tone="green" />
        <StatCard label="Monthly revenue" value={adminStats.monthlyRevenue} delta="+6.1% vs last month" />
        <StatCard label="Hours watched" value={adminStats.hoursWatched.toLocaleString()} delta={`${licensed} licensed titles live`} tone="blue" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Plays per day (thousands)">
          <BarChart values={adminStats.weeklyViews} labels={DAYS} unit="k" />
        </Panel>
        <Panel title="Revenue per day (LKR thousands)">
          <BarChart values={adminStats.weeklyRevenue} labels={DAYS} unit="k" />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Panel title="Bank transfers awaiting verification" action={<Link href="/admin/payments" className="text-sm text-gold-400 hover:text-gold-300">View all →</Link>}>
          {pending.length ? (
            <ul className="divide-y divide-white/5">
              {pending.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="text-white">{p.user}</p>
                    <p className="font-mono text-xs text-ink-400">{p.reference}</p>
                  </div>
                  <span className="text-ink-100">{p.amount}</span>
                  <StatusPill status={p.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-400">Nothing waiting.</p>
          )}
        </Panel>
        <Panel title="Recent admin activity" action={<Link href="/admin/settings" className="text-sm text-gold-400 hover:text-gold-300">Audit log →</Link>}>
          <ul className="space-y-4">
            {adminAudit.map((a) => (
              <li key={a.what + a.when} className="flex gap-3 text-sm">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold-500" />
                <div>
                  <p className="text-ink-100"><span className="font-medium text-white">{a.who}</span> — {a.what}: {a.target}</p>
                  <p className="text-xs text-ink-400">{a.when}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
