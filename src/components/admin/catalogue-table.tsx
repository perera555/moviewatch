import Link from "next/link";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { StatusPill, Table, Td } from "@/components/admin/admin-ui";
import { TitleActions } from "@/components/admin/row-actions";
import { Artwork } from "@/components/movie/artwork";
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

/** Every title with its video, a free admin-preview Watch button, and Edit / Hide / Delete. */
export function CatalogueTable({ items }: { items: Title[] }) {
  return (
    <Table head={["Title", "Language", "Tier", "Licence", "Video", "Visible", "", ""]}>
      {items.map((t) => {
        const fromDb = t.id.startsWith("db-");
        return (
          <tr key={t.id} className="hover:bg-white/2">
            <Td>
              <div className="flex items-center gap-3">
                <span className="relative h-12 w-8 shrink-0 overflow-hidden rounded">
                  <Artwork title={t} sizes="32px" className="size-full" />
                </span>
                <div>
                  <Link href={titleHref(t)} className="font-medium text-white hover:text-gold-300">{t.title}</Link>
                  <p className="text-xs text-ink-400">
                    {t.year} · {t.genres.join(", ") || "—"}
                    {t.seasons ? ` · ${t.seasons.length} season(s)` : ""} · {fromDb ? <span className="text-gold-400">Added by admin</span> : "Built-in"}
                  </p>
                </div>
              </div>
            </Td>
            <Td>{t.language}</Td>
            <Td className="capitalize">{t.tier}</Td>
            <Td><StatusPill status={LICENCE[t.availability]} /></Td>
            <Td><StatusPill status={t.videoUrl ? "Ready" : "No video"} /></Td>
            <Td>{t.hidden ? <span className="text-xs text-ruby-500">Hidden</span> : <span className="text-xs text-mint-500">Visible</span>}</Td>
            <Td>
              {t.videoUrl ? (
                <Link href={`/watch/${t.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-ink-950 hover:bg-gold-400">
                  <PlayIcon className="size-3.5" /> Watch free
                </Link>
              ) : (
                <span className="text-xs text-ink-400">No video</span>
              )}
            </Td>
            <Td>
              <span className="inline-flex items-start gap-1">
                {fromDb && <AddTitleForm kind={t.kind} edit={t} />}
                <TitleActions id={t.id} kind={t.kind} title={t.title} hidden={Boolean(t.hidden)} />
              </span>
            </Td>
          </tr>
        );
      })}
    </Table>
  );
}
