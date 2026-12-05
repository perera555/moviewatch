import Link from "next/link";
import { StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { PlayIcon } from "@/components/ui/icons";
import { titleHref } from "@/lib/utils";
import type { Title } from "@/types/catalog";

const LICENCE: Record<Title["availability"], string> = {
  "watch-now": "Licensed",
  "coming-soon": "Coming soon",
  "not-in-region": "Region-limited",
  trailer: "No licence",
  unavailable: "No licence",
};

/** Every title and its video, with a free admin-preview Watch button. */
export function CatalogueTable({ items }: { items: Title[] }) {
  return (
    <Table head={["Title", "Language", "Tier", "Licence", "Video", "Downloads", ""]}>
      {items.map((t) => {
        const hasVideo = t.availability !== "unavailable" && t.availability !== "trailer";
        return (
          <tr key={t.id} className="hover:bg-white/[0.02]">
            <Td>
              <div className="flex items-center gap-3">
                <span className="h-12 w-8 shrink-0 rounded" style={{ background: `linear-gradient(160deg, ${t.palette[0]}, ${t.palette[1]})` }} />
                <div>
                  <Link href={titleHref(t)} className="font-medium text-white hover:text-gold-300">{t.title}</Link>
                  <p className="text-xs text-ink-400">{t.year} · {t.genres.join(", ")}{t.seasons ? ` · ${t.seasons.length} season(s)` : ""}</p>
                </div>
              </div>
            </Td>
            <Td>{t.language}</Td>
            <Td className="capitalize">{t.tier}</Td>
            <Td><StatusPill status={LICENCE[t.availability]} /></Td>
            <Td><StatusPill status={hasVideo ? "Ready" : "No licence"} /></Td>
            <Td>{t.downloadable ? "Allowed" : "—"}</Td>
            <Td>
              {hasVideo ? (
                <Link href={`/watch/${t.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1.5 text-xs font-semibold text-ink-950 hover:bg-gold-400">
                  <PlayIcon className="size-3.5" /> Watch free
                </Link>
              ) : (
                <span className="text-xs text-ink-400">No video</span>
              )}
            </Td>
          </tr>
        );
      })}
    </Table>
  );
}
