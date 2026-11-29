import { Pin } from "lucide-react";
import Link from "next/link";

import { DraftBadge, LangLabel, NoteDate, ReadingTime } from "@/components/note-meta";
import { TagLinks } from "@/components/tag-links";
import type { Note } from "@/lib/content";

/** The fields a list row shows. Lists never need the note body, so client lists stay small. */
export type NoteSummary = Pick<Note, "url" | "lang" | "title" | "description" | "date" | "readingMinutes" | "tags" | "pinned" | "draft" | "alternates">;

export const toSummary = ({ url, lang, title, description, date, readingMinutes, tags, pinned, draft, alternates }: Note): NoteSummary => ({
  url,
  lang,
  title,
  description,
  date,
  readingMinutes,
  tags,
  pinned,
  draft,
  alternates,
});

/** One bordered group with hairline dividers: title and description on the left, the date on the right. */
export function NoteList({ notes }: { notes: NoteSummary[] }) {
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
      {notes.map((note) => (
        <li key={note.url} className="grid gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link href={note.url} lang={note.lang} className="text-base font-medium text-foreground hover:underline underline-offset-4">
                {/* Inside the link so it wraps with the title instead of sitting alone on its own line. */}
                {note.pinned && <Pin size={16} strokeWidth={1.75} aria-label="Pinned" className="mr-1.5 inline align-[-2px] text-(--accent)" />}
                {note.title}
              </Link>
              <LangLabel note={note} />
              {note.draft && <DraftBadge />}
            </div>
            {note.description && <p className="line-clamp-2 text-sm text-muted-foreground">{note.description}</p>}
            <TagLinks tags={note.tags} />
          </div>
          <span className="flex flex-wrap gap-x-3 text-sm text-(--text-secondary) tabular-nums sm:flex-col sm:items-end sm:gap-y-1 sm:pt-0.5">
            <NoteDate date={note.date} />
            <ReadingTime minutes={note.readingMinutes} />
          </span>
        </li>
      ))}
    </ul>
  );
}
