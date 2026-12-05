import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";
import { CatalogueTable } from "@/components/admin/catalogue-table";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Series" };

export default function AdminSeriesPage() {
  return (
    <>
      <AdminHeader
        title="Series"
        description="All series, with licence and video status."
        actions={<AddTitleForm kind="series" />}
      />
      <CatalogueTable items={titles.filter((t) => t.kind === "series")} />
    </>
  );
}
