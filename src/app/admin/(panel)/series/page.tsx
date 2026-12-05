import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";
import { CatalogueTable } from "@/components/admin/catalogue-table";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { getLicensedTitles } from "@/services/catalog";

export const metadata: Metadata = { title: "Series" };

export default async function AdminSeriesPage() {
  return (
    <>
      <AdminHeader
        title="Series"
        description="All series, with licence and video status. Series you add are saved in the database and listed first."
        actions={<AddTitleForm kind="series" />}
      />
      <CatalogueTable items={await getLicensedTitles("series")} />
    </>
  );
}
