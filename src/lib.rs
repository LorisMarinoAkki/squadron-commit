use serde::Serialize;
use serde_json::{Value, json};
use squadron_extension_api::{Agent, Extension, host, squadron_extension};

const PANEL: &str = "main";
const DIFF_LIMIT: usize = 1_500_000;
const DRAFT_LIMIT: usize = 20_000;
const GEN_LIMIT: usize = 60_000;
const ITEM: &str = "commit";

struct GitChanges;

#[derive(Serialize)]
struct Change {
    path: String,
    orig: Option<String>,
    kind: &'static str,
    staged: bool,
}

struct Ran {
    code: i32,
    out: String,
    err: String,
}

fn git(dir: &str, args: &[&str]) -> Result<Ran, String> {
    let mut all: Vec<String> = vec![
        "--literal-pathspecs".into(),
        "-c".into(),
        "core.quotepath=off".into(),
        "-c".into(),
        "color.ui=never".into(),
    ];
    all.extend(args.iter().map(|a| a.to_string()));
    let o = host::exec("git", &all, Some(dir))?;
    Ok(Ran {
        code: o.code,
        out: o.stdout,
        err: o.stderr,
    })
}

fn git_input(dir: &str, args: &[&str], input: &str) -> Result<Ran, String> {
    let mut all: Vec<String> = vec!["--literal-pathspecs".into()];
    all.extend(args.iter().map(|a| a.to_string()));
    let o = host::exec_input("git", &all, Some(dir), input)?;
    Ok(Ran {
        code: o.code,
        out: o.stdout,
        err: o.stderr,
    })
}

fn ok(ran: Ran) -> Result<String, String> {
    if ran.code == 0 {
        Ok(ran.out)
    } else {
        let text = if ran.err.trim().is_empty() { ran.out } else { ran.err };
        Err(text.trim().to_string())
    }
}

fn kind_of(x: char, y: char) -> &'static str {
    match (x, y) {
        ('?', '?') => "untracked",
        ('U', _) | (_, 'U') | ('A', 'A') | ('D', 'D') => "conflict",
        ('D', _) | (_, 'D') => "deleted",
        ('R', _) | (_, 'R') => "renamed",
        ('C', _) | (_, 'C') => "copied",
        ('A', _) => "added",
        _ => "modified",
    }
}

fn parse_branch(line: &str) -> Value {
    let rest = line.trim_start_matches("## ");
    let (head, counts) = match rest.find(" [") {
        Some(at) => (&rest[..at], &rest[at + 2..rest.len().saturating_sub(1)]),
        None => (rest, ""),
    };
    let (branch, upstream) = match head.split_once("...") {
        Some((b, u)) => (b.to_string(), Some(u.to_string())),
        None => (head.to_string(), None),
    };
    let branch = branch
        .trim_start_matches("No commits yet on ")
        .trim_start_matches("Initial commit on ")
        .to_string();
    let count = |word: &str| -> u32 {
        counts
            .split(", ")
            .find_map(|part| part.strip_prefix(word).map(|n| n.trim().parse().unwrap_or(0)))
            .unwrap_or(0)
    };
    json!({ "name": branch, "upstream": upstream, "ahead": count("ahead "), "behind": count("behind "), "gone": counts.contains("gone") })
}

fn status(dir: &str) -> Result<Value, String> {
    let root = ok(git(dir, &["rev-parse", "--show-toplevel"])?).map_err(|_| "not-repo".to_string())?;
    let out = ok(git(dir, &["status", "--porcelain=v1", "-z", "-b", "--untracked-files=all"])?)?;
    let mut parts = out.split('\0').filter(|p| !p.is_empty());
    let mut branch = json!(null);
    let mut changes = Vec::new();
    while let Some(entry) = parts.next() {
        if let Some(line) = entry.strip_prefix("## ") {
            branch = parse_branch(&format!("## {line}"));
            continue;
        }
        let mut chars = entry.chars();
        let (x, y) = (chars.next().unwrap_or(' '), chars.next().unwrap_or(' '));
        let path = entry.get(3..).unwrap_or_default().to_string();
        let orig = if matches!(x, 'R' | 'C') || matches!(y, 'R' | 'C') {
            parts.next().map(str::to_string)
        } else {
            None
        };
        changes.push(Change {
            path,
            orig,
            kind: kind_of(x, y),
            staged: x != ' ' && x != '?',
        });
    }
    changes.sort_by(|a, b| a.path.cmp(&b.path));
    let head = git(dir, &["log", "-1", "--format=%B"])?;
    let last = if head.code == 0 { Some(head.out.trim_end().to_string()) } else { None };
    let operation = operation(dir);
    let merging = if operation == Some("merge") {
        git(dir, &["name-rev", "--name-only", "--exclude=refs/tags/*", "MERGE_HEAD"])
            .ok()
            .filter(|r| r.code == 0)
            .map(|r| r.out.trim().trim_start_matches("remotes/").to_string())
    } else {
        None
    };
    Ok(
        json!({ "dir": dir, "root": root.trim(), "branch": branch, "changes": changes, "last": last, "draft": host::state_get(&format!("draft:{dir}")), "operation": operation, "merging": merging }),
    )
}

fn has_head(dir: &str) -> bool {
    git(dir, &["rev-parse", "--verify", "--quiet", "HEAD"]).map(|r| r.code == 0).unwrap_or(false)
}

fn diff(dir: &str, path: &str, orig: Option<&str>, kind: &str) -> Result<Value, String> {
    let text = if kind == "untracked" || !has_head(dir) && kind != "deleted" {
        let ran = git(dir, &["diff", "--no-ext-diff", "--no-index", "--", "/dev/null", path])?;
        if ran.code > 1 {
            return Err(ran.err.trim().to_string());
        }
        ran.out
    } else {
        let mut args = vec!["diff", "--no-ext-diff", "-M", "HEAD", "--"];
        if let Some(orig) = orig {
            args.push(orig);
        }
        args.push(path);
        ok(git(dir, &args)?)?
    };
    let truncated = text.len() > DIFF_LIMIT;
    let mut cut = DIFF_LIMIT.min(text.len());
    while !text.is_char_boundary(cut) {
        cut -= 1;
    }
    Ok(json!({ "path": path, "diff": &text[..cut], "truncated": truncated }))
}

fn push(dir: &str) -> Result<String, String> {
    let upstream = git(dir, &["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{upstream}"])?;
    let ran = if upstream.code == 0 {
        git(dir, &["push"])?
    } else {
        let remotes = ok(git(dir, &["remote"])?)?;
        let remote = remotes
            .lines()
            .find(|r| *r == "origin")
            .or_else(|| remotes.lines().next())
            .ok_or("no-remote")?
            .to_string();
        git(dir, &["push", "-u", &remote, "HEAD"])?
    };
    if ran.code == 0 {
        Ok(format!("{}{}", ran.out, ran.err).trim().to_string())
    } else {
        Err(ran.err.trim().to_string())
    }
}

fn commit(dir: &str, message: &Value) -> Result<Value, String> {
    let text = message["message"].as_str().unwrap_or_default();
    let amend = message["amend"].as_bool().unwrap_or(false);
    let paths: Vec<&str> = message["files"]
        .as_array()
        .map(|a| a.iter().filter_map(Value::as_str).collect())
        .unwrap_or_default();
    if text.trim().is_empty() {
        return Err("empty-message".into());
    }
    if paths.is_empty() && !amend {
        return Err("no-files".into());
    }
    let untracked: Vec<&str> = message["untracked"]
        .as_array()
        .map(|a| a.iter().filter_map(Value::as_str).collect())
        .unwrap_or_default();
    if !untracked.is_empty() {
        let mut add = vec!["add", "--"];
        add.extend(&untracked);
        ok(git(dir, &add)?)?;
    }
    let merging = operation(dir) == Some("merge");
    if merging && !paths.is_empty() {
        let mut add = vec!["add", "--"];
        add.extend(&paths);
        ok(git(dir, &add)?)?;
    }
    let mut args = vec!["commit", "--cleanup=strip", "-F", "-"];
    if !merging {
        args.push("--only");
    }
    if amend && !merging {
        args.push("--amend");
    }
    if !paths.is_empty() && !merging {
        args.push("--");
        args.extend(&paths);
    }
    let summary = match ok(git_input(dir, &args, text)?) {
        Ok(out) => out,
        Err(error) => {
            if !untracked.is_empty() {
                let mut reset = vec!["rm", "-q", "--cached", "--"];
                reset.extend(&untracked);
                let _ = git(dir, &reset);
            }
            return Err(error);
        }
    };
    host::state_set(&format!("draft:{dir}"), None);
    let pushed = if message["push"].as_bool().unwrap_or(false) {
        Some(match push(dir) {
            Ok(out) => json!({ "ok": true, "output": out }),
            Err(error) => json!({ "ok": false, "error": error }),
        })
    } else {
        None
    };
    Ok(json!({ "summary": summary.lines().next().unwrap_or_default(), "pushed": pushed }))
}

fn rollback(dir: &str, message: &Value) -> Result<Value, String> {
    let files = message["files"].as_array().cloned().unwrap_or_default();
    for file in files {
        let path = file["path"].as_str().unwrap_or_default();
        let kind = file["kind"].as_str().unwrap_or_default();
        match kind {
            "untracked" => {}
            "added" => {
                ok(git(dir, &["rm", "-q", "--cached", "--", path])?)?;
            }
            _ => {
                let mut args = vec!["restore", "--source=HEAD", "--staged", "--worktree", "--"];
                if let Some(orig) = file["orig"].as_str() {
                    args.push(orig);
                }
                if kind == "renamed" || kind == "copied" {
                    ok(git(dir, &["rm", "-q", "--cached", "--", path])?)?;
                } else {
                    args.push(path);
                }
                ok(git(dir, &args)?)?;
            }
        }
    }
    Ok(json!({}))
}

fn quiet(dir: &str, args: &[&str]) -> bool {
    git(dir, args).map(|r| r.code == 0).unwrap_or(false)
}

fn toplevel(dir: &str) -> Result<String, String> {
    ok(git(dir, &["rev-parse", "--show-toplevel"])?)
        .map(|s| s.trim().to_string())
        .map_err(|_| "not-repo".to_string())
}

fn strs(value: &Value) -> Vec<&str> {
    value.as_array().map(|a| a.iter().filter_map(Value::as_str).collect()).unwrap_or_default()
}

fn cut(text: &str, limit: usize) -> &str {
    let mut at = limit.min(text.len());
    while !text.is_char_boundary(at) {
        at -= 1;
    }
    &text[..at]
}

fn has_ref(dir: &str, name: &str) -> bool {
    quiet(dir, &["show-ref", "--verify", "--quiet", name])
}

fn bases(dir: &str) -> Vec<(String, String)> {
    let mut names: Vec<String> = Vec::new();
    if let Ok(r) = git(dir, &["symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD"]) {
        let name = r.out.trim().trim_start_matches("origin/").to_string();
        if r.code == 0 && !name.is_empty() {
            names.push(name);
        }
    }
    for n in ["main", "master", "prod"] {
        if !names.iter().any(|x| x == n) {
            names.push(n.to_string());
        }
    }
    names
        .into_iter()
        .filter_map(|n| {
            if has_ref(dir, &format!("refs/remotes/origin/{n}")) {
                Some((n.clone(), format!("origin/{n}")))
            } else if has_ref(dir, &format!("refs/heads/{n}")) {
                Some((n.clone(), n))
            } else {
                None
            }
        })
        .collect()
}

fn current_branch(dir: &str) -> String {
    git(dir, &["symbolic-ref", "--quiet", "--short", "HEAD"])
        .ok()
        .filter(|r| r.code == 0)
        .map(|r| r.out.trim().to_string())
        .unwrap_or_default()
}

fn count_lines(dir: &str, args: &[&str]) -> usize {
    git(dir, args)
        .ok()
        .filter(|r| r.code == 0)
        .map(|r| r.out.lines().filter(|l| !l.trim().is_empty()).count())
        .unwrap_or(0)
}

fn counts(dir: &str) -> Value {
    let unpushed = if has_head(dir) {
        count_lines(dir, &["rev-list", "-n", "999", "HEAD", "--not", "--remotes"])
    } else {
        0
    };
    let stashes = count_lines(dir, &["stash", "list"]);
    let branches = count_lines(dir, &["for-each-ref", "--format=%(refname)", "refs/heads"]);
    let trees = git(dir, &["worktree", "list", "--porcelain"])
        .map(|r| r.out.lines().filter(|l| l.starts_with("worktree ")).count())
        .unwrap_or(1);
    json!({ "unpushed": unpushed, "stashes": stashes, "worktrees": trees, "branches": branches })
}

fn branches(dir: &str) -> Result<Value, String> {
    let root = toplevel(dir)?;
    let out = ok(git(
        dir,
        &[
            "for-each-ref",
            "--sort=-committerdate",
            "--format=%(refname)%1f%(refname:short)%1f%(worktreepath)",
            "refs/heads",
            "refs/remotes",
        ],
    )?)?;
    let mut local = Vec::new();
    let mut remote = Vec::new();
    for line in out.lines() {
        let mut f = line.split('\u{1f}');
        let (full, short, tree) = (f.next().unwrap_or_default(), f.next().unwrap_or_default(), f.next().unwrap_or_default());
        if full.ends_with("/HEAD") {
            continue;
        }
        if full.starts_with("refs/heads/") {
            let elsewhere = !tree.is_empty() && tree != root;
            local.push(json!({ "name": short, "worktree": if elsewhere { Some(tree) } else { None } }));
        } else {
            remote.push(json!({ "name": short }));
        }
    }
    let bases: Vec<Value> = bases(dir).into_iter().map(|(name, start)| json!({ "name": name, "start": start })).collect();
    Ok(json!({ "current": current_branch(dir), "local": local, "remote": remote, "bases": bases }))
}

fn plain(name: &str) -> Result<(), String> {
    if name.is_empty() || name.starts_with('-') {
        Err("bad-name".into())
    } else {
        Ok(())
    }
}

fn switch(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["branch"].as_str().unwrap_or_default();
    plain(name)?;
    if message["remote"].as_bool().unwrap_or(false) {
        let local = name.split_once('/').map(|(_, b)| b).unwrap_or(name);
        plain(local)?;
        if has_ref(dir, &format!("refs/heads/{local}")) {
            ok(git(dir, &["switch", local])?)?;
        } else {
            ok(git(dir, &["switch", "--track", name])?)?;
        }
    } else {
        ok(git(dir, &["switch", name])?)?;
    }
    Ok(json!({ "branch": current_branch(dir) }))
}

fn create(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["name"].as_str().unwrap_or_default().trim();
    plain(name)?;
    ok(git(dir, &["check-ref-format", "--branch", name])?).map_err(|_| "bad-name".to_string())?;
    if has_ref(dir, &format!("refs/heads/{name}")) {
        return Err("exists".into());
    }
    let base = message["base"].as_str().unwrap_or_default();
    let current = current_branch(dir);
    let (base, start) = bases(dir)
        .into_iter()
        .find(|(n, _)| n == base)
        .or_else(|| (!current.is_empty() && current == base).then(|| (current.clone(), current.clone())))
        .ok_or("no-base")?;
    if start.starts_with("origin/") {
        let _ = git(dir, &["fetch", "origin", &base]);
    }
    ok(git(dir, &["switch", "--no-track", "-c", name, &start])?)?;
    Ok(json!({ "branch": name, "start": start }))
}

fn pull(dir: &str) -> Result<Value, String> {
    if !quiet(dir, &["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{upstream}"]) {
        return Err("no-upstream".into());
    }
    let ran = git(dir, &["pull", "--rebase", "--autostash"])?;
    if ran.code == 0 {
        Ok(json!({ "output": format!("{}{}", ran.out, ran.err).trim() }))
    } else {
        Err(format!("{}{}", ran.err, ran.out).trim().to_string())
    }
}

fn fetch(dir: &str) -> Result<Value, String> {
    let ran = git(dir, &["fetch", "--all", "--prune"])?;
    if ran.code == 0 { Ok(json!({})) } else { Err(ran.err.trim().to_string()) }
}

fn name_status(out: &str) -> Vec<Value> {
    out.lines()
        .filter(|l| !l.is_empty())
        .map(|l| {
            let mut f = l.split('\t');
            let status = f.next().unwrap_or_default();
            let parts: Vec<&str> = f.collect();
            json!({
                "letter": status.get(..1).unwrap_or("?"),
                "path": parts.last().copied().unwrap_or_default(),
                "orig": if parts.len() > 1 { Some(parts[0]) } else { None },
            })
        })
        .collect()
}

fn is_hash(h: &str) -> bool {
    (7..=64).contains(&h.len()) && h.chars().all(|c| c.is_ascii_hexdigit())
}

fn history(dir: &str) -> Result<Value, String> {
    if !has_head(dir) {
        return Ok(json!({ "base": null, "commits": [] }));
    }
    let current = current_branch(dir);
    let all = bases(dir);
    let base = if all.iter().any(|(n, _)| *n == current) {
        None
    } else {
        all.into_iter().next()
    };
    let range = base.as_ref().map(|(_, s)| format!("{s}..HEAD")).unwrap_or_else(|| "HEAD".into());
    let out = ok(git(dir, &["log", "-n", "200", "--format=%H%x1f%h%x1f%s%x1f%b%x1f%an%x1f%cr%x1e", &range])?)?;
    let unpushed: Vec<String> = ok(git(dir, &["rev-list", "-n", "500", "HEAD", "--not", "--remotes"])?)?
        .lines()
        .map(str::to_string)
        .collect();
    let commits: Vec<Value> = out
        .split('\u{1e}')
        .map(str::trim)
        .filter(|c| !c.is_empty())
        .map(|c| {
            let f: Vec<&str> = c.split('\u{1f}').collect();
            let get = |i: usize| f.get(i).copied().unwrap_or_default();
            json!({
                "hash": get(0),
                "short": get(1),
                "subject": get(2),
                "body": get(3).trim(),
                "author": get(4),
                "when": get(5),
                "pushed": !unpushed.iter().any(|u| u == get(0)),
            })
        })
        .collect();
    Ok(json!({ "base": base.map(|(n, _)| n), "commits": commits }))
}

fn commit_files(dir: &str, message: &Value) -> Result<Value, String> {
    let hash = message["hash"].as_str().unwrap_or_default();
    if !is_hash(hash) {
        return Err("bad-hash".into());
    }
    let out = ok(git(dir, &["show", "-M", "--name-status", "--format=", hash])?)?;
    Ok(json!({ "hash": hash, "files": name_status(&out) }))
}

fn undo(dir: &str, message: &Value) -> Result<Value, String> {
    let hash = message["hash"].as_str().unwrap_or_default();
    if !is_hash(hash) {
        return Err("bad-hash".into());
    }
    let head = ok(git(dir, &["rev-parse", "HEAD"])?)?;
    if head.trim() != hash {
        return Err("not-head".into());
    }
    let first = ok(git(dir, &["rev-list", "-n", "1", "HEAD", "--not", "--remotes"])?)?;
    if first.trim() != hash {
        return Err("pushed".into());
    }
    if !quiet(dir, &["rev-parse", "--verify", "--quiet", "HEAD~1"]) {
        return Err("first-commit".into());
    }
    let text = ok(git(dir, &["log", "-1", "--format=%B"])?)?.trim_end().to_string();
    ok(git(dir, &["reset", "--soft", "HEAD~1"])?)?;
    host::state_set(&format!("draft:{dir}"), Some(&text));
    Ok(json!({ "message": text }))
}

fn stashes(dir: &str) -> Result<Value, String> {
    let out = ok(git(dir, &["stash", "list", "--format=%gd%x1f%H%x1f%gs%x1f%cr"])?)?;
    let list: Vec<Value> = out
        .lines()
        .filter(|l| !l.is_empty())
        .map(|l| {
            let f: Vec<&str> = l.split('\u{1f}').collect();
            let get = |i: usize| f.get(i).copied().unwrap_or_default();
            let files = git(dir, &["stash", "show", "--include-untracked", "--name-status", get(0)])
                .ok()
                .filter(|r| r.code == 0)
                .or_else(|| git(dir, &["stash", "show", "--name-status", get(0)]).ok().filter(|r| r.code == 0))
                .map(|r| name_status(&r.out))
                .unwrap_or_default();
            json!({ "ref": get(0), "hash": get(1), "subject": get(2), "when": get(3), "files": files })
        })
        .collect();
    Ok(json!(list))
}

fn stash_action(dir: &str, message: &Value) -> Result<Value, String> {
    let action = message["action"].as_str().unwrap_or_default();
    if !matches!(action, "apply" | "pop" | "drop") {
        return Err(format!("Unknown stash action {action}."));
    }
    let reference = message["ref"].as_str().unwrap_or_default();
    let index = reference.strip_prefix("stash@{").and_then(|r| r.strip_suffix('}')).unwrap_or_default();
    if index.is_empty() || !index.chars().all(|c| c.is_ascii_digit()) {
        return Err("stash-moved".into());
    }
    let hash = message["hash"].as_str().unwrap_or_default();
    let now = ok(git(dir, &["rev-parse", "--verify", "--quiet", reference])?).map_err(|_| "stash-moved".to_string())?;
    if now.trim() != hash {
        return Err("stash-moved".into());
    }
    ok(git(dir, &["stash", action, reference])?)?;
    Ok(json!({}))
}

#[derive(Default)]
struct Tree {
    path: String,
    head: String,
    branch: Option<String>,
    bare: bool,
    prunable: bool,
}

fn tree_list(dir: &str) -> Result<Vec<Tree>, String> {
    let out = ok(git(dir, &["worktree", "list", "--porcelain"])?)?;
    let mut list = Vec::new();
    for block in out.split("\n\n") {
        let mut t = Tree::default();
        for line in block.lines() {
            if let Some(p) = line.strip_prefix("worktree ") {
                t.path = p.to_string();
            } else if let Some(h) = line.strip_prefix("HEAD ") {
                t.head = h.to_string();
            } else if let Some(b) = line.strip_prefix("branch ") {
                t.branch = Some(b.trim_start_matches("refs/heads/").to_string());
            } else if line == "bare" {
                t.bare = true;
            } else if line.starts_with("prunable") {
                t.prunable = true;
            }
        }
        if !t.path.is_empty() {
            list.push(t);
        }
    }
    Ok(list)
}

fn change_count(path: &str) -> Option<usize> {
    let r = git(path, &["status", "--porcelain", "--untracked-files=all"]).ok()?;
    (r.code == 0).then(|| r.out.lines().filter(|l| !l.is_empty()).count())
}

fn working(path: &str) -> bool {
    host::agents().unwrap_or_default().iter().any(|a| a.agent.dir == path && a.status == "working")
}

fn worktrees(dir: &str) -> Result<Value, String> {
    let root = toplevel(dir)?;
    let agents = host::agents().unwrap_or_default();
    let list = tree_list(dir)?;
    let items: Vec<Value> = list
        .iter()
        .enumerate()
        .filter(|(_, t)| !t.bare)
        .map(|(i, t)| {
            let here: Vec<Value> = agents
                .iter()
                .filter(|a| a.agent.dir == t.path)
                .map(|a| json!({ "id": a.agent.id, "name": a.agent.name, "status": a.status }))
                .collect();
            json!({
                "path": t.path,
                "branch": t.branch,
                "head": cut(&t.head, 7),
                "main": i == 0,
                "current": t.path == root,
                "prunable": t.prunable,
                "changes": if t.prunable { None } else { change_count(&t.path) },
                "agents": here,
            })
        })
        .collect();
    Ok(json!({ "main": list.first().map(|t| t.path.clone()), "items": items }))
}

fn find_stash(dir: &str, hash: &str) -> Option<String> {
    let out = git(dir, &["stash", "list", "--format=%gd %H"]).ok()?.out;
    out.lines()
        .find_map(|l| l.split_once(' ').filter(|(_, h)| *h == hash).map(|(r, _)| r.to_string()))
}

fn bring_back(dir: &str, message: &Value) -> Result<Value, String> {
    let path = message["path"].as_str().unwrap_or_default();
    let list = tree_list(dir)?;
    let main = list.first().ok_or("no-worktree")?.path.clone();
    let tree = list.iter().skip(1).find(|t| t.path == path).ok_or("no-worktree")?;
    let branch = tree.branch.clone().ok_or("detached")?;
    if working(path) {
        return Err("agent-working".into());
    }
    if change_count(&main).unwrap_or(1) > 0 {
        return Err("main-dirty".into());
    }
    let stashed = change_count(path).unwrap_or(0) > 0;
    let mut hash = String::new();
    if stashed {
        ok(git(path, &["stash", "push", "--include-untracked", "-m", &branch])?)?;
        hash = ok(git(path, &["rev-parse", "stash@{0}"])?)?.trim().to_string();
    }
    if let Err(error) = ok(git(&main, &["worktree", "remove", path])?) {
        if stashed {
            if let Some(reference) = find_stash(path, &hash) {
                let _ = git(path, &["stash", "pop", &reference]);
            }
        }
        return Err(error);
    }
    let _ = git(&main, &["worktree", "prune"]);
    host::state_set(&format!("moved:{path}"), Some(&main));
    let kept = |e: String| if stashed { format!("kept-in-stash\n{e}") } else { e };
    ok(git(&main, &["switch", &branch])?).map_err(kept)?;
    if stashed {
        let reference = find_stash(&main, &hash).ok_or_else(|| "kept-in-stash".to_string())?;
        ok(git(&main, &["stash", "pop", &reference])?).map_err(|e| format!("kept-in-stash\n{e}"))?;
    }
    Ok(json!({ "branch": branch, "main": main }))
}

fn remove_worktree(dir: &str, message: &Value) -> Result<Value, String> {
    let path = message["path"].as_str().unwrap_or_default();
    let list = tree_list(dir)?;
    let main = list.first().ok_or("no-worktree")?.path.clone();
    let tree = list.iter().skip(1).find(|t| t.path == path).ok_or("no-worktree")?;
    if working(path) {
        return Err("agent-working".into());
    }
    if !tree.prunable {
        let mut args = vec!["worktree", "remove"];
        if message["force"].as_bool().unwrap_or(false) {
            args.push("--force");
        }
        args.push(path);
        ok(git(&main, &args)?)?;
    }
    let _ = git(&main, &["worktree", "prune"]);
    Ok(json!({}))
}

fn generate(dir: &str, message: &Value) -> Result<Value, String> {
    let files = strs(&message["files"]);
    let untracked = strs(&message["untracked"]);
    if files.is_empty() {
        return Err("no-files".into());
    }
    let tracked: Vec<&str> = files.iter().copied().filter(|f| !untracked.contains(f)).collect();
    let mut text = String::new();
    if !tracked.is_empty() {
        let mut args = vec!["diff", "--no-ext-diff", "-M", if has_head(dir) { "HEAD" } else { "--cached" }, "--"];
        args.extend(&tracked);
        text.push_str(&ok(git(dir, &args)?)?);
    }
    for f in &untracked {
        if text.len() > GEN_LIMIT {
            break;
        }
        if let Ok(r) = git(dir, &["diff", "--no-ext-diff", "--no-index", "--", "/dev/null", f]) {
            text.push_str(&r.out);
        }
    }
    let text = cut(&text, GEN_LIMIT);
    if text.trim().is_empty() {
        return Err("no-diff".into());
    }
    let key: String = message["key"]
        .as_str()
        .unwrap_or_default()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-')
        .collect();
    let mut prompt = String::from(
        "Write the subject of a git commit for the diff given on standard input, as one line: `<type>: <summary>`. <type> is feat for a new feature or behaviour, fix for a bug fix, refactor for a change that keeps the behaviour (cleanup, restructuring, renaming). <summary> is in the imperative, 60 characters at most. Reply with that line only: no ticket key, no quotes, no period, no body.",
    );
    let recent = git(dir, &["log", "-n", "8", "--format=%s"])
        .ok()
        .filter(|r| r.code == 0)
        .map(|r| r.out)
        .unwrap_or_default();
    if !recent.trim().is_empty() {
        prompt.push_str(&format!(" Write it in the language of these recent commit subjects:\n{}", recent.trim()));
    }
    let args: Vec<String> = ["-p", prompt.as_str(), "--model", "haiku", "--tools", "", "--no-session-persistence"]
        .iter()
        .map(|s| s.to_string())
        .collect();
    let out = host::exec_input("claude", &args, Some(&host::data_dir()), text)?;
    if out.code != 0 {
        let error = if out.stderr.trim().is_empty() { out.stdout } else { out.stderr };
        return Err(format!("generate-failed\n{}", error.trim()));
    }
    let (kind, summary) = subject_only(&out.stdout, &key);
    if summary.is_empty() {
        return Err("generate-failed".into());
    }
    let message = if key.is_empty() {
        format!("{kind}: {summary}")
    } else {
        format!("{kind}: [{key}] {summary}")
    };
    Ok(json!({ "message": message }))
}

fn operation(dir: &str) -> Option<&'static str> {
    if quiet(dir, &["rev-parse", "-q", "--verify", "MERGE_HEAD"]) {
        Some("merge")
    } else if quiet(dir, &["rev-parse", "-q", "--verify", "REBASE_HEAD"]) {
        Some("rebase")
    } else {
        None
    }
}

fn remote_name(dir: &str) -> Result<String, String> {
    let remotes = ok(git(dir, &["remote"])?)?;
    remotes
        .lines()
        .find(|r| *r == "origin")
        .or_else(|| remotes.lines().next())
        .map(str::to_string)
        .ok_or_else(|| "no-remote".to_string())
}

fn branch_list(dir: &str) -> Result<Value, String> {
    let root = toplevel(dir)?;
    let current = current_branch(dir);
    let out = ok(git(
        dir,
        &[
            "for-each-ref",
            "--sort=-committerdate",
            "--format=%(refname)%1f%(refname:short)%1f%(upstream:short)%1f%(upstream:track,nobracket)%1f%(worktreepath)%1f%(objectname:short)%1f%(contents:subject)%1f%(committerdate:relative)",
            "refs/heads",
            "refs/remotes",
        ],
    )?)?;
    let mut local = Vec::new();
    let mut remote = Vec::new();
    for line in out.lines() {
        let f: Vec<&str> = line.split('\u{1f}').collect();
        let get = |i: usize| f.get(i).copied().unwrap_or_default();
        if get(0).ends_with("/HEAD") {
            continue;
        }
        let count = |word: &str| -> u64 {
            get(3)
                .split(", ")
                .find_map(|p| p.strip_prefix(word).map(|n| n.trim().parse().unwrap_or(0)))
                .unwrap_or(0)
        };
        if get(0).starts_with("refs/heads/") {
            let tree = get(4);
            local.push(json!({
                "name": get(1),
                "upstream": if get(2).is_empty() { None } else { Some(get(2)) },
                "ahead": count("ahead "),
                "behind": count("behind "),
                "gone": get(3) == "gone",
                "worktree": if !tree.is_empty() && tree != root { Some(tree) } else { None },
                "head": get(5),
                "subject": get(6),
                "when": get(7),
                "current": get(1) == current,
            }));
        } else {
            remote.push(json!({ "name": get(1), "head": get(5), "subject": get(6), "when": get(7) }));
        }
    }
    Ok(json!({ "current": current, "local": local, "remote": remote, "operation": operation(dir) }))
}

fn local_branch(dir: &str, name: &str) -> Result<(), String> {
    plain(name)?;
    if has_ref(dir, &format!("refs/heads/{name}")) {
        Ok(())
    } else {
        Err("no-branch".into())
    }
}

fn merge(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["branch"].as_str().unwrap_or_default();
    plain(name)?;
    let ran = git(dir, &["merge", "--no-edit", name])?;
    if ran.code == 0 {
        Ok(json!({ "output": ran.out.trim() }))
    } else {
        Err(format!("{}{}", ran.out, ran.err).trim().to_string())
    }
}

fn rebase(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["branch"].as_str().unwrap_or_default();
    plain(name)?;
    let ran = git(dir, &["rebase", "--autostash", name])?;
    if ran.code == 0 {
        Ok(json!({}))
    } else {
        Err(format!("{}{}", ran.err, ran.out).trim().to_string())
    }
}

fn rename(dir: &str, message: &Value) -> Result<Value, String> {
    let from = message["from"].as_str().unwrap_or_default();
    let to = message["to"].as_str().unwrap_or_default().trim();
    local_branch(dir, from)?;
    plain(to)?;
    ok(git(dir, &["check-ref-format", "--branch", to])?).map_err(|_| "bad-name".to_string())?;
    if has_ref(dir, &format!("refs/heads/{to}")) {
        return Err("exists".into());
    }
    ok(git(dir, &["branch", "-m", from, to])?)?;
    Ok(json!({ "branch": to }))
}

fn delete_branch(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["branch"].as_str().unwrap_or_default();
    local_branch(dir, name)?;
    if name == current_branch(dir) {
        return Err("current-branch".into());
    }
    if !message["force"].as_bool().unwrap_or(false) {
        let merged = quiet(dir, &["merge-base", "--is-ancestor", name, "HEAD"])
            || git(dir, &["rev-parse", "--abbrev-ref", &format!("{name}@{{upstream}}")])
                .ok()
                .filter(|r| r.code == 0)
                .is_some_and(|r| quiet(dir, &["merge-base", "--is-ancestor", name, r.out.trim()]));
        if !merged {
            return Err("not-merged".into());
        }
    }
    ok(git(dir, &["branch", "-D", name])?)?;
    Ok(json!({}))
}

fn push_branch(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["branch"].as_str().unwrap_or_default();
    local_branch(dir, name)?;
    let tracked = git(dir, &["config", "--get", &format!("branch.{name}.remote")])
        .ok()
        .filter(|r| r.code == 0)
        .map(|r| r.out.trim().to_string());
    let ran = match tracked {
        Some(remote) => git(dir, &["push", &remote, name])?,
        None => git(dir, &["push", "-u", &remote_name(dir)?, name])?,
    };
    if ran.code == 0 { Ok(json!({})) } else { Err(ran.err.trim().to_string()) }
}

fn delete_remote(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["branch"].as_str().unwrap_or_default();
    plain(name)?;
    if !has_ref(dir, &format!("refs/remotes/{name}")) {
        return Err("no-branch".into());
    }
    let (remote, branch) = name.split_once('/').ok_or("no-branch")?;
    plain(branch)?;
    let ran = git(dir, &["push", remote, "--delete", branch])?;
    if ran.code == 0 { Ok(json!({})) } else { Err(ran.err.trim().to_string()) }
}

fn abort(dir: &str) -> Result<Value, String> {
    match operation(dir) {
        Some("merge") => ok(git(dir, &["merge", "--abort"])?)?,
        Some("rebase") => ok(git(dir, &["rebase", "--abort"])?)?,
        _ => return Err("no-operation".into()),
    };
    Ok(json!({}))
}

fn continue_rebase(dir: &str) -> Result<Value, String> {
    if operation(dir) != Some("rebase") {
        return Err("no-operation".into());
    }
    ok(git(dir, &["add", "-u"])?)?;
    let ran = git(dir, &["-c", "core.editor=true", "rebase", "--continue"])?;
    if ran.code == 0 {
        Ok(json!({}))
    } else {
        Err(format!("{}{}", ran.err, ran.out).trim().to_string())
    }
}

fn config(dir: &str, key: &str) -> Option<String> {
    git(dir, &["config", "--get", key])
        .ok()
        .filter(|r| r.code == 0)
        .map(|r| r.out.trim().to_string())
}

fn update_branch(dir: &str, message: &Value) -> Result<Value, String> {
    let name = message["branch"].as_str().unwrap_or_default();
    local_branch(dir, name)?;
    if name == current_branch(dir) {
        return pull(dir).map(|_| json!({ "current": true }));
    }
    let full = format!("refs/heads/{name}");
    let tree = ok(git(dir, &["for-each-ref", "--format=%(worktreepath)", &full])?)?;
    if !tree.trim().is_empty() {
        return Err("in-worktree".into());
    }
    let remote = config(dir, &format!("branch.{name}.remote")).ok_or("no-upstream")?;
    let merge = config(dir, &format!("branch.{name}.merge")).ok_or("no-upstream")?;
    if remote != "." {
        plain(&remote)?;
        let ran = git(dir, &["fetch", &remote, &merge])?;
        if ran.code != 0 {
            return Err(ran.err.trim().to_string());
        }
    }
    let upstream = ok(git(dir, &["rev-parse", "--symbolic-full-name", &format!("{name}@{{upstream}}")])?).map_err(|_| "no-upstream".to_string())?;
    let upstream = upstream.trim();
    let old = ok(git(dir, &["rev-parse", &full])?)?.trim().to_string();
    let new = ok(git(dir, &["rev-parse", upstream])?)?.trim().to_string();
    if old == new {
        return Ok(json!({ "updated": 0 }));
    }
    if !quiet(dir, &["merge-base", "--is-ancestor", &old, &new]) {
        return Err("diverged".into());
    }
    let count = ok(git(dir, &["rev-list", "--count", &format!("{old}..{new}")])?)?
        .trim()
        .parse::<u64>()
        .unwrap_or(0);
    ok(git(dir, &["update-ref", "-m", "update from upstream", &full, &new, &old])?)?;
    Ok(json!({ "updated": count }))
}

fn subject_only(reply: &str, key: &str) -> (&'static str, String) {
    let line = reply
        .lines()
        .map(str::trim)
        .find(|l| !l.is_empty() && !l.starts_with("```"))
        .unwrap_or_default()
        .trim_matches(|c| c == '"' || c == '`' || c == '\'');
    let mut kind = "feat";
    let mut text = line;
    if let Some((head, rest)) = text.split_once(':') {
        let head = head.trim().to_ascii_lowercase();
        let word = head.split(['(', '!']).next().unwrap_or_default();
        if !head.is_empty() && head.len() <= 16 && head.chars().all(|c| c.is_ascii_alphanumeric() || "()!-_".contains(c)) {
            kind = match word {
                "fix" | "bugfix" | "hotfix" => "fix",
                "refactor" | "refacto" | "chore" | "style" | "perf" => "refactor",
                _ => "feat",
            };
            text = rest;
        }
    }
    text = text.trim();
    if !key.is_empty() {
        for form in [format!("[{key}]"), key.to_string()] {
            if let Some(rest) = text.strip_prefix(form.as_str()) {
                text = rest.trim_start_matches([' ', ':', '-']);
            }
        }
    }
    (kind, text.trim().trim_end_matches('.').to_string())
}

fn outgoing(dir: &str, message: &Value) -> Result<Value, String> {
    let branch = message["branch"]
        .as_str()
        .filter(|b| !b.is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| current_branch(dir));
    if branch.is_empty() {
        return Err("detached".into());
    }
    local_branch(dir, &branch)?;
    let upstream = git(dir, &["rev-parse", "--abbrev-ref", "--symbolic-full-name", &format!("{branch}@{{upstream}}")])
        .ok()
        .filter(|r| r.code == 0)
        .map(|r| r.out.trim().to_string());
    let target = match &upstream {
        Some(u) => u.clone(),
        None => format!("{}/{branch}", remote_name(dir)?),
    };
    let format = "--format=%H%x1f%h%x1f%s%x1f%an%x1f%cr%x1e";
    let range = upstream.as_ref().map(|u| format!("{u}..{branch}"));
    let args: Vec<&str> = match &range {
        Some(r) => vec!["log", "-n", "200", format, r],
        None => vec!["log", "-n", "200", format, &branch, "--not", "--remotes"],
    };
    let out = ok(git(dir, &args)?)?;
    let commits: Vec<Value> = out
        .split('\u{1e}')
        .map(str::trim)
        .filter(|c| !c.is_empty())
        .map(|c| {
            let f: Vec<&str> = c.split('\u{1f}').collect();
            let get = |i: usize| f.get(i).copied().unwrap_or_default();
            json!({ "hash": get(0), "short": get(1), "subject": get(2), "author": get(3), "when": get(4) })
        })
        .collect();
    Ok(json!({ "branch": branch, "target": target, "new": upstream.is_none(), "commits": commits }))
}

fn resolve_dir(dir: &str) -> String {
    let key = format!("moved:{dir}");
    if let Some(to) = host::state_get(&key) {
        if !quiet(dir, &["rev-parse", "--show-toplevel"]) {
            return to;
        }
        host::state_set(&key, None);
    }
    dir.to_string()
}

fn badge(project: &str, status: &Value) {
    if project.is_empty() {
        return;
    }
    let changes = status["changes"].as_array().map(|a| a.len()).unwrap_or(0);
    let conflicts = status["changes"]
        .as_array()
        .map(|a| a.iter().filter(|c| c["kind"] == "conflict").count())
        .unwrap_or(0);
    let ahead = status["branch"]["ahead"].as_u64().unwrap_or(0);
    let text = match (changes, ahead) {
        (0, 0) => None,
        (c, 0) => Some(c.to_string()),
        (0, a) => Some(format!("↑{a}")),
        (c, a) => Some(format!("{c} ↑{a}")),
    };
    host::set_project_badge(ITEM, project, text.as_deref());
    let mut all: serde_json::Map<String, Value> = host::state_get("conflicts").and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
    if conflicts > 0 {
        all.insert(project.to_string(), json!(conflicts));
    } else {
        all.remove(project);
    }
    let saved = Value::Object(all.clone()).to_string();
    host::state_set("conflicts", if all.is_empty() { None } else { Some(&saved) });
    let total: u64 = all.values().filter_map(Value::as_u64).sum();
    let only = (all.len() == 1).then(|| all.keys().next().cloned()).flatten();
    let detail = if total == 1 {
        "1 file in conflict".to_string()
    } else {
        format!("{total} files in conflict")
    };
    let _ = host::set_waiting(ITEM, total as u32, (total > 0).then_some(detail.as_str()), only.as_deref());
}

fn refresh_agent(agent: &Agent) {
    let dir = resolve_dir(&agent.dir);
    if let Ok(s) = status(&dir) {
        badge(&agent.project, &s);
    }
    host::panel_post(PANEL, &json!({ "type": "changed", "dir": dir }).to_string());
}

fn answer(rid: &Value, kind: &str, result: Result<Value, String>) {
    let reply = match result {
        Ok(data) => json!({ "rid": rid, "type": kind, "ok": true, "data": data }),
        Err(error) => json!({ "rid": rid, "type": kind, "ok": false, "error": error }),
    };
    host::panel_post(PANEL, &reply.to_string());
}

fn on_panel(agent: Option<Agent>, data: &str) {
    let data: Value = serde_json::from_str(data).unwrap_or_default();
    let message = &data["message"];
    let rid = &message["rid"];
    let kind = message["type"].as_str().unwrap_or_default();
    let Some(agent) = agent.filter(|a| !a.dir.is_empty()) else {
        answer(rid, kind, Err("no-agent".into()));
        return;
    };
    let dir = resolve_dir(&agent.dir);
    let dir = dir.as_str();
    let result = match kind {
        "ready" | "status" => status(dir).map(|mut s| {
            badge(&agent.project, &s);
            s["counts"] = counts(dir);
            s
        }),
        "diff" => diff(
            dir,
            message["path"].as_str().unwrap_or_default(),
            message["orig"].as_str(),
            message["kind"].as_str().unwrap_or_default(),
        ),
        "commit" => commit(dir, message),
        "push" => push(dir).map(|out| json!({ "output": out })),
        "pull" => pull(dir),
        "fetch" => fetch(dir),
        "rollback" => rollback(dir, message),
        "branches" => branches(dir),
        "branch-list" => branch_list(dir),
        "outgoing" => outgoing(dir, message),
        "merge" => merge(dir, message),
        "update-branch" => update_branch(dir, message),
        "rebase" => rebase(dir, message),
        "rename" => rename(dir, message),
        "delete-branch" => delete_branch(dir, message),
        "push-branch" => push_branch(dir, message),
        "delete-remote" => delete_remote(dir, message),
        "abort" => abort(dir),
        "continue" => continue_rebase(dir),
        "switch" => switch(dir, message),
        "create" => create(dir, message),
        "history" => history(dir),
        "commit-files" => commit_files(dir, message),
        "undo" => undo(dir, message),
        "stashes" => stashes(dir),
        "stash" => stash_action(dir, message),
        "worktrees" => worktrees(dir),
        "bring-back" => bring_back(dir, message),
        "remove-worktree" => remove_worktree(dir, message),
        "generate" => generate(dir, message),
        "open" => host::open_in_editor(
            &agent.id,
            message["path"].as_str().unwrap_or_default(),
            message["line"].as_u64().map(|n| n as u32),
        )
        .map(|_| json!({})),
        "show-agent" => host::show_agent(message["id"].as_str().unwrap_or_default()).map(|_| json!({})),
        "draft" => {
            let text = message["text"].as_str().unwrap_or_default();
            let key = format!("draft:{dir}");
            if text.trim().is_empty() || text.len() > DRAFT_LIMIT {
                host::state_set(&key, None);
            } else {
                host::state_set(&key, Some(text));
            }
            return;
        }
        _ => Err(format!("Unknown message {kind}.")),
    };
    answer(rid, kind, result);
}

impl Extension for GitChanges {
    fn on_event(name: String, agent: Option<Agent>, data: String) {
        match name.as_str() {
            "panel.message" => on_panel(agent, &data),
            "agent.done" => {
                if let Some(agent) = agent {
                    refresh_agent(&agent);
                }
            }
            "started" => {
                let mut seen: Vec<String> = Vec::new();
                for a in host::agents().unwrap_or_default().into_iter().take(40) {
                    if a.agent.dir.is_empty() || seen.contains(&a.agent.project) {
                        continue;
                    }
                    seen.push(a.agent.project.clone());
                    let dir = resolve_dir(&a.agent.dir);
                    if let Ok(s) = status(&dir) {
                        badge(&a.agent.project, &s);
                    }
                }
            }
            _ => {}
        }
    }
}

squadron_extension!(GitChanges);
