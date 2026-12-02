# Commands and exit codes

## What a command reads

| Input | Written | What is read |
| --- | --- | --- |
| A revision | `--at REV` | That commit's tree; HEAD by default |
| A comparison | `--at A..B` | Head `B` against base `A` (`query diff`, `metrics`, `structure`) |
| The worktree | `--at worktree` | Tracked files and untracked ones not ignored, as `git add` would store them |
| A folder without git | `PATH` (`run`) | Its files as they are |

## run

```
mutation run [--at REV | --history SPAN]
```

Index a revision (HEAD by default) or a history into `.mutation/store` and tell its files, bytes and languages. `mutation` alone runs it. Every other command indexes what it reads on its own. Formats: `text`, `json` (`mutation-run`, with `languages`).

## query

```
mutation query <kind> ... [--at REV|A..B|worktree] [--rows N] [--exact] [--print-sql]
```

The kinds are `sql`, `cypher`, `find`, `definition`, `outline`, `references`, `callers`, `callees`, `importers`, `impact` (`--bound N`, 64 by default), `path`, `diff`, `search` (`--whole`), `metrics` (`--level`, `--metric`, `--delta`), `structure` (rules such as `--max-cyclomatic N`, `--layer NAME=GLOB`; exit 3 where a rule decides against), `similar` and `schema`. A key is a definition's name or `PATH#ORDER`. Formats: `text`, `json`, `jsonl`, `csv`.

## context

```
mutation context [TARGET...] [--at REV|worktree] [--budget N] [--depth N]
```

The code around targets (keys or paths), ranked within `--budget` tokens (8,000) up to `--depth` hops (2); without a target, the worktree's changes. Formats: `markdown`, `xml`, `json`. A target past the budget exits 4 (`over_budget`).

## studio

`mutation studio` opens the studio in the browser and indexes the folders it holds on each change until stopped, so every read of their worktrees takes their latest state at once. One runs per user, in its own terminal. `mutation studio --no-open --format jsonl` writes one JSON line an event (`indexed`, `idle`, `synced`, `rescan`, `error`).

## Global options

`-p`/`--path PATH` (the repository or folder, relative to the current folder), `--format F`, `--threads N`, `--no-index` (answer from what is indexed, exit 4 past it), `--config FILE`, `--color auto|always|never`, `-q`/`--quiet`/`--silent`, `-v`/`--verbose` (an error's code), `-V`/`--version`.

## Exit codes

| Code | Meaning | Error codes |
| --- | --- | --- |
| 0 | Done | |
| 1 | Failed: I/O, an output not written, a corrupt or incompatible store | `io`, `output`, `corrupt`, `incompatible` |
| 2 | Usage: arguments, settings, a revision or key that does not resolve | `usage`, `config`, `revision_unknown`, `key_unknown`, `key_ambiguous`, `query_syntax`, `query_unknown`, `query_unsupported`, `query_type`, `conflict` |
| 3 | `query structure` decided against a rule | `findings` |
| 4 | Incomplete: an answer under `--exact`, `--no-index` past the store, `context` past its budget, a bound that cut an answer | `inexact`, `not_indexed`, `over_budget`, `incomplete` |
| 5 | A feature this build does not have yet | `not_implemented` |
| 130 | Interrupted | `interrupted` |
