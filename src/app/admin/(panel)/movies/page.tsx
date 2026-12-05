import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/admin-ui";
import { CatalogueTable } from "@/components/admin/catalogue-table";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Movies" };

export default function AdminMoviesPage() {
  return (
    <>
      <AdminHeader
        title="Movies"
        description="All movies in the CINEFLIX catalogue. As an admin you can watch every licensed video free."
        actions={<Button size="sm"><PlusIcon className="size-4" /> Add movie</Button>}
      />
      <CatalogueTable items={titles.filter((t) => t.kind === "movie")} />
    </>
  );
}
