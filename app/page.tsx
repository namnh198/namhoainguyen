import Link from "next/link";

import { getContent } from "@/lib/content";

export default function Home() {
  const { notes } = getContent();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Notes</h1>
      <p className="mt-2 text-muted-foreground">Notes from learning and research.</p>
      <ul className="mt-8 space-y-3">
        {notes.map((note) => (
          <li key={note.slug} className="flex items-baseline gap-3">
            <time dateTime={note.date.toISOString()} className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {note.date.toISOString().slice(0, 10)}
            </time>
            <Link href={note.url} className="font-medium hover:underline">
              {note.title}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
