import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Video assets" };

export default function AdminVideoAssetsPage() {
  const assets = titles.filter((t) => t.availability !== "unavailable" && t.availability !== "trailer");
  return (
    <>
      <AdminHeader
        title="Video assets"
        description="Authorised uploads linked to titles: processing status, subtitles and audio tracks. Every licensed video is free for admins to watch."
        actions={<Button size="sm">Upload video</Button>}
      />
      <Table head={["Asset", "Title", "Status", "Subtitles", "Audio", "Downloads", ""]}>
        {assets.map((t, i) => (
          <tr key={t.id} className="hover:bg-white/[0.02]">
            <Td className="font-mono text-xs text-ink-400">va_{t.id}</Td>
            <Td className="text-white">{t.title}</Td>
            <Td><StatusPill status={i === 3 ? "Processing" : "Ready"} /></Td>
            <Td>EN · SI · TA · HI</Td>
            <Td>{t.language}</Td>
            <Td>{t.downloadable ? "Allowed" : "—"}</Td>
            <Td>
              <Link href={`/watch/${t.id}`} className="rounded-full bg-gold-500 px-3 py-1.5 text-xs font-semibold text-ink-950 hover:bg-gold-400">Watch free</Link>
            </Td>
          </tr>
        ))}
      </Table>
      <p className="mt-4 text-xs text-ink-400">Video playback uses preview mode until a streaming provider (e.g. Cloudflare Stream) is connected.</p>
    </>
  );
}
