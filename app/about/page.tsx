import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";

import { Badge } from "@/components/arc/badge/badge";
import { getContent } from "@/lib/content";
import { AUTHOR_INTRO, AUTHOR_SUMMARY, GITHUB_URL } from "@/lib/site";

const LINKS = [
  { label: "GitHub", href: GITHUB_URL },
  { label: "RSS feed", href: "/rss.xml" },
];

export const metadata: Metadata = { title: "About" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-10">
      <h2 className="text-xl font-medium">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const { stack, projects } = getContent().about;

  return (
    <main className="page-container flex-1 pb-12">
      <header className="max-w-3xl pt-16 pb-12 sm:pt-24">
        <h1 className="font-heading text-4xl font-medium leading-(--leading-display) tracking-(--tracking-display) sm:text-5xl">
          Hi, I&apos;m Nam.
        </h1>
        <p className="mt-5 text-lg text-muted-foreground text-pretty">{AUTHOR_SUMMARY}</p>
        <ul className="mt-6 flex flex-wrap gap-x-6">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground hover:underline underline-offset-4">
                {link.label}
                {link.href.startsWith("http") && <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" className="text-(--text-muted)" />}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <Section title="What I do">
        <div className="max-w-2xl space-y-4 text-lg text-pretty">
          {AUTHOR_INTRO.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>

      {stack.length > 0 && (
        <Section title="What I work with">
          <dl className="grid gap-8 sm:grid-cols-3">
            {stack.map(({ group, items }) => (
              <div key={group} className="space-y-3">
                <dt className="text-sm text-muted-foreground">{group}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {items.map((item) => (
                      <li key={item}>
                        <Badge size="md">{item}</Badge>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {projects.length > 0 && (
        <Section title="Projects">
          <ul className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <li key={project.name} className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
                <h3 className="text-lg font-medium">
                  {project.href ? (
                    <a href={project.href} className="hover:underline underline-offset-4">
                      {project.name}
                    </a>
                  ) : (
                    project.name
                  )}
                </h3>
                <p className="flex-1 text-base text-muted-foreground">{project.description}</p>
                <ul className="flex flex-wrap gap-2" aria-label="Built with">
                  {project.stack.map((item) => (
                    <li key={item}>
                      <Badge size="sm">{item}</Badge>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </main>
  );
}
