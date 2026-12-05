import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/ui/primitives";
import { AdminLoginForm } from "./form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const sp = await searchParams;
  const next = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  return <AdminLoginForm next={next ?? "/admin"} needsPassword={Boolean(process.env.ADMIN_PASSWORD)} />;
}

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm animate-fade-up rounded-3xl bg-ink-800/70 p-8 ring-1 ring-white/5">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-white">Admin sign in</h1>
        <p className="mt-1 text-sm text-ink-400">Restricted area. All access is logged.</p>
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
