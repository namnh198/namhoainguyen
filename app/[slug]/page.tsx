import { notFound } from "next/navigation";

import { NoteBody } from "@/components/note-body";
import { getContent, staticParams } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams("slug", getContent().notes.map((note) => note.slug));
}

function findNote(slug: string) {
  return getContent().notes.find((note) => note.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/[slug]">) {
  const note = findNote((await params).slug);
  return { title: note?.title, description: note?.description };
}

export default async function NotePage({ params }: PageProps<"/[slug]">) {
  const note = findNote((await params).slug);
  if (!note) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">{note.title}</h1>
      <time dateTime={note.date.toISOString()} className="mt-2 block text-sm text-muted-foreground">
        {note.date.toISOString().slice(0, 10)}
      </time>
      <article className="mt-8">
        <NoteBody note={note} />
      </article>
    </main>
  );
}
