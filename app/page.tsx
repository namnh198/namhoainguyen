import { NoteList } from "@/components/note-list";
import { getContent } from "@/lib/content";

export default function Home() {
  const { notes } = getContent();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Notes</h1>
      <p className="mt-2 text-muted-foreground">Notes from learning and research.</p>
      <div className="mt-8">
        <NoteList notes={notes} />
      </div>
    </main>
  );
}
