import type { Metadata } from "next";

import { BookmarkList, type BookmarkGroup } from "@/components/bookmark-list";
import { type Bookmark, getContent } from "@/lib/content";
import { bookmarkIcon } from "@/lib/favicons";
import { pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "Bookmarks",
  description: "Tools, books and browser extensions I use.",
  alternates: pageAlternates("/bookmarks"),
};

const GROUPS: [Bookmark["type"], string][] = [
  ["tool", "Tools"],
  ["book", "Books"],
  ["extension", "Browser extensions"],
];

export default async function BookmarksPage() {
  const bookmarks = await Promise.all(
    getContent().bookmarks.map(async (b) => ({ ...b, iconSrc: await bookmarkIcon(b) })),
  );
  const groups: BookmarkGroup[] = GROUPS.map(([type, label]) => ({
    label,
    items: bookmarks.filter((b) => b.type === type),
  })).filter((g) => g.items.length);
  const tags = [...new Set(bookmarks.flatMap((b) => b.tags))].sort();

  return (
    <main className="page-container flex-1 py-12">
      <h1 className="font-heading text-4xl font-medium tracking-tight">Bookmarks</h1>
      <p className="mt-2 text-muted-foreground">Tools, books and browser extensions I use.</p>
      <BookmarkList groups={groups} tags={tags} />
    </main>
  );
}
