import { getContent, modifiedAt } from "@/lib/content";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const escape = (text: string) =>
  text.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

/** One feed for both languages: every visible language version is an item. */
export function GET() {
  const items = getContent()
    .pages.toSorted((a, b) => modifiedAt(b) - modifiedAt(a))
    .map((page) => {
      const link = `${SITE_URL}${page.url}`;
      return `    <item>
      <title>${escape(page.draft ? `[Draft] ${page.title}` : page.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${page.date.toUTCString()}</pubDate>
      <dc:language>${page.lang}</dc:language>${page.description ? `\n      <description>${escape(page.description)}</description>` : ""}
    </item>`;
    });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${escape(SITE_DESCRIPTION)}</description>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
