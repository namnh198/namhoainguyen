---
title: "Bash (Unix Shell)"
description: "Bash quick notes: hotkeys, chaining commands, writing shell scripts with arguments and flags, and searching with grep and sed."
date: 2024-08-20
updated: 2026-12-06
slug: bash
tags: ["Linux", "MacOS"]
publish: true
---

Bash commands are mainly supported on MacOS, Linux. On Windows, you can use WSL, it's easy to setup and can use
full-featured.

**Note:** Terminal ZSH. Since macOS Catalina, zsh is the default shell. `/bin/bash` on macOS is an old 3.2 build (check with `bash --version`), so install a newer bash with Homebrew if you need one, and use `#!/usr/bin/env bash` in scripts.

## Tools

- Apps: We have many applications such as cmder (Windows), iTerm2 (MacOS),... For me only, I usually use WezTerm on MacOS
  and Linux
- Online: [repl.it](https://repl.it/languages/bash)

## Hotkeys

- `Ctrl` + `C`: interrupt current tasks
- `Ctrl` + `L`: clear the screen
- `Tab`: Autocomplete the commands / directories / file names / ...
- `Ctrl` + `Shift` + `V`: pastes from clipboard (on macOS: `Cmd` + `V`).
- For a long list: `Enter` to continue read, `q` to quit
- `Ctrl` + `A`: Move cursor to beginning of the line

## Multiple commands

```bash
# run at once
command_1 && command_2

# run command_2 only if command_1 fails
command_1 || command_2
```

## `.sh` file

> [!note+] `#!/bin/bash` tells the system to run the script with `bash`. There are also `zsh`, `sh`, `fish`,...

> [!note]
>
> ```shell title="file.sh"
> #!/bin/sh
> # using script: file.sh
> echo 'some info'
> command_1
> command_2
> ```

> [!note]
>
> ```bash title="file.sh"
> # using script: file.sh
> # with arguments
> file1=$1
> wc "$file1" # word count
>
> # multiple input args
> for FILE1 in "$@"; do
>  wc "$FILE1"
> done
> ```

> [!note]
>
> ```shell
> NAME="default" # default value! DON'T HAVE SPACE!!!
> # with flags
> while getopts n:f: option; do
>  case "${option}"
>   in
>    n) NAME=${OPTARG};;
>    f) FILE=${OPTARG};;
>  esac
> done
> ```

## Search/grep/sed

> [!note]
>
> ```shell
> # all files / folders containing 'abc'
> ls | grep -i abc
> ```

> [!note]
>
> ```shell
> # find command lines containing 'abc'
> dpkg -l | grep -i abc
> ```

> [!note]
>
> ```shell
> # search and extract a part of result
> pip show numpy
> # Location: /usr/lib/python3/dist-packages
> pip show numpy | sed -n 's/Location: //p'
> # /usr/lib/python3/dist-packages
> ```

## macOS vs Linux

Most commands work the same, but these are GNU (Linux) vs BSD (macOS) differences:

- `sed -i` on macOS needs a backup suffix, even an empty one: `sed -i '' 's/abc/xyz/' file.txt`. GNU sed on Linux: `sed -i 's/abc/xyz/' file.txt`.
- `grep -P` (Perl regex) is GNU only. macOS `grep` is BSD; `brew install grep` gives `ggrep`.
- `ls --color=auto` is GNU. On macOS use `ls -G`.
- `dpkg -l` is Debian/Ubuntu only. On macOS, search Homebrew packages with `brew list | grep -i abc`.
