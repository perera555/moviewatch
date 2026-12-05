import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { adminLogout } from "../actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · CINEFLIX" }, robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:flex">
      <AdminSidebar logout={adminLogout} />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
