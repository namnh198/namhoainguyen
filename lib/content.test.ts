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
    ["docker-co-ban", "/notes/docker-co-ban"],
    ["custom-slug", "/notes/custom-slug"],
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

test("duplicate URLs throw, naming both files", () => {
  const root = fixture({
    "notes/devops/setup.md": note("title: A\ndate: 2026-01-01"),
    "notes/react/other.md": note("title: B\ndate: 2026-01-01\nslug: setup"),
  });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(
    /duplicate URL "\/notes\/setup".*notes\/devops\/setup\.md.*notes\/react\/other\.md/,
  );
});

test("duplicate URLs throw even when one note is unpublished", () => {
  const root = fixture({
    "notes/a/setup.md": note("title: A\ndate: 2026-01-01\npublish: true"),
    "notes/b/setup.md": note("title: B\ndate: 2026-01-01"),
  });

  expect(() => loadContent({ root, mode: "production" })).toThrow(/duplicate URL "\/notes\/setup"/);
});

// Notes live under /notes/ and /vi/notes/, so no top-level route can clash with a slug.
test.each(["vi", "series", "tags", "notes", "about", "bookmarks", "search"])("slug %s is allowed", (slug) => {
  const root = fixture({ [`notes/${slug}.md`]: note("title: A\ndate: 2026-01-01") });

  expect(loadContent({ root, mode: "dev" }).pages.map((p) => p.url)).toEqual([`/notes/${slug}`]);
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

test("notes sort by the day they were last updated, falling back to the day they were created", () => {
  const root = fixture({
    "notes/edited.md": note("title: A\ndate: 2026-01-01\nupdated: 2026-03-10"),
    "notes/newest.md": note("title: B\ndate: 2026-03-01"),
    "notes/older.md": note("title: C\ndate: 2026-01-15"),
    "notes/pinned.md": note("title: D\ndate: 2026-01-01\npinned: true"),
  });

  expect(loadContent({ root, mode: "dev" }).notes.map((n) => n.slug)).toEqual(["pinned", "edited", "newest", "older"]);
});

test("updated is optional and may equal date, but not precede it", () => {
  const ok = fixture({ "notes/a.md": note("title: A\ndate: 2026-01-01"), "notes/b.md": note("title: B\ndate: 2026-01-01\nupdated: 2026-01-01") });
  const bad = fixture({ "notes/c.md": note("title: C\ndate: 2026-01-02\nupdated: 2026-01-01") });

  expect(loadContent({ root: ok, mode: "dev" }).notes).toHaveLength(2);
  expect(() => loadContent({ root: bad, mode: "dev" })).toThrow(/notes\/c\.md: invalid frontmatter[\s\S]*updated/);
});

test("each note carries its reading time in minutes", () => {
  const root = fixture({ "notes/long.md": note("title: A\ndate: 2026-01-01", Array.from({ length: 450 }, () => "word").join(" ")) });

  expect(loadContent({ root, mode: "dev" }).notes[0].readingMinutes).toBe(3);
});

const urls = (root: string, mode: "dev" | "production" = "dev") =>
  loadContent({ root, mode }).pages.map((p) => [p.url, p.lang]);

test("language comes from the file suffix, then frontmatter lang, then English", () => {
  const root = fixture({
    "notes/suffix.vi.md": note("title: A\ndate: 2026-01-03"),
    "notes/field.md": note("title: B\ndate: 2026-01-02\nlang: vi"),
    "notes/default.md": note("title: C\ndate: 2026-01-01"),
  });

  expect(urls(root)).toEqual([
    ["/vi/notes/suffix", "vi"],
    ["/vi/notes/field", "vi"],
    ["/notes/default", "en"],
  ]);
});

test("a file suffix that conflicts with frontmatter lang throws", () => {
  const root = fixture({ "notes/x.vi.md": note("title: A\ndate: 2026-01-01\nlang: en") });

  expect(() => loadContent({ root, mode: "dev" })).toThrow('notes/x.vi.md: file suffix ".vi" conflicts with lang "en"');
});

test("same base name in one folder pairs into one bilingual note", () => {
  const root = fixture({
    "notes/docker.en.md": note("title: Docker\ndate: 2026-01-02"),
    "notes/docker.vi.md": note("title: Docker VI\ndate: 2026-01-02"),
    "notes/solo.md": note("title: Solo\ndate: 2026-01-01"),
  });

  const { notes, pages } = loadContent({ root, mode: "dev" });
  expect(notes.map((n) => [n.url, n.alternates.map((a) => a.lang)])).toEqual([
    ["/notes/docker", ["en", "vi"]],
    ["/notes/solo", ["en"]],
  ]);
  expect(pages.find((p) => p.url === "/vi/notes/docker")?.alternates).toEqual([
    { lang: "en", url: "/notes/docker" },
    { lang: "vi", url: "/vi/notes/docker" },
  ]);
});

test("a Vietnamese-only note is listed and lives only under /vi/", () => {
  const root = fixture({ "notes/chi-tieng-viet.vi.md": note("title: A\ndate: 2026-01-01") });

  const { notes, pages } = loadContent({ root, mode: "dev" });
  expect(notes.map((n) => n.url)).toEqual(["/vi/notes/chi-tieng-viet"]);
  expect(pages.map((p) => p.url)).toEqual(["/vi/notes/chi-tieng-viet"]);
});

test("an unpublished translation is hidden from the switcher in production", () => {
  const root = fixture({
    "notes/x.en.md": note("title: A\ndate: 2026-01-01\npublish: true"),
    "notes/x.vi.md": note("title: B\ndate: 2026-01-01"),
  });

  const { pages } = loadContent({ root, mode: "production" });
  expect(pages.map((p) => [p.url, p.alternates.length])).toEqual([["/notes/x", 1]]);
});

test("the two versions of a note must share a slug", () => {
  const root = fixture({
    "notes/x.en.md": note("title: A\ndate: 2026-01-01\nslug: one"),
    "notes/x.vi.md": note("title: B\ndate: 2026-01-01\nslug: two"),
  });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(/notes\/x\.en\.md and notes\/x\.vi\.md must share a slug/);
});

test("English and Vietnamese notes may share a slug when their URLs differ", () => {
  const root = fixture({
    "notes/a/x.md": note("title: A\ndate: 2026-01-02"),
    "notes/b/x.vi.md": note("title: B\ndate: 2026-01-01"),
  });

  expect(urls(root)).toEqual([
    ["/notes/x", "en"],
    ["/vi/notes/x", "vi"],
  ]);
});

test("when only the Vietnamese version is published, it represents the note alone", () => {
  const root = fixture({
    "notes/x.en.md": note("title: A\ndate: 2026-01-01"),
    "notes/x.vi.md": note("title: B\ndate: 2026-01-01\npublish: true"),
  });

  const { notes } = loadContent({ root, mode: "production" });
  expect(notes.map((n) => [n.url, n.alternates.length])).toEqual([["/vi/notes/x", 1]]);
});

test("pairing ignores case and diacritics in file names", () => {
  const root = fixture({
    "notes/Docker Cơ Bản.en.md": note("title: A\ndate: 2026-01-01"),
    "notes/docker-co-ban.vi.md": note("title: B\ndate: 2026-01-01"),
  });

  expect(loadContent({ root, mode: "dev" }).notes.map((n) => n.alternates.map((a) => a.url))).toEqual([
    ["/notes/docker-co-ban", "/vi/notes/docker-co-ban"],
  ]);
});

test("tag index lists visible notes per tag with the shared ordering; first spelling in list order wins", () => {
  const root = fixture({
    "notes/a.md": note("title: A\ndate: 2026-01-03\npublish: true\ntags: [Docker, CI/CD]"),
    "notes/b.md": note("title: B\ndate: 2026-01-01\npublish: true\npinned: true\ntags: [docker]"),
    "notes/hidden.md": note("title: H\ndate: 2026-01-05\ntags: [docker, secret]"),
  });

  const { tags } = loadContent({ root, mode: "production" });
  expect(tags.map((t) => [t.slug, t.name, t.notes.map((n) => n.slug)])).toEqual([
    ["ci-cd", "CI/CD", ["a"]],
    ["docker", "docker", ["b", "a"]],
  ]);
});

const seriesIndex = (title: string) => `---\ntitle: ${title}\ndescription: About ${title}\n---\n`;

test("a folder with index.md is a series; steps order by numeric prefix, stripped from slugs", () => {
  const root = fixture({
    "series/Docker From Zero/index.md": seriesIndex("Docker from Zero"),
    "series/Docker From Zero/02-images.md": note("title: Images\ndate: 2026-01-01"),
    "series/Docker From Zero/01-install.md": note("title: Install\ndate: 2026-01-02"),
    "series/Docker From Zero/10-compose.md": note("title: Compose\ndate: 2026-01-03"),
  });

  const { series, pages } = loadContent({ root, mode: "dev" });
  expect(series.map((s) => [s.slug, s.title, s.description, s.url, s.steps.map((n) => n.slug)])).toEqual([
    ["docker-from-zero", "Docker from Zero", "About Docker from Zero", "/series/docker-from-zero", ["install", "images", "compose"]],
  ]);
  const images = pages.find((p) => p.slug === "images");
  expect(images?.series).toEqual({
    slug: "docker-from-zero",
    title: "Docker from Zero",
    url: "/series/docker-from-zero",
    step: 2,
    total: 3,
    prev: { title: "Install", url: "/notes/install" },
    next: { title: "Compose", url: "/notes/compose" },
  });
});

test("unpublished steps are hidden and the rest renumbered in production", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-a.md": note("title: A\ndate: 2026-01-01\npublish: true"),
    "series/s/02-b.md": note("title: B\ndate: 2026-01-01"),
    "series/s/03-c.md": note("title: C\ndate: 2026-01-01\npublish: true"),
  });

  const { pages } = loadContent({ root, mode: "production" });
  expect(pages.map((p) => [p.slug, p.series?.step, p.series?.total, p.series?.prev?.url, p.series?.next?.url])).toEqual([
    ["a", 1, 2, undefined, "/notes/c"],
    ["c", 2, 2, "/notes/a", undefined],
  ]);
});

test("a series with no visible steps is hidden", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-a.md": note("title: A\ndate: 2026-01-01"),
  });

  expect(loadContent({ root, mode: "production" }).series).toEqual([]);
});

test("standalone notes have no series", () => {
  const root = fixture({ "notes/a.md": note("title: A\ndate: 2026-01-01") });

  expect(loadContent({ root, mode: "dev" }).pages[0].series).toBeUndefined();
});

test("series steps need a numeric prefix", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/intro.md": note("title: A\ndate: 2026-01-01"),
  });

  expect(() => loadContent({ root, mode: "dev" })).toThrow('series/s/intro.md: series steps need a numeric prefix like "01-"');
});

test("a series folder without index.md throws", () => {
  const root = fixture({ "series/s/01-a.md": note("title: A\ndate: 2026-01-01") });

  expect(() => loadContent({ root, mode: "dev" })).toThrow("series/s: missing index.md");
});

test("bilingual steps link prev/next in the same language when available", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-a.en.md": note("title: A\ndate: 2026-01-01"),
    "series/s/01-a.vi.md": note("title: A vi\ndate: 2026-01-01"),
    "series/s/02-b.en.md": note("title: B\ndate: 2026-01-01"),
    "series/s/02-b.vi.md": note("title: B vi\ndate: 2026-01-01"),
    "series/s/03-c.md": note("title: C\ndate: 2026-01-01"),
  });

  const vi = loadContent({ root, mode: "dev" }).pages.find((p) => p.url === "/vi/notes/b");
  expect([vi?.series?.prev, vi?.series?.next]).toEqual([
    { title: "A vi", url: "/vi/notes/a" },
    { title: "C", url: "/notes/c" },
  ]);
});

test("two steps with the same prefix throw", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-a.md": note("title: A\ndate: 2026-01-01"),
    "series/s/01-b.md": note("title: B\ndate: 2026-01-01"),
  });

  expect(() => loadContent({ root, mode: "dev" })).toThrow('series/s/01-a.md and series/s/01-b.md share step number 1');
});

test("language versions of a step must share its prefix", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-a.en.md": note("title: A\ndate: 2026-01-01"),
    "series/s/02-a.vi.md": note("title: A\ndate: 2026-01-01"),
  });

  expect(() => loadContent({ root, mode: "dev" })).toThrow('series/s/01-a.en.md and series/s/02-a.vi.md must share a step number');
});

test("files in sub-folders of a series are not steps", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-a.md": note("title: A\ndate: 2026-01-01"),
    "series/s/attachments/readme.md": note("title: R\ndate: 2026-01-01"),
  });

  expect(loadContent({ root, mode: "dev" }).pages.map((p) => p.slug)).toEqual(["a"]);
});

test("wikilinks resolve by slug or file name, preferring the reader's language", () => {
  const root = fixture({
    "notes/Docker Basics.en.md": note("title: A\ndate: 2026-01-01\nslug: docker"),
    "notes/Docker Basics.vi.md": note("title: B\ndate: 2026-01-01\nslug: docker"),
    "notes/only-en.md": note("title: C\ndate: 2026-01-01"),
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-install.md": note("title: D\ndate: 2026-01-01"),
  });

  const { resolveLink } = loadContent({ root, mode: "dev" });
  expect(resolveLink("docker", "en")).toBe("/notes/docker");
  expect(resolveLink("Docker Basics", "vi")).toBe("/vi/notes/docker");
  expect(resolveLink("docker.vi", "en")).toBe("/vi/notes/docker");
  expect(resolveLink("folder/Docker Basics.md", "en")).toBe("/notes/docker");
  expect(resolveLink("only-en", "vi")).toBe("/notes/only-en");
  expect(resolveLink("install", "en")).toBe("/notes/install");
  expect(resolveLink("docker#Cài đặt nhanh", "en")).toBe("/notes/docker#cài-đặt-nhanh");
});

test("wikilinks to missing or unpublished notes are unresolved", () => {
  const root = fixture({ "notes/draft.md": note("title: A\ndate: 2026-01-01") });

  expect(loadContent({ root, mode: "production" }).resolveLink("draft", "en")).toBeUndefined();
  expect(loadContent({ root, mode: "dev" }).resolveLink("nope", "en")).toBeUndefined();
});

test("wikilinks may use a series step's real file name, prefix included", () => {
  const root = fixture({
    "series/s/index.md": seriesIndex("S"),
    "series/s/01-install.md": note("title: D\ndate: 2026-01-01"),
  });

  expect(loadContent({ root, mode: "dev" }).resolveLink("01-install", "en")).toBe("/notes/install");
});

test("bookmarks are read from bookmarks.yaml with defaults", () => {
  const root = fixture({
    "bookmarks.yaml": `
- name: Raycast
  url: https://raycast.com
  type: tool
  description: Launcher.
  tags: [macos]
- name: Refactoring
  url: https://martinfowler.com/books/refactoring.html
  type: book
  author: Martin Fowler
`,
  });

  expect(loadContent({ root, mode: "production" }).bookmarks).toEqual([
    { name: "Raycast", url: "https://raycast.com", type: "tool", description: "Launcher.", tags: ["macos"] },
    {
      name: "Refactoring",
      url: "https://martinfowler.com/books/refactoring.html",
      type: "book",
      author: "Martin Fowler",
      tags: [],
    },
  ]);
});

test("no bookmarks file means no bookmarks", () => {
  expect(loadContent({ root: fixture({}), mode: "dev" }).bookmarks).toEqual([]);
});

test("an invalid bookmark throws naming the entry", () => {
  const root = fixture({ "bookmarks.yaml": "- name: Good\n  url: https://a.com\n  type: tool\n- name: Bad\n  url: not-a-url\n  type: podcast\n" });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(/bookmarks\.yaml: entry 2 \("Bad"\)/);
});

test("author is only allowed on books", () => {
  const root = fixture({ "bookmarks.yaml": "- name: X\n  url: https://a.com\n  type: tool\n  author: Someone\n" });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(/entry 1 \("X"\)[\s\S]*author/);
});

test("about.yaml gives the stack groups and projects, with defaults", () => {
  const root = fixture({
    "about.yaml": `
stack:
  - group: Frontend
    items: [React, Next.js]
projects:
  - name: lodev
    description: Local PHP environments.
    stack: [Go]
    url: https://lodev.dev
    github_url: https://github.com/namnh198/lodev
  - name: Site
    description: This site.
`,
  });

  expect(loadContent({ root, mode: "production" }).about).toEqual({
    stack: [{ group: "Frontend", items: ["React", "Next.js"] }],
    projects: [
      {
        name: "lodev",
        description: "Local PHP environments.",
        stack: ["Go"],
        url: "https://lodev.dev",
        github_url: "https://github.com/namnh198/lodev",
      },
      { name: "Site", description: "This site.", stack: [] },
    ],
  });
});

test("no about file means no stack and no projects", () => {
  expect(loadContent({ root: fixture({}), mode: "dev" }).about).toEqual({ stack: [], projects: [] });
});

test.each(["url", "github_url"])("an invalid about.yaml %s throws naming the field", (key) => {
  const root = fixture({ "about.yaml": `projects:\n  - name: Bad\n    description: X\n    ${key}: not-a-url\n` });

  expect(() => loadContent({ root, mode: "dev" })).toThrow(new RegExp(`about\\.yaml is invalid[\\s\\S]*projects[\\s\\S]*${key}`));
});

test("bodyLineOffset counts the frontmatter lines before the body", () => {
  const root = fixture({ "notes/a.md": "---\ntitle: A\ndate: 2026-01-01\n---\nFirst body line\n" });

  expect(loadContent({ root, mode: "dev" }).pages[0].bodyLineOffset).toBe(4);
});
