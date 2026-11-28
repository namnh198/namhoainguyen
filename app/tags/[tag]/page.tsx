import { notFound } from "next/navigation";

import { NoteList } from "@/components/note-list";
import { getContent, staticParams } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams(
    "tag",
    getContent().tags.map((tag) => tag.slug),
  );
}

function findTag(slug: string) {
  return getContent().tags.find((tag) => tag.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/tags/[tag]">) {
  const tag = findTag((await params).tag);
  return { title: tag && `#${tag.name}` };
}

export default async function TagPage({ params }: PageProps<"/tags/[tag]">) {
  const tag = findTag((await params).tag);
  if (!tag) notFound();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">#{tag.name}</h1>
      <div className="mt-8">
        <NoteList notes={tag.notes} />
      </div>
    </main>
  );
}
