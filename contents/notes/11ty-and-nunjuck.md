---
title: "11ty and Nunjucks"
description: "Notes on 11ty: starting from a template, deploying on Netlify without rebuilding on every push, and styling with Sass, PostCSS and Tailwind."
date: 2023-11-18
updated: 2026-12-06
slug: 11ty-and-nunjuck
publish: true
tags: ["SSG", "Web Dev"]
---

> [!warning] This is not a tutorial to create an 11ty website, this's a note! You can find some very new and
> useful techniques on this note alongside [the official documentation](https://www.11ty.dev/docs/).

## Installation

- First, install Node.js 18 or higher (Eleventy 3.x requires it, even-numbered releases recommended).
- Using [this starter template](https://github.com/11ty/eleventy-base-blog) or [Google's high performance starter theme](https://github.com/google/eleventy-high-performance-blog) (recommended).
  You should follow the installation steps given in the theme you choose

## Setting & Deploy with Netlify

Sometimes, 11ty takes too much time to build (especially on the task of optimizing images). You shouldn’t use branch
`main` to build your site because every time you make a push to `main` branch, Netlify will rebuild & deploy it. You
should create a new branch based on `main` branch. It is called `netlify`

- **Idea 1 - manually build but should not use many times** On Netlify, go to **Project configuration → Developer settings → Continuous deployment → Build settings**
  - **Build settings:**
    - Build command: `npm run build` (depends on your site)
    - Published directory: `_site` (depends on your site)
    - Builds: **Active builds**
  - **Deploys contexts:**
    - Production branch: **netlify** (the same as the your created branch)
    - Deploy preview: **Don’t deploy pull request**
    - Brand deploys: **Deploys only the production branch**
- **Idea 2 - Build locally and push `_site` only** Remember that Netlify's Free plan is credit-based now (300 credits per month), not build minutes. Each production deploy uses credits, so check the billing docs before relying on the numbers.

## Templating

### SCSS to CSS

- If you use [Dart Sass](https://sass-lang.com/) (`sass`). node-sass is end of life, so don't use it.

```bash
# folder structure
|- css
|  |- main.scss
|  |- components
|  |  |- ..
```

```scss title="main.scss"
@use "../components/navbar";
```

```json title="package.json"
{
  "scripts": {
    "css-build": "sass css/main.scss css/main.css"
  }
}
```

```html title="index.html"
<head>
  ...
  <link rel="stylesheet" href="css/main.css" />
  ...
</head>
```

- If you use [rollup](https://rollupjs.org/guide/en/)

```bash
# folder structure
|- css
|  |- main.scss
|  |- components
|  |  |- ..
```

```scss title="main.scss"
@use "./components/font"; // without extension, @import is deprecated in Dart Sass
```

```json title="package.json"
{
  "scripts": {
    "js-build": "rollup -c rollup.config.js"
  }
}
```

```jsx title="rollup.config.js"
import scss from "rollup-plugin-scss";

export default [
  {
    // plugin 1
  },
  {
    input: "css/main_input.js", // where the input file containing import of main.scss
    output: {
      file: "css/main.js", // intermediate file which can be translated to css/main.css
      format: "esm", // still not know
    },
    plugins: [
      scss(), // there are other configs
    ],
  },
];
```

```html title="index.html"
<!-- in <head> -->
<link rel="stylesheet" href="css/main.css" />
```

### Using postcss

```bash
# Install it and its plugin first
npm install autoprefixer postcss postcss-cli
```

```js
// Create postcss.config.js on the same folder as package.json
module.exports = {
  plugins: [require("autoprefixer")],
};
```

```json
// npm command in package.json
"css:prefix": "postcss src/css/main.css --use autoprefixer --replace true"
```

```bash
# Watch (cannot use with `--replace`)
postcss --watch main.css -o main_.css --use autoprefixer
```

### Nunjucks inside css

```html
<style>
  .bg {
    background-image: url({{ bg-image }});
  }
</style>

<!-- or -->
<div style="background-image: url({{ bg-image }});"></div>
```

### Bootstrap + 11ty

👉 [Bootstrap's homepage](https://getbootstrap.com/)

👉 [How to Isolate Bootstrap CSS to Avoid Conflicts (using LESS)](https://formden.com/blog/isolate-bootstrap)

### TailwindCSS

Tailwind v4 needs no `tailwind.config.js` or `postcss.config.js` by default. The CLI is enough.

```bash
npm install -D tailwindcss @tailwindcss/cli
```

```css title="css/tailwind.css"
@import "tailwindcss";

/* where the templates live, relative to this file */
@source "../src";
```

```html title="index.html" ins={2}
<head>
 <link rel="stylesheet" href="{{ '/css/tailwind.css' | url }}">
</head>
```

```json title="package.json"

"scripts": {
 "dev:css": "npx @tailwindcss/cli -i css/tailwind.css -o _site/css/tailwind.css --watch",
 "build:css": "npx @tailwindcss/cli -i css/tailwind.css -o _site/css/tailwind.css"
}
```

> [!note] The old v3 steps (`tailwindcss init`, `@tailwind base`, `content: [...]` in `tailwind.config.js`, the `--postcss` flag) do not apply to v4.
