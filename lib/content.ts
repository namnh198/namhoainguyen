import { readdirSync, readFileSync } from "node:fs";
import { basename, dirname, extname, join, relative } from "node:path";
import matter from "gray-matter";
import { z } from "zod";

export type Mode = "dev" | "production";

/**
 * Top-level routes a note slug must not shadow. Add new top-level routes here.
 * The `.xml` entries cannot be produced by the slug rules today; kept so the list mirrors the routes.
 */
const RESERVED_SLUGS = new Set(["vi", "series", "tags", "about", "bookmarks", "search", "rss.xml", "sitemap.xml"]);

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
});

export type Lang = "en" | "vi";

export type Note = Omit<z.infer<typeof frontmatterSchema>, "slug" | "lang"> & {
  slug: string;
  lang: Lang;
  url: string;
  /** Visible language versions of this note, English first, including this one. */
  alternates: { lang: Lang; url: string }[];
  /** Path relative to the content root, for error messages and compilation. */
  file: string;
  body: string;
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
};

export type Tag = { slug: string; name: string; notes: Note[] };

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

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && [".md", ".mdx"].includes(extname(e.name)))
    .map((e) => join(e.parentPath, e.name))
    .sort(); // readdir order is filesystem-dependent; keep builds deterministic
}

/** One language version of a note, before its siblings are known. */
type Version = Omit<Note, "alternates">;

function readNote(root: string, path: string): { group: string; version: Version } {
  const file = relative(root, path);
  const { data, content } = matter(readFileSync(path, "utf8"));
  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`${file}: invalid frontmatter\n${z.prettifyError(parsed.error)}`);
  }
  const name = basename(path, extname(path));
  const suffix = name.match(/\.(en|vi)$/)?.[1] as Lang | undefined;
  if (suffix && parsed.data.lang && suffix !== parsed.data.lang) {
    throw new Error(`${file}: file suffix ".${suffix}" conflicts with lang "${parsed.data.lang}"`);
  }
  const base = suffix ? name.slice(0, -suffix.length - 1) : name;
  const lang = suffix ?? parsed.data.lang ?? "en";
  const slug = parsed.data.slug ?? slugify(base);
  const url = lang === "en" ? `/${slug}` : `/vi/${slug}`;
  return {
    // Language versions pair by (slugified) base name within one folder.
    group: join(dirname(file), slugify(base)),
    version: { ...parsed.data, slug, lang, url, file, body: content },
  };
}

/** Site-wide list order: pinned first, then newest first within each group. */
function byPinnedThenDate(a: Note, b: Note) {
  return Number(b.pinned) - Number(a.pinned) || b.date.getTime() - a.date.getTime();
}

// Checked across all versions, published or not, so dev and production agree.
function checkVersions(entries: { group: string; version: Version }[]) {
  const urls = new Map<string, string>();
  const groupSlugs = new Map<string, Version>();
  for (const { group, version: v } of entries) {
    if (!v.slug) throw new Error(`${v.file}: file name gives an empty slug; set \`slug\` in frontmatter`);
    if (RESERVED_SLUGS.has(v.slug)) throw new Error(`${v.file}: slug "${v.slug}" is reserved`);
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
  const all = listFiles(join(root, "notes")).map((path) => readNote(root, path));
  checkVersions(all);

  const groups = new Map<string, Version[]>();
  for (const { group, version } of all) {
    if (mode === "dev" || version.publish) groups.set(group, [...(groups.get(group) ?? []), version]);
  }

  const notes: Note[] = [];
  const pages: Note[] = [];
  for (const group of groups.values()) {
    group.sort((a, b) => Number(b.lang === "en") - Number(a.lang === "en"));
    const alternates = group.map(({ lang, url }) => ({ lang, url }));
    const versions = group.map((v) => ({ ...v, alternates }));
    pages.push(...versions);
    notes.push(versions[0]);
  }
  notes.sort(byPinnedThenDate);
  return { notes, pages: pages.sort(byPinnedThenDate), tags: indexTags(notes) };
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

/** The site's content index: reads `contents/`, hiding unpublished notes in production builds. */
export function getContent() {
  return loadContent({
    root: join(process.cwd(), "contents"),
    mode: process.env.NODE_ENV === "production" ? "production" : "dev",
  });
}

/**
 * `output: "export"` rejects an empty `generateStaticParams`, which happens legitimately
 * (no published notes yet, no Vietnamese notes). Emit one placeholder that renders a 404.
 */
const PLACEHOLDER_PARAM = "__none__";
export function staticParams<K extends string>(key: K, values: string[]) {
  return (values.length ? values : [PLACEHOLDER_PARAM]).map((value) => ({ [key]: value }) as Record<K, string>);
}
