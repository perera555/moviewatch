import type { Metadata } from "next";
import { AdminHeader, SampleDataNote, StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Rights & licences" };

export default function AdminRightsPage() {
  return (
    <>
      <AdminHeader
        title="Rights & licences"
        description="Rights holder, territories, licence window and permitted uses — required before any title is published (blueprint §11)."
        actions={<Button size="sm">Add licence</Button>}
      />
      <SampleDataNote />
      <Table head={["Title", "Rights holder", "Territories", "Window", "Subscription", "Ads", "Downloads", "Status"]}>
        {titles.map((t, i) => (
          <tr key={t.id} className="hover:bg-white/[0.02]">
            <Td className="text-white">{t.title}</Td>
            <Td>{t.director} Films</Td>
            <Td>{t.availability === "not-in-region" ? "AU, NZ" : t.country === "LK" ? "Worldwide" : `${t.country}, LK, IN`}</Td>
            <Td className="text-ink-400">2026-01-01 → 202{8 + (i % 2)}-12-31</Td>
            <Td>{t.tier !== "free" ? "✓" : "—"}</Td>
            <Td>{t.tier === "free" ? "✓" : "—"}</Td>
            <Td>{t.downloadable ? "✓" : "—"}</Td>
            <Td>
              <StatusPill
                status={t.availability === "watch-now" ? "Licensed" : t.availability === "coming-soon" ? "Coming soon" : t.availability === "not-in-region" ? "Region-limited" : "No licence"}
              />
            </Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
