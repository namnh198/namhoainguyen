import { expect, test } from "vitest";

import { cn, navSection, plural, slugify } from "@/lib/utils";

test("cn merges conflicting Tailwind classes", () => {
  expect(cn("px-2", "px-4")).toBe("px-4");
});

test.each([
  [0, "0 notes"],
  [1, "1 note"],
  [2, "2 notes"],
])("plural(%i) is %j", (count, text) => {
  expect(plural(count)).toBe(text);
});

test.each([
  ["/", ""],
  ["/notes", "notes"],
  ["/tags/docker", "notes"],
  ["/series/git", "series"],
  ["/about", "about"],
  ["/notes/docker", "notes"],
  // Static hosts may serve the exported file name; the build rendered the clean path.
  ["/series.html", "series"],
  ["/tags/git.html", "notes"],
  ["/index.html", ""],
])("navSection(%j) is %j", (pathname, section) => {
  expect(navSection(pathname)).toBe(section);
});

test.each([
  ["Docker Basics", "docker-basics"],
  ["Web Dev", "web-dev"],
  ["Ghi chú tiếng Việt", "ghi-chu-tieng-viet"],
  ["Đà Nẵng", "da-nang"],
  ["  C++ & Node.js!  ", "c-node-js"],
  ["AI", "ai"],
])("slugify(%j) is %j", (name, slug) => {
  expect(slugify(name)).toBe(slug);
});
