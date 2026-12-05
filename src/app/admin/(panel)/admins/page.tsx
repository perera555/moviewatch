import type { Metadata } from "next";
import { AddAccountForm } from "@/components/admin/add-account-form";
import { AdminHeader, Panel, SampleDataNote, StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { StaffActions } from "@/components/admin/row-actions";
import { dbEnabled } from "@/lib/db";
import { getStaff } from "@/services/accounts";

export const metadata: Metadata = { title: "Admins & roles" };

/** Roles and permissions — blueprint §8. */
const ROLES = [
  { role: "Super Admin", access: "All platform settings, users, roles and content" },
  { role: "Content Manager", access: "Catalogue, metadata, rights records and video assets" },
  { role: "Finance Manager", access: "Payments, subscriptions, refunds and financial reports" },
  { role: "Customer Support", access: "Support tickets and limited customer account assistance" },
  { role: "Marketing Manager", access: "Promotions, campaigns and approved ad placements" },
];

const SAMPLE_ADMINS = [
  { id: "", name: "Platform Owner", email: "owner@example.com", role: "Super Admin", mfa: true, status: "Active", last: "Just now" },
  { id: "", name: "Content Lead", email: "content@example.com", role: "Content Manager", mfa: true, status: "Active", last: "3h ago" },
  { id: "", name: "Finance Lead", email: "finance@example.com", role: "Finance Manager", mfa: false, status: "Active", last: "1d ago" },
  { id: "", name: "Support Agent", email: "support@example.com", role: "Customer Support", mfa: true, status: "Pending", last: "Invited" },
];

export default async function AdminAdminsPage() {
  const admins = dbEnabled ? await getStaff() : SAMPLE_ADMINS;
  return (
    <>
      <AdminHeader title="Admins & roles" description="Staff accounts are kept separate from customers. Each admin gets the permissions of one role." actions={<AddAccountForm kind="admin" />} />
      {!dbEnabled && <SampleDataNote />}
      {dbEnabled && !admins.length && (
        <p className="mb-6 rounded-xl bg-ink-800/60 px-4 py-3 text-sm text-ink-400 ring-1 ring-white/5">
          No staff accounts yet. The admin PIN gives you full access; use Add admin to record other staff and their roles.
        </p>
      )}
      <Table head={["Admin", "Role", "MFA", "Status", "Last active", ""]}>
        {admins.map((a) => (
          <tr key={a.email} className="hover:bg-white/2">
            <Td>
              <p className="font-medium text-white">{a.name}</p>
              <p className="text-xs text-ink-400">{a.email}</p>
            </Td>
            <Td><span className="rounded-full bg-gold-500/10 px-2.5 py-0.5 text-xs font-semibold text-gold-300">{a.role}</span></Td>
            <Td>{a.mfa ? <span className="text-mint-500">Enabled</span> : <span className="text-ruby-500">Off</span>}</Td>
            <Td><StatusPill status={a.status} /></Td>
            <Td className="text-ink-400">{a.last}</Td>
            <Td>{a.id ? <StaffActions id={a.id} name={a.name} role={a.role} /> : null}</Td>
          </tr>
        ))}
      </Table>

      <Panel title="Role permissions" className="mt-8">
        <ul className="divide-y divide-white/5">
          {ROLES.map((r) => (
            <li key={r.role} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-medium text-white">{r.role}</span>
              <span className="text-sm text-ink-400">{r.access}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
