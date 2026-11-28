import { evaluate } from "@mdx-js/mdx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as runtime from "react/jsx-runtime";
import { expect, test } from "vitest";

import { remarkObsidian } from "@/lib/remark-obsidian";

const links: Record<string, string> = { target: "/target", "target#Setup step": "/target#setup-step" };

async function html(markdown: string, mode: "dev" | "production" = "production", broken: string[] = []) {
  const { default: Content } = await evaluate(markdown, {
    ...runtime,
    format: "md",
    remarkPlugins: [
      remarkObsidian({ resolveLink: (t) => links[t], noteDir: "/nonexistent", mode, onBroken: (t) => broken.push(t) }),
    ],
  });
  // React 19 adds <link rel="preload"> for images; not part of what the plugin produces.
  return renderToStaticMarkup(createElement(Content)).replace(/<link rel="preload"[^>]*\/>/g, "");
}

test("wikilinks become links, with alias, heading and same-note heading forms", async () => {
  expect(await html("[[target]] [[target|the | target]] [[target#Setup step]] [[#Cài đặt]]")).toBe(
    '<p><a href="/target">target</a> <a href="/target">the | target</a> <a href="/target#setup-step">target › Setup step</a> <a href="#c%C3%A0i-%C4%91%E1%BA%B7t">Cài đặt</a></p>', // percent-encoded; matches id="cài-đặt"
  );
});

test("broken wikilinks are plain text in production, marked in dev, and reported", async () => {
  const broken: string[] = [];
  expect(await html("see [[nope]]", "production", broken)).toBe("<p>see nope</p>");
  expect(await html("see [[nope]]", "dev")).toBe('<p>see <span class="wikilink-broken" title="Unresolved: nope">nope</span></p>');
  expect(broken).toEqual(["nope"]);
});

test("code keeps literal brackets", async () => {
  expect(await html("`[[target]]`\n\n```\n[[target]]\n```")).toBe(
    "<p><code>[[target]]</code></p>\n<pre><code>[[target]]\n</code></pre>",
  );
});

test("image embeds become images; a numeric alias is the width", async () => {
  expect(await html("![[my pic.png|A pic]] ![[b.png|300]]")).toBe(
    '<p><img src="./my%20pic.png" alt="A pic"/> <img src="./b.png" alt="" width="300"/></p>',
  );
});

test("callouts keep inline formatting in the title and default the title to the type", async () => {
  expect(await html("> [!tip] Use **this** now\n> Body.\n\n> [!read-more]-\n> Text.")).toBe(
    '<aside class="callout" data-callout="tip">\n<p class="callout-title">Use <strong>this</strong> now</p>\n<p>Body.</p>\n</aside>\n' +
      '<aside class="callout" data-callout="read-more">\n<p class="callout-title">Read-more</p>\n<p>Text.</p>\n</aside>',
  );
});

test("plain blockquotes are untouched", async () => {
  expect(await html("> just a quote")).toBe("<blockquote>\n<p>just a quote</p>\n</blockquote>");
});
