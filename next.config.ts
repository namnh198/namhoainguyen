import matter from "gray-matter";
import type { NextConfig } from "next";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import { mdxModuleKeys, renderModuleMap } from "./lib/mdx-imports";

/**
 * MDX notes are compiled at render time, where imports cannot be resolved. Collect what every
 * .mdx file under contents/ imports into a module map of literal `import()`s so the bundler includes exactly
 * those modules. Runs when `next dev` / `next build` loads this config.
 */
function generateMdxModules() {
  const root = join(process.cwd(), "contents");
  const notes = existsSync(root)
    ? readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && e.name.endsWith(".mdx"))
    : [];
  const keys = notes.flatMap((e) => {
    const path = join(e.parentPath, e.name);
    return mdxModuleKeys(relative(root, path), matter(readFileSync(path, "utf8")).content);
  });
  const out = join(process.cwd(), "lib", "mdx-modules.generated.ts");
  const source = renderModuleMap(keys);
  if (!existsSync(out) || readFileSync(out, "utf8") !== source) writeFileSync(out, source);
}
generateMdxModules();

const nextConfig: NextConfig = {
  output: "export",
  // Next 16 blocks dev resources (HMR) from other hostnames, so the page never hydrates behind a dev domain.
  allowedDevOrigins: (process.env.ALLOWED_DEV_ORIGINS ?? "").split(",").map((host) => host.trim()).filter(Boolean),
  turbopack: {
    rules: {
      "*.css": {
        // CSS modules (Arc components) skip the loader: `as: "*.css"` would turn them into global CSS with no class map.
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
