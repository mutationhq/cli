<h1 align="center">Mutation CLI</h1>

<p align="center"><b>Index your repository into a code graph, measure its quality, then ask it how your code connects.</b></p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#measure-your-code">Measure</a> ·
  <a href="#ask-your-code">Ask your code</a> ·
  <a href="#use-it-with-coding-agents">Agents</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="docs/commands.md">Commands</a> ·
  <a href="#license">License</a>
</p>

`mutation` reads a git repository (or a folder) offline, with Mutation's own parsers, into a code graph of definitions, references, calls, imports and metrics, measures how healthy its structure is, and answers from it for you, your scripts and your coding agents: who calls this, what depends on it, how one function reaches another, the code around a target within a token budget, or any question in SQL or openCypher.

## Install

```sh
npm install --global @mutationhq/cli     # or: brew install mutationhq/tap/mutation
```

Then, in any git repository:

```sh
mutation                                 # index the repository and measure it
```

Also installed as `mut`. Runs on macOS (Apple silicon), Linux (x64, ARM64) and Windows (x64); see [installation](docs/installation.md). Use the `@mutationhq/cli` package, not the unscoped `mutation` one. Installing or using `mutation` means you accept the [Mutation CLI License](LICENSE-BINARY).

**Your code stays on your machine.** `mutation` sends nothing of your repositories anywhere. Its one network feature is updating itself, checked about every 6 hours while you use it and never in CI; `MUT_UPDATE=off` turns it off. The [privacy notice](docs/privacy.md) lists what each version sends.

## Measure your code

`mutation` indexes HEAD, then the worktree, then the last 100 commits, and measures what it read, from the index alone. Here in [spf13/cobra](https://github.com/spf13/cobra):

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

- **Slop**: how much of the code has eroded into functions past cyclomatic complexity 10, and how much of it is copied (near copies, renamed ones too, in groups).
- **Quality**: one score from 0 to 10,000, the geometric mean of five: modularity (dependencies stay within folders), acyclicity, depth of dependency chains, equality of complexity, and redundancy (dead and copied code). The weakest score is marked `!`, and the change since HEAD is shown.
- **Fix first**: the weakest score that names files, and the command that lists the files that cost it the most.

`mutation query metrics` gives any measure of a definition, a file, a folder or the repository. `mutation query metrics --judge` holds the rules of your `mutation.yml` (bounds on any metric, layers, boundaries, SQL of your own) and exits 3 where one is broken; `--at main..HEAD` judges what a branch did. `mutation install hooks` runs it before each push. `mutation run --format json` writes the summary for a script.

## Ask your code

Each query reads your worktree, as the files are on disk, and indexes what changed first; `--at` names a commit or a range:

```sh
mutation query find refund               # the definitions named refund, each with its key and place
mutation query callers run               # what calls a definition
mutation query impact run                # what depends on it
mutation query review --at main..HEAD    # what a branch changed, reaches and must test, and the gate
mutation context run --budget 4000       # the code around it, for an agent
mutation query sql 'SELECT language, COUNT(*) AS files FROM files GROUP BY language'
```

Any other question is SQL or openCypher over the same graph. The definitions called most, in SQL:

```console
$ mutation query sql 'SELECT d.name, d.path, COUNT(*) AS callers
    FROM uses u JOIN definitions d ON d.id = u.target_id WHERE u.is_call
    GROUP BY d.name, d.path ORDER BY callers DESC LIMIT 3'
name            path             callers
executeCommand  command_test.go  306
Flags           command.go       197
AddCommand      command.go       141
! partial: unlinked · 3 rows given
  uses the index does not give: 1 files, Makefile 1 (`$(call f,..)`, told as a use of the variable that holds its text)
```

What calls `ExecuteC`, in openCypher:

```console
$ mutation query cypher "MATCH (a:Definition)-[:CALLS]->(b:Definition {name: 'ExecuteC'}) RETURN a.name, a.path"
a.name                             a.path
Execute                            command.go
ExecuteContextC                    command.go
ExecuteC                           command.go
executeCommandC                    command_test.go
TestCompletionDoesNotMutateOsArgs  completions_test.go
✓ 5 rows in 0.00s
```

An answer that may miss something says so and says why, as the SQL's does above: the index doesn't give every use in a Makefile. How right the links are differs by language: see [languages](docs/languages.md).

`mutation query schema` lists every relation and column, and the graph's labels and kinds.

A key is a definition's name, or its identity `PATH#N` where a name has several (`main.rs#3`), or a place, `PATH:LINE:COLUMN`; a name of none or of several exits 2 and lists them. Rows go to stdout and everything else to stderr, so `mutation query ... | head` and `--format json` (or `jsonl`, `csv`) work in scripts. `mutation query schema` lists what the index holds, and `--print-sql` shows the SQL behind any kind.

The kinds: `find`, `definition`, `outline`, `references`, `uses`, `callers`, `callees`, `importers`, `imports`, `impact`, `tests` (the tests that reach a definition or a change), `path`, `diff` (definitions added, removed or changed between two revisions), `review`, `search` (words in code, strings and comments), `metrics`, `history` (churn, hotspots, ownership, files that change together), `descent`, `similar`, `duplicates`, `schema`, and `sql` and `cypher` for anything else. Every one is in [commands](docs/commands.md).

`mutation query` with no kind opens a shell, as `psql` or `sqlite3` do: type a kind (`callers refund`), or SQL or openCypher over several lines, ended by `;` or a blank line, with history, Tab completion and `\help`. Statements piped in or given with `-f FILE` run as a batch, the index opened once for all of them. Both read the worktree.

To keep the index current while you or an agent edit, `mutation studio` indexes the worktree on each change, so every query of the worktree reads its latest state at once, and opens its pages in your browser.

## Use it with coding agents

```sh
mutation install agent --dry-run         # what it would write, for the agents it finds
mutation install agent
```

It writes the [`mutation` skill](skills/mutation/SKILL.md) into each agent's skills folder and a marked block of lines into `AGENTS.md` (imported by `CLAUDE.md` for Claude Code); running it again, upgrading or `--remove` touches only its own. It changes no agent settings. With `--after-edit --agent claude` (or `codex`) it installs, instead, a hook in the project's settings that reviews each edit: broken callers, lost references, rules newly broken. The skill teaches an agent to understand the code with `query` and `context` before it edits.

For an agent that speaks the [Model Context Protocol](https://modelcontextprotocol.io), `mutation mcp` serves the same answers as tools (`code`, `context`, `metrics`, `query`) over stdio: `claude mcp add mutation -- mutation mcp`, `codex mcp add mutation -- mutation mcp`, and Cursor's and other clients' own files in [MCP](docs/mcp.md).

To install the skill for every project instead, in the open [Agent Skills](https://agentskills.io) format:

| Agent | Install |
| --- | --- |
| Claude Code | `/plugin install mutation --marketplace mutationhq/cli` |
| Codex CLI | `codex plugin marketplace add mutationhq/cli`, then `codex plugin add mutation@mutation` |
| Kiro CLI | `npx skills add mutationhq/cli -a kiro-cli` (add `-g` for every workspace) |
| Any other agent | `npx skills add mutationhq/cli` |

In Kiro IDE: **Powers**, **Add Custom Power**, then import `https://github.com/mutationhq/cli`.

## How it works

`mutation` reads code with its own lexers and parsers; it does not use tree-sitter. Files stream through it once into the index, kept in your home folder (`~/.mutation`; `MUT_HOME` moves it) and shared by all worktrees of a repository: each commit's definitions, uses, calls, imports, metrics and history, and each saved state of a worktree. Every command answers from the index, so the same question at the same revision gets the same answer for each caller, and a commit already indexed is never built again.

**Languages.** The code graph, with calls and impact, is best for Rust, Go, Python, TypeScript, Java, shell scripts and R: there 90% to 98% of all uses lead to the definition the compiler names, on the repositories measured. C#, Vue, Svelte, Kotlin, JavaScript, Ruby and Dart are behind them. C, C++, Lua, Swift and above all PowerShell are weak: take their callers and impact as leads, not as whole. Scala, Haskell, OCaml, PHP, SQL and others are linked too, more or less of each. For over 200 languages the index holds at least the files and their words. [Languages](docs/languages.md) says what each one gives.

> [!TIP]
> **Prefer it hosted?** [Mutation](https://mutation.sh) runs as a service on every pull request and merge request, on GitHub, GitLab and other git hosts, with results in the review and a console for your team.

## Signed releases

Each release carries a `SHA256SUMS` signed with cosign, a provenance statement and a software bill of materials for every archive; the macOS binary is notarized, and `mutation` checks the signature itself before it installs an update. How to check a download before you run it is in [verifying releases](docs/verifying-releases.md).

## Reference

| Code | Every command exits with |
| --- | --- |
| 0 | Done |
| 1 | Failed: I/O, an output not written, a corrupt store |
| 2 | Usage: arguments, settings, or a revision or key that does not resolve; an `install` step refused |
| 3 | `query metrics --judge` or `query review`: a rule is broken |
| 4 | Incomplete answer or build |

In a script, 0 and 4 are completed runs; 1 and 2 mean `mutation` did not do the work, so never hide them with `|| true`.

- [Commands](docs/commands.md): `run`, `query` and its kinds, `context`, `studio`, `mcp`, `config`, `install`, `storage`, and every flag and format.
- [Languages](docs/languages.md): what the index gives of each, and how right its links are.
- [MCP](docs/mcp.md): `mutation mcp` registered with Claude Code, Codex, Cursor or another client, its tools and what a session reaches.
- [Configuration](docs/configuration.md): the repository's `mutation.yml` and the machine's `config.yml` and `MUT_*` variables.
- [Exit codes](docs/exit-codes.md), [installation and updates](docs/installation.md), [verifying releases](docs/verifying-releases.md), [changelog](CHANGELOG.md).

This repository holds the CLI's docs, npm launcher, agent skills and releases; the source of `mutation` is not public. Bugs and ideas go to [issues](https://github.com/mutationhq/cli/issues); report a vulnerability privately to support@mutation.sh ([SECURITY.md](SECURITY.md)).

## License

The `mutation` program is under the [Mutation CLI License](LICENSE-BINARY): free on your machine, including your agents and git hooks, and free in CI for public repositories and personal non-commercial projects; CI for other private repositories needs a [Runner License](https://mutation.sh/pricing). The docs, skills and npm launcher here are [MIT](LICENSE). See the [privacy notice](docs/privacy.md) and the [legal documents](docs/legal.md) for export and everything else.
