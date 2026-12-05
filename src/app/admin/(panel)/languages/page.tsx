import type { Metadata } from "next";
import { AdminHeader, Table, Td } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Languages" };

const LANGS = [
  { name: "English", code: "en", native: "English" },
  { name: "Sinhala", code: "si", native: "සිංහල" },
  { name: "Tamil", code: "ta", native: "தமிழ்" },
  { name: "Hindi", code: "hi", native: "हिन्दी" },
];

export default function AdminLanguagesPage() {
  return (
    <>
      <AdminHeader title="Languages" description="Audio and subtitle languages offered on CINEFLIX." actions={<Button size="sm">Add language</Button>} />
      <Table head={["Language", "Native name", "Code", "Titles (audio)", "Subtitles"]}>
        {LANGS.map((l) => (
          <tr key={l.code} className="hover:bg-white/[0.02]">
            <Td className="text-white">{l.name}</Td>
            <Td>{l.native}</Td>
            <Td className="font-mono text-xs">{l.code}</Td>
            <Td>{titles.filter((t) => t.language === l.name).length}</Td>
            <Td className="text-mint-500">Enabled · auto-select</Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
