# namhoainguyen.com

Personal notes site, built as a static export with Next.js 16 (Turbopack), React 19, Tailwind CSS 4 and MDX. Notes are Markdown or MDX files under `contents/`, search is Pagefind, and the site is served by Cloudflare Workers static assets.

## Requirements

- Node 26.15.1 (see `.node-version`).
- pnpm 12.x (enforced by `devEngines.packageManager` in `package.json`; npm and other majors are rejected).
- Network access for the build: Google Fonts and bookmark favicons are fetched at build time.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | `next dev`. No search index here. |
| `pnpm run build` | `next build`, then `pagefind --site out` indexes the static site in `out/`. |
| `pnpm run preview` | `wrangler dev`, serving `out/` locally. Run a build first. |
| `pnpm run deploy` | `wrangler deploy`. See Deploy. |
| `pnpm lint` | ESLint. |
| `pnpm test` | Vitest, one run. |
| `pnpm exec tsc --noEmit` | Type check. Run `pnpm dev` or `pnpm run build` first to generate Next types. |

Do not use `pnpm start`: `next start` throws for `output: "export"`. Use `pnpm run preview`.

Opening the dev server on another hostname (a local dev domain or reverse proxy) leaves the page unhydrated: no hero text, no animation. Set `ALLOWED_DEV_ORIGINS` (see Environment variables), then restart `next dev`.

## Writing notes

Files, anywhere under `contents/notes/`:

- `my-note.md`: a single Markdown file.
- `my-note/my-note.mdx`: MDX, for components and imports. Keep images and helper files in the same folder.
- `my-note.vi.md` next to `my-note.md`: the Vietnamese version, served at `/vi/notes/<slug>`. Or set `lang: vi` in the frontmatter.
- Series: `contents/series/<name>/index.md` (`title`, optional `description`) plus steps named `01-step.md`, `02-step.md`. Translations of a step share its number.

Frontmatter:

| Field | Notes |
| --- | --- |
| `title`, `date` | Required. `date` as `YYYY-MM-DD`. |
| `updated` | Optional, not before `date`. The list sorts by `updated`, else `date`. |
| `description` | Optional. |
| `slug` | Optional. Lowercase letters, digits and dashes. Defaults to the file name. |
| `lang` | `en` (default) or `vi`. |
| `tags` | List. |
| `publish` | Default `false`. Production builds show only `publish: true`. `next dev` shows everything. |
| `draft` | Adds a "Draft / not yet verified" badge. |
| `pinned` | Lists the note first. |

Supported syntax:

- GitHub Markdown: tables, task lists, strikethrough, footnotes.
- Math: `$E = mc^2$` and `$$ ... $$` (KaTeX).
- Mermaid: a `mermaid` code fence, drawn in the browser.
- Code: fenced blocks, highlighted with Shiki. `title="file.ts"` after the language sets a title.
- Obsidian syntax: `[[slug]]`, `[[slug|alias]]`, `[[slug#Heading]]`, `![[image.png|300]]` and callouts (`> [!tip] Title`). A broken wikilink is red in dev, plain text in production, and reported at build.
- Images: `![alt](./image.png)`, relative to the note folder or its `attachments/` folder. The build writes AVIF and WebP copies to `public/_img/`.
- Plain `.md` also accepts HTML such as `<kbd>` and `<details>`. Unknown tags print a warning at build.

MDX only, no import needed:

- `<CodeTabs>` wraps fenced blocks. Each block's `title` is its tab label.
- `<CodeDiff lang="ts" title="next.config.ts" code={...} />`: `code` is a template string whose lines start with `+`, `-` or a space.
- `<ComponentPreview src="./counter.tsx" title="counter.tsx" />` renders a component file from the note folder.

Imports go at the top of the `.mdx` file, before any content:

- A file next to the note (default import):

  ```mdx
  import Demo from "./demo"

  <Demo />
  ```

- An app module via the `@/` alias (named import):

  ```mdx
  import { Button } from "@/components/ui/button"

  <Button size="sm">Save</Button>
  ```

- An installed package (namespace import):

  ```mdx
  import * as Icons from "lucide-react"

  <Icons.Star />
  ```

- A file used only through `<ComponentPreview src="./counter.tsx" />` needs no import line.

Notes:

- Restart `next dev` after adding an import. `next.config.ts` writes `lib/mdx-modules.generated.ts` when `next dev` or `next build` starts. Do not edit that file.
- Imported values work as JSX tags, not inside `{expressions}`.
- Supported: default, named, aliased (`{ CardTitle as Title }`), namespace (`* as`), default with named (`import X, { y }`) and multi-line braces. Not supported: side-effect imports (`import "./x.css"`), `import type`, and imports below the first content line, which are not collected.

## Search

Search uses [Pagefind](https://pagefind.app). It indexes `out/` during `pnpm run build`, so the index exists only in a build. Open search with Cmd+K or Ctrl+K.

```bash
pnpm run build
pnpm run preview   # wrangler dev, default port 8787
```

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `ALLOWED_DEV_ORIGINS` | `next dev` | Comma-separated hostnames allowed to load dev resources, for example `namhoainguyen.test`. Hostnames only, no scheme or port. Put it in `.env.local` (git-ignored). Restart `next dev` after changing it. |
| `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` | build | Optional Cloudflare Web Analytics token. Without it no analytics script is rendered. It is inlined at build time, so rebuild after changing it. |

## Deploy

Cloudflare Workers with static assets. `wrangler.jsonc` serves `out/`, turns off `workers_dev` and keeps preview URLs on.

1. Push the repo to GitHub.
2. Cloudflare dashboard: Workers & Pages, Create, Import a repository.
   - Build command: `pnpm run build`
   - Deploy command: `pnpm exec wrangler deploy`
   - Production branch: `main`. Other branches get preview URLs.
3. Worker, Settings, Domains & Routes, Add custom domain: `namhoainguyen.com`.
4. Optional analytics: create a Web Analytics site, add the token as the build variable `NEXT_PUBLIC_CF_ANALYTICS_TOKEN`, then redeploy.

## Project layout

- `app/`: routes. Home, `notes/[slug]`, `vi/notes/[slug]`, `series`, `tags`, `bookmarks`, `about`, plus `rss.xml`, `sitemap.ts` and `robots.ts`.
- `contents/`: all site content: `notes/`, `series/`, `about.yaml`, `bookmarks.yaml`.
- `components/`: `ui/` (shadcn-style), `arc/` (Arc components, tokens in `foundation.css`), and note and site components.
- `lib/`: content loading, the Markdown and MDX pipeline (`markdown.tsx`, `remark-obsidian.ts`, `rehype-*.ts`) and `*.test.ts` files. `mdx-modules.generated.ts` is generated; do not edit it.
- `public/`: static files. `public/_img/` is generated and git-ignored.
- Config: `next.config.ts`, `wrangler.jsonc`, `vitest.config.ts`, `eslint.config.mjs`, `pnpm-workspace.yaml`.

## Testing and checks

- `pnpm lint`: ESLint with the Next.js rules.
- `pnpm test`: Vitest. Tests sit next to the code in `lib/`. Run them after changing content parsing or the Markdown plugins.
- `pnpm exec tsc --noEmit`: type check. Needs a prior `pnpm dev` or `pnpm run build` for the generated Next types.
