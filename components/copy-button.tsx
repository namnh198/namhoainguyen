"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

/** Copies the text of the sibling `<pre>`; keeps highlighting code out of the client bundle. */
export function CopyButton() {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Copy code"
      className="absolute top-1.5 right-1.5 opacity-0 pointer-coarse:size-11 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
      onClick={async (event) => {
        const text = event.currentTarget.parentElement?.querySelector("pre")?.textContent;
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          return; // clipboard unavailable (insecure context or denied); nothing to report
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check /> : <Copy />}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  );
}
