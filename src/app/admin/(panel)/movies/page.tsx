import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";
import { CatalogueTable } from "@/components/admin/catalogue-table";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { getLicensedTitles } from "@/services/catalog";

export const metadata: Metadata = { title: "Movies" };

export default async function AdminMoviesPage() {
  return (
    <>
      <AdminHeader
        title="Movies"
        description="All movies in the CINEFLIX catalogue — the ones you add are saved in the database and listed first. As an admin you can watch every licensed video free."
        actions={<AddTitleForm kind="movie" />}
      />
      <CatalogueTable items={await getLicensedTitles("movie")} />
    </>
  );
}
