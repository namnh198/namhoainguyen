import { expect, test } from "vitest";

import robots from "@/app/robots";
import { SITE_URL } from "@/lib/site";

test("every crawler may read the site except the search index files, and the sitemap is listed", () => {
  expect(robots()).toEqual({
    rules: { userAgent: "*", allow: "/", disallow: "/pagefind/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  });
});
