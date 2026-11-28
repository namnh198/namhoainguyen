import type { Metadata } from "next";

import { SeriesList } from "@/components/series-list";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Series" };

export default function SeriesIndexPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Series</h1>
      <div className="mt-8">
        <SeriesList series={getContent().series} />
      </div>
    </main>
  );
}
