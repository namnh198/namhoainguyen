import { Badge } from "@/components/ui/badge";
import type { Note } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export function NoteDate({ date }: { date: Date }) {
  return <time dateTime={date.toISOString()}>{formatDate(date)}</time>;
}

export function ReadingTime({ minutes }: { minutes: number }) {
  return <span>{minutes} min read</span>;
}

export function DraftBadge() {
  return <Badge variant="outline">Draft / not yet verified</Badge>;
}

/** "EN" or "VI" for one language, "EN · VI" for a note that has both. */
export function LangLabel({ note }: { note: Pick<Note, "alternates" | "lang"> }) {
  const langs = note.alternates.length < 2 ? [note.lang] : note.alternates.map((a) => a.lang);
  return <Badge variant="secondary">{langs.map((lang) => lang.toUpperCase()).join(" · ")}</Badge>;
}
