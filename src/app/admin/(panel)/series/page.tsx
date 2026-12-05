import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";
import { CatalogueTable } from "@/components/admin/catalogue-table";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Series" };

export default function AdminSeriesPage() {
  return (
    <>
      <AdminHeader
        title="Series"
        description="All series, with licence and video status."
        actions={<Button size="sm"><PlusIcon className="size-4" /> Add series</Button>}
      />
      <CatalogueTable items={titles.filter((t) => t.kind === "series")} />
    </>
  );
}
