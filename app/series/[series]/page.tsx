import Link from "next/link";
import { notFound } from "next/navigation";

import { DraftBadge, LangLabel } from "@/components/note-meta";
import { getContent, staticParams } from "@/lib/content";
import { pageAlternates } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams(
    "series",
    getContent().series.map((s) => s.slug),
  );
}

function findSeries(slug: string) {
  return getContent().series.find((s) => s.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/series/[series]">) {
  const series = findSeries((await params).series);
  return { title: series?.title, description: series?.description, alternates: series && pageAlternates(series.url) };
}

export default async function SeriesPage({ params }: PageProps<"/series/[series]">) {
  const series = findSeries((await params).series);
  if (!series) notFound();

  return (
    <main className="page-container flex-1 py-12">
      <h1 className="font-heading text-4xl font-medium tracking-tight">{series.title}</h1>
      {series.description && <p className="mt-2 text-muted-foreground">{series.description}</p>}
      <ol className="mt-8 list-decimal space-y-2 pl-6">
        {series.steps.map((step) => (
          <li key={step.url}>
            <span className="inline-flex flex-wrap items-baseline gap-2">
              <Link href={step.url} lang={step.lang} className="font-medium hover:underline">
                {step.title}
              </Link>
              <LangLabel note={step} />
              {step.draft && <DraftBadge />}
            </span>
          </li>
        ))}
      </ol>
    </main>
  );
}
