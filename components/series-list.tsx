import Link from "next/link";

import type { Series } from "@/lib/content";

export function SeriesList({ series }: { series: Series[] }) {
  return (
    <ul className="space-y-4">
      {series.map((s) => (
        <li key={s.slug}>
          <Link href={s.url} className="font-medium hover:underline">
            {s.title}
          </Link>
          <span className="ml-2 text-sm text-muted-foreground">
            {s.steps.length} {s.steps.length === 1 ? "step" : "steps"}
          </span>
          {s.description && <p className="text-sm text-muted-foreground">{s.description}</p>}
        </li>
      ))}
    </ul>
  );
}
