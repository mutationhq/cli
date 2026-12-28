# Commands and exit codes

## What a command reads

| Input | Written | What is read |
| --- | --- | --- |
| The worktree, the default | `--at worktree` | Tracked files and untracked ones not ignored, as `git add` would store them |
| A revision | `--at REV` | That commit's tree |
| A comparison | `--at A..B` | Head `B` against base `A` |
| A folder without git | `--path PATH` | Its files as they are |

## run

```
mutation run [--at REV] [--history SPAN] [--exclude GLOB]...
```

Index HEAD, the worktree, then the last 100 commits, newest first, into `~/.mutation`, and tell the files, bytes, languages and quality. `mutation` alone runs it. Every other command indexes what it reads on its own. Formats: `text`, `json` (`mutation-run`).

## query

```
mutation query <kind> ... [--at REV|A..B|worktree] [--rows N] [--next TOKEN] [--exact] [--print-sql]
```

The kinds are `sql`, `cypher`, `find` (`--case`, `--like`, `--fuzzy`), `definition`, `outline`, `references`, `uses`, `callers`, `callees`, `importers`, `imports`, `impact` (`--bound N`, 64 by default), `tests` (`--selectors pytest|unittest`), `path`, `diff` (`--order`), `review`, `search` (`--case`, `--rank`, `--in`), `metrics` (`--level`, `--metric`, `--delta`, `--judge`, `--max METRIC=N`; exit 3 where a rule is broken), `history` (`--of churn` and `--of hotspots` with `--at A..B`; `--of ownership` and `--of cochange` at one revision), `descent`, `similar`, `duplicates` and `schema` (`--relation`, `--metric`, `--kind`). `impact`, `tests` and `review` with no key read a change: the worktree's, or `--at A..B`. A key is a name, `PATH#N` or `PATH:LINE:COLUMN`. Formats: `text`, `json`, `jsonl`, `csv`.

## context

```
mutation context [TARGET...] [--at REV|worktree] [--budget N] [--depth N]
```

The code around targets (keys, files, or lines `PATH:START-END`), ranked within `--budget` tokens (8,000) up to `--depth` hops (2 around a definition, 0 around a file); without a target, the worktree's changes. Formats: `markdown`, `xml`, `json`. A target past the budget exits 4 (`over_budget`).

## studio

`mutation studio` opens the studio in the browser and indexes the folders it holds on each change until stopped, so every read of their worktrees takes their latest state at once. One runs per user, in its own terminal. `mutation studio --no-open --format jsonl` writes one JSON line an event (`indexed`, `idle`, `synced`, `rescan`, `error`).

## Global options

`-p`/`--path PATH` (the repository or folder, relative to the current folder), `--format F`, `--threads N`, `--memory SIZE`, `--no-index` (answer from what is indexed, exit 4 past it), `--config FILE`, `--color auto|always|never`, `-q`/`--quiet`/`--silent`, `-v`/`--verbose` (an error's code), `-V`/`--version`.

## Exit codes

| Code | Meaning | Error codes |
| --- | --- | --- |
| 0 | Done | |
| 1 | Failed: I/O, a fault of the program itself, an output not written, a corrupt or incompatible store, a studio that is busy | `io`, `defect`, `output`, `corrupt`, `incompatible`, `busy` |
| 2 | Usage: arguments, configuration, a query that does not parse, a revision, a name or a key that does not resolve, a page token whose answer changed; a step of `install` refused because a file of that name is not Mutation's | `usage`, `config`, `revision_unknown`, `branch_unknown`, `worktree_unknown`, `name_invalid`, `not_a_repository`, `key_unknown`, `key_ambiguous`, `query_syntax`, `query_unknown`, `query_unsupported`, `query_type`, `stale_continuation`, `conflict` |
| 3 | A rule is broken: `query metrics --judge` (or a bound given to `query metrics`), `query review`, the pre-push hook | `findings` |
| 4 | Incomplete: an answer that is not exact under `--exact`, a build that left files out (each named with its reason), a bound that cut an answer, `--no-index` past what is stored, `context` past its budget | `inexact`, `not_indexed`, `over_budget`, `incomplete` |
| 130 | Interrupted (Ctrl-C); the message names the phase reached | `interrupted` |
