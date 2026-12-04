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
| The worktree, the default | none, or `--at worktree` | Tracked files and untracked ones not ignored, as `git add` would store them: the files as they are on disk |
| A revision | `--at REV` (git's syntax) | That commit's tree: `--at HEAD` for the last commit |
| A comparison | `--at A..B` | Head `B` against base `A` (`diff`, `metrics`, `structure`) |
| A history | `--history A..B` or `--history N` | The first-parent commits of the span (`run`) |
| A folder without git | `PATH` | Its files as they are |

## `run`

```
mutation run [--at REV | --history SPAN]
```

Index the worktree (HEAD first, then the worktree as its update, so its quality's change is counted since HEAD), a revision (`--at REV`, `--at HEAD` for the last commit alone), or each commit of a history, into the repository's store (`.mutation/store`), which every worktree of the repository shares, and tell what it holds. Other commands index what they read on their own; this one fills the store ahead. A commit already indexed is not built again. `mutation` with no command runs it. In a folder without git, `mutation` (or `mutation run`) with no `--path` reads at most 50,000 files, so a run in `/` or your home folder stops there and says the run is incomplete (exit 4); `mutation --path PATH` reads the folder whole.

```console
$ mutation
✓ adbc881 (main) is indexed in 0.12s                                     .mutation/store
  62 files · 621 kB of code · 1 binary · 3 skipped
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ● Go 82.5%  ● Markdown 16.1%  ● YAML 1.0%  ● Go Checksums 0.2%  ● 3 more 0.3%

  Metrics
  Slop           41.1% eroded · 7.0% copied                             24 copied groups
  Quality        5,130 / 10,000 partial
  ├ modularity   1,500  ━━────────── ! dependencies stay within folders
  ├ equality     3,221  ━━━━────────   even complexity              29 complex functions
  ├ depth        8,000  ━━━━━━━━━━──   short dependency chains
  ├ redundancy   9,200  ━━━━━━━━━━━─   no dead or copied code             128 dead lines
  └ acyclicity  10,000  ━━━━━━━━━━━━   no dependency cycles                     0 cycles

  Fix first equality 3,221
    completions_test.go                                                       −2,656 pts
    command.go                                                                −1,111 pts
    completions.go                                                            −1,009 pts
    command_test.go                                                             −699 pts
    flag_groups.go                                                              −172 pts
```

The summary names the store, the files read and their code's size, the binary and the skipped files, then the five languages with the most bytes and the rest as one, their shares in one bar above them (in color on a terminal). Under it, read from the index with no file opened again:

- **Slop**: the measures of [SlopCodeBench](https://arxiv.org/abs/2603.24755): *eroded*, the share of the functions' complexity mass in functions of cyclomatic complexity over 10, and *copied*, the share of code lines in near copies.
- **Quality**, from 0 to 10,000, and its change since the parent commit's build where the store holds it: the geometric mean of five scores, each with what it asks and what it counts (modularity, acyclicity, depth, equality of complexity, redundancy). The weakest is marked `!`.
- **Fix first**: the weakest score that names files, and up to five files with the points each takes of it. `mutation query structure` gives every cause and its files. `--format json` writes one `mutation-run` document: each commit, `languages` (`language`, `title`, `files`, `bytes`) of the last, `skipped` (`reason`, `language`, `files`), `quality` (the score, the five, the counts, the slop, the files to fix first) and `before`, the parent's score. Formats: `text`, `json`. Exits: 0 1 2 4 130.
- **Left out**: where the index had to leave part of a file out (a file past the read's bound of size, a name too long for the index, a file that passed a bound of memory or work), the run ends with a warning that names each file and why, at most ten, and exits 4, since answers that would need those parts are incomplete. Where a build had to leave an index out whole (its room refused it, or it ran out of memory), the run names that index and why, and every answer of that commit says it is incomplete. `--format json` names them in each commit's `left_out` (`entries`, `files` with `index`, `path`, `reason` and `entries`, `more`, and `indexes`, each left out whole with its reason); a query whose answer they leave incomplete lists them under its error, and one that needs an index left out whole exits 4 (`not_indexed`), naming the index and the reason.

```console
! 2 entries left out of the index
  big/x.rs                                                            too_large
  copy/x.rs                                                           too_large
```

## `query`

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
| `diff` | The definitions added, removed or changed between two revisions: the worktree against HEAD by default, `--at A..B`, or a commit (`--at REV`) against its first parent |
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

### The shell and batches

```
mutation query [-f FILE|-]
```

Without a kind, `query` indexes the worktree once (not with `--no-index`), then reads statements and answers each in turn, the index opened once for all of them:

- **The shell**: `mutation query` at a terminal. Type a statement at `mutation> `; a statement over several lines continues at `   ...> `. Tab completes kinds, flags, meta commands, relations and columns; the history is kept between sessions and Ctrl-R searches it. Ctrl-C clears the line or stops the statement that runs, and twice on an empty line quits; Ctrl-D, `\q`, `\quit`, `\exit`, or `exit` or `quit` alone on a line ends the shell.
- **A batch**: statements from stdin (`mutation query < checks.sql`, `... | mutation query`) or from a file (`-f checks.sql`, `-f -` for stdin). A statement that fails prints its error and the next one runs; the exit is the worst of the statements' exits. The shell exits 0 when you quit it.

A statement is either a kind with its arguments, as you would type them after `mutation query` (`callers refund --rows 5`, one line), or SQL or openCypher text, which runs to a line that ends with `;` or to a blank line. A line that starts with `SELECT`, `WITH` or `VALUES` is SQL, one that starts with `MATCH`, `OPTIONAL`, `UNWIND`, `RETURN` or `CALL` is openCypher, and `sql ...` or `cypher ...` with unquoted text says which. Lines that start with `--` or `//` are comments.

| Meta command | What it does |
| --- | --- |
| `\help` | Lists the meta commands |
| `\q`, `\quit`, `\exit` | Quits (so do `exit` and `quit` alone on a line) |
| `\timing [on\|off]` | Shows each answer's time, or not |
| `\format FORMAT` | The format of the next answers: `text`, `json`, `jsonl`, `csv` |
| `\x [on\|off]` | Shows each row as a record, one line a column |
| `\at [REV\|worktree]` | The revision statements read when they give no `--at`; alone, the worktree again |
| `\d [NAME]`, `\dt`, `\t`, `\tables` | The relations of the index, or the columns of one |
| `\index [on\|off]` | Whether what a statement reads is indexed before it where it changed (on, the default), or the index read as it is (off) |

In text, answers are kept apart by a blank line. With `--format json` or `jsonl`, each statement writes its own documents, and each line that holds a JSON object starts with `"statement": N`, the statement's number, an error's line too.

```sh
mutation query
mutation query -f checks.sql --format jsonl
printf 'callers refund\nSELECT name FROM definitions\nORDER BY name;\n' | mutation query
```

## `context`

```
mutation context [TARGET...] [--at REV|worktree] [--budget N] [--depth N]
```

Give the code around targets for an agent, as Markdown with each excerpt's path and original lines, within a budget of tokens (8,000 by default; tokens estimated as UTF-8 bytes divided by 4), up to `--depth` hops (2 by default). A target is a definition's key or a file's path; without one, the worktree's changes against HEAD. stderr tells the tokens it holds (`✓ 3,104 of 8,000 tokens · complete`). A target past the budget exits 4 (`over_budget`) with the targets' places alone. Formats: `markdown`, `xml`, `json`. Exits: 0 1 2 4 130.

## `studio`

```
mutation studio [FOLDER...] [--no-open] [--rescan MS] [--no-events]
```

Open the studio: your repositories' pages in the browser, served on this machine alone (`127.0.0.1`, behind a token the link carries), and the indexer of the folders it holds. It runs in the foreground until you stop it. One studio runs per user; a second start prints the first's link and exits 2 (`conflict`). The link opens in your browser on macOS and Windows; on Linux, over SSH, in CI or with `--no-open` it is printed.

It holds the folders you name (by default the current folder's repository) and each one its pages open. Each folder's worktree is indexed each time it changes, so `mutation query`, `context` and agents in any other process read its latest state at once, without indexing it themselves. What wakes it: a change of a file it reads (tracked, or untracked and not ignored), of `HEAD`, of git's index or of the refs. Changes made during a build are the next build's. Where the platform's file events are off (`--no-events`) or fail, it rescans every `--rescan` milliseconds (2,000).

Press `q` or Ctrl-C to stop it: while pages are open it lists them and asks first (`y`, or Ctrl-C again, stops).

Its pages:

- **Folders**: the folders it holds, each with its watch's state (watching, building, or failed with the reason) and the last state it published: its time, revision, files and duration, and a field to open another folder by its absolute path, which the studio then holds and watches.
- **A folder**: the revision its views read (the worktree by default, `HEAD`, or a commit or `A..B` you name) and five views. **Code** finds a name's definitions, then each one's callers, callees, references or impact, or a path of calls between two; each result names its file and its bytes. **Context** shows the excerpts an agent would get, with their lines and the tokens they take. **Quality** shows the structure's scores (0 to 10,000), the weakest marked, and the files to fix first. **Query** runs SQL or openCypher over the index, its catalog beside the editor (`Ctrl-Enter` or `⌘-Enter` runs it). **Changes** lists the definitions the worktree changed since `HEAD`.
- Each answer says whether it is complete, or why not and how much was cut (an answer to a page holds at most 128 KiB; `mutation query` gives the whole). A view of the worktree or of `HEAD` asks again by itself once the studio publishes a new state; a busy folder says so, with **Ask again**.

In text it writes a line an update (`✓ Indexed app +12.4s · 2 files in 0.21s`: the folder, the time since the studio began, the files the update wrote and its time). With `--format jsonl` it writes one JSON line an event: `indexed` (with `seq`, the state's `input`, its `completeness` and what the build did), `idle`, `synced`, `rescan` and `error`; on Ctrl-C the trailer `{"end":true,...}`, so a reader knows the stream ended whole. An error of one build is an event, and the studio goes on.

Exits: 130 when interrupted, 0 when stopped with `q` or when the reader of its output closes it, 1 when it cannot watch, 2 for a usage error, a second studio, or a folder another user's studio holds.

```sh
# Print each state's number and the files its build wrote
mutation studio --no-open --format jsonl | jq -r --unbuffered 'select(.event == "indexed") | "\(.seq) \(.build.written)"'
```

## `mcp`

```
mutation mcp [FOLDER]...
```

Serve the index to one coding agent's session: a Model Context Protocol server on stdin and stdout, until stdin closes. Its tools are `code`, `context`, `quality` and `query`, each answered as the command's JSON document within 128 KiB. A session reads the folders it is started with (`mutation mcp FOLDER...`), each its repository, else the folder it started in. Registering it with Claude Code, Codex or Cursor, and its tools, are in [MCP](mcp.md). `--format` is refused: stdout carries the protocol alone. Exits: 0 1 2 130.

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
