import { slug as headingSlug } from "github-slugger";
import type { Blockquote, Image, Paragraph, Parent, PhrasingContent, Root, RootContent, Text } from "mdast";
import { existsSync } from "node:fs";
import { extname, join } from "node:path";

type Options = {
  /** Resolves a wikilink target to a URL, or undefined when it is missing or hidden. */
  resolveLink: (target: string) => string | undefined;
  /** Absolute folder of the note, for locating embedded images. */
  noteDir: string;
  /** Dev marks broken links in red; production renders their text. */
  mode: "dev" | "production";
  /** Called for every unresolved wikilink. */
  onBroken?: (target: string) => void;
};

const WIKILINK = /(!?)\[\[([^\[\]]+)\]\]/g;
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg"]);

/** `![[x.png]]` points at the note folder or its `attachments/` folder, as Obsidian saves them. */
function imageUrl(name: string, noteDir: string) {
  const inAttachments = !existsSync(join(noteDir, name)) && existsSync(join(noteDir, "attachments", name));
  return encodeURI(inAttachments ? `./attachments/${name}` : `./${name}`);
}

function embed(target: string, alias: string | undefined, noteDir: string): Image {
  // Obsidian's `![[x.png|300]]` sets the width; any other alias is alt text.
  const width = alias && /^\d+$/.test(alias) ? alias : undefined;
  return {
    type: "image",
    url: imageUrl(target, noteDir),
    alt: width ? "" : (alias ?? ""),
    ...(width && { data: { hProperties: { width } } }),
  };
}

function link(target: string, alias: string | undefined, options: Options): PhrasingContent {
  const label = alias || target.replace(/^#/, "").replace("#", " › ");
  const url = target.startsWith("#") ? `#${headingSlug(target.slice(1))}` : options.resolveLink(target);
  if (url) return { type: "link", url, children: [{ type: "text", value: label }] };

  options.onBroken?.(target);
  if (options.mode === "production") return { type: "text", value: label };
  // `delete` is just a phrasing container here; hName renders it as a styled span.
  return {
    type: "delete",
    data: { hName: "span", hProperties: { className: ["wikilink-broken"], title: `Unresolved: ${target}` } },
    children: [{ type: "text", value: label }],
  };
}

function splitWikilinks(node: Text, options: Options): PhrasingContent[] {
  const out: PhrasingContent[] = [];
  let last = 0;
  for (const match of node.value.matchAll(WIKILINK)) {
    const [whole, bang, inner] = match;
    if (match.index > last) out.push({ type: "text", value: node.value.slice(last, match.index) });
    last = match.index + whole.length;
    const bar = inner.indexOf("|");
    const target = (bar < 0 ? inner : inner.slice(0, bar)).trim();
    const alias = bar < 0 ? undefined : inner.slice(bar + 1).trim();
    out.push(
      bang && IMAGE_EXTENSIONS.has(extname(target).toLowerCase())
        ? embed(target, alias, options.noteDir)
        : link(target, alias, options),
    );
  }
  if (last < node.value.length) out.push({ type: "text", value: node.value.slice(last) });
  return out;
}

/** `> [!warning] Title` → `<aside class="callout" data-callout="warning">` with a title line. */
function toCallout(node: Blockquote) {
  const first = node.children[0];
  const marker = first?.type === "paragraph" ? first.children[0] : undefined;
  if (first?.type !== "paragraph" || marker?.type !== "text") return;
  const match = marker.value.match(/^\[!([\w-]+)\][+-]?[ \t]*/);
  if (!match) return;
  const type = match[1].toLowerCase();
  marker.value = marker.value.slice(match[0].length);

  // The title is everything on the marker's line, inline formatting included.
  const title: PhrasingContent[] = [];
  while (first.children.length) {
    const child = first.children[0];
    const newline = child.type === "text" ? child.value.indexOf("\n") : -1;
    if (child.type === "text" && newline >= 0) {
      if (newline > 0) title.push({ type: "text", value: child.value.slice(0, newline) });
      child.value = child.value.slice(newline + 1);
      if (!child.value) first.children.shift();
      break;
    }
    if (child.type === "break") {
      first.children.shift();
      break;
    }
    title.push(first.children.shift()!);
  }
  if (!first.children.length) node.children.shift();
  if (!title.some((c) => c.type !== "text" || c.value.trim())) {
    title.splice(0, title.length, { type: "text", value: type[0].toUpperCase() + type.slice(1) });
  }

  node.data = { hName: "aside", hProperties: { className: ["callout"], dataCallout: type } };
  const titleParagraph: Paragraph = {
    type: "paragraph",
    data: { hProperties: { className: ["callout-title"] } },
    children: title,
  };
  node.children.unshift(titleParagraph);
}

/** Obsidian syntax: `[[wikilinks]]`, `![[image]]` embeds and `> [!type]` callouts. */
export function remarkObsidian(options: Options) {
  return () => (tree: Root) => {
    const walk = (parent: Parent) => {
      if (parent.type === "blockquote") toCallout(parent as Blockquote);
      parent.children = parent.children.flatMap((child: RootContent) => {
        // Text nodes only: code, inline code and existing links keep their literal brackets.
        if (child.type === "text" && parent.type !== "link" && child.value.includes("[[")) {
          return splitWikilinks(child, options);
        }
        if ("children" in child) walk(child);
        return [child];
      }) as Parent["children"];
    };
    walk(tree);
  };
}
