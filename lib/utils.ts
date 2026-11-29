export { cn } from "cn"

/** "1 note", "3 notes". */
export const plural = (count: number) => `${count} ${count === 1 ? "note" : "notes"}`;

/** The header item that holds a path: tag pages belong to Notes, other paths to their first segment. */
export function navSection(pathname: string) {
  // Static hosts may serve the exported file (/series.html); the build rendered the clean path (/series).
  const first = (pathname.split("/")[1] ?? "").replace(/\.html$/, "").replace(/^index$/, "");
  return first === "tags" ? "notes" : first;
}

/** "Docker Basics" -> "docker-basics"; strips Vietnamese diacritics. */
export function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const DATE = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** "Nov 26, 2026". Note dates are bare UTC days, so the UTC day is the authored day. */
export const formatDate = (date: Date) => DATE.format(date);

/** ⌘K on macOS, Ctrl+K elsewhere. */
export const isSearchShortcut = (event: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey">) =>
  event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
