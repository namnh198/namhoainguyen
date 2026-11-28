import { expect, test } from "vitest";

import { mdxModuleKeys, moduleKey, renderModuleMap, splitLeadingImports } from "@/lib/mdx-imports";

test("parses default, named, aliased, namespace and multi-line imports from the top of the body", () => {
  const body = [
    "",
    'import Demo from "./demo"',
    "import Card, { CardTitle as Title } from '@/components/ui/card';",
    'import * as Icons from "lucide-react"',
    "import {",
    "  Button,",
    "  buttonVariants,",
    '} from "@/components/ui/button"',
    "",
    "# Title",
    "",
  ].join("\n");

  const { imports, body: rest } = splitLeadingImports(body);
  expect(imports).toEqual([
    { specifier: "./demo", bindings: [{ local: "Demo", imported: "default" }] },
    {
      specifier: "@/components/ui/card",
      bindings: [
        { local: "Card", imported: "default" },
        { local: "Title", imported: "CardTitle" },
      ],
    },
    { specifier: "lucide-react", bindings: [{ local: "Icons", imported: "*" }] },
    {
      specifier: "@/components/ui/button",
      bindings: [
        { local: "Button", imported: "Button" },
        { local: "buttonVariants", imported: "buttonVariants" },
      ],
    },
  ]);
  // Removed lines are blanked, so MDX error line numbers still match the file.
  expect(rest.split("\n")).toHaveLength(body.split("\n").length);
  expect(rest.trim()).toBe("# Title");
});

test("leaves import lines after the first content line alone, e.g. inside code fences", () => {
  const body = 'Text\n\n```ts\nimport Demo from "./demo"\n```\n';

  expect(splitLeadingImports(body)).toEqual({ imports: [], body });
});

test("module keys: relative specifiers resolve next to the note, others pass through", () => {
  expect(moduleKey("notes/a/b.mdx", "./demo.tsx")).toBe("@/contents/notes/a/demo");
  expect(moduleKey("notes/a/b.mdx", "../shared/x")).toBe("@/contents/notes/shared/x");
  expect(moduleKey("notes/a/b.mdx", "@/components/ui/button")).toBe("@/components/ui/button");
  expect(moduleKey("notes/a/b.mdx", "lucide-react")).toBe("lucide-react");
});

test("an .mdx body needs its imports and ComponentPreview sources in the module map", () => {
  const body = 'import { Button } from "@/components/ui/button"\n\n<ComponentPreview src="./counter.tsx" title="x" />\n';

  expect(mdxModuleKeys("notes/p/p.mdx", body)).toEqual(["@/components/ui/button", "@/contents/notes/p/counter"]);
});

test("the module map is sorted source with one literal import per key", () => {
  expect(renderModuleMap(["lucide-react", "@/components/ui/button", "lucide-react"])).toContain(
    '  "@/components/ui/button": () => import("@/components/ui/button"),\n  "lucide-react": () => import("lucide-react"),\n',
  );
});
