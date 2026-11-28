import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import type { Element, ElementContent, Root } from "hast";
import sharp from "sharp";

const OUT_DIR = join(process.cwd(), "public", "_img");
const WIDTHS = [480, 800, 1200, 1600];
const OPTIMIZABLE = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);

type Variant = { format: "avif" | "webp"; srcset: string };

/** Writes resized AVIF/WebP copies named by content hash, so unchanged images are skipped. */
async function optimize(file: string) {
  const input = readFileSync(file);
  const hash = createHash("sha1").update(input).digest("hex").slice(0, 12);
  const { width = 0, height = 0 } = await sharp(input).metadata();
  const widths = [...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1)!)];
  mkdirSync(OUT_DIR, { recursive: true });
  const variants: Variant[] = [];
  for (const format of ["avif", "webp"] as const) {
    const entries = [];
    for (const w of widths) {
      const name = `${hash}-${w}.${format}`;
      if (!existsSync(join(OUT_DIR, name))) {
        writeFileSync(join(OUT_DIR, name), await sharp(input).resize({ width: w }).toFormat(format).toBuffer());
      }
      entries.push(`/_img/${name} ${w}w`);
    }
    variants.push({ format, srcset: entries.join(", ") });
  }
  const largest = `/_img/${hash}-${widths.at(-1)}.webp`;
  return { variants, largest, width, height };
}

/** Copies a file that is served as-is (SVG, GIF). */
function copy(file: string) {
  const input = readFileSync(file);
  const name = `${createHash("sha1").update(input).digest("hex").slice(0, 12)}${extname(file)}`;
  mkdirSync(OUT_DIR, { recursive: true });
  if (!existsSync(join(OUT_DIR, name))) writeFileSync(join(OUT_DIR, name), input);
  return `/_img/${name}`;
}

/**
 * Serves images referenced relative to a note (`./attachments/x.png`): optimized copies go to
 * `public/_img/`, and the `<img>` becomes a `<picture>` with AVIF/WebP sources.
 */
export function rehypeImages({ noteDir, onMissing }: { noteDir: string; onMissing: (src: string) => void }) {
  return () => async (tree: Root) => {
    const jobs: Promise<void>[] = [];
    const walk = (parent: Root | Element) => {
      parent.children.forEach((node, index) => {
        if (node.type !== "element") return;
        const src = node.tagName === "img" ? node.properties.src : undefined;
        if (typeof src !== "string" || /^([a-z]+:|\/|#)/i.test(src)) return walk(node);
        const file = join(noteDir, decodeURI(src));
        if (!existsSync(file)) return onMissing(src);
        const ext = extname(file).toLowerCase();
        node.properties.loading = "lazy";
        node.properties.decoding = "async";
        if (!OPTIMIZABLE.has(ext)) {
          node.properties.src = copy(file);
          return;
        }
        jobs.push(
          optimize(file).then(({ variants, largest, width, height }) => {
            const shown = Number(node.properties.width) || undefined; // Obsidian `|300` width
            const sizes = shown ? `${shown}px` : "(min-width: 768px) 768px, 100vw";
            const ratio = shown ? shown / width : 1;
            Object.assign(node.properties, { src: largest, width: Math.round(width * ratio), height: Math.round(height * ratio) });
            const sources: ElementContent[] = variants.map(({ format, srcset }) => ({
              type: "element",
              tagName: "source",
              properties: { type: `image/${format}`, srcSet: srcset, sizes },
              children: [],
            }));
            parent.children[index] = { type: "element", tagName: "picture", properties: {}, children: [...sources, node] };
          }),
        );
      });
    };
    walk(tree);
    await Promise.all(jobs);
  };
}
