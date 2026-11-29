import type { Metadata } from "next";
import Link from "next/link";
import { preload } from "react-dom";

import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { ButtonLink } from "@/components/button-link";
import { HomeHero } from "@/components/home-hero";
import { NoteList, toSummary } from "@/components/note-list";
import { TopicIndex } from "@/components/topic-index";
import { getContent } from "@/lib/content";
import { AUTHOR_SUMMARY, pageAlternates, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { alternates: pageAlternates("/") };

const LATEST = 6;

function SectionHeading({
  title,
  description,
  link,
}: {
  title: string;
  description?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="space-y-1">
        <h2 className="font-heading text-3xl font-medium tracking-(--tracking-display)">
          {title}
        </h2>
        {description && (
          <p className="text-base text-muted-foreground">{description}</p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  // The hero is a CSS background, which the browser finds only after the stylesheet; the media query keeps phones from fetching it.
  preload("/hero.webp", { as: "image", media: "(min-width: 768px)", fetchPriority: "high" });
  const { notes, tags } = getContent();
  const topics = tags
    .map((tag) => ({ slug: tag.slug, name: tag.name, count: tag.notes.length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return (
    <main className="page-container flex-1">
      <section className="grid items-center gap-x-12 pt-16 pb-20 sm:pt-24 sm:pb-28 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="max-w-3xl">
          <HomeHero
            lines={[
              <h1
                key="title"
                className="font-heading text-4xl font-medium leading-(--leading-display) tracking-(--tracking-display) text-balance sm:text-5xl"
              >
                Hi, I&apos;m Nam.
              </h1>,
              <p
                key="lead"
                className="mt-5 max-w-2xl text-lg text-muted-foreground text-pretty"
              >
                I&apos;m a senior full-stack engineer based in Ho Chi Minh City,
                Vietnam, focused on web design and cloud services. This site holds
                the notes I write whenever I figure something out.
              </p>,
              <div key="actions" className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/notes">Read the notes</ButtonLink>
                <ButtonLink href="/about" variant="secondary">
                  About me
                </ButtonLink>
              </div>,
            ]}
          />
        </div>
        {/* Tablet and up only. A CSS background on a display:none box is never fetched, so phones skip the 191KB file
            (a hidden <img> is still downloaded, even with loading="lazy"). */}
        <div
          role="img"
          aria-label="Illustration of a developer at a desk with a laptop, surrounded by React, TypeScript, Docker, Magento and Cloudflare icons"
          className="hidden aspect-[960/1066] w-full bg-[url(/hero.webp)] bg-contain bg-center bg-no-repeat md:block"
        />
      </section>

      <section className="pb-20 sm:pb-28" aria-labelledby="latest">
        <SectionHeading
          title="Latest notes"
          link={{ href: "/notes", label: "All notes by topic" }}
        />
        {notes.length ? (
          <NoteList notes={notes.slice(0, LATEST).map(toSummary)} />
        ) : (
          <EmptyState
            title="No notes yet"
            description="Notes appear here once they are published."
          />
        )}
      </section>

      {topics.length > 0 && (
        <section className="pb-20 sm:pb-28">
          <SectionHeading
            title="Topics"
            description="What I write about, by number of notes."
          />
          <TopicIndex topics={topics} />
        </section>
      )}

      <section className="grid gap-6 border-t py-16 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:py-20">
        <h2 className="font-heading text-3xl font-medium tracking-(--tracking-display)">
          {SITE_NAME}
        </h2>
        <div className="max-w-2xl space-y-5">
          <p className="text-lg text-muted-foreground text-pretty">
            {AUTHOR_SUMMARY}
          </p>
          <ButtonLink href="/about" variant="secondary">
            More about me
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
