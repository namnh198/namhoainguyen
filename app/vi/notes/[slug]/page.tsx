import { NotePage, notePageMetadata, notePageParams } from "@/components/note-page";

export const dynamicParams = false;

export function generateStaticParams() {
  return notePageParams("vi");
}

export async function generateMetadata({ params }: PageProps<"/vi/notes/[slug]">) {
  return notePageMetadata("vi", (await params).slug);
}

export default async function VietnameseNotePage({ params }: PageProps<"/vi/notes/[slug]">) {
  return <NotePage lang="vi" slug={(await params).slug} />;
}
