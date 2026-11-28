import Link from "next/link";

import { DraftBadge, LangFlag, NoteDate } from "@/components/note-meta";
import { TagLinks } from "@/components/tag-links";
import { Badge } from "@/components/ui/badge";
import type { Note } from "@/lib/content";

export function NoteList({ notes }: { notes: Note[] }) {
  return (
    <ul className="space-y-3">
      {notes.map((note) => (
        <li key={note.url} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
            <NoteDate date={note.date} />
          </span>
          <Link href={note.url} lang={note.lang} className="font-medium hover:underline">
            {note.pinned && (
              <span role="img" aria-label="Pinned" className="mr-1">
                📌
              </span>
            )}
            {note.title}
          </Link>
          {note.alternates.length > 1 ? (
            <Badge variant="secondary">{note.alternates.map((a) => a.lang.toUpperCase()).join(" · ")}</Badge>
          ) : (
            <LangFlag lang={note.lang} />
          )}
          {note.draft && <DraftBadge />}
          <TagLinks tags={note.tags} />
        </li>
      ))}
    </ul>
  );
}
