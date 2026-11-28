import Link from "next/link";

import { cn } from "@/lib/utils";
import { getContent, type Note } from "@/lib/content";

/** A step in this page's language when that version exists. */
function localized(step: Note, page: Note) {
  const url = step.alternates.find((a) => a.lang === page.lang)?.url ?? step.url;
  return getContent().pages.find((p) => p.url === url) ?? step;
}

export function SeriesSidebar({ page }: { page: Note }) {
  const series = getContent().series.find((s) => s.slug === page.series?.slug);
  if (!series) return null;

  return (
    <nav aria-label={`${series.title} steps`} className="text-sm">
      <Link href={series.url} className="font-medium hover:underline">
        {series.title}
      </Link>
      <ol className="mt-3 space-y-1.5">
        {series.steps.map((step, i) => {
          const target = localized(step, page);
          const current = target.url === page.url;
          return (
            <li key={step.url}>
              <Link
                href={target.url}
                lang={target.lang}
                aria-current={current ? "page" : undefined}
                className={cn("block hover:text-foreground pointer-coarse:py-2.5", current ? "font-medium text-(--accent)" : "text-muted-foreground")}
              >
                {i + 1}. {target.title}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function SeriesLabel({ page }: { page: Note }) {
  if (!page.series) return null;
  const { step, total, title, url } = page.series;
  return (
    <p className="mb-2 text-sm text-muted-foreground">
      Step {step}/{total} ·{" "}
      <Link href={url} className="hover:underline">
        {title}
      </Link>
    </p>
  );
}

export function SeriesPager({ page }: { page: Note }) {
  if (!page.series) return null;
  const { prev, next } = page.series;
  return (
    <nav aria-label="Series navigation" className="mt-12 flex justify-between gap-4 border-t pt-6 text-sm">
      {prev ? (
        <Link href={prev.url} className="hover:underline">
          ← {prev.title}
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={next.url} className="text-right hover:underline">
          {next.title} →
        </Link>
      )}
    </nav>
  );
}
