import type { Metadata } from "next";
import { AdminHeader, SampleDataNote, StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { adminAds } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Advertising" };

export default function AdminAdsPage() {
  return (
    <>
      <AdminHeader title="Advertising" description="Campaigns, placements, impressions and reporting for ad-supported plans." actions={<Button size="sm">New campaign</Button>} />
      <SampleDataNote />
      <Table head={["Campaign", "Placement", "Impressions", "CTR", "Status"]}>
        {adminAds.map((a) => (
          <tr key={a.name} className="hover:bg-white/[0.02]">
            <Td className="text-white">{a.name}</Td>
            <Td>{a.placement}</Td>
            <Td>{a.impressions.toLocaleString()}</Td>
            <Td>{a.ctr}</Td>
            <Td><StatusPill status={a.status} /></Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
