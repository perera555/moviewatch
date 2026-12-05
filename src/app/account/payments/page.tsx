import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <>
      <h1 className="mb-8 font-display text-5xl tracking-wide text-white">Payments</h1>
      <EmptyState
        title="No payments yet"
        description="Receipts for card payments and verified bank transfers will appear here."
        action={<ButtonLink href="/pricing">See plans</ButtonLink>}
      />
    </>
  );
}
