import type { Metadata } from "next";

import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

// Placeholder content: replace with your own introduction.
export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">About</h1>
      <div className="prose mt-8 dark:prose-invert">
        <p>Hi, I&apos;m {SITE_NAME}. This site collects the notes I write while learning and researching.</p>
        <p>Notes are written in English or Vietnamese, sometimes both.</p>
      </div>
    </main>
  );
}
