import type { EvaluateOptions } from "@mdx-js/mdx";
import type { Element, Root, RootContent } from "hast";
import { htmlTagNames } from "html-tag-names";
import rehypeRaw from "rehype-raw";

const KNOWN_TAGS = new Set(htmlTagNames);
// MDX's own nodes must survive rehype-raw untouched.
const MDX_NODES = ["mdxFlowExpression", "mdxJsxFlowElement", "mdxJsxTextElement", "mdxTextExpression", "mdxjsEsm"];

/** Reports elements that are not HTML, e.g. `<branch>` written as a placeholder outside code. */
function rehypeUnknownTags(onUnknownTag: (tag: string, line: number | undefined) => void) {
  return () => (tree: Root) => {
    const walk = (nodes: RootContent[]) => {
      for (const node of nodes) {
        if (node.type !== "element") continue;
        const el = node as Element;
        // SVG and MathML have their own vocabularies; custom elements contain a dash.
        if (el.tagName === "svg" || el.tagName === "math") continue;
        if (!KNOWN_TAGS.has(el.tagName) && !el.tagName.includes("-")) onUnknownTag(el.tagName, el.position?.start.line);
        walk(el.children);
      }
    };
    walk(tree.children);
  };
}

/**
 * Raw HTML support for plain .md notes (`<kbd>`, `<details>`, `<br>`), which MDX's Markdown mode
 * otherwise drops silently. Must run first among the rehype plugins.
 */
export function rehypeHtml({ onUnknownTag }: { onUnknownTag: (tag: string, line: number | undefined) => void }): NonNullable<EvaluateOptions["rehypePlugins"]> {
  return [[rehypeRaw, { passThrough: MDX_NODES }], rehypeUnknownTags(onUnknownTag)];
}
