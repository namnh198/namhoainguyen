"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

type Pagefind = {
  debouncedSearch: (query: string) => Promise<{ results: { id: string; data: () => Promise<PagefindData> }[] } | null>;
};
type PagefindData = { url: string; excerpt: string; meta: { title?: string } };
type Result = { id: string; url: string; title: string; excerpt: string };

// Built by `pagefind --site out` after `next build`; absent in `next dev`.
const PAGEFIND_URL = "/pagefind/pagefind.js";

/** Pagefind URLs end in `.html` (file names in the export); site URLs don't. */
const pageUrl = (url: string) => url.replace(/\.html$/, "");

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState<"no-index" | "failed" | null>(null);
  const pagefind = useRef<Promise<Pagefind> | null>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open || !query.trim()) return;
    let current = true;
    pagefind.current ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ PAGEFIND_URL).catch((cause) => {
      pagefind.current = null; // retry on the next query
      throw Object.assign(new Error("no-index"), { cause });
    });
    pagefind.current
      .then(async (search) => {
        const found = await search.debouncedSearch(query);
        if (!found || !current) return; // superseded by a newer query
        const data = await Promise.all(found.results.slice(0, 10).map((r) => r.data()));
        if (!current) return;
        setError(null);
        setResults(
          data.map((d, i) => ({
            id: found.results[i].id,
            url: pageUrl(d.url),
            title: d.meta.title ?? pageUrl(d.url),
            excerpt: d.excerpt,
          })),
        );
      })
      .catch((cause: Error) => current && setError(cause.message === "no-index" ? "no-index" : "failed"));
    return () => {
      current = false;
    };
  }, [open, query]);

  const shown = query.trim() ? results : [];

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="pointer-coarse:size-11"
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        title="Search (⌘K / Ctrl+K)"
        onClick={() => setOpen(true)}
      >
        <SearchIcon />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search notes" description="Search all notes">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Search notes…" value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>
              {error === "no-index"
                ? "Search index not built. Run `npm run build && npm run preview` to try search."
                : error === "failed"
                  ? "Search failed. Try again."
                  : query.trim()
                  ? "No results."
                  : "Type to search."}
            </CommandEmpty>
            {shown.map((result) => (
              <CommandItem
                key={result.id}
                value={result.id}
                onSelect={() => {
                  setOpen(false);
                  router.push(result.url);
                }}
                className="flex-col items-start gap-1"
              >
                <span className="font-medium">{result.title}</span>
                {/* Pagefind escapes page text; the excerpt only adds <mark> around matches. */}
                <span
                  className="line-clamp-2 text-xs text-muted-foreground [&_mark]:bg-transparent [&_mark]:font-medium [&_mark]:text-foreground"
                  dangerouslySetInnerHTML={{ __html: result.excerpt }}
                />
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
