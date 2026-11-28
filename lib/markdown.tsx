import { evaluate } from "@mdx-js/mdx";
import rehypeShiki from "@shikijs/rehype";
import type { Element, ElementContent, Root } from "hast";
import type { Root as MdastRoot, RootContent } from "mdast";
import { dirname, join, posix } from "node:path";
import type { ComponentType } from "react";
import * as runtime from "react/jsx-runtime";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { ShikiTransformer } from "shiki";

import { CodeBlock } from "@/components/code-block";
import { CodeDiff } from "@/components/code-diff";
import { CodeTabs } from "@/components/code-tabs";
import { ComponentPreview } from "@/components/component-preview";
import { CONTENT_ROOT, getContent, type Note, SITE_MODE } from "@/lib/content";
import { splitLeadingImports } from "@/lib/mdx-imports";
import { rehypeImages } from "@/lib/rehype-images";
import { remarkObsidian } from "@/lib/remark-obsidian";

export type TocItem = { id: string; text: string; depth: 2 | 3 };

function textOf(node: ElementContent): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(textOf).join("") : "";
}

/** Collects h2/h3 (already given ids by rehype-slug) into `toc`. */
function rehypeCollectHeadings(toc: TocItem[]) {
  return () => (tree: Root) => {
    const walk = (nodes: Root["children"] | ElementContent[]) => {
      for (const node of nodes) {
        if (node.type !== "element") continue;
        const el = node as Element;
        if ((el.tagName === "h2" || el.tagName === "h3") && typeof el.properties.id === "string") {
          toc.push({ id: el.properties.id, text: textOf(el), depth: el.tagName === "h2" ? 2 : 3 });
        }
        walk(el.children);
      }
    };
    walk(tree.children);
  };
}

/** Turns ```mermaid fences into diagram placeholders (rendered in the browser) and reports any. */
function remarkMermaid(found: { mermaid: boolean }) {
  return () => (tree: MdastRoot) => {
    const walk = (nodes: RootContent[]) => {
      nodes.forEach((node, i) => {
        if (node.type === "code" && node.lang === "mermaid") {
          found.mermaid = true;
          nodes[i] = {
            type: "paragraph",
            data: { hName: "div", hProperties: { className: ["mermaid-diagram"] } },
            children: [{ type: "text", value: node.value }],
          };
        } else if ("children" in node) {
          walk(node.children as RootContent[]);
        }
      });
    };
    walk(tree.children);
  };
}

/** Moves `title="…"` from the code fence meta onto `<pre data-title>` for `CodeBlock`. */
const codeTitle: ShikiTransformer = {
  pre(node) {
    const title = this.options.meta?.title;
    if (typeof title === "string") node.properties["data-title"] = title;
  },
};

// Components that .mdx notes import from next to themselves. The glob lets the bundler see them,
// since `evaluate` cannot resolve imports at render time.
// shortcut: client components found here land in the note route's shared client chunk, so every note
// page downloads all demos (tiny today); split per page (e.g. next/dynamic) once demos grow.
const colocated = import.meta.glob<{ default: ComponentType }>("/contents/**/*.tsx");

/** Loads a .tsx file next to the note (`./demo` or `./demo.tsx`); returns it and its path on disk. */
async function loadColocated(note: Note, specifier: string) {
  const target = posix.join("/contents", posix.dirname(note.file), specifier);
  const key = [target, `${target}.tsx`].find((k) => k in colocated);
  if (!key) throw new Error(`${note.file}: cannot load "${specifier}"; only colocated .tsx files are supported`);
  return { Component: (await colocated[key]()).default, file: join(process.cwd(), key) };
}

/** Strips colocated imports from an .mdx body and loads them as MDX components. */
async function resolveImports(note: Note) {
  const { imports, body } = splitLeadingImports(note.body);
  const components: Record<string, ComponentType> = {};
  await Promise.all(
    imports.map(async ({ name, specifier }) => {
      components[name] = (await loadColocated(note, specifier)).Component;
    }),
  );
  return { body, components };
}

/** Compiles a note at build time (Shiki, KaTeX and heading ids run here, never in the browser). */
export async function renderNote(note: Note) {
  const toc: TocItem[] = [];
  const found = { mermaid: false };
  const isMdx = note.file.endsWith(".mdx");
  const { body, components } = isMdx ? await resolveImports(note) : { body: note.body, components: {} };
  const { default: Content } = await evaluate(body, {
    ...runtime,
    // Plain .md is parsed as Markdown, so stray `<` or `{` in prose never break the build.
    format: isMdx ? "mdx" : "md",
    remarkPlugins: [
      remarkGfm,
      remarkMath,
      remarkMermaid(found),
      remarkObsidian({
        resolveLink: (target) => getContent().resolveLink(target, note.lang),
        noteDir: join(CONTENT_ROOT, dirname(note.file)),
        mode: SITE_MODE,
        // Every published page renders during the build, so this reports each reachable broken link.
        onBroken: SITE_MODE === "production" ? (t) => console.warn(`⚠ ${note.file}: unresolved wikilink [[${t}]]`) : undefined,
      }),
    ],
    // Slugs and TOC read headings before KaTeX expands math into MathML + HTML; KaTeX runs
    // before Shiki so math blocks are not highlighted as code.
    rehypePlugins: [
      rehypeSlug,
      rehypeCollectHeadings(toc),
      rehypeKatex,
      [
        rehypeShiki,
        {
          themes: { light: "github-light", dark: "github-dark" },
          lazy: true,
          fallbackLanguage: "text",
          parseMetaString: (meta: string) => ({ title: meta.match(/title="([^"]+)"/)?.[1] }),
          transformers: [codeTitle],
        },
      ],
      rehypeImages({
        noteDir: join(CONTENT_ROOT, dirname(note.file)),
        onMissing: (src) => console.warn(`⚠ ${note.file}: image not found: ${src}`),
      }),
    ],
  });
  // `<ComponentPreview src="./demo.tsx" />` resolves `src` next to this note.
  const Preview = async ({ src, title }: { src: string; title?: string }) => (
    <ComponentPreview {...await loadColocated(note, src)} title={title} />
  );
  // These are available in every .mdx note without an import.
  const shared = { CodeTabs, CodeDiff, ComponentPreview: Preview };
  return {
    content: <Content components={{ ...shared, ...components, pre: CodeBlock }} />,
    toc,
    hasMermaid: found.mermaid,
  };
}
