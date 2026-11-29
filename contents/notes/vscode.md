---
title: "VSCode"
description: "VS Code settings I use: excluded files, font ligatures, search shortcuts, extensions and Laragon autocomplete paths."
date: 2026-08-22
slug: vscode
tags: ["Linux", "MacOS", "Skills", "Tools"]
publish: true
draft: true
---

## File to exclude list

```json
"files.excludes": {
 "**/.git": true,
 "**/.svn": true,
 "**/node_modules": true,
 "**/.next": true,
 "**/dist": true,
 "**/.astro": true,
 "**/.obsidian": true,
 "**/build": true
}
```

## Enable font ligatures: type `>` + `=`  → `>=`

1. Download font that support font ligatures (`JetBrains Mono`, `Fira Code` )
2. Extract and install the font
3. Configuration VSCode

    ```json
    {
      "editor.fontFamily": "JetBrains Mono",
      "terminal.integrated.fontFamily": "JetBrains Mono", // Change font terminal
      "chat.editor.fontFamily": "JetBrains Mono", // Change font chat
      "editor.fontLigatures": true // enabled font ligatures
    }
    ```


## Search results

- Keyboard shortcut: Global `cmd + 3` , Editor `cmd + 4`
- Exclude file or folders on search result:

    ```json
    {
      "search.exclude": {
        "**/node_modules": true,
        "**/bower_components": true,
        "**/*.code-search": true,
        "**/_site": true,
        "**/.next": true,
        "**/var/log": true
      }
    }
    ```


## List extensions

- List extensions installed

    ```bash
    code --list-extensions | xargs -L 1 echo code --install-extension
    ```


## Add extra path to autocomplete (Laragon)

```bash
{
  "php.validate.executablePath": "C:\\laragon\\bin\\php\\php.exe",
  "terminal.integrated.shell.windows": "C:\\laragon\\bin\\cmder\\cmder.bat"
}
```
