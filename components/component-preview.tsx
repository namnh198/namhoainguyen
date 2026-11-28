import { readFileSync } from "node:fs";
import { extname } from "node:path";
import type { ComponentType } from "react";

import { CodeTabs } from "@/components/code-tabs";
import { HighlightedCode } from "@/components/highlighted-code";

/**
 * Preview tab renders a component that sits next to the note; Code tab shows its source,
 * highlighted at build time. Bound per note by `renderNote`, which resolves `src`.
 */
export function ComponentPreview({ Component, file, title }: { Component: ComponentType; file: string; title?: string }) {
  return (
    <CodeTabs>
      <div data-title="Preview" className="not-prose my-6 flex min-h-40 items-center justify-center rounded-lg border p-8">
        <Component />
      </div>
      <HighlightedCode data-title="Code" code={readFileSync(file, "utf8").trimEnd()} lang={extname(file).slice(1)} title={title} />
    </CodeTabs>
  );
}
