// shortcut: only `import Name from "./file"` (default import of a colocated file); extend if notes need more.
const IMPORT_LINE = /^import\s+([A-Z]\w*)\s+from\s+["'](\.{1,2}\/[^"']+)["'];?\s*$/;

/**
 * Splits colocated imports off the top of an .mdx body. Only the leading block (imports and blank
 * lines) is scanned, so import-looking lines in prose or code fences stay. Removed lines are blanked
 * to keep line numbers in MDX errors.
 */
export function splitLeadingImports(body: string) {
  const lines = body.split("\n");
  const imports: { name: string; specifier: string }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(IMPORT_LINE);
    if (match) {
      imports.push({ name: match[1], specifier: match[2] });
      lines[i] = "";
    } else if (lines[i].trim()) {
      break;
    }
  }
  return { imports, body: lines.join("\n") };
}
