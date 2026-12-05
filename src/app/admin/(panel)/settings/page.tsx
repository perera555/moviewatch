import type { Metadata } from "next";
import { AdminHeader, Panel, Table, Td } from "@/components/admin/admin-ui";
import { Toggle } from "@/components/forms/fields";
import { adminAudit } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Settings & audit" };

function Status({ label, ok }: { label: string; ok: boolean }) {
  return (
    <li className="flex items-center justify-between py-2.5 text-sm">
      <span className="text-ink-100">{label}</span>
      <span className={ok ? "text-mint-500" : "text-gold-300"}>{ok ? "Connected" : "Not configured"}</span>
    </li>
  );
}

export default function AdminSettingsPage() {
  return (
    <>
      <AdminHeader title="Settings & audit" description="Platform configuration, integrations and admin activity logs." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Integrations">
          <ul className="divide-y divide-white/5">
            <Status label="TMDB metadata" ok={Boolean(process.env.TMDB_READ_TOKEN || process.env.TMDB_API_KEY)} />
            <Status label="PostgreSQL database" ok={Boolean(process.env.DATABASE_URL)} />
            <Status label="Stripe card payments" ok={Boolean(process.env.STRIPE_SECRET_KEY)} />
            <Status label="Bank transfer details" ok={Boolean(process.env.BANK_ACCOUNT_NUMBER)} />
            <Status label="Video streaming provider" ok={Boolean(process.env.CLOUDFLARE_STREAM_TOKEN)} />
            <Status label="Transactional email" ok={Boolean(process.env.RESEND_API_KEY)} />
          </ul>
        </Panel>
        <Panel title="Platform">
          <div className="divide-y divide-white/5">
            <Toggle label="New registrations" description="Allow new customers to sign up" defaultChecked />
            <Toggle label="Free tier" description="Offer ad-supported free titles" defaultChecked />
            <Toggle label="Offline downloads" description="Allow downloads where licences permit" defaultChecked />
            <Toggle label="Maintenance mode" description="Show a maintenance notice to customers" />
          </div>
        </Panel>
      </div>
      <h2 className="mt-10 mb-4 font-semibold text-white">Audit log</h2>
      <Table head={["Admin", "Action", "Target", "When"]}>
        {adminAudit.map((a) => (
          <tr key={a.what + a.when}>
            <Td className="text-white">{a.who}</Td>
            <Td>{a.what}</Td>
            <Td>{a.target}</Td>
            <Td className="text-ink-400">{a.when}</Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
