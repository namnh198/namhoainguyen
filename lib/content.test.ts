import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, test } from "vitest";

import { loadContent } from "@/lib/content";

function fixture(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "contents-"));
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), body);
  }
  return root;
}

function note(frontmatter: string, body = "Hello") {
  return `---\n${frontmatter}\n---\n${body}\n`;
}

test("production shows only published notes; dev shows all", () => {
  const root = fixture({
    "notes/published.md": note("title: Published\ndate: 2026-01-02\npublish: true"),
    "notes/hidden.md": note("title: Hidden\ndate: 2026-01-01"),
  });

  expect(loadContent({ root, mode: "production" }).notes.map((n) => n.slug)).toEqual(["published"]);
  expect(loadContent({ root, mode: "dev" }).notes.map((n) => n.slug)).toEqual(["published", "hidden"]);
});

test("slug defaults to the file name and can be overridden in frontmatter", () => {
  const root = fixture({
    "notes/Docker Cơ Bản.md": note("title: A\ndate: 2026-01-02"),
    "notes/whatever.mdx": note("title: B\ndate: 2026-01-01\nslug: custom-slug"),
  });

  const notes = loadContent({ root, mode: "dev" }).notes;
  expect(notes.map((n) => [n.slug, n.url])).toEqual([
    ["docker-co-ban", "/docker-co-ban"],
    ["custom-slug", "/custom-slug"],
  ]);
});

test("frontmatter defaults apply", () => {
  const root = fixture({ "notes/a.md": note("title: A\ndate: 2026-01-01") });

  expect(loadContent({ root, mode: "dev" }).notes[0]).toMatchObject({
    tags: [],
    publish: false,
    draft: false,
    pinned: false,
  });
});

test("invalid frontmatter throws naming the file", () => {
  const root = fixture({ "notes/broken.md": note("date: not-a-date") });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(/notes\/broken\.md: invalid frontmatter/);
});

test("missing title is reported", () => {
  const root = fixture({ "notes/a.md": note("date: 2026-01-01") });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(/at title/);
});

test("frontmatter slug must be URL-safe", () => {
  const root = fixture({ "notes/a.md": note("title: A\ndate: 2026-01-01\nslug: Not Valid") });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(/notes\/a\.md: invalid frontmatter/);
});

test("duplicate slugs throw, naming both files", () => {
  const root = fixture({
    "notes/devops/setup.md": note("title: A\ndate: 2026-01-01"),
    "notes/react/other.md": note("title: B\ndate: 2026-01-01\nslug: setup"),
  });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(
    /duplicate slug "setup".*notes\/devops\/setup\.md.*notes\/react\/other\.md/,
  );
});

test("duplicate slugs throw even when one note is unpublished", () => {
  const root = fixture({
    "notes/a/setup.md": note("title: A\ndate: 2026-01-01\npublish: true"),
    "notes/b/setup.md": note("title: B\ndate: 2026-01-01"),
  });

  expect(() => loadContent({ root, mode: "production" })).toThrow(/duplicate slug "setup"/);
});

test.each(["vi", "series", "tags", "about", "bookmarks", "search"])("reserved slug %s throws", (slug) => {
  const root = fixture({ [`notes/${slug}.md`]: note("title: A\ndate: 2026-01-01") });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(`notes/${slug}.md: slug "${slug}" is reserved`);
});

test("a file name that slugifies to nothing throws instead of shadowing the home page", () => {
  const root = fixture({ "notes/!!!.md": note("title: A\ndate: 2026-01-01") });

  expect(() => loadContent({ root, mode: "dev" })).toThrow("notes/!!!.md: file name gives an empty slug");
});

test("visibility table: publish and draft combinations", () => {
  const root = fixture({
    "notes/none.md": note("title: A\ndate: 2026-01-04"),
    "notes/published.md": note("title: B\ndate: 2026-01-03\npublish: true"),
    "notes/published-draft.md": note("title: C\ndate: 2026-01-02\npublish: true\ndraft: true"),
    "notes/draft-only.md": note("title: D\ndate: 2026-01-01\ndraft: true"),
  });

  const visible = (mode: "dev" | "production") =>
    loadContent({ root, mode }).notes.map((n) => [n.slug, n.draft]);
  expect(visible("production")).toEqual([
    ["published", false],
    ["published-draft", true],
  ]);
  expect(visible("dev")).toEqual([
    ["none", false],
    ["published", false],
    ["published-draft", true],
    ["draft-only", true],
  ]);
});

test("pinned notes come first by date, then the rest by date", () => {
  const root = fixture({
    "notes/old-pinned.md": note("title: A\ndate: 2026-01-01\npinned: true"),
    "notes/newest.md": note("title: B\ndate: 2026-03-01"),
    "notes/new-pinned.md": note("title: C\ndate: 2026-02-01\npinned: true"),
    "notes/older.md": note("title: D\ndate: 2026-01-15"),
  });

  expect(loadContent({ root, mode: "dev" }).notes.map((n) => n.slug)).toEqual([
    "new-pinned",
    "old-pinned",
    "newest",
    "older",
  ]);
});
