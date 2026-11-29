import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

import type { Bookmark } from "@/lib/content";

const DIR = join(process.cwd(), "public", "_img", "icons");

async function fetchImage(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) return undefined;
  return { bytes: Buffer.from(await response.arrayBuffer()), ext: extname(new URL(response.url).pathname) || ".ico" };
}

/** The icon a page declares: `<link rel="icon">` first, `apple-touch-icon` as a fallback. */
function declaredIcon(html: string) {
  const hrefs = { icon: undefined as string | undefined, touch: undefined as string | undefined };
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = tag.match(/\brel=["']?([^"'>]+)/i)?.[1].toLowerCase().split(/\s+/) ?? [];
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (!href) continue;
    if (rel.includes("icon")) hrefs.icon ??= href;
    else if (rel.includes("apple-touch-icon")) hrefs.touch ??= href;
  }
  return hrefs.icon ?? hrefs.touch;
}

/**
 * Downloads a bookmark's icon at build time, so readers never call third-party icon services: its
 * `icon` URL, else the site's /favicon.ico, else the icon its home page declares. Undefined when
 * unavailable; a dead site never fails the build.
 */
export async function bookmarkIcon(bookmark: Bookmark): Promise<string | undefined> {
  const source = bookmark.icon ?? new URL("/favicon.ico", bookmark.url).href;
  // The name comes from the first source tried, so a cache hit needs no network.
  const hash = createHash("sha1").update(source).digest("hex").slice(0, 12);
  const cached = existsSync(DIR) ? readdirSync(DIR).find((file) => file.startsWith(hash)) : undefined;
  if (cached) return `/_img/icons/${cached}`;
  try {
    let found = await fetchImage(source);
    if (!found && !bookmark.icon) {
      // Many sites declare their icon in the page instead of serving /favicon.ico.
      const page = await fetch(bookmark.url, { signal: AbortSignal.timeout(5000) });
      const href = page.ok ? declaredIcon(await page.text()) : undefined;
      if (href) found = await fetchImage(new URL(href, page.url).href);
    }
    if (!found) return undefined;
    mkdirSync(DIR, { recursive: true });
    writeFileSync(join(DIR, `${hash}${found.ext}`), found.bytes);
    return `/_img/icons/${hash}${found.ext}`;
  } catch {
    return undefined; // offline, timeout or blocked: fall back to the initial
  }
}
