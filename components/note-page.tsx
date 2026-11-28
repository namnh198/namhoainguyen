import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoteBody } from "@/components/note-body";
import { SeriesLabel, SeriesPager, SeriesSidebar } from "@/components/series-nav";
import { TagLinks } from "@/components/tag-links";
import { DraftBadge, LangFlag, NoteDate } from "@/components/note-meta";
import { getContent, type Lang, staticParams } from "@/lib/content";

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
    },
  };
}

export function NotePage({ lang, slug }: { lang: Lang; slug: string }) {
  const page = findPage(lang, slug);
  if (!page) notFound();
  const others = page.alternates.filter((a) => a.lang !== page.lang);

  const article = (
    <div className="min-w-0">
      <SeriesLabel page={page} />
      <h1 className="font-heading text-3xl font-semibold tracking-tight">{page.title}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <NoteDate date={page.date} />
        <LangFlag lang={page.lang} />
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
      <article className="mt-8">
        <NoteBody note={page} />
      </article>
      <SeriesPager page={page} />
    </div>
  );

  if (!page.series) {
    return (
      <main lang={page.lang} className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        {article}
      </main>
    );
  }
  return (
    <main lang={page.lang} className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-4 py-12 md:grid-cols-[14rem_1fr]">
      <aside className="md:sticky md:top-8 md:self-start">
        <SeriesSidebar page={page} />
      </aside>
      {article}
    </main>
  );
}
