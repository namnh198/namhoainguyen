import type { MetadataRoute } from "next";

import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { pages, series, tags } = getContent();
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    { url: url("/") },
    { url: url("/notes") },
    { url: url("/series") },
    { url: url("/bookmarks") },
    { url: url("/about") },
    ...series.map((s) => ({ url: url(s.url) })),
    ...tags.map((t) => ({ url: url(`/tags/${t.slug}`) })),
    ...pages.map((page) => ({
      url: url(page.url),
      lastModified: page.updated ?? page.date,
      ...(page.alternates.length > 1 && {
        alternates: { languages: Object.fromEntries(page.alternates.map((a) => [a.lang, url(a.url)])) },
      }),
    })),
  ];
}
