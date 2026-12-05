import type { Metadata } from "next";
import { AdminHeader, SampleDataNote, StatCard, StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { adminPayments } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Payments" };

export default function AdminPaymentsPage() {
  const pending = adminPayments.filter((p) => p.status === "Pending verification");
  return (
    <>
      <AdminHeader title="Payments" description="Card payments (Stripe) and bank transfers. Verify transfers against your bank statement using the reference." />
      <SampleDataNote />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Transactions" value={String(adminPayments.length)} />
        <StatCard label="Bank transfers to verify" value={String(pending.length)} tone="gold" />
        <StatCard label="Refunded" value={String(adminPayments.filter((p) => p.status === "Refunded").length)} tone="red" />
      </div>
      <Table head={["Payment", "Customer", "Plan", "Amount", "Method", "Reference", "Status", "Date", ""]}>
        {adminPayments.map((p) => (
          <tr key={p.id} className="hover:bg-white/[0.02]">
            <Td className="font-mono text-xs text-ink-400">{p.id}</Td>
            <Td className="text-white">{p.user}</Td>
            <Td>{p.plan}</Td>
            <Td>{p.amount}</Td>
            <Td>{p.method === "Bank transfer" ? "🏦 Bank transfer" : "💳 Card"}</Td>
            <Td className="font-mono text-xs">{p.reference}</Td>
            <Td><StatusPill status={p.status} /></Td>
            <Td className="text-ink-400">{p.date}</Td>
            <Td>
              {p.status === "Pending verification" ? (
                <div className="flex gap-1.5">
                  <button type="button" className="rounded-full bg-mint-500/15 px-3 py-1 text-xs font-semibold text-mint-500 hover:bg-mint-500/25">Approve</button>
                  <button type="button" className="rounded-full bg-ruby-500/15 px-3 py-1 text-xs font-semibold text-ruby-500 hover:bg-ruby-500/25">Reject</button>
                </div>
              ) : p.status === "Paid" ? (
                <button type="button" className="rounded-lg px-2 py-1 text-xs text-ink-300 hover:bg-white/5 hover:text-white">Refund</button>
              ) : null}
            </Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
