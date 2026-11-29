---
title: "Git"
description: "Git quick reference: setup, branches, merge and conflicts, squash, tags, undoing changes, submodules and troubleshooting."
date: 2026-08-21
slug: git
tags: ["Git", "Skills", "Tools"]
publish: true
---

Quick references for basic tasks with git. For simpler tasks, consider using a Git GUI client (see below) for a visual interface. However, you have to pay to use all useful features.

## Installation & Tools

- Download and install (to use command lines): [git's homepage](https://git-scm.com/downloads).
- Git client tools: [Github Desktop](https://desktop.github.com/) (Windows and MacOS, [Linux](https://github.com/shiftkey/desktop/releases/)), [GitKraken](https://www.gitkraken.com/download) (Windows, Linux, MacOS).

## Rules to be more effective

- Do commit early and often. ([ref](https://sethrobertson.github.io/GitBestPractices/))
- Do make useful commit messages.
- Create a new branch for every new feature.
- Use pull requests to merge code to `master`.
- For temporary branches, name them starting with `_`.

## Settings on local machine

```bash
# SET GLOBAL INFO
git config --global user.name "Anh-Thi DINH"
git config --global user.email "me@dinhanhthi.com"
```

```bash
# SPECIFIC REPO
git config user.name "Thi"
git config user.email "me@dinhanhthi.com"
```

```bash
# Verify your configuration
cat .git/config
```

```bash
# IF: `Could not resolve host: github.com`
git config --global --unset http.proxy
git config --global --unset https.proxy
```

```bash
# SAVE GITHUB AS DEFAULT
# (don't need to log in again every time we use)
git config credential.helper store
git pull
```

```bash
# FORMATTING DISPLAY
git config color.ui true # add colors to the results
git config format.pretty oneline # display only one line of each commit
```

## Check the status

```bash
# CHECK STATUS
git status
git status -s # modified files
```

```bash
# Get remote list
git remote -v
```

```bash
# WITH COLORS
git log --oneline --graph --color --all --decorate
# --graph: draw text-based branches
# --decorate: display names and tags
```

Check some commit:

```bash
git log -- <file> # check commits containing <file>
git log --prep='abc' # look for commits containing "abc" in their name
git log <from>..<to> # display commints from <from> to <to> (commit's id, branch's name,...)
```

Check current `HEAD`

```bash
git log -1
# something likes HEAD -> <branch-name>
```

Check the change of some file,

```bash
git diff file_name.abc
```

Check the list of files in the last commit,

```bash
# get the last commit id
git log --format="%H" -n 1
# list of files
git diff-tree --no-commit-id --name-only -r <commit_id>
```

Check all commits w.r.t. a specific file

```bash
# with `--follow`, it works even if the file's name has changed!
git log --follow -- filename
```

💡 **GitKraken**: `Ctrl + P` > Type "History" > Enter the file path.

## Git ignore

Create a file `.gitignore`.

```bash
# ignore
.jekyll-cache
.git
__pycache__/
```

```bash
__pycache__/

# ignore all except
/*

# whitelist
!.gitignore
!/docker/
```

```bash
# add a file/folder to .gitignore
echo file.txt >> .gitignore
echo folder >> .gitignore
```

Ignore local changes on some files from `pull`/`push`,

```bash
# they are assumed to be unchanged
git update-index --assume-unchanged file_1 file_2

# undo
git update-index --no-assume-unchanged file_1 file_2

# To get a list of dir's/files that are assume-unchanged
git ls-files -v|grep '^h'
```

## Repositories

```bash
# CREATE REPO
git init <repo-name>
```

```bash
# CLONE REPO (using https or ssh)
git clone <repo-link>
```

**Clone without ssh** using [Personal Access Token](https://github.com/settings/tokens).

```bash
# Example: <https://github.com/dinhanhthi/dinhanhthi.com>
git clone <https://<token>@github.com/dinhanhthi/dinhanhthi.com>
# Can be applied to organization's repos.
```

## Git GUI

```bash
git gui
gitk
```

## Staged & Commits & Push & Pull

### Staged

```bash
# ADD MODIFICATION (1 FILE)
git add * # add all the changes
git add <file-name> # only add the <file-name> to the staged
```

```bash
# UNSTAGE A FILE
git reset HEAD <file>
```

```bash
# UNSTAGED EVERYTHING
git reset
```

### Commit & Push

```bash
# MAKE COMMIT (FROM STAGED)
git commit -m '<comment-for-this-commit>'
git commit -a # commit any files
```

```bash
# UNCOMMIT (back to before commit)
git reset --soft HEAD~1
```

```bash
# PUSH TO REMOTE
git push origin <branch-name> # push only <branch-name>
git push --all origin # push all branches
```

```bash
# CHECK & TEST A COMMIT
git checkout <commit-id>
# after testing
git checkout -- . # discard all changes
git checkout <current-branch> # back to previous
```

```bash
# Commit current date
git commit -m "`date`" # Wed Aug 28 10:22:06 CST 2019
git commit -m "`date +'%Y-%m-%d'`" # 2019-08-28
git commit -m "Updated: `date +'%Y-%m-%d %H:%M:%S'`" # Updated: 2019-08-28 10:22:06
```

```bash
# Commit with a custom date (in the pass)
date -v -6H # 6 hours ago -> Mon Feb 20 11:12:39 CET 2023
# then
GIT_AUTHOR_DATE='Mon Feb 20 11:12:39 CET 2023' GIT_COMMITTER_DATE='Mon Feb 20 11:12:39 CET 2023' git commit -m "Commit message"

# In case you wanna use an alias, put below in .zshrc or .bashrc
git_pass() {
  GIT_AUTHOR_DATE="$(date -v -$1H)" GIT_COMMITTER_DATE="$(date -v -$1H)" git commit -m "$2"
}
# Then run
git_pass 4 "commit message" # "4" means 4 hours ago!
```

### Pull & Fetch

```bash
# LIST ALL REMOTE REPOS
git remote -v
```

```bash
# UPDATE REMOTE -> LOCAL
git pull origin <branch-on-remote>
```

```bash
# Pull (fetch) a branch from remote
git checkout --track origin/<branch>
```

```bash
# COPY A COPY FROM REMOTE
git fetch origin <branch-on-remote>
# compare current branch to this copy
git diff --stat FETCH_HEAD
```

```bash
# Just fetch the changes from remote
# Appliy to the current branch
git fetch
```

```bash
# Fetch a branch without checkout
# (On branch A but wanna fetch/create branch B)
git fetch origin branch-b:branch-b
```

```bash
# Pull from remote and replace COMPLETELY local
# Checkout the branch you wanna replace first
git reset --hard origin/<branch>
```

- Differences between `git pull --ff` and `git pull --ff-only` and `git pull --rebase`

    ```bash
    Local:    A---B
    Remote:   A---B---C---D

    # git pull --ff
    Local:    A---B--C--D

    # git pull --ff-only
    Local:    A---B--C--D

    # git pull --rebase
    Local:    A---B--C--D
    ```

    ```bash
    Local:    A---B---X---Y
    Remote:   A---B---C---D

    # git pull --ff # <-- There is a merge after ff
    Local:    A---B---X---Y
                 \       /
                  C---D

    # git pull --ff-only
    # Not possible to fast-forward, aborting.

    # git pull --rebase 
    A---B---C---D---X---Y # if no conflicts
    ```


## Branches

### Create

```bash
# CREATE A BRANCH
git branch <branch-name>
```

```bash
# CREATE AND MOVE TO NEW BRANCH
# This one is based on the current `HEAD` (git log -1).
git checkout -b <new-branch>
# new branch based on another one
git checkout -b <new-branch> <existing-branch>
```

```bash
# Create a independent branch
# (like git init, without any commit history)
git checkout --orphan <new-branch>
```

### Two branches

```bash
# CHANGE TO ANOTHER BRANCH
git checkout <branch-name>

# fatal: 'dev' could be both a local file and a tracking branch.
git checkout <branch_name> --
```

```bash
# UPDATE ALL REMOTE BRANCHES TO LOCAL
# (there may be deleted branches on remote)
git remote update origin --prune
```

```bash
# LIST ALL LOCAL BRANCHES
git branch
```

```bash
# LIST ALL LOCAL + REMOTE
git branch -a
```

### Comparing

```bash
# compare current branch with other
git diff <branch>
```

```bash
# COMPARE 2 BRANCHES
git diff <source-branch> <compared-branch>
```

```bash
# a specific file
git diff mybranch master -- myfile
```

```bash
# list all diff files: current vs
git diff --name-status master
```

```bash
# 2 files vs
git diff mybranch master --name-status
# can be "--name-only"
```

```bash
# LOCAL <-> REMOTE BRANCHES
git branch -vv
```

```bash
# save to log file
git diff --output=log.txt branch_1 branch_2 --name-status
```

```bash
# CORRESPONDING LOCAL BRANCH <-> REMOTE
git fetch
git branch --set-upstream-to=origin/<remote_branch> <local_branch>
```

### Delete

```bash
# DEL A LOCAL BRANCH
git branch -d <branch-name>
git branch -D <branch> # force to delete
```

```bash
# DEL A REMOTE BRANCH
git push origin :<branch-name>
```

### Merge

Check if there are conflicts before merging?

```bash
# merge without commit -> check the conflicted files
git merge --no-commit <other-branch>

# list only the name of conflict files
git diff --name-only --diff-filter=U

# then reset if don't wanna merge
git reset --hard
```

```bash
# MERGE <branch> TO CURRENT
git merge <branch>
```

```bash
# merge + keep current changes
git merge --strategy-option ours

# merge + keep incoming changes
git merge --strategy-option theirs
```

```bash
# MERGE <sub-branch> TO master + REPLACE master
git checkout <sub-branch>
git merge -s ours master
git checkout master
git merge <sub-branch>
# master can be other
```

```bash
# Merge all files in a folder frm another commit
git checkout <commit> folder/*
```

```bash
# MERGE `/link/to/abc.xyz` FROM `<branch-1>` TO `<branch-2>` (can be `master`)
git checkout branch-2
git checkout branch-1 /link/to/abc.xyz
```

```bash
# MERGE ONLY SOME FOLDER
git checkout <branch>
git checkout <from-branch> folder1\ folder2\
```

```bash
# MERGE commit from ONE BRANCH to CURRENT
git cherry-pick <commit hash>
```

```bash
# KEEP FILES/FOLDERS FROM MERGE
# add line to .gitattributes
echo 'file_name.txt merge=ours' >> .gitattributes
```

### Conflict

If there are changes from both local and remote, there will be conflicts! Something likes that,

```bash
<<<<<< HEAD
changes on local
======
changes from remote
>>>>>> template/notetheme2
```

If you use [[vscode|Visual Studio Code]], there is a small toolbar above each conflict and you can choose which one you prefer to keep!

Prefer one of them?

```bash
# keep remote changes
git pull -X theirs <remote-repo>
```

```bash
# keep local changes
git pull -X ours <remote-repo>
```

Keep both? Using **Visual Studio Code** or,

```bash
# add below line to .gitattributes (on branch being merged)
echo "*.whatever merge=union" .gitattributes
# on windows, remove `""`
```

Already in conflicted state?

```bash
git checkout --theirs path/to/file # remote
git checkout --ours path/to/file # local
```

```bash
# Abort the conflicts
# (go back to before merging)
git merge --abort
```

### Exclude from merging

Exclude some **files** from merge (keep `ours`),

```bash
# ONLY FOR FILES
# add below line to .gitattributes (on branch being merged)
echo "file.ext merge=ours" .gitattributes
# on windows, remove `""`
```

Exclude some **folders** (we cannot use `git` in this case):

1. If you delete these folders after merging, just commit and later merges will ignore them.
2. If you meet a conflict, add the folder's name in a file called `reset_folders.sh`,

    ```bash
    #!/bin/sh
    echo 'Reset some only-this-branch folders after merging.'
    git reset folder_1, folder_2
    git checkout .
    git add .
    git commit -m "update from merge (keep local in some folders)"
    ```

    Each time,

    ```bash
    git merge <from-branch> && sh reset_folders.sh
    ```


### Rename

```bash
# CURRENT BRANCH
git branch -m <newname>
git branch -M <newname> # if there are only capitalization changes
```

```bash
# CURRENT IS ANOTHER BRANCH
git branch -m <oldname> <newname>
```

```bash
# RENAME REMOTE BRANCH (delete old + push new)
# (rename local branch first)
git push origin :<oldname> <newname>
# reset the upstream branch for the new-name local branch
git checkout <newname>
git push origin -u <newname>
```

## Squash

```bash
# Squash newest 5 commits
git rebase -i HEAD~5
```

### Others

Add a description (using [Vim](https://www.vim.org/) editor):

```bash
git branch --edit-description
```

In the case you wanna exit Vim, press `ESC` then type `:q` to quit or `:wq` to write and quit.

## Tags

```bash
# Listing tags
git tag

# Delete local tags
git tag -d <tag_name>

# Delete remote tags
git push --delete origin <tag_name>
```

## Cleaning

Clean all history of a repo,

```bash
git checkout --orphan tmp_repo
git add -A                      # Add all files and commit them
git commit -am "Clean Repo"
git branch -D <repo>            # Deletes the <repo> branch on remote
git branch -m <repo>            # Rename the current branch to <repo>
git push -f origin <repo>       # Force push branch <repo> to github
```

### Remove from git

Remove from git, not from system,

```bash
# a file
git rm --cached <file_name>
```

```bash
# a folder
git rm -r --cached <folder>
```

### Remove all commits and push the current code state

It’s useful if you accidentally added a secret key on the first commit and you want to make everything again.

```bash
# Remove all git history
rm -rf .git

# Initialize fresh repository
git init

# Add all files
git add .

# Make initial commit
git commit -m "Initial commit"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/username/repo.git

# Force push to overwrite remote history
git push -u origin main --force
```

## Discard the changes

```bash
# DISCARD CHANGES ON CURRENT DIR
git checkout -- . # for all changes
git checkout -- <file-name> # for a specific file (go back the last commit of this file)
```

```bash
# DISCARD ALL LOCAL CHANGES
git reset --hard
```

```bash
# Get back to some prev commit and ignore all the changes (including the commits)
git reset --hard <commit-id>
```

In the case you want to discard the changes but **want to make a save** before moving to another branch to test. You can use below line.

```bash
git stash
```

If you wanna get back to the place you saved (and remove it from the stashed list), just go back to the branch you make the save and use

```bash
git stash pop
```

## Restore

```bash
# RESTORE FROM LAST COMMIT
git checkout -- <file>
```

```bash
# Revert single file to a commit
git checkout <commit> -- <file>
```

```bash
# DISCARD ALL CHANGES ON LOCAL + GET FROM REMOTE
git fetch origin
git reset --hard origin/master
```

```bash
# DISCARD ALL CHANGES + get the last update from remote
git reset --hard @{u}
```

```bash
# EREASE ALL COMMITS + BACK TO <commit-id>
git reset --hard <commit_id>
# (force) to push
git push -f origin master
```

## Change remote url

```bash
# check the current remote url
cat .git/config| grep "url"

# change to the new one
git remote set-url origin new.git.url/here
```

## Alias

```bash
# use `git br` instead of `git branch`
git config alias.br branch
```

## Gitlab: Clone a private repo to local

1. (Windows) Generate a ssh key `ssh-keygen -t rsa -b 4096 -C "your_email@example.com"` in `C:\Users\dinha\.ssh` under the name `id_rsa` (for private) and `id_rsa.pub` for public. It's important, the name!!!!
2. Open and copy key in `C:\Users\dinha\.ssh\id_rsa.pub`
3. Go to **Gitlab** > **Settings** > **SSH Keys** > paste a copied key and name it.
4. Clone again the repo and it shoule be working!

## Errors

Problem with `pre-commit`? (Cannot removing it?)

```bash
rm .git/hooks/pre-commit
# use sudo if needed
```

```bash
# error: invalid object Error building trees
git hash-object -w <error-file>
```

You can also go back to the previous commit (`git reset --hard`) and you LOSE all uncommit files.

`WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!`

Go to `~/.ssh/` (Linux) or `C:\Users\dinha\.ssh` (Windows), remove the host from `known_hosts` and re-connect again.

## Git submodules

[Git submodules](https://git-scm.com/book/en/v2/Git-Tools-Submodules) allow you to keep a git repository as a subdirectory of another git repository.

```bash
# "git clone" & "git pull" to automatically update submodules.
git config --global submodule.recurse true

# public repo: github.com/you/blog (clone)
# private repo: github.com/you/posts

cd blog
git submodule add <https://github.com/you/posts> # blog/posts
```

> [!note]
> To stop `Fetching submodule....` when `git pull`: `git config submodule.recurse false`!

To update all submodules,

```bash
# If this is the 1st time you checkout the repo
git submodule update --init --recursive

# Update submodules
git submodule update --recursive --remote
# Don't make change on the folder of submodules!!!!
```

```bash
# clone a repo with submodules
git clone <repo> --recursive
# or
git clone <repo>
git submodule init
git submodule update
```

```bash
# REMOVE a submodule (suppose that it's in a/)
# Make a copy (just in case)
0. mv a/submodule a/submodule_tmp
1. git submodule deinit -f -- a/submodule
2. rm -rf .git/modules/a/submodule
3. git rm -f a/submodule
# Note: a/submodule (no trailing slash)
4. git rm --cached a/submodule
```

## Troubleshooting

- *invalid value for `gpg.format`*

    Unset it

    ```bash
    git config --global --unset gpg.format
    ```

    Or use other values, check [this SO](https://stackoverflow.com/a/72950012/1323473).


## Others

- **fast-forward** means that the commits can be applied directly on top of the working tree without requiring a merge. When `git pull` and get this message, we can be sure that the new update are not conflicts with our current modifications.
- **Find big files / commits**: Using [this scripts](https://github.com/dinhanhthi/scripts/blob/master/git-largest-files) and [this answer](https://stackoverflow.com/questions/10622179/how-to-find-identify-large-commits-in-git-history).
