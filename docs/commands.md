# Commands

`mutation` is also installed as `mut`, the same program by a shorter name: its help and errors name the one you typed (npm's commands on Windows always say `mutation`). `mutation` alone runs `run`.

Every command parses its arguments in full and refuses an invalid combination with exit 2 before it does any work. Data goes to stdout; progress, summaries, warnings and errors go to stderr. Text is the default, and a machine format is chosen with `--format`, never by whether stdout is a terminal.

## Global options

| Option | Meaning |
| --- | --- |
| `-p`, `--path PATH` | The repository or the folder to work on, relative to the current folder (default `.`) |
| `--format F` | The format of the output: `text`, `json`, `jsonl`, `csv`, `markdown`, `xml`, as each command allows |
| `--threads N` | The CPUs the work uses (default: each CPU) |
| `--no-index` | Answer from what the store holds and never index; exit 4 past it |
| `--config FILE` | A machine settings file read over the user's; it must exist |
| `--color auto\|always\|never` | `auto` honours `NO_COLOR`, `CLICOLOR_FORCE`, `FORCE_COLOR` and `CLICOLOR=0` |
| `-q`, `--quiet`, `--silent` | Print nothing on stderr but errors (also `MUT_QUIET=1`) |
| `-v`, `--verbose` | Name each error's code |
| `-V`, `--version` | The version; with `--format json`, the build's details |

On a terminal, `mutation` shows a spinner while it works and its results in color; through a pipe, in CI or with `TERM=dumb` it writes plain lines, with ASCII symbols on a dumb terminal.

## What a command reads

| Input | Written | What is read |
| --- | --- | --- |
| A revision | `--at REV` (git's syntax) | That commit's tree; HEAD by default |
| A comparison | `--at A..B` | Head `B` against base `A` (`diff`, `metrics`, `structure`) |
| The worktree | `--at worktree` | Tracked files and untracked ones not ignored, as `git add` would store them |
| A history | `--history A..B` or `--history N` | The first-parent commits of the span (`run`) |
| A folder without git | `PATH` | Its files as they are |

## `run`

```
mutation run [--at REV | --history SPAN]
```

Index a revision (HEAD by default), or each commit of a history, into the repository's store (`.mutation/store`), which every worktree of the repository shares, and tell what it holds. Other commands index what they read on their own; this one fills the store ahead. A commit already indexed is not built again. `mutation` with no command runs it. In a folder without git, `mutation` (or `mutation run`) with no `--path` reads at most 50,000 files, so a run in `/` or your home folder stops there and says the run is incomplete (exit 4); `mutation --path PATH` reads the folder whole.

```console
$ mutation
✓ Indexed 6136264 (main) in 0.13s · .mutation/store
  3 files · 435 B of code
  █ TypeScript 49.7%  ▓ Rust 41.6%  ▒ Markdown 8.7%
  ████████████████████████████████▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▒▒▒▒▒
```

The summary names the store, the files read and their code's size, the binary and the skipped files, then the five languages with the most bytes and the rest as one, each with its share and its segment of one bar (in color on a terminal). `--format json` writes one `mutation-run` document: each commit, `languages` (`language`, `title`, `files`, `bytes`) of the last, and `skipped` (`reason`, `language`, `files`). Formats: `text`, `json`. Exits: 0 1 2 4 130.

## `query <kind>`

```
mutation query <kind> ... [--at REV|A..B|worktree] [--rows N] [--exact] [--print-sql]
```

Answer a question from the index; a revision the store lacks is indexed first. Each kind runs SQL from the index's catalog, and `--print-sql` shows it. On a terminal a text table fits its width, a long cell cut in its middle; through a pipe every cell is whole. After the rows, stderr says how many (`✓ 51 rows in 0.04s`) or that the answer is partial. Formats: `text`, `json`, `jsonl`, `csv`. Exits: 0 1 2 3 4 130.

| Kind | Answers |
| --- | --- |
| `sql QUERY` | SQL (`mutationql/1`: standard SQL with `GRAPH_TABLE` from SQL/PGQ), as text or `-` for stdin; `--param` binds `$1` on |
| `cypher QUERY` | Read-only openCypher |
| `find NAME` | The definitions of a name |
| `definition KEY` | Where a definition is |
| `outline PATH` | The definitions of a file |
| `references KEY` | Every reference to a definition |
| `callers KEY`, `callees KEY` | What calls a definition, what it calls |
| `importers PATH` | The imports that reach a file's definitions |
| `impact KEY` | What depends on a definition, within `--bound` hops (64 by default) |
| `path FROM TO` | A shortest path of calls from one definition to another |
| `diff` | The definitions added, removed or changed between two revisions: `--at A..B`, a commit against its first parent, or the worktree against HEAD |
| `search TEXT` | Names and string literals that hold a text (`--whole` for whole ones) |
| `metrics [PATH...]` | The metrics of definitions, files, folders or the repository (`--level`, `--metric`), at a revision or along `A..B` |
| `structure [PATH...]` | Structure's scores and the callables past its rules (`--max-cyclomatic`, `--max-lines`, `--layer`, `--boundary` and more); with `--at A..B` the head against its base. Exits 3 where a rule decides against |
| `similar [KEY]` | The definitions alike in structure to one, or every pair alike |
| `schema` | What the index holds: its relations and their columns, the graph's labels and kinds |

A key is a definition's name, or `PATH#ORDER` as `find` lists it. One that names nothing exits 2 (`key_unknown`); one that names several exits 2 (`key_ambiguous`) and lists each. `--rows` limits the rows (1,000 by default): an answer cut there says so and exits 0, or 4 under `--exact`.

```sh
mutation query find refund
mutation query callers run --format json
mutation query diff --at main..HEAD
mutation query sql 'SELECT path, name FROM definitions WHERE label = $1' --param Function
```

## `context`

```
mutation context [TARGET...] [--at REV|worktree] [--budget N] [--depth N]
```

Give the code around targets for an agent, as Markdown with each excerpt's path and original lines, within a budget of tokens (8,000 by default; tokens estimated as UTF-8 bytes divided by 4), up to `--depth` hops (2 by default). A target is a definition's key or a file's path; without one, the worktree's changes against HEAD. stderr tells the tokens it holds (`✓ 3,104 of 8,000 tokens · complete`). A target past the budget exits 4 (`over_budget`) with the targets' places alone. Formats: `markdown`, `xml`, `json`. Exits: 0 1 2 4 130.

## `watch`

```
mutation watch [--rescan MS] [--no-events]
```

Index the worktree each time it changes, until you stop it, so `mutation query --at worktree` in any other process reads its latest state at once. One `watch` serves one worktree; a second exits 2 (`conflict`).

What wakes it: a change of a file it reads (tracked, or untracked and not ignored), of `HEAD`, of git's index or of the refs. Changes made during a build are the next build's. Where the platform's file events are off (`--no-events`) or fail, it rescans every `--rescan` milliseconds (2,000).

In text it writes a line an update (`✓ Indexed +12.4s · 2 files in 0.21s`: the time since the watch began, the files the update wrote and its time). With `--format jsonl` it writes one JSON line an event: `indexed` (with `seq`, the state's `input`, its `completeness` and what the build did), `idle`, `synced`, `rescan` and `error`; on Ctrl-C the trailer `{"end":true,...}`, so a reader knows the stream ended whole. An error of one build is an event, and the watch goes on.

Exits: 130 when interrupted, 0 when the reader of its output closes it, 1 when it cannot watch, 2 for a usage error or a second watch.

```sh
# Print each state's number and the files its build wrote
mutation watch --format jsonl | jq -r --unbuffered 'select(.event == "indexed") | "\(.seq) \(.build.written)"'
```

## `config`

| Subcommand | What it does | Exits |
| --- | --- | --- |
| `config show [--at REV] [--settings REV]` | The repository's settings (HEAD's `mutation.yml` by default), each key with its origin, the file's revision and digest; and the machine's settings, each with its source | 0 1 2 |
| `config validate [FILE\|-] [--machine]` | Check one settings file strictly, by default the worktree's `mutation.yml` (with `--machine`, your `config.yml`); each invalid field and unknown key with its line and column | 0 1 2 |
| `config schema [repository\|machine]` | The JSON Schema of a settings file | 0 |
| `config init [--dry-run]` | Write `mutation.yml` with every default; never replaces an existing file | 0 1 |

Formats: `text`, `json`. See [configuration](configuration.md).

## `install`

```
mutation install agent [--agent auto|claude|codex|kiro|agents-md]... [--remove] [--dry-run] [--force]
mutation install hooks [--hook pre-push|pre-commit] [--remove] [--dry-run] [--force]
```

Set `mutation` up where it runs. Every file or block it writes is marked as Mutation's: running it again keeps it, a newer version replaces its own files, and `--remove` deletes only what is marked. `--dry-run` prints the plan and the command that applies it. A file of the same name that Mutation did not write is refused unless `--force`; the other steps still run, and the command exits 2 (`conflict`). Each step is a line on stderr (`✓ Wrote AGENTS.md`, `· Kept …`, `! Refused …`). Formats: `text`, `json`. Exits: 0 1 2.

**`install agent`** writes the [`mutation` skill](../skills/mutation/SKILL.md) of this version into `.claude/skills/mutation` (Claude Code), `.agents/skills/mutation` (Codex and other agents) or `.kiro/skills/mutation` (Kiro), and a marked block of lines in `AGENTS.md`, with an `@AGENTS.md` import in `CLAUDE.md` for Claude Code. `--agent auto` (the default) picks the agents whose folder is in the repository or your home folder, a `CLAUDE.md`, or the agent session it runs in; with none found, `AGENTS.md` and `.agents/skills`. It never changes an agent's settings or permissions.

**`install hooks`** writes a git hook (`pre-push` by default, or `pre-commit`) where git runs hooks (`core.hooksPath`, else `.git/hooks`), or into `.husky/`; with lefthook or the pre-commit framework it prints the entry to add instead. The hook verifies each push or commit with a release of `mutation` that can verify; until then it lets each through and says so.

```sh
mutation install agent --dry-run     # what it would write, for which agents
mutation install agent
```

## `completions`

```sh
mutation completions bash > ~/.local/share/bash-completion/completions/mutation
mutation completions zsh > "${fpath[1]}/_mutation"
mutation completions fish > ~/.config/fish/completions/mutation.fish
```

Shells: `bash`, `zsh`, `fish`, `powershell`, `elvish`. Exits: 0 2.

## Errors

An error is a line on stderr with what to do next; `-v` names its code, and under a machine format it is one JSON line instead ([exit codes](exit-codes.md)):

```console
$ mutation query callers x --at main..HEAD
✗ query callers reads one revision, and --at compares two
  allowed: REV or worktree; A..B for diff, metrics and structure alone
  fix: give --at B, or run `mutation query diff --at main..HEAD`
```

Under GitHub Actions an error is also written as an `::error::` line, so the run's page shows it.

## `debug` (unstable)

Measurements for Mutation's own benchmarks, hidden from the help. Their arguments and output change between releases without notice; scripts should not depend on them.
