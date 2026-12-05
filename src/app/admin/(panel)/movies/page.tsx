import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";
import { CatalogueTable } from "@/components/admin/catalogue-table";
import { AddTitleForm } from "@/components/admin/add-title-form";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Movies" };

export default function AdminMoviesPage() {
  return (
    <>
      <AdminHeader
        title="Movies"
        description="All movies in the CINEFLIX catalogue. As an admin you can watch every licensed video free."
        actions={<AddTitleForm kind="movie" />}
      />
      <CatalogueTable items={titles.filter((t) => t.kind === "movie")} />
    </>
  );
}
