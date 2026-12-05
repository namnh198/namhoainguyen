This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Opening the dev server on another domain

Next blocks dev resources (HMR) from any hostname other than `localhost`, so behind a local domain (for example lodev's `https://namhoainguyen.test`) the page never hydrates: no hero text, no animation. List your dev hostnames in `.env.local` (git-ignored), hostnames only, no scheme or port, comma separated:

```bash
ALLOWED_DEV_ORIGINS=namhoainguyen.test
```

Restart `next dev` after changing it; Next reloads the env file but not `next.config.ts`.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Search

Search uses [Pagefind](https://pagefind.app), which indexes the static export after `next build`. There is no index in `next dev`, so the search dialog says so. To try search locally:

```bash
pnpm run build     # next build, then pagefind indexes out/
pnpm run preview   # serves out/ with the index at http://localhost:1414
```

## Deploy (Cloudflare Workers)

The site is a static export served by Cloudflare Workers static assets (`wrangler.jsonc`, assets from `out/`).

1. Push the repo to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create → Import a repository → pick the repo.
   - Build command: `pnpm run build`
   - Deploy command: `pnpm exec wrangler deploy`
   - Production branch: `main` (other branches get preview URLs)
3. Worker → Settings → Domains & Routes → Add → Custom domain → `namhoainguyen.com`.
4. Web Analytics: Cloudflare dashboard → Web Analytics → Add a site → copy the token, then add the build variable `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` (Worker → Settings → Build → Variables) and redeploy.

The build needs network access (Google Fonts, bookmark favicons). Node version is pinned in `.node-version`.

## Imports in .mdx notes

`.mdx` notes may import at the top of the file: files next to the note (`import Demo from "./demo"`), app modules (`import { Button } from "@/components/ui/button"`) and installed packages (`import * as Icons from "lucide-react"`). `next.config.ts` collects these into `lib/mdx-modules.generated.ts` when `next dev` or `next build` starts, so restart `next dev` after adding a new import. Imported values work as JSX tags (`<Button>`, `<Icons.Star />`), not inside `{expressions}`.
