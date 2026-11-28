"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

/**
 * Renders every `.mermaid-diagram` on the page. Mounted only on notes that contain diagrams, and
 * mermaid itself is loaded on demand, so other pages ship none of it.
 */
export function MermaidDiagrams() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    let cancelled = false;
    import("mermaid").then(async ({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: false, theme: resolvedTheme === "dark" ? "dark" : "default" });
      const diagrams = document.querySelectorAll<HTMLElement>(".mermaid-diagram");
      for (const [i, el] of diagrams.entries()) {
        // Keep the source so a theme change can redraw.
        const source = (el.dataset.source ??= el.textContent ?? "");
        try {
          const { svg } = await mermaid.render(`mermaid-${i}`, source);
          if (cancelled) return;
          el.innerHTML = svg;
          el.dataset.rendered = "";
        } catch (error) {
          console.error("Mermaid diagram failed to render", error); // the source text stays visible
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [resolvedTheme]);

  return null;
}
