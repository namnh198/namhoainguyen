---
title: "Hyva Theme Magento"
description: "Installing and customizing the Hyva theme on Magento 2: license setup, config fixes, and a child theme built with TailwindCSS."
date: 2024-12-08
updated: 2026-12-06
slug: hyva-magento
tags: ["Magento", "Web Dev"]
publish: true
draft: true
---

## Installation

Hyvä is free to use, but its packages come from a private Packagist repo. Register at hyva.io to get a free Packagist key, then add the repo to `composer.json`. Requires Magento 2.4.7-p1 or later (the docs also list older patch levels such as 2.4.6-p7) and PHP 8.1 to 8.4.

```shell
composer config --auth http-basic.hyva-themes.repo.packagist.com token yourLicenseAuthenticationKey
composer config repositories.private-packagist composer https://hyva-themes.repo.packagist.com/yourProjectName/
```

Then, install the theme package and its dependencies

```shell
# install hyva-theme
composer require hyva-themes/magento2-default-theme

# setup magento
bin/magento setup:upgrade
```

Switch current theme to `hyva/default` theme: `Content -> Design -> Configuration`. Set it on the Website scope too, or storefront issues can occur.

In `developer` mode, the static content will be automatically generate, but in `production` mode, running
`bin/magento setup:static-content:deploy` is required.

### Troubleshooting

> [!bug] Hyva theme does not support old Magento Captcha. Please disable the default Magento Captcha form to work:

```shell
bin/magento config:set customer/captcha/enable 0
```

> [!bug] Hyva theme does not support built-in minification and bundling

Because Hyva theme has another command to minify `CSS` and `JS`. If you enabled built-in minification and bundling `HTML`,
`CSS`, `JS` maybe cause unwanted effects

```shell
bin/magento config:set dev/template/minify_html 0
bin/magento config:set dev/js/merge_files 0
bin/magento config:set dev/js/enable_js_bundling 0
bin/magento config:set dev/js/minify_files 0
bin/magento config:set dev/js/move_script_to_bottom 0
bin/magento config:set dev/css/merge_css_files 0
bin/magento config:set dev/css/minify_files 0
```

> [!warning] Hyva theme makes use of the Magento GraphQL API. Ensure required GraphQL modules are enabled

By default all Magento GraphQL modules are enabled. However, often unused GraphQL modules are disabled in Magento Stores
using Luma theme.

## Building your theme

The first step is to create a child theme that will contain all your customization. Set the parent theme to
`Hyva/default`

```bash
app/design/frontend/YourCompany/
├── default/
│   ├── registration.php
│   ├── theme.xml
│   ├── composer.json
```

Next, copy the `web` directory with all files from the parent theme `vendor/hyva-themes/magento2-default-theme/web/` to
your own child theme `app/design/frontend/YourCompany/default/web/`

## TailwindCSS

> [!note] Hyvä 1.4.0 and newer use Tailwind v4, where the config lives in CSS. The v3 config and `@tailwind` directives below are for Hyvä before 1.4.

```js title="web/tailwind/tailwind.config.js"
module.exports = {
  ...
  // keep the original settings from tailwind.config.js
  // only add the path below to the purge > content settings
  ...
  content: [
    // this theme's phtml and layout XML files
    '../../**/*.phtml',
    '../../*/layout/*.xml',
    '../../*/page_layout/override/base/*.xml',
    // parent theme in Vendor (if this is a child-theme)
    //'../../../../../../../vendor/hyva-themes/magento2-default-theme/**/*.phtml',
    //'../../../../../../../vendor/hyva-themes/magento2-default-theme/*/layout/*.xml',
    //'../../../../../../../vendor/hyva-themes/magento2-default-theme/*/page_layout/override/base/*.xml',
    // app/code phtml files (if need tailwind classes from app/code modules)
    //'../../../../../../../app/code/**/*.phtml',
  ]
}
...
```

Once you make a change to your theme, be aware that you have to regenerate your theme's `style.css` file.

```css title="style.css"
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Generating CSS

```shell
cd /path/to/project/app/design/frontend/YourCompany/default/web/tailwind/

# for production
npm run build

# for development
npm run watch
```

Hyvä 1.4.0 removed `build-prod`, and it needs Node.js 20 or newer. Output goes to the theme's `web/css/` directory.

Please read [[tailwind-related]] for more information about TailwindCSS

### CSS Structure

The source CSS files are located in the directory `web/tailwind`

```bash
./web/tailwind
├── components
└── theme
    └── components
        └── style
```

- The `components` directory is for reusable elements such as `button`, `input`, `slides`
- The `theme/components` directory is intended for larger components or pages, such as categories page, products page,
  account pages, etc
