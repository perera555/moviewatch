import type { Metadata } from "next";
import { AddAccountForm } from "@/components/admin/add-account-form";
import { AdminHeader, SampleDataNote, StatCard } from "@/components/admin/admin-ui";
import { UsersTable } from "@/components/admin/users-table";
import { adminUsers } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage() {
  const count = (fn: (u: (typeof adminUsers)[number]) => boolean) => adminUsers.filter(fn).length;
  return (
    <>
      <AdminHeader title="Users" description="All customer accounts — view, search, filter, add and suspend." actions={<AddAccountForm kind="user" />} />
      <SampleDataNote />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={String(adminUsers.length)} />
        <StatCard label="Paying" value={String(count((u) => u.plan !== "Free"))} tone="green" />
        <StatCard label="Pending verification" value={String(count((u) => u.status === "Pending"))} tone="blue" />
        <StatCard label="Suspended" value={String(count((u) => u.status === "Suspended"))} tone="red" />
      </div>
      <UsersTable users={adminUsers} />
    </>
  );
}
