"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

/** Arc's header and footer render plain anchors; this routes internal ones through the Next router so pages swap without a reload. */
export function ClientLinks({ children }: { children: ReactNode }) {
  const router = useRouter();

  function onClickCapture(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element).closest("a");
    const href = anchor?.getAttribute("href");
    if (!anchor || !href?.startsWith("/") || anchor.target || href.endsWith(".xml")) return;
    event.preventDefault();
    router.push(href);
  }

  return (
    <div className="contents" onClickCapture={onClickCapture}>
      {children}
    </div>
  );
}
