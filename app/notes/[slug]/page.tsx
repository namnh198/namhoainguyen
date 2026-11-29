import { NotePage, notePageMetadata, notePageParams } from "@/components/note-page";

export const dynamicParams = false;

export function generateStaticParams() {
  return notePageParams("en");
}

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">) {
  return notePageMetadata("en", (await params).slug);
}

export default async function EnglishNotePage({ params }: PageProps<"/notes/[slug]">) {
  return <NotePage lang="en" slug={(await params).slug} />;
}
