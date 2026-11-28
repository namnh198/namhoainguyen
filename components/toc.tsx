"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { TocItem } from "@/lib/markdown";
import { activeHeading } from "@/lib/toc-active";

export function TableOfContents({ items }: { items: TocItem[] }) {
  // Nothing is active on the server render; the scroll position is only known in the browser.
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const headings = items.map((item) => document.getElementById(item.id));
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = headings.map((h) => h?.getBoundingClientRect().top ?? Infinity);
      // Short last sections never reach the reading line, so the page bottom selects the last heading.
      // A short page that never scrolls keeps nothing active.
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // The reading line sits a quarter down the viewport.
      setActive(atBottom ? items.length - 1 : activeHeading(tops, window.innerHeight * 0.25));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  if (!items.length) return null;
  return (
    <nav aria-labelledby="toc-heading" className="text-sm">
      <p id="toc-heading" className="font-medium">
        On this page
      </p>
      <ul className="mt-3 space-y-1.5">
        {items.map((item, i) => (
          <li key={item.id} className={item.depth === 3 ? "pl-3" : undefined}>
            <a
              href={`#${item.id}`}
              aria-current={i === active ? "location" : undefined}
              className={cn(
                "block pointer-coarse:py-2.5",
                i === active ? "text-(--accent)" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
