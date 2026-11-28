import { evaluate } from "@mdx-js/mdx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as runtime from "react/jsx-runtime";
import { expect, test } from "vitest";

import { rehypeHtml } from "@/lib/rehype-html";

async function html(markdown: string, warnings: string[] = []) {
  const { default: Content } = await evaluate(markdown, {
    ...runtime,
    format: "md",
    rehypePlugins: rehypeHtml({ onUnknownTag: (tag, line) => warnings.push(`${line}:${tag}`) }),
  });
  return renderToStaticMarkup(createElement(Content));
}

test("raw HTML in .md renders instead of disappearing", async () => {
  expect(await html("Press <kbd>Esc</kbd>.<br>\n\n<details><summary>More</summary>\n\nHidden **text**.\n\n</details>")).toBe(
    "<p>Press <kbd>Esc</kbd>.<br/></p>\n<details><summary>More</summary>\n<p>Hidden <strong>text</strong>.</p>\n</details>",
  );
});

test("unknown tags are reported with their line; code is untouched", async () => {
  const warnings: string[] = [];
  await html("One\n\nUse git checkout <branch> now.\n\n`<repo>`\n\n```\n<file>\n```\n", warnings);
  expect(warnings).toEqual(["3:branch"]);
});

test("custom elements and SVG/MathML children are not reported", async () => {
  const warnings: string[] = [];
  await html('<my-widget></my-widget>\n\n<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>', warnings);
  expect(warnings).toEqual([]);
});
