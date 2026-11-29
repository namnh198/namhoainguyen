---
title: "Tailwind & Related Things"
description: "Tailwind CSS notes: best practices, v4 changes like @theme, @source and @plugin, and group-hover with a prefix."
date: 2026-08-22
slug: tailwind-related
tags: ["Web Dev"]
publish: true
draft: true
---

## Best practices

- Don’t use **`@apply`** just to make things look “cleaner”. Otherwise you are basically just writing CSS again and throwing away all of the workflow and maintainability advantages Tailwind gives you.  ← [sources](https://tailwindcss.com/docs/reusing-styles#avoiding-premature-abstraction)
- [Playground with TailwindCSS](https://arc.net/l/quote/abkcocyk)

## TailwindCSS V4

- [Default theme variable reference](https://tailwindcss.com/docs/theme#default-theme-variable-reference)
- [**All directives**](https://tailwindcss.com/docs/functions-and-directives#directives) such as**`@theme`**, **`@source`**, **`@plugin`**
- Define custom font weight
    - Old in `tailwind.config.ts`

        ```tsx
        theme {
         extend: {
          fontWeight: {
           inherit: 'inherit'
          }
         }
        }
        ```

    - New in `global.css`

        ```css
        @theme {
         --font-weight-inherit: 'inherit'
        }
        ```

- Alternative to **`content`** in old config -> **`@source`**
- Imports Plugins

    ```css
    @plugin 'tailwindcss-animate';
    @plugin '@tailwindcss/typography';
    ```

- Use **`@utilities`** instead of **`@layer utilities`**

    ```css
    /* Old V3 */
    @layer utilities {
     .custom-class {...}
     .another {
      @apply hover:custom-class; // <- error in v4, undefined custom-class
     }
    }

    /* New V4 */
    @utility custom-class {...}
    .another {
     @apply hover:custom-class;
    }
    ```


## `group-hover` with `prefix`

- **Option 1**

    ```html
    <div class="tw-group">
      <div class="group-hover:tw-bg-slate-500"></div>
    </div>
    ```

- **Option 2**

    ```html
    <div class="group/tw">
      <div class="group-hover/tw:bg-slate-500"></div>
    </div>
    ```


## `.not` in tailwindcss

**Example:** Don’t apply **`:hover`** effect on the **`:disabled`** button

```css
[&:not(:disabled)]:hover:tw-bg-gray-500
```

## Color preview doesn’t show in VSCode

```tsx
{
 theme: {
  extend: {
   colors: {
    'custom': 'var(--custom-color)', // not show
    'hello': '#000', // show
   }
  }
 }
}
```
