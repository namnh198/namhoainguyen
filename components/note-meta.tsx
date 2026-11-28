import { Badge } from "@/components/ui/badge";
import type { Lang } from "@/lib/content";

export function NoteDate({ date }: { date: Date }) {
  // Bare YAML dates parse as UTC midnight, so the UTC calendar day is the authored day.
  return <time dateTime={date.toISOString()}>{date.toISOString().slice(0, 10)}</time>;
}

export function DraftBadge() {
  return <Badge variant="outline">Draft / not yet verified</Badge>;
}

/** Shown only for non-English notes. */
export function LangFlag({ lang }: { lang: Lang }) {
  if (lang === "en") return null;
  return (
    <span role="img" aria-label="Vietnamese">
      🇻🇳
    </span>
  );
}
