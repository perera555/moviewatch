import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Table, Td } from "@/components/admin/admin-ui";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Episodes" };

export default function AdminEpisodesPage() {
  const rows = titles.flatMap((t) =>
    (t.seasons ?? []).flatMap((s) => s.episodes.map((e) => ({ series: t, season: s.number, ep: e }))),
  );
  return (
    <>
      <AdminHeader title="Episodes" description={`${rows.length} episodes across ${titles.filter((t) => t.seasons).length} series.`} />
      <Table head={["Series", "Season", "Episode", "Title", "Runtime", ""]}>
        {rows.map(({ series, season, ep }) => (
          <tr key={ep.id} className="hover:bg-white/[0.02]">
            <Td className="text-white">{series.title}</Td>
            <Td>S{season}</Td>
            <Td>E{ep.number}</Td>
            <Td>{ep.title}</Td>
            <Td>{ep.runtime}m</Td>
            <Td>
              {series.availability !== "unavailable" && (
                <Link href={`/watch/${series.id}?episode=${ep.id}`} className="text-xs font-semibold text-gold-400 hover:text-gold-300">Watch free →</Link>
              )}
            </Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
