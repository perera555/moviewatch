import type { Metadata } from "next";
import { AdminHeader, BarChart, Panel, SampleDataNote } from "@/components/admin/admin-ui";
import { titles } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Reports" };

export default function AdminReportsPage() {
  const top = [...titles].sort((a, b) => b.score - a.score).slice(0, 7);
  const langs = ["English", "Sinhala", "Tamil", "Hindi"];
  return (
    <>
      <AdminHeader title="Reports" description="Catalogue performance, viewing, subscriber and revenue reports." />
      <SampleDataNote />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Top titles by rating">
          <BarChart values={top.map((t) => Math.round(t.score * 10))} labels={top.map((t) => t.title.split(" ")[0])} />
        </Panel>
        <Panel title="Titles by language">
          <BarChart values={langs.map((l) => titles.filter((t) => t.language === l).length)} labels={langs} />
        </Panel>
      </div>
    </>
  );
}
