# Commands

`mutation` is also installed as `mut`, the same program by a shorter name: its help and errors name the one you typed (npm's commands on Windows always say `mutation`). `mutation` alone runs `run`.

Every command parses its arguments in full and refuses an invalid combination with exit 2 before it does any work. Data goes to stdout; progress, summaries, warnings and errors go to stderr. Text is the default, and a machine format is chosen with `--format`, never by whether stdout is a terminal.

## Global options

| Option | Meaning |
| --- | --- |
| `-p`, `--path PATH` | The repository or the folder to work on, relative to the current folder (default `.`) |
| `--format F` | The format of the output: `text`, `json`, `jsonl`, `csv`, `markdown`, `xml`, as each command allows |
| `--threads N` | The CPUs the work uses (default: each CPU) |
| `--memory SIZE` | The memory the process may use, as `4GiB` (default: what the machine has free, less a quarter, or its container's limit) |
| `--no-index` | Answer from what the store holds and never index; exit 4 past it |
| `--config FILE` | A machine settings file read over the user's; it must exist |
| `--color auto\|always\|never` | `auto` honours `NO_COLOR`, `CLICOLOR_FORCE`, `FORCE_COLOR` and `CLICOLOR=0` |
| `-q`, `--quiet`, `--silent` | Print nothing on stderr but errors (also `MUT_QUIET=1`) |
| `-v`, `--verbose` | Name each error's code, a run's commits and the files it left out |
| `-V`, `--version` | The version; with `--format json`, the build's details |

On a terminal, `mutation` shows a spinner while it works and its results in color; through a pipe, in CI or with `TERM=dumb` it writes plain lines, with ASCII symbols on a dumb terminal.

## What a command reads

| Input | Written | What is read |
| --- | --- | --- |
| The worktree, the default | none, or `--at worktree` | Tracked files and untracked ones not ignored, as `git add` would store them: the files as they are on disk |
| A revision | `--at REV` (git's syntax) | That commit's tree: `--at HEAD` for the last commit |
| A comparison | `--at A..B` | Head `B` against base `A` (`diff`, `review`, `impact`, `tests`, `metrics`, `history`, `descent`, `sql`, `cypher`) |
| A history | `--history A..B` or `--history N` | The first-parent commits of the span (`run`) |
| A folder without git | `PATH` | Its files as they are |

## `run`

```
mutation run [--at REV] [--history SPAN] [--exclude GLOB]...
```

Index the worktree and tell what it holds. `mutation` with no command runs it. Without a flag it builds HEAD first, then the worktree, then the last 100 commits, newest first; each can be asked as soon as it is indexed, so you can stop the run with Ctrl-C and the next one goes on from there. `history: N` in `mutation.yml` or `MUT_HISTORY=N` sets another number, 0 for HEAD and the worktree alone. `--at REV` indexes one commit (`--at HEAD` for the last), `--history A..B` or `--history N` the commits of a span. `--exclude 'dist/**'` leaves files unopened, beside the `exclude` of your settings.

Other commands index what they read on their own; this one fills the index ahead. The index of a repository is one, in your home folder (`~/.mutation`), shared by all its worktrees, and a commit already indexed is not built again. In a folder without git, `mutation` (or `mutation run`) with no `--path` reads at most 50,000 files, so a run in `/` or your home folder stops there and says the run is incomplete (exit 4); `mutation --path PATH` reads the folder whole.

```console
$ mutation
Indexing HEAD, then the worktree, then the last 100 commits, newest first; each can be asked as soon as it is indexed.
✓ The worktree of adbc881 (main) is indexed in 0.26s          ~/.mutation
  65 files · 632 kB of code · 1 binary
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━═════════════─┅┅┈
  ━ Go 81.1%  ═ Markdown 15.8%  ─ Text 1.7%  ┅ YAML 1.0%  ┈ 4 more 0.4%

  Metrics
  Slop           41.0% eroded · 10.0% copied                            33 copied groups
  Quality        5,098 / 10,000                                          = since adbc881
  ├ modularity   1,500  ━━────────── ! dependencies stay within folders
  ├ equality     3,226  ━━━━────────   even complexity              29 complex functions
  ├ depth        8,000  ━━━━━━━━━━──   short dependency chains
  ├ redundancy   8,900  ━━━━━━━━━━━─   no dead or copied code     at most 127 dead lines
  └ acyclicity  10,000  ━━━━━━━━━━━━   no dependency cycles                     0 cycles

  Fix first     equality
    mutation query metrics --level file --metric structure.equality.cost

✓ The last 100 commits are indexed in 3.86s
```

The summary names the files read and their code's size and the languages with the most bytes, their shares in one bar above them (in color on a terminal). Under it, read from the index with no file opened again:

- **Slop**: the measures of [SlopCodeBench](https://arxiv.org/abs/2603.24755): *eroded*, the share of the functions' complexity mass in functions of cyclomatic complexity over 10, and *copied*, the share of code lines in near copies.
- **Quality**, from 0 to 10,000, and its change since HEAD: the geometric mean of five scores, each with what it asks and what it counts (modularity, acyclicity, depth, equality of complexity, redundancy). The weakest is marked `!`.
- **Fix first**: the weakest score that names files, and the command that lists them.
- After an update of a few files the metrics may read "not measured on an update", with the command that measures them.

**Left out.** Where the build had to leave files or parts of files out (too large for the read's bound, not readable by you, a construct longer than a parser may look ahead, a bound of memory), the run says how many and why, and exits 4, since an answer that needs those parts is incomplete; `-v` names them, and `--format json` lists them in each commit's `left_out`.

`--format json` writes one `mutation-run` document: `payload.commits`, the newest first (the worktree, then HEAD, then the history), each with what it read, built and left out; the `languages`, and `quality` with its scores. Formats: `text`, `json`. Exits: 0 1 2 4 130.

## `query`

```
mutation query <kind> ... [--at REV|A..B|worktree] [--rows N] [--next TOKEN] [--exact] [--print-sql]
```

Answer a question from the index; what the index lacks of it is indexed first. Most kinds run SQL over the index's relations, and `--print-sql` shows it. On a terminal a text table fits its width, a long cell cut in its middle; through a pipe every cell is whole. After the rows, stderr says how many (`✓ 51 rows in 0.04s`), or that the answer is partial and why. Formats: `text`, `json`, `jsonl`, `csv`. Exits: 0 1 2 3 4 130.

| Kind | Answers |
| --- | --- |
| `sql QUERY` | SQL (`mutationql/1`: standard SQL with `GRAPH_TABLE` from SQL/PGQ), as text or `-` for stdin; `--param` binds `$1` on |
| `cypher QUERY` | Read-only openCypher |
| `find NAME` | The definitions of a name, whatever its case, the spelling given first (`--case` keeps to it; `--like` for a pattern, `--fuzzy` for typos and initials) |
| `definition KEY` | Where a definition is |
| `outline PATH` | The definitions of a file |
| `references KEY` | Every use of a definition |
| `uses KEY` | What a definition uses |
| `callers KEY`, `callees KEY` | What calls a definition, what it calls |
| `importers PATH`, `imports PATH` | The imports that reach a file, the imports it makes |
| `impact [KEY]` | What depends on a definition, within `--bound` hops (64 by default); with no key, on what a change changed |
| `tests [KEY]` | The tests that reach a definition or, with no key, a change, nearest first |
| `path FROM TO` | A shortest path of calls from one definition to another, in one row |
| `diff` | The definitions added, removed or changed between two revisions: the worktree against HEAD by default, `--at A..B`, or a commit (`--at REV`) against its first parent; `--order` gives the files in the order to read them |
| `review` | A change in six rows: its diff, what it reaches, its tests, the measures it made worse (`movement`), the order to read the files in and the decision of your rules, each with its count and the command that opens it |
| `search TEXT` | The words of a text as a phrase, whatever their case, in code, strings and comments (`--case`, `--rank`, `--in code,strings,comments`) |
| `metrics [PATH...]` | The metrics of definitions, files, folders, modules or the repository (`--level`, `--metric`), at a revision, along `A..B`, or what a change moved (`--delta`); [judged by rules](#rules) with `--judge` |
| `history [PATH...]` | Where change goes: `--of churn` (by path) and `--of hotspots` (the highest first, after files whose complexity isn't measured) over commits you name (`--at HEAD~50..HEAD`), `--of ownership` and `--of cochange` up to one revision |
| `descent [PATH...]` | Where each definition and file came from along `A..B`: born, moved, renamed |
| `similar [KEY]` | The definitions alike in structure to one, or every pair alike |
| `duplicates [PATH...]` | The groups of copied code |
| `schema` | What the index holds: its relations and columns, the graph's labels, the metrics (`--relation`, `--metric`, `--kind` for one) |

A key is a definition's name, its identity `PATH#N` as `find` lists it (`src/app.rs#3`), or a place in it, `PATH:LINE:COLUMN`. One that names nothing exits 2 (`key_unknown`); one that names several exits 2 (`key_ambiguous`) and lists each. `--rows` limits the rows (1,000 by default): an answer cut there gives a token, `--next TOKEN` gives the page after it, and the exit is 0, or 4 under `--exact`.

```sh
mutation query find refund
mutation query callers run --format json
mutation query diff --at main..HEAD
mutation query sql 'SELECT path, name FROM definitions WHERE category = $1' --param function
```

Before you commit or open a pull request:

```sh
mutation query review --at worktree       # your uncommitted change in six rows, each with the command that opens it
mutation query impact --at worktree       # what depends on what you changed
mutation query tests --at worktree        # the tests that reach it
mutation query review --at main..HEAD     # the same of a branch
mutation query impact --at main..HEAD
mutation query tests --at main..HEAD
```

A metric along the history the index holds:

```sh
mutation query sql "SELECT revision_id, value FROM metric_history WHERE level = 'repository' AND metric = 'size.code_lines' ORDER BY sequence_no"
```

### What an answer leaves out

An answer never claims to be whole when it knows otherwise. `partial: unlinked` says that some places write the name asked and the index has no link for them, with the statement that lists them; `unsupported` names a language that lacks what was asked; `windowed` says that the history held is shorter than the repository's. A figure carries its own word: `exact`, `at most`, `at least`, an estimate, or none with the reason. [Languages](languages.md) says how right the links are.

One loss is not told yet: code that the parser couldn't read, in a broken file or in one it misreads. An answer about a name there may be empty and say `complete`. `mutation query sql "SELECT path, value FROM metrics WHERE level = 'file' AND metric = 'size.parse_errors' AND value > 0"` lists such files.

### Rules

`invariants` in `mutation.yml` states what the repository expects of itself ([configuration](configuration.md#invariants)), and `query metrics --judge` decides it. Bounds may be given on the command line too: `--max complexity.cyclomatic=15`, `--min maintainability.index=50`, `--layer NAME=GLOB`, `--boundary FROM=TO`, `--tolerance N`.

- In text, each value, rule and finding is a line of `key=value`, and the last line says how many are broken. `--past` leaves out the values and the rules that hold. Over a range it still gives old breaches, and falls that no rule of yours forbids, with `counted=false`: only what has `counted=true` decides. `--format json` is for programs:

  ```console
  $ mutation query metrics --judge --past --max complexity.cyclomatic=36
  commit=worktree@2  counted=true  end=30419  evidence=complexity.cyclomatic is 37 past its most, 36  invariant=max-complexity-cyclomatic-callable  path=command.go  record=finding  rule=complexity.cyclomatic  severity=blocking  start=27188
  commit=worktree@2  counted=true  end=24175  evidence=complexity.cyclomatic is 54 past its most, 36  invariant=max-complexity-cyclomatic-callable  path=completions.go  record=finding  rule=complexity.cyclomatic  severity=blocking  start=12628
  commit=worktree@2  description=complexity.cyclomatic at each callable: max 36  found=2  invariant=max-complexity-cyclomatic-callable  record=invariant  state=broken
  ✗ 2 findings or scores past the rules
  ```

  The place is `path`, with the bytes `start` to `end`.
- A rule proven broken exits 3 and names its places. A rule that can't be decided is `left_out` and exits 0 ([exit codes](exit-codes.md#what-exit-0-says-of-rules)).
- At `--at A..B` only what the change broke counts, and the rules are those of the base `A`, so a change can't loosen its own; `--settings head` reads `B`'s.
- A fall of a score (`structure.*`) is told and refuses nothing, unless a rule or `--tolerance N` says how far it may fall; `--tolerance 0` refuses any fall.

### The shell and batches

```
mutation query [-f FILE|-]
```

Without a kind, `query` reads statements and answers each in turn over the worktree, the index opened once for all of them:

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
mutation context [TARGET...] [--at REV|worktree] [--budget N] [--depth N] [--reuse[=ID,...]]
```

Give the code around targets for an agent, as Markdown with each excerpt's path and original lines, within a budget of tokens (8,000 by default; tokens estimated as UTF-8 bytes divided by 4), up to `--depth` hops (by default 2 around a definition, 0 around a whole file). A target is a definition's key, a file's path, or lines of a file (`src/app.rs:10-40`), and it must fit the budget: a large file needs a greater `--budget`; without one, the worktree's changes against HEAD. `--reuse` gives each excerpt a receipt; the receipts given back leave out code that has not changed. stderr tells the tokens it holds (`✓ 3,104 of 8,000 tokens · complete`). A target past the budget exits 4 (`over_budget`) with the targets' places alone. Formats: `markdown`, `xml`, `json`. Exits: 0 1 2 4 130.

## `studio`

```
mutation studio [FOLDER...] [--no-open] [--detach] [--port N] [--rescan MS] [--no-events]
```

Open the studio: your repositories' pages in the browser, served on this machine alone (`127.0.0.1:5388`, or another port where that is taken), and the indexer of the folders it holds. It runs in the foreground until you stop it. One studio runs per user; a second start opens the first's page and stays beside it: Ctrl-C there ends that view, never the studio. With `--detach` it gives the terminal back. The link opens in your browser on macOS and Windows; on Linux, over SSH, in CI or with `--no-open` it is printed. The studio answers its own pages and local programs, and refuses requests that another site's page makes.

It holds the folders you name (by default the current folder's repository) and each one its pages open, with every linked worktree of the same repository (`studio.worktrees: named` in [your settings](configuration.md#the-machines-settings) keeps to those you name or open). Each worktree is indexed each time it changes, and the history behind it, so `mutation query`, `context` and agents in any other process read its latest state at once, without indexing it themselves. What wakes it: a change of a file it reads (tracked, or untracked and not ignored), of `HEAD`, of git's index or of the refs. Changes made during a build are the next build's. Where the platform's file events are off (`--no-events`) or fail, it rescans every `--rescan` milliseconds (2,000).

Press `q` or Ctrl-C to stop it; it stops at once and exits 0. While it runs it removes from the home the index of a worktree gone from the disk for an hour, and of a repository gone for 24 hours; `store.cleanup: false` turns that off.

In text it writes a line an update. With `--format jsonl` it writes one JSON line an event: `indexed` (with `seq`, the state's `input`, its `completeness` and what the build did), `idle`, `synced`, `rescan` and `error`; at its end the trailer `{"end":true,...}`, so a reader knows the stream ended whole. An error of one build is an event, and the studio goes on.

Exits: 0 when stopped or when the reader of its output closes it, 1 when it cannot watch or another studio is busy, 2 for a usage error, 130 when interrupted twice.

```sh
# Print each state's number and the files its build wrote
mutation studio --no-open --format jsonl | jq -r --unbuffered 'select(.event == "indexed") | "\(.seq) \(.build.written)"'
```

## `mcp`

```
mutation mcp [FOLDER]...
```

Serve the index to one coding agent's session: a Model Context Protocol server on stdin and stdout, until stdin closes. Its tools are `code`, `context`, `metrics` and `query`, each answered as the command's JSON document within a budget of tokens, the rest by a token of its next page. A session reads the folders it is started with (`mutation mcp FOLDER...`), each its repository, else the folder it started in. Registering it with Claude Code, Codex or Cursor, and its tools, are in [MCP](mcp.md). `--format` is refused: stdout carries the protocol alone. Exits: 0 1 2 130.

## `config`

| Subcommand | What it does | Exits |
| --- | --- | --- |
| `config show [--at REV] [--settings REV]` | The repository's settings (by default those of the state last indexed, or the file on disk where nothing is), each key with its origin, the file's revision and digest; and the machine's settings, each with its source | 0 1 2 |
| `config validate [FILE\|-] [--machine]` | Check one settings file strictly, by default the worktree's `mutation.yml` (with `--machine`, your `config.yml`); each invalid field and unknown key with its line and column | 0 1 2 |
| `config schema [repository\|machine]` | The JSON Schema of a settings file | 0 |
| `config init [--dry-run]` | Write `mutation.yml` with every default; where a settings file exists it writes nothing and exits 2 | 0 1 2 |

Formats: `text`, `json`. See [configuration](configuration.md).

## `install`

```
mutation install agent [--agent auto|claude|codex|kiro|agents-md]... [--after-edit [--no-bash]] [--remove] [--dry-run] [--force]
mutation install hooks [--hook pre-push|pre-commit] [--remove] [--dry-run] [--force]
mutation install completions SHELL
```

Set `mutation` up where it runs. Every file or block it writes is marked as Mutation's: running it again keeps it, a newer version replaces its own files, and `--remove` deletes only what is marked. `--dry-run` prints the plan and the command that applies it. A file of the same name that Mutation did not write is refused unless `--force`; the other steps still run, and the command exits 2 (`conflict`). Each step is a line on stderr (`✓ Wrote AGENTS.md`, `· Kept …`, `! Refused …`). Formats: `text`, `json`. Exits: 0 1 2.

**`install agent`** writes the [`mutation` skill](../skills/mutation/SKILL.md) of this version into `.claude/skills/mutation` (Claude Code), `.agents/skills/mutation` (Codex and other agents) or `.kiro/skills/mutation` (Kiro), and a marked block of lines in `AGENTS.md`, with an `@AGENTS.md` import in `CLAUDE.md` for Claude Code. `--agent auto` (the default) picks the agents whose folder is in the repository or your home folder, a `CLAUDE.md`, or the agent session it runs in; with none found, `AGENTS.md` and `.agents/skills`. It changes no agent's settings or permissions. `--after-edit`, with `--agent claude` or `--agent codex` named, does only this: it adds a hook to the project's settings of that agent, which shows it, after each edit, the calls and references the edit broke and the rules it newly breaks. `--no-bash` leaves out shell commands. Read the hook in the agent before you trust it. `mutation install agent --after-edit --agent claude --remove` takes it out; `--remove` without `--after-edit` leaves it.

**`install hooks`** writes a pre-push hook where git runs hooks (`core.hooksPath`, else `.git/hooks`), or into `.husky/`; in lefthook's file it replaces Mutation's own entry, and for the pre-commit framework it prints the entry to add. **The hook refuses a push**: for each ref pushed it runs `mutation query metrics --judge` over the commits the remote lacks, and stops the push on any exit but 0: a broken rule, an incomplete answer, no base to compare with, or a `mutation` that is not on the `PATH`. A first push to an empty remote is judged by the rules alone, without a comparison. `git push --no-verify` passes it by. The hooks that versions up to 0.0.6 wrote let everything through; run `mutation install hooks` again to replace them. No pre-commit hook is written any more: `--hook pre-commit` is there to remove one that an earlier version left.

```sh
mutation install agent --dry-run     # what it would write, for which agents
mutation install agent
```

**`install completions`** prints the completions of `bash`, `zsh`, `fish`, `powershell` or `elvish`:

```sh
mutation install completions bash > ~/.local/share/bash-completion/completions/mutation
mutation install completions zsh > "${fpath[1]}/_mutation"
mutation install completions fish > ~/.config/fish/completions/mutation.fish
```

## `storage`

| Subcommand | What it does |
| --- | --- |
| `storage path` | Prints the home, the folder that keeps every index on this machine |
| `storage list` (`ls`) | Each repository's or folder's index: its path, worktrees, watch, last use and bytes |
| `storage du` | The home's bytes, and what a prune would free |
| `storage prune [--namespace KEY\|PATH] [--all] [--dry-run] [--force]` | Removes the indexes of folders gone and the states of worktrees gone; one index whole with `--namespace`, every one with `--all`. Off a terminal it needs `--force` |
| `storage watch on\|off [FOLDER...]` | Turns the studio's watch of folders on or off, whether a studio runs or not |
| `storage tasks` | The studio's tasks; `start --history N`, `pause`, `resume`, `stop` |

An index grows with the commits and the saved states it holds; nothing removes a part of one by age or by size in this version. To shrink one, remove it and index again. Formats: `text`, `json`. Exits: 0 1 2 4 130.

## Errors

An error is a line on stderr with what to do next; `-v` names its code, and under a machine format it is one JSON line instead ([exit codes](exit-codes.md)):

```console
$ mutation query callers x --at main..HEAD
✗ query callers reads one revision, and --at compares two
  allowed: REV or worktree; A..B for sql, cypher, impact, tests, diff, review, metrics, descent and history alone
  fix: give --at B, or run `mutation query diff --at main..HEAD`
```

Under GitHub Actions an error is also written as an `::error::` line, so the run's page shows it.

## `debug` (unstable)

Measurements for Mutation's own benchmarks, hidden from the help. Their arguments and output change between releases without notice; scripts should not depend on them.
