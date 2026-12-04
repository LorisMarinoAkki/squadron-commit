# Git changes

A commit panel for Squadron, in the spirit of the Commit tool window of JetBrains IDEs. It works on the folder of the agent on screen, its worktree when it has one.

- **Changed files**, grouped as Conflicts, Changes and Unversioned files, with their status: `M` modified, `A` added, `D` deleted, `R` renamed, `U` unversioned.
- **Diffs**, unified or side by side, for the file you pick, with syntax colors for the common languages (by file extension; diffs over 20,000 lines stay plain). Arrow keys move through the list, Space ticks a file.
- **Tick the files to commit.** Unversioned files start unticked. Only the ticked files go in the commit, whatever is already staged.
- **Commit message**, kept per folder while you write it. **Amend the last commit** fills in its message.
- **Commit**, or **Commit and Push** (`Ctrl+Enter`, `Ctrl+Shift+Enter`). A branch without an upstream is pushed with `-u` to `origin`.
- **Push window**: before any push (Commit and Push, the header's Push, Push in the Branches tab), a window lists the commits that will be sent with their files and the remote branch; Push sends them, Cancel or Escape keeps them local.
- **Push** the commits that are ahead of the upstream, **Fetch** and **Pull** (with rebase, your changes kept aside meanwhile), from the header.
- **Branch menu**: click the branch to switch to a local or remote branch, or create `feature/<ticket key>` from main, master or prod (the remote default branch first). Nothing is pushed.
- **Ticket key**: a key such as `REC-581` in the branch name shows in the header, and the commit message starts with `feat: [REC-581] `.
- **Generate** writes a one-line commit message from the ticked files, with Claude (`claude -p`, Haiku): `feat`, `fix` or `refactor` as fits the change, then `[REC-581]` and a summary of 60 characters at most, in the language of the recent commits.
- **Open** the file of the diff in Squadron's editor.
- **Branches**: local and remote branches with their remote state and last commit. Update (a fast-forward from its remote branch, without switching to it; shown with the commits behind, and in ⋯), Switch, and from ⋯: merge into the current branch, rebase the current branch onto it, push, rename, delete (asked again, and again when the branch is not merged), delete on the remote (asked again). A merge or rebase in progress shows a bar: commit the resolved files to finish a merge, Continue a rebase, or abort either.
- **History**: the commits of the branch since its base, those not pushed marked. **Undo commit** puts the last one back as changes, its message in the box, if it is not pushed.
- **Stashes**: apply, pop or drop each stash.
- **Worktrees**: the worktrees of the repository with their branch, changes and agents. **Bring back** stashes a worktree's changes, removes it, switches the main checkout to its branch and pops them there, uncommitted; the main checkout must be clean. **Remove** asks again when the worktree has changes.
- **Rollback** the ticked files to `HEAD`. Added files are unstaged and kept on disk, unversioned files are never touched.

Open it from the **Commit** button of an agent's toolbar, or with `Alt+0`. It refreshes when the agent finishes a turn and when you come back to the panel. The button shows the number of changed files and of commits to push of the project; files in conflict also show in the Overview.

## What it asks Squadron for

- **Runs `git`** in the agent's folder and in the worktrees of its repository. To show the panel and the button: `status`, `diff`, `log`, `show`, `rev-list`, `for-each-ref`, `stash list`, `stash show` and `worktree list`. From your clicks only: `add`, `commit`, `push` (also `push --delete` for a remote branch), `fetch`, `pull --rebase --autostash`, `switch`, `merge`, `rebase` (with `--continue` / `--abort`), `branch -m / -D`, `update-ref` (Update, fast-forward only), `restore` and `rm --cached` (Rollback), `reset --soft HEAD~1` (Undo commit), `stash push / apply / pop / drop`, `worktree remove / prune`.
- **Runs `claude`**, the Claude Code set up in Squadron, only when you click Generate: `claude -p` with Haiku, no tools and no saved session, in the extension's own folder. It reads the diff of the ticked files and the subjects of the last 8 commits.
- **Reads the open agents** (`agents: read`) to show which agent works in each worktree and to refuse removing a worktree whose agent is working, and **shows an agent** (`agents: show`) when you click Show agent.
- No network host, no secret. `git push`, `fetch` and `pull` use your own Git credentials (SSH agent, credential helper).

## Build

```sh
rustup target add wasm32-wasip2
cargo build --release --target wasm32-wasip2
```

Then in Squadron: Settings › Extensions › Add an extension › A folder on this computer, and choose this folder.
