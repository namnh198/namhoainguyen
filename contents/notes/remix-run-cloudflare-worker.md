---
title: "Remix.run + Cloudflare Worker"
description: "Running a React Router (ex-Remix) app on Cloudflare Workers with wrangler, a KV cache, and lazy-loaded images."
date: 2025-01-03
updated: 2026-12-06
slug: remix-cloudflare-worker
publish: true
tags: ["React-Js", "Tools", "Web Dev"]
---

> [!warning] Remix v2 is end of life. This note now targets React Router v8 (framework mode) with the Cloudflare Vite plugin, released 2026-06-17. Remix v2 became React Router v7, and Remix 3 is a separate beta. The `@remix-run/*` imports from the old version are replaced below.

## References

- [Cloudflare Worker](https://developers.cloudflare.com/workers/)
- [React Router docs](https://reactrouter.com/)
- [React Router v8 announcement](https://remix.run/blog/react-router-v8)
- [Cloudflare Worker - React Router](https://developers.cloudflare.com/workers/framework-guides/web-apps/react-router/)

## Create Project Cloudflare Worker + React Router

```shell
npm create cloudflare@latest -- my-react-router-app --framework=react-router
```

## wrangler.jsonc

Cloudflare recommends `wrangler.jsonc` for new projects. The scaffold's `main` is `./workers/app.ts`, and the Vite plugin handles the static assets.

```jsonc title="wrangler.jsonc"
{
  "name": "your-project",
  // yyyy-mm-dd. From 2026-08-04 on, nodejs_compat is on by default, so no compatibility_flags needed.
  "compatibility_date": "2026-12-06",
  "main": "./workers/app.ts",

  // enabled log
  "observability": { "enabled": true },

  // defined variables
  "vars": {
    "GITHUB_REPO": "namnh198/SecondBrain",
    "CACHE_EXPIRED": 14400,
    "DOMAIN": "namhoainguyen.com",
  },
}
```

**P/S:** Secret environments go in `.dev.vars` next to the config file. Do not commit it, and add `.dev.vars*` to `.gitignore`.

## KV Namespace

### Create KV Namespace

```shell
npx wrangler kv namespace create cache
```

### Defined KV on `wrangler.jsonc`

```jsonc title="wrangler.jsonc"
{
  "kv_namespaces": [
    {
      "binding": "cache",
      "id": "kv_namespace_id", // from the create output
    },
  ],
}
```

### How to use

Bindings come from `context.cloudflare.env`, not `context.cf.env` (that was the Remix v2 Cloudflare context).

```tsx showLineNumbers title=app/routes/_index.tsx
import type { Route } from "./+types/_index";
import { useLoaderData } from "react-router";

export const loader = async ({ context }: Route.LoaderArgs) => {
  const cacheKey = "test-cached";

  // get cached by cacheKey
  const cache = await context.cloudflare.env.cache.get(cacheKey);
  if (cache) return JSON.parse(cache); // if cache exists return JSON cache
  const data = { name: "Nam Hoai Nguyen", text: "Hello World" };
  await context.cloudflare.env.cache.put(cacheKey, JSON.stringify(data), {
    expirationTtl: 86400,
  }); // expired cached
  return data;
};

export default function Index() {
  const data = useLoaderData<typeof loader>();
  return (
    <ul>
      <li>{data.name}</li>
      <li>{data.text}</li>
    </ul>
  );
}
```

## LazyImages

### Install `@unpic/react`

```shell
npm install @unpic/react
```

### Create LazyImage Components

```tsx showLineNumbers title=app/components/lazy-image.tsx
import { useState, useEffect } from "react";
import {
  type ImageProps as UnpicImageProps,
  Image as UnpicImage,
} from "@unpic/react";
import { cn } from "~/lib/utils"; // shadcn helper; "~" is app/ in the React Router template

export type ImageProps = UnpicImageProps & {
  isLoader?: boolean;
};

export default function LazyImage(props: ImageProps) {
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    if (!props.isLoader) return;

    if (props.src) {
      const img = new Image();
      img.src = props.src;
      img.onload = () => {
        setLoaded(true);
      };
    }
  }, [props.src]);

  if (!loaded) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center animate-spin",
          props.className,
        )}
        style={{ width: props.width || "auto", height: props.height || "auto" }}
      >
        <span>Loading...</span>
      </span>
    );
  }

  return <UnpicImage {...props} />;
}
```

## Dev and deploy

```shell
npm run dev      # local dev with the Cloudflare Vite plugin
npm run deploy   # deploys the Worker
```
