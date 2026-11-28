import { Badge } from "@/components/ui/badge";

export function NoteDate({ date }: { date: Date }) {
  // Bare YAML dates parse as UTC midnight, so the UTC calendar day is the authored day.
  return <time dateTime={date.toISOString()}>{date.toISOString().slice(0, 10)}</time>;
}

export function DraftBadge() {
  return <Badge variant="outline">Draft / not yet verified</Badge>;
}
