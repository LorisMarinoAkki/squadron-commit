# squadron-git

The `git-changes` extension of Squadron: a commit panel (changed files, diffs, commit, push) for the agent's folder.

Load the `squadron-devkit:extension` skill before touching `extension.json` or the Rust code, and `squadron-devkit:design` before touching `panel/`.

```bash
cargo build --release --target wasm32-wasip2
cargo fmt --check
```
