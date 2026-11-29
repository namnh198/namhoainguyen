import { expect, test } from "vitest";

import { readingMinutes } from "@/lib/reading-time";

const words = (count: number) => Array.from({ length: count }, () => "word").join(" ");

test.each([
  [0, 1],
  [1, 1],
  [200, 1],
  [201, 2],
  [450, 3],
])("%i words take %i min", (count, minutes) => {
  expect(readingMinutes(words(count))).toBe(minutes);
});

test("fenced code and diagrams are not counted", () => {
  const body = `${words(200)}\n\n\`\`\`bash\n${words(1000)}\n\`\`\`\n\n~~~\n${words(1000)}\n~~~\n\n\`\`\`mermaid\n${words(1000)}\n\`\`\`\n`;

  expect(readingMinutes(body)).toBe(1);
});

test("markdown symbols alone are not words", () => {
  expect(readingMinutes(`## ${words(200)}\n\n- ${words(1)}\n---\n`)).toBe(2);
});

test("Vietnamese words count like any other", () => {
  expect(readingMinutes("Ghi chú về cách cài đặt môi trường cho máy mới. ".repeat(20))).toBe(2);
});
