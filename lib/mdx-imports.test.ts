import { expect, test } from "vitest";

import { splitLeadingImports } from "@/lib/mdx-imports";

test("takes default imports of relative files from the top of the body", () => {
  const body = `\nimport Demo from "./demo"\nimport Other from '../other.tsx';\n\n# Title\n`;

  expect(splitLeadingImports(body)).toEqual({
    imports: [
      { name: "Demo", specifier: "./demo" },
      { name: "Other", specifier: "../other.tsx" },
    ],
    body: "\n\n\n\n# Title\n",
  });
});

test("leaves import lines after the first content line alone, e.g. inside code fences", () => {
  const body = 'Text\n\n```ts\nimport Demo from "./demo"\n```\n';

  expect(splitLeadingImports(body)).toEqual({ imports: [], body });
});
