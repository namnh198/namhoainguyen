import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SeriesLabel, SeriesPager, SeriesSidebar } from "@/components/series-nav";
import { TagLinks } from "@/components/tag-links";
import { TableOfContents } from "@/components/toc";
import { MermaidDiagrams } from "@/components/mermaid-diagrams";
import { DraftBadge, LangLabel, NoteDate, ReadingTime } from "@/components/note-meta";
import { getContent, type Lang, staticParams } from "@/lib/content";
import { renderNote } from "@/lib/markdown";
import { SITE_NAME } from "@/lib/site";
import "katex/dist/katex.min.css";

const LANG_NAMES: Record<Lang, string> = { en: "English", vi: "Tiếng Việt" };

function findPage(lang: Lang, slug: string) {
  return getContent().pages.find((page) => page.lang === lang && page.slug === slug);
}

export function notePageParams(lang: Lang) {
  return staticParams(
    "slug",
    getContent()
      .pages.filter((page) => page.lang === lang)
      .map((page) => page.slug),
  );
}

export function notePageMetadata(lang: Lang, slug: string): Metadata {
  const page = findPage(lang, slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: page.url,
      languages: Object.fromEntries(page.alternates.map((a) => [a.lang, a.url])),
      types: { "application/rss+xml": "/rss.xml" }, // page alternates replace the layout's
    },
    openGraph: {
      siteName: SITE_NAME,
      type: "article",
      url: page.url,
      title: page.title,
      description: page.description,
      locale: page.lang === "vi" ? "vi_VN" : "en_US",
      publishedTime: page.date.toISOString(),
      modifiedTime: page.updated?.toISOString(),
      tags: page.tags,
    },
  };
}

export async function NotePage({ lang, slug }: { lang: Lang; slug: string }) {
  const page = findPage(lang, slug);
  if (!page) notFound();
  const others = page.alternates.filter((a) => a.lang !== page.lang);
  const { content, toc, hasMermaid } = await renderNote(page);

  const article = (
    <div className="min-w-0">
      <SeriesLabel page={page} />
      <h1 data-pagefind-meta="title" className="font-heading text-4xl font-medium tracking-tight">
        {page.title}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span>
          Created <NoteDate date={page.date} />
        </span>
        {page.updated && page.updated.getTime() !== page.date.getTime() && (
          <span>
            Updated <NoteDate date={page.updated} />
          </span>
        )}
        <ReadingTime minutes={page.readingMinutes} />
        <LangLabel note={page} />
        {page.draft && <DraftBadge />}
        {others.map((a) => (
          <Link key={a.lang} href={a.url} hrefLang={a.lang} className="underline underline-offset-4">
            Read in <span lang={a.lang}>{LANG_NAMES[a.lang]}</span>
          </Link>
        ))}
      </div>
      <div className="mt-3">
        <TagLinks tags={page.tags} />
      </div>
      {/* Only the note body is indexed for search; the title comes from data-pagefind-meta. */}
      <article data-pagefind-body className="prose mt-8">
        {content}
      </article>
      {hasMermaid && <MermaidDiagrams />}
      <SeriesPager page={page} />
    </div>
  );

  const tocColumn = (
    <aside className="hidden lg:sticky lg:top-(--below-header) lg:block lg:self-start">
      <TableOfContents items={toc} />
    </aside>
  );

  if (!page.series) {
    return (
      <main lang={page.lang} className="page-container grid flex-1 gap-10 py-12 lg:grid-cols-[1fr_13rem]">
        {article}
        {tocColumn}
      </main>
    );
  }
  return (
    <main
      lang={page.lang}
      className="page-container grid flex-1 gap-10 py-12 md:grid-cols-[13rem_1fr] lg:grid-cols-[13rem_1fr_13rem]"
    >
      <aside className="md:sticky md:top-(--below-header) md:self-start">
        <SeriesSidebar page={page} />
      </aside>
      {article}
      {tocColumn}
    </main>
  );
}
