import type { Metadata } from "next";
import { AddAccountForm } from "@/components/admin/add-account-form";
import { AdminHeader, SampleDataNote, StatCard } from "@/components/admin/admin-ui";
import { UsersTable } from "@/components/admin/users-table";
import { adminUsers } from "@/lib/data/admin";
import { dbEnabled } from "@/lib/db";
import { getCustomers } from "@/services/accounts";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage() {
  // Live accounts from PostgreSQL; sample data only when no database is connected.
  const users = dbEnabled ? await getCustomers() : adminUsers;
  const count = (fn: (u: (typeof users)[number]) => boolean) => users.filter(fn).length;
  return (
    <>
      <AdminHeader title="Users" description="All customer accounts — view, search, filter, add and suspend." actions={<AddAccountForm kind="user" />} />
      {!dbEnabled && <SampleDataNote />}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={String(users.length)} />
        <StatCard label="Paying" value={String(count((u) => u.plan !== "Free"))} tone="green" />
        <StatCard label="Pending verification" value={String(count((u) => u.status === "Pending"))} tone="blue" />
        <StatCard label="Suspended" value={String(count((u) => u.status === "Suspended"))} tone="red" />
      </div>
      {users.length ? (
        <UsersTable users={users} />
      ) : (
        <p className="rounded-2xl bg-ink-800/60 p-8 text-center text-sm text-ink-400 ring-1 ring-white/5">
          No customers yet. Use Add user, or they appear here when people sign up.
        </p>
      )}
    </>
  );
}
