import type { Metadata } from "next";
import { AdminHeader, Table, Td } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Genres" };

export default function AdminGenresPage() {
  const genres = [...new Set(titles.flatMap((t) => t.genres))].sort();
  return (
    <>
      <AdminHeader title="Genres" description="Genres used to organise and browse the catalogue." actions={<Button size="sm">Add genre</Button>} />
      <Table head={["Genre", "Titles", "Slug"]}>
        {genres.map((g) => (
          <tr key={g} className="hover:bg-white/[0.02]">
            <Td className="text-white">{g}</Td>
            <Td>{titles.filter((t) => t.genres.includes(g)).length}</Td>
            <Td className="font-mono text-xs text-ink-400">{g.toLowerCase().replace(/[^a-z]+/g, "-")}</Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
