"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Bookmark } from "@/lib/content";

export type BookmarkGroup = { label: string; items: (Bookmark & { iconSrc?: string })[] };

export function BookmarkList({ groups, tags }: { groups: BookmarkGroup[]; tags: string[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const visible = groups
    .map((g) => ({ ...g, items: tag ? g.items.filter((b) => b.tags.includes(tag)) : g.items }))
    .filter((g) => g.items.length);

  return (
    <>
      {tags.length > 0 && (
        <div role="group" aria-label="Filter by tag" className="mt-6 flex flex-wrap gap-2">
          {[null, ...tags].map((t) => (
            <Button key={t ?? "all"} size="sm" className="pointer-coarse:h-11" variant={tag === t ? "default" : "outline"} aria-pressed={tag === t} onClick={() => setTag(t)}>
              {t ? `#${t}` : "All"}
            </Button>
          ))}
        </div>
      )}
      {visible.map((group) => (
        <section key={group.label} className="mt-10">
          <h2 className="text-xl font-medium tracking-tight">{group.label}</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {group.items.map((b) => (
              <li key={b.url} className="flex gap-3 rounded-lg border p-4">
                {b.iconSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element -- tiny static favicon; next/image needs a loader in export mode
                  <img src={b.iconSrc} alt="" width={20} height={20} className="mt-0.5 size-5 shrink-0" />
                ) : (
                  <span aria-hidden className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded bg-muted text-xs font-medium">
                    {b.name[0]}
                  </span>
                )}
                <div className="min-w-0">
                  <a href={b.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                    {b.name}
                  </a>
                  {b.author && <span className="text-sm text-muted-foreground"> · {b.author}</span>}
                  {b.description && <p className="mt-1 text-sm text-muted-foreground">{b.description}</p>}
                  {b.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {b.tags.map((t) => (
                        <Badge key={t} variant="secondary">
                          #{t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
