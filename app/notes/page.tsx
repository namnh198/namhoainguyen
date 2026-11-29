import type { Metadata } from "next";

import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { toSummary } from "@/components/note-list";
import { NotesByTopic } from "@/components/notes-by-topic";
import { getContent } from "@/lib/content";
import { plural } from "@/lib/utils";
import { pageAlternates } from "@/lib/site";

export const metadata: Metadata = { title: "Notes", alternates: pageAlternates("/notes") };

export default function NotesPage() {
  const { notes, tags } = getContent();
  const groups = tags.map((tag) => ({ slug: tag.slug, name: tag.name, notes: tag.notes.map(toSummary) }));
  const untagged = notes.filter((note) => !note.tags.length);
  // slugify never emits "_", so this key cannot clash with a real tag such as "Untagged".
  if (untagged.length) groups.push({ slug: "_untagged", name: "Untagged", notes: untagged.map(toSummary) });

  return (
    <main className="page-container flex-1 pb-20">
      <header className="max-w-3xl pt-16 pb-10 sm:pt-24">
        <h1 className="font-heading text-4xl font-medium leading-(--leading-display) tracking-(--tracking-display) sm:text-5xl">Notes</h1>
        <p className="mt-4 text-lg text-muted-foreground tabular-nums">
          {plural(notes.length)} across {groups.length} topics. A note with several tags appears under each of them.
        </p>
      </header>
      {groups.length ? (
        <NotesByTopic groups={groups} />
      ) : (
        <EmptyState title="No notes yet" description="Notes appear here, grouped by topic, once they are published." />
      )}
    </main>
  );
}
