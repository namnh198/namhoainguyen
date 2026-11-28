import { expect, test } from "vitest";

import { activeHeading } from "@/lib/toc-active";

test("the active heading is the last one scrolled past the reading line", () => {
  // Heading tops relative to the viewport, reading line at 200px.
  expect(activeHeading([300, 900, 1500], 200)).toBe(-1);
  expect(activeHeading([150, 700, 1300], 200)).toBe(0);
  expect(activeHeading([-800, 200, 600], 200)).toBe(1);
  expect(activeHeading([-2000, -1200, -400], 200)).toBe(2);
  expect(activeHeading([], 200)).toBe(-1);
});
