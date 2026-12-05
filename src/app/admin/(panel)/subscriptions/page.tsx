import type { Metadata } from "next";
import { AdminHeader, Panel, SampleDataNote, StatCard } from "@/components/admin/admin-ui";
import { PLANS } from "@/constants/plans";
import { adminUsers } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Subscriptions" };

export default function AdminSubscriptionsPage() {
  return (
    <>
      <AdminHeader title="Subscriptions" description="Plans, renewals, cancellations and membership entitlements." />
      <SampleDataNote />
      <div className="grid gap-4 sm:grid-cols-3">
        {PLANS.map((p) => (
          <StatCard
            key={p.tier}
            label={`${p.name} members`}
            value={String(adminUsers.filter((u) => u.plan.toLowerCase() === p.tier).length)}
            delta={p.price === "TBD" ? "Price to be decided" : `${p.price} / month`}
          />
        ))}
      </div>
      <Panel title="Plan features" className="mt-6">
        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.tier}>
              <p className="font-semibold text-gold-300">{p.name}</p>
              <ul className="mt-2 space-y-1 text-sm text-ink-300">
                {p.features.map((f) => <li key={f}>• {f}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
