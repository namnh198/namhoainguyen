import { mkdtempSync, readFileSync } from "node:fs";
import { createServer, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test, vi } from "vitest";

import type { Bookmark } from "@/lib/content";

const PNG = Buffer.from("89504e470d0a1a0a", "hex");
let withFavicon: Server;
let withoutFavicon: Server;
let empty: Server;
let origin: string;
let faviconOrigin: string;
let emptyOrigin: string;
let bookmarkIcon: (b: Bookmark) => Promise<string | undefined>;
const cwd = mkdtempSync(join(tmpdir(), "favicons-"));

const listen = async (server: Server) => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
};
const png = (res: ServerResponse) => res.writeHead(200, { "content-type": "image/png" }).end(PNG);
const notFound = (res: ServerResponse) => res.writeHead(404, { "content-type": "text/html" }).end("<p>not found</p>");

beforeAll(async () => {
  // Real local sites, so the tests exercise real fetches instead of a stubbed fetch.
  withFavicon = createServer((req, res) => (req.url === "/favicon.ico" ? png(res) : notFound(res)));
  withoutFavicon = createServer((req, res) => {
    const html = (body: string) => res.writeHead(200, { "content-type": "text/html" }).end(body);
    if (req.url === "/declared/") return html('<link href="/img/icon.png" rel="icon" media="(prefers-color-scheme: light)">');
    if (req.url === "/touch/") return html('<link rel="apple-touch-icon" href="/img/icon.png">');
    if (req.url === "/img/icon.png") return png(res);
    notFound(res);
  });
  empty = createServer((_, res) => notFound(res));
  faviconOrigin = await listen(withFavicon);
  emptyOrigin = await listen(empty);
  origin = await listen(withoutFavicon);
  vi.spyOn(process, "cwd").mockReturnValue(cwd); // icons are cached under <cwd>/public/_img/icons
  ({ bookmarkIcon } = await import("@/lib/favicons"));
});

afterAll(() => {
  withFavicon.close();
  withoutFavicon.close();
  empty.close();
});

const bookmark = (path: string, site = origin): Bookmark => ({ name: "Site", url: `${site}${path}`, type: "tool", tags: [] });
const stored = (url: string) => readFileSync(join(cwd, "public", url));

test("uses /favicon.ico when the site serves one", async () => {
  const url = await bookmarkIcon(bookmark("/", faviconOrigin));

  expect(url).toMatch(/^\/_img\/icons\/\w+\.ico$/);
  expect(stored(url!)).toEqual(PNG);
});

test("reads the icon declared in the page when /favicon.ico does not exist", async () => {
  const url = await bookmarkIcon(bookmark("/declared/"));

  expect(url).toMatch(/^\/_img\/icons\/\w+\.png$/);
  expect(stored(url!)).toEqual(PNG);
});

test("falls back to the apple-touch-icon when the page declares no other icon", async () => {
  const url = await bookmarkIcon(bookmark("/touch/"));

  expect(url).toMatch(/\.png$/);
});

test("returns undefined, without throwing, when the site has no icon at all", async () => {
  expect(await bookmarkIcon(bookmark("/", emptyOrigin))).toBeUndefined();
});

test("an explicit icon that fails is not replaced by a guess from the page", async () => {
  const explicit = { ...bookmark("/declared/"), icon: `${origin}/missing.png` };

  expect(await bookmarkIcon(explicit)).toBeUndefined();
});

test("a second call is served from the cache without fetching again", async () => {
  const first = await bookmarkIcon(bookmark("/declared/"));
  withoutFavicon.close();

  expect(await bookmarkIcon(bookmark("/declared/"))).toBe(first);
});
