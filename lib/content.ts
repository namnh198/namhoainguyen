import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import { slug as headingSlug } from "github-slugger";
import matter from "gray-matter";
import { cache } from "react";
import { parse as parseYaml } from "yaml";
import { z } from "zod";

import { readingMinutes } from "./reading-time";
import { slugify } from "./utils";

export type Mode = "dev" | "production";

const frontmatterSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase letters, digits and dashes")
    .optional(),
  lang: z.enum(["en", "vi"]).optional(),
  tags: z.array(z.string()).default([]),
  publish: z.boolean().default(false),
  draft: z.boolean().default(false),
  pinned: z.boolean().default(false),
}).refine((note) => !note.updated || note.updated >= note.date, { path: ["updated"], message: "updated must not be earlier than date" });

const seriesSchema = z.object({ title: z.string(), description: z.string().optional() });

const bookmarkSchema = z
  .object({
    name: z.string(),
    url: z.url(),
    type: z.enum(["tool", "book", "extension"]),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    icon: z.url().optional(),
    author: z.string().optional(),
  })
  .refine((b) => !b.author || b.type === "book", { message: "author is only allowed on books", path: ["author"] });

export type Bookmark = z.infer<typeof bookmarkSchema>;

const aboutSchema = z.object({
  stack: z.array(z.object({ group: z.string(), items: z.array(z.string()) })).default([]),
  projects: z
    .array(
      z.object({
        name: z.string(),
        description: z.string(),
        stack: z.array(z.string()).default([]),
        url: z.url().optional(),
        github_url: z.url().optional(),
      }),
    )
    .default([]),
});

/** The About page's tech stack groups and projects, from `about.yaml`. */
export type About = z.infer<typeof aboutSchema>;

export type Lang = "en" | "vi";

type Link = { title: string; url: string };

/** Where a page sits in its series, after hidden steps are removed. */
export type SeriesNav = { slug: string; title: string; url: string; step: number; total: number; prev?: Link; next?: Link };

export type Series = z.infer<typeof seriesSchema> & { slug: string; url: string; steps: Note[] };

export type Note = Omit<z.infer<typeof frontmatterSchema>, "slug" | "lang"> & {
  slug: string;
  lang: Lang;
  url: string;
  /** Visible language versions of this note, English first, including this one. */
  alternates: { lang: Lang; url: string }[];
  /** Path relative to the content root, for error messages and compilation. */
  file: string;
  body: string;
  /** Estimated minutes to read the body, 1 at least. */
  readingMinutes: number;
  /** Lines before `body` in the file (frontmatter), to report file line numbers. */
  bodyLineOffset: number;
  series?: SeriesNav;
};

export type ContentIndex = {
  /**
   * One entry per note for lists, represented by its English version when visible, else its
   * Vietnamese one. The entry's date, draft and pinned flags drive list order and badges.
   */
  notes: Note[];
  /** Every visible language version, one per page. */
  pages: Note[];
  /** Tags of visible list entries, sorted by slug; each tag's notes use the list order. */
  tags: Tag[];
  /** Series with at least one visible step, sorted by title; steps are list entries in order. */
  series: Series[];
  /**
   * Resolves an Obsidian wikilink target (`note`, `note.vi`, `folder/note.md`, `note#Heading`) by
   * slug or file name to a visible page URL, preferring `fromLang`. Undefined when nothing matches.
   */
  resolveLink: (target: string, fromLang: Lang) => string | undefined;
  /** Entries of `bookmarks.yaml`, in file order. */
  bookmarks: Bookmark[];
  /** `about.yaml`: empty lists when the file is missing. */
  about: About;
};

export type Tag = { slug: string; name: string; notes: Note[] };

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && [".md", ".mdx"].includes(extname(e.name)))
    .map((e) => join(e.parentPath, e.name))
    .sort(); // readdir order is filesystem-dependent; keep builds deterministic
}

/** One language version of a note, before its siblings are known. */
type Version = Omit<Note, "alternates">;

type Entry = { group: string; version: Version; /** Step order, for series steps. */ order?: number };

function readNote(root: string, path: string, inSeries = false): Entry {
  const file = relative(root, path);
  const raw = readFileSync(path, "utf8");
  const { data, content } = matter(raw);
  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`${file}: invalid frontmatter\n${z.prettifyError(parsed.error)}`);
  }
  const name = basename(path, extname(path));
  const suffix = name.match(/\.(en|vi)$/)?.[1] as Lang | undefined;
  if (suffix && parsed.data.lang && suffix !== parsed.data.lang) {
    throw new Error(`${file}: file suffix ".${suffix}" conflicts with lang "${parsed.data.lang}"`);
  }
  let base = suffix ? name.slice(0, -suffix.length - 1) : name;
  let order: number | undefined;
  if (inSeries) {
    const match = base.match(/^(\d+)-(.+)$/);
    if (!match) throw new Error(`${file}: series steps need a numeric prefix like "01-"`);
    order = Number(match[1]);
    base = match[2];
  }
  const lang = suffix ?? parsed.data.lang ?? "en";
  const slug = parsed.data.slug ?? slugify(base);
  const url = lang === "en" ? `/notes/${slug}` : `/vi/notes/${slug}`;
  return {
    // Language versions pair by (slugified) base name within one folder.
    group: join(dirname(file), slugify(base)),
    version: {
      ...parsed.data,
      slug,
      lang,
      url,
      file,
      body: content,
      readingMinutes: readingMinutes(content),
      bodyLineOffset: raw.split("\n").length - content.split("\n").length,
    },
    order,
  };
}

type SeriesMeta = Omit<Series, "steps">;

/** Each folder under `series/` is a series: `index.md` holds its metadata, other files are steps. */
function readSeries(root: string): { meta: SeriesMeta; entries: Entry[] }[] {
  const dir = join(root, "series");
  if (!existsSync(dir)) return [];
  const slugs = new Map<string, string>();
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort()
    .map((name) => {
      const folder = join(dir, name);
      const rel = relative(root, folder);
      const indexPath = join(folder, "index.md");
      if (!existsSync(indexPath)) throw new Error(`${rel}: missing index.md`);
      const parsed = seriesSchema.safeParse(matter(readFileSync(indexPath, "utf8")).data);
      if (!parsed.success) throw new Error(`${rel}/index.md: invalid frontmatter\n${z.prettifyError(parsed.error)}`);
      const slug = slugify(name);
      if (!slug) throw new Error(`${rel}: folder name gives an empty series slug`);
      const other = slugs.get(slug);
      if (other) throw new Error(`duplicate series "${slug}": ${other} and ${rel}`);
      slugs.set(slug, rel);
      // Direct children only: sub-folders (e.g. attachments) hold no steps.
      const steps = listFiles(folder).filter((path) => path !== indexPath && dirname(path) === folder);
      const entries = steps.map((path) => readNote(root, path, true));
      checkStepOrder(entries);
      return { meta: { ...parsed.data, slug, url: `/series/${slug}` }, entries };
    });
}

/** When a note last changed: its `updated` day, else the day it was created. */
export const modifiedAt = (note: Pick<Note, "date" | "updated">) => (note.updated ?? note.date).getTime();

/** Site-wide list order: pinned first, then most recently changed first within each group. */
function byPinnedThenDate(a: Note, b: Note) {
  return Number(b.pinned) - Number(a.pinned) || modifiedAt(b) - modifiedAt(a);
}

/** Each step number belongs to one step, and a step's language versions share it. */
function checkStepOrder(entries: Entry[]) {
  const byOrder = new Map<number, Entry>();
  const byGroup = new Map<string, Entry>();
  for (const entry of entries) {
    const sibling = byGroup.get(entry.group);
    if (sibling && sibling.order !== entry.order) {
      throw new Error(`${sibling.version.file} and ${entry.version.file} must share a step number`);
    }
    byGroup.set(entry.group, entry);
    const other = byOrder.get(entry.order!);
    if (other && other.group !== entry.group) {
      throw new Error(`${other.version.file} and ${entry.version.file} share step number ${entry.order}`);
    }
    byOrder.set(entry.order!, entry);
  }
}

// Checked across all versions, published or not, so dev and production agree.
function checkVersions(entries: Entry[]) {
  const urls = new Map<string, string>();
  const groupSlugs = new Map<string, Version>();
  for (const { group, version: v } of entries) {
    if (!v.slug) throw new Error(`${v.file}: file name gives an empty slug; set \`slug\` in frontmatter`);
    const other = urls.get(v.url);
    if (other) throw new Error(`duplicate URL "${v.url}": ${other} and ${v.file}`);
    urls.set(v.url, v.file);
    const sibling = groupSlugs.get(group);
    if (sibling && sibling.slug !== v.slug) {
      throw new Error(`${sibling.file} and ${v.file} must share a slug ("${sibling.slug}" vs "${v.slug}")`);
    }
    groupSlugs.set(group, v);
  }
}

export function loadContent({ root, mode }: { root: string; mode: Mode }): ContentIndex {
  const seriesFolders = readSeries(root);
  const all = [
    ...listFiles(join(root, "notes")).map((path) => readNote(root, path)),
    ...seriesFolders.flatMap((s) => s.entries),
  ];
  checkVersions(all);

  const groups = new Map<string, Version[]>();
  for (const { group, version } of all) {
    if (mode === "dev" || version.publish) groups.set(group, [...(groups.get(group) ?? []), version]);
  }

  const byGroup = new Map<string, Note[]>();
  for (const [key, group] of groups) {
    group.sort((a, b) => Number(b.lang === "en") - Number(a.lang === "en"));
    const alternates = group.map(({ lang, url }) => ({ lang, url }));
    byGroup.set(
      key,
      group.map((v) => ({ ...v, alternates })),
    );
  }

  const series = seriesFolders.flatMap(({ meta, entries }) => {
    // One step per language group, in prefix order; hidden groups drop out, renumbering the rest.
    const stepGroups = new Set(entries.toSorted((a, b) => a.order! - b.order!).map((e) => e.group));
    const steps = [...stepGroups].filter((key) => byGroup.has(key)).map((key) => byGroup.get(key)!);
    steps.forEach((versions, i) => {
      for (const page of versions) {
        // Link to the neighbour in this page's language when it exists.
        const link = (neighbour?: Note[]) => {
          const v = neighbour && (neighbour.find((n) => n.lang === page.lang) ?? neighbour[0]);
          return v && { title: v.title, url: v.url };
        };
        const { slug, title, url } = meta;
        page.series = { slug, title, url, step: i + 1, total: steps.length, prev: link(steps[i - 1]), next: link(steps[i + 1]) };
      }
    });
    return steps.length ? [{ ...meta, steps: steps.map((versions) => versions[0]) }] : [];
  });

  // Group keys end in the slugified file base name, so links match by file name or slug.
  const linkTargets = new Map<string, Note[]>();
  for (const [key, versions] of byGroup) {
    for (const name of [basename(key), versions[0].slug]) if (!linkTargets.has(name)) linkTargets.set(name, versions);
  }
  const resolveLink = (target: string, fromLang: Lang) => {
    const hash = target.indexOf("#");
    const path = hash < 0 ? target : target.slice(0, hash);
    const name = basename(path).replace(/\.mdx?$/, "");
    const suffix = name.match(/\.(en|vi)$/)?.[1] as Lang | undefined;
    const key = slugify(suffix ? name.slice(0, -3) : name);
    // Obsidian links series steps by their real file name, numeric prefix included.
    const versions = linkTargets.get(key) ?? linkTargets.get(key.replace(/^\d+-/, ""));
    if (!versions) return undefined;
    const lang = suffix ?? fromLang;
    const { url } = versions.find((v) => v.lang === lang) ?? versions[0];
    return hash < 0 ? url : `${url}#${headingSlug(target.slice(hash + 1))}`;
  };

  const pages = [...byGroup.values()].flat().sort(byPinnedThenDate);
  const notes = [...byGroup.values()].map((versions) => versions[0]).sort(byPinnedThenDate);
  return {
    notes,
    pages,
    tags: indexTags(notes),
    series: series.sort((a, b) => a.title.localeCompare(b.title)),
    resolveLink,
    bookmarks: readBookmarks(root),
    about: readAbout(root),
  };
}

function readAbout(root: string): About {
  const path = join(root, "about.yaml");
  const parsed = aboutSchema.safeParse(existsSync(path) ? (parseYaml(readFileSync(path, "utf8")) ?? {}) : {});
  if (parsed.success) return parsed.data;
  throw new Error(`about.yaml is invalid\n${z.prettifyError(parsed.error)}`);
}

function readBookmarks(root: string): Bookmark[] {
  const path = join(root, "bookmarks.yaml");
  if (!existsSync(path)) return [];
  const entries: unknown = parseYaml(readFileSync(path, "utf8")) ?? [];
  if (!Array.isArray(entries)) throw new Error("bookmarks.yaml: expected a list of bookmarks");
  return entries.map((entry, i) => {
    const parsed = bookmarkSchema.safeParse(entry);
    if (parsed.success) return parsed.data;
    const name = typeof entry?.name === "string" ? ` ("${entry.name}")` : "";
    throw new Error(`bookmarks.yaml: entry ${i + 1}${name} is invalid\n${z.prettifyError(parsed.error)}`);
  });
}

function indexTags(notes: Note[]): Tag[] {
  const tags = new Map<string, Tag>();
  for (const note of notes) {
    for (const name of note.tags) {
      const slug = slugify(name);
      if (!slug) continue;
      const tag = tags.get(slug) ?? { slug, name, notes: [] };
      if (!tag.notes.includes(note)) tag.notes.push(note);
      tags.set(slug, tag);
    }
  }
  return [...tags.values()].sort((a, b) => a.slug.localeCompare(b.slug));
}

/** Where the site's notes live, and whether unpublished ones are hidden (production builds). */
export const CONTENT_ROOT = join(process.cwd(), "contents");
export const SITE_MODE: Mode = process.env.NODE_ENV === "production" ? "production" : "dev";

const loadSiteContent = () => loadContent({ root: CONTENT_ROOT, mode: SITE_MODE });
// Dev: read once per request so edits show on reload. Production build: content is fixed, read once.
const loadPerRequest = cache(loadSiteContent);
let built: ContentIndex | undefined;

/** The site's content index: reads `contents/`, hiding unpublished notes in production builds. */
export function getContent() {
  if (SITE_MODE === "dev") return loadPerRequest();
  return (built ??= loadSiteContent());
}

/**
 * `output: "export"` rejects an empty `generateStaticParams`, which happens legitimately
 * (no published notes yet, no Vietnamese notes). Emit one placeholder that renders a 404.
 */
const PLACEHOLDER_PARAM = "__none__";
export function staticParams<K extends string>(key: K, values: string[]) {
  return (values.length ? values : [PLACEHOLDER_PARAM]).map((value) => ({ [key]: value }) as Record<K, string>);
}
