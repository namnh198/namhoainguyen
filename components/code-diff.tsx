import { codeToHtml } from "shiki";

import { CopyButton } from "@/components/copy-button";

/**
 * A highlighted diff for .mdx notes. Each line of `code` starts with `+` (added), `-` (removed) or
 * a space (unchanged); the marker is stripped and the rest is highlighted as `lang` at build time.
 */
export async function CodeDiff({ code, lang, title }: { code: string; lang: string; title?: string }) {
  const lines = code.replace(/^\n|\n\s*$/g, "").split("\n");
  const kinds = lines.map((line) => (line[0] === "+" ? "add" : line[0] === "-" ? "remove" : undefined));
  // Author-owned content highlighted at build time; injected as HTML like any rendered note.
  const html = await codeToHtml(lines.map((line) => line.slice(1)).join("\n"), {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    transformers: [
      {
        line(node, number) {
          const kind = kinds[number - 1];
          if (kind) this.addClassToHast(node, ["diff", kind]);
        },
      },
    ],
  });

  return (
    <figure className="code-diff not-prose group relative my-6 overflow-hidden rounded-lg border text-sm">
      {title && <figcaption className="border-b bg-muted px-4 py-2 font-mono text-xs text-muted-foreground">{title}</figcaption>}
      <div className="[&_pre]:overflow-x-auto [&_pre]:py-4" dangerouslySetInnerHTML={{ __html: html }} />
      <CopyButton />
    </figure>
  );
}
