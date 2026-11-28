import { NoteList } from "@/components/note-list";
import { SeriesList } from "@/components/series-list";
import { getContent } from "@/lib/content";
import { SITE_DESCRIPTION } from "@/lib/site";

export default function Home() {
  const { notes, series } = getContent();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Notes</h1>
      <p className="mt-2 text-muted-foreground">{SITE_DESCRIPTION}</p>
      <div className="mt-8">
        <NoteList notes={notes} />
      </div>
      {series.length > 0 && (
        <section className="mt-12">
          <h2 className="font-heading text-xl font-semibold tracking-tight">Series</h2>
          <div className="mt-4">
            <SeriesList series={series} />
          </div>
        </section>
      )}
    </main>
  );
}
