import { readdirSync, readFileSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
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

export type Note = Omit<z.infer<typeof frontmatterSchema>, "slug"> & {
  slug: string;
  url: string;
  /** Path relative to the content root, for error messages and compilation. */
  file: string;
  body: string;
};

export type ContentIndex = {
  notes: Note[];
};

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

function readNote(root: string, path: string): Note {
  const file = relative(root, path);
  const { data, content } = matter(readFileSync(path, "utf8"));
  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`${file}: invalid frontmatter\n${z.prettifyError(parsed.error)}`);
  }
  const slug = parsed.data.slug ?? slugify(basename(path, extname(path)));
  return { ...parsed.data, slug, url: `/${slug}`, file, body: content };
}

/** Site-wide list order: pinned first, then newest first within each group. */
function byPinnedThenDate(a: Note, b: Note) {
  return Number(b.pinned) - Number(a.pinned) || b.date.getTime() - a.date.getTime();
}

// Checked across all notes, published or not, so dev and production agree.
function checkSlugs(notes: Note[]) {
  const seen = new Map<string, string>();
  for (const { slug, file } of notes) {
    if (!slug) throw new Error(`${file}: file name gives an empty slug; set \`slug\` in frontmatter`);
    if (RESERVED_SLUGS.has(slug)) throw new Error(`${file}: slug "${slug}" is reserved`);
    const other = seen.get(slug);
    if (other) throw new Error(`duplicate slug "${slug}": ${other} and ${file}`);
    seen.set(slug, file);
  }
}

export function loadContent({ root, mode }: { root: string; mode: Mode }): ContentIndex {
  const all = listFiles(join(root, "notes")).map((path) => readNote(root, path));
  checkSlugs(all);
  const notes = all
    .filter((n) => mode === "dev" || n.publish)
    .sort(byPinnedThenDate);
  return { notes };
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
