import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";

import type { Note } from "@/lib/content";

export async function NoteBody({ note }: { note: Note }) {
  const { default: Content } = await evaluate(note.body, {
    ...runtime,
    // Plain .md is parsed as Markdown, so stray `<` or `{` in prose never break the build.
    format: note.file.endsWith(".mdx") ? "mdx" : "md",
  });
  return <Content />;
}
