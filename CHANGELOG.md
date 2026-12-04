## 0.3.0 · 2026-12-04

- Before each push, a window shows the commits that will be sent, their files and the remote branch, to push or cancel: for Commit and Push, the Push button of the header and Push in the Branches tab.

## 0.2.0 · 2026-12-04

- Branch menu: switch to a local or remote branch, filter them, and create `feature/KEY` from a ticket key, from main, master or prod without pushing it.
- The ticket key of the branch shows in the header and the commit message starts with `feat: [KEY] `.
- Generate writes a short one-line commit message from the ticked files with Claude, as `type: [KEY] summary`, the type chosen among feat, fix and refactor.
- Fetch and Pull (with rebase) from the header, with the commits behind.
- Branches tab: update a branch without switching to it, switch, merge, rebase, push, rename and delete local branches, delete remote ones.
- A new branch can also start from the current one.
- A merge or rebase in progress shows a bar to continue or abort it; a merge is finished by committing its files.
- More space under the commit buttons and at the bottom of the tabs.
- History tab: the commits of the branch since its base, the ones not pushed marked, and Undo for the last one.
- Stashes tab: apply, pop or drop each stash.
- Worktrees tab: the repository's worktrees, their changes and agents; Bring back moves a worktree's changes onto its branch in the main checkout and removes it.
- Syntax colors in the diffs, for the common languages and formats (JavaScript, TypeScript, Rust, Go, Java, Kotlin, C, C#, PHP, Python, Ruby, shell, SQL, CSS, SCSS, LESS, HTML, XML, JSON, YAML, TOML, Markdown).
- Open the file of the diff in Squadron's editor.
- The Commit button shows the changed files and the commits to push of the project; conflicts show in the Overview.

## 0.1.0 · 2026-12-04

- First version: the changed files of the agent's folder, their diff unified or side by side, tick the files to commit, write the message, commit, amend, push and roll back.
