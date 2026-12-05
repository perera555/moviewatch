import type { Metadata } from "next";
import { AccountNav } from "@/components/account/account-nav";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/navigation/navbar";
import { Container } from "@/components/ui/primitives";

export const metadata: Metadata = { title: { default: "Account", template: "%s · Account · CINEFLIX" } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1 pt-28">
        <Container className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside className="lg:sticky lg:top-28 lg:h-fit">
            <p className="mb-3 hidden px-4 text-xs font-semibold tracking-[0.2em] text-ink-400 uppercase lg:block">My account</p>
            <AccountNav />
          </aside>
          <div className="min-w-0 animate-fade-up">{children}</div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
