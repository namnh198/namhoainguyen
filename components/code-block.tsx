import type { ComponentProps } from "react";

import { CopyButton } from "@/components/copy-button";

type PreProps = ComponentProps<"pre"> & { "data-title"?: string };

/** Wraps Shiki's highlighted `<pre>` with an optional file-name header and a copy button. */
export function CodeBlock({ "data-title": title, ...props }: PreProps) {
  return (
    <figure className="not-prose group relative my-6 overflow-hidden rounded-lg border bg-muted text-sm">
      {title && <figcaption className="border-b px-4 py-2 font-mono text-xs text-muted-foreground">{title}</figcaption>}
      <pre {...props} className={`${props.className ?? ""} overflow-x-auto p-4`} />
      <CopyButton />
    </figure>
  );
}
