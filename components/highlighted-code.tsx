import { codeToHtml, type ShikiTransformer } from "shiki";

import { CopyButton } from "@/components/copy-button";

/** Highlights code at build time and renders it like a fenced block (title bar, copy button). */
export async function HighlightedCode({
  code,
  lang,
  title,
  className = "",
  transformers,
}: {
  code: string;
  lang: string;
  title?: string;
  className?: string;
  transformers?: ShikiTransformer[];
}) {
  // Author-owned content highlighted at build time; injected as HTML like any rendered note.
  const html = await codeToHtml(code, { lang, themes: { light: "github-light", dark: "github-dark" }, transformers });
  return (
    <figure className={`not-prose group relative my-6 overflow-hidden rounded-lg border bg-muted text-sm ${className}`}>
      {title && <figcaption className="border-b px-4 py-2 font-mono text-xs text-muted-foreground">{title}</figcaption>}
      <div className="[&_pre]:overflow-x-auto [&_pre]:p-4" dangerouslySetInnerHTML={{ __html: html }} />
      <CopyButton />
    </figure>
  );
}
