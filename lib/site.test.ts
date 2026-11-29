import { expect, test } from "vitest";

import { pageAlternates } from "@/lib/site";

test("a page names its own canonical path and keeps the RSS link the layout would otherwise lose", () => {
  expect(pageAlternates("/about")).toEqual({ canonical: "/about", types: { "application/rss+xml": "/rss.xml" } });
});
