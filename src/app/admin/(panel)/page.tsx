import Link from "next/link";
import { AdminHeader, BarChart, Panel, SampleDataNote, StatCard, StatusPill } from "@/components/admin/admin-ui";
import { adminAudit, adminPayments, adminStats } from "@/lib/data/admin";
import { titles } from "@/lib/data/catalog";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AdminDashboard() {
  const pending = adminPayments.filter((p) => p.status === "Pending verification");
  const licensed = titles.filter((t) => t.availability === "watch-now").length;

  return (
    <>
      <AdminHeader title="Dashboard" description="Platform overview for the last 7 days." />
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
