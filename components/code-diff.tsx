import { HighlightedCode } from "@/components/highlighted-code";

/**
 * A highlighted diff for .mdx notes. Each line of `code` starts with `+` (added), `-` (removed) or
 * a space (unchanged); the marker is stripped and the rest is highlighted as `lang` at build time.
 */
export function CodeDiff({ code, lang, title }: { code: string; lang: string; title?: string }) {
  const lines = code.replace(/^\n|\n\s*$/g, "").split("\n");
  const kinds = lines.map((line) => (line[0] === "+" ? "add" : line[0] === "-" ? "remove" : undefined));
  return (
    <HighlightedCode
      // MDX may strip the leading space of unchanged lines, so only a real marker is removed.
      // shortcut: MDX also strips deeper indentation of unchanged lines; move diffs to a fenced block format if indented context matters.
      code={lines.map((line) => (/^[+\- ]/.test(line) ? line.slice(1) : line)).join("\n")}
      lang={lang}
      title={title}
      className="code-diff"
      transformers={[
        {
          line(node, number) {
            const kind = kinds[number - 1];
            if (kind) this.addClassToHast(node, ["diff", kind]);
          },
        },
      ]}
    />
  );
}
