import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

import type { Bookmark } from "@/lib/content";

const DIR = join(process.cwd(), "public", "_img", "icons");

/**
 * Downloads a bookmark's icon (its `icon` URL, else the site's /favicon.ico) at build time, so
 * readers never call third-party icon services. Undefined when unavailable; a dead site never fails
 * the build.
 */
export async function bookmarkIcon(bookmark: Bookmark): Promise<string | undefined> {
  const source = bookmark.icon ?? new URL("/favicon.ico", bookmark.url).href;
  const hash = createHash("sha1").update(source).digest("hex").slice(0, 12);
  const name = `${hash}${extname(new URL(source).pathname) || ".ico"}`;
  if (existsSync(join(DIR, name))) return `/_img/icons/${name}`;
  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(5000) });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) return undefined;
    mkdirSync(DIR, { recursive: true });
    writeFileSync(join(DIR, name), Buffer.from(await response.arrayBuffer()));
    return `/_img/icons/${name}`;
  } catch {
    return undefined; // offline, timeout or blocked: fall back to the initial
  }
}
