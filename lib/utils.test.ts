import { expect, test } from "vitest";

import { cn, formatDate, isSearchShortcut, navSection, plural, slugify } from "@/lib/utils";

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

test.each([
  ["2026-11-26", "Nov 26, 2026"],
  ["2026-01-05", "Jan 5, 2026"],
  // Dates are authored as bare UTC days; a late UTC time must not roll over in a local time zone.
  ["2026-11-26T23:30:00Z", "Nov 26, 2026"],
])("formatDate(%j) is %j", (iso, text) => {
  expect(formatDate(new Date(iso))).toBe(text);
});

test.each([
  [{ key: "k", metaKey: true, ctrlKey: false }, true],
  [{ key: "K", metaKey: false, ctrlKey: true }, true],
  [{ key: "k", metaKey: false, ctrlKey: false }, false],
  [{ key: "j", metaKey: true, ctrlKey: false }, false],
])("isSearchShortcut(%j) is %j", (event, expected) => {
  expect(isSearchShortcut(event)).toBe(expected);
});
