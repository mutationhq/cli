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
mutation                                 # index HEAD and measure it
```

Also installed as `mut`. Runs on macOS (Apple silicon), Linux (x64, ARM64) and Windows (x64); see [installation](docs/installation.md). Use the `@mutationhq/cli` package, not the unscoped `mutation` one. Installing or using `mutation` means you accept the [Mutation CLI License](LICENSE-BINARY).

**Your code stays on your machine.** `mutation` sends nothing of your repositories anywhere. Its one network feature is updating itself, checked about every 6 hours while you use it and never in CI; `MUT_UPDATE=off` turns it off. The [privacy notice](docs/privacy.md) lists what each version sends.

## Measure your code

`mutation` indexes HEAD, then measures what it read, from the index alone:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/run-0.0.5-dark.svg">
  <img alt="mutation in spf13/cobra: adbc881 (main) is indexed in 0.12s, 62 files and 621 kB of code, Go 82.5% of its bytes; Slop 41.1% eroded and 7.0% copied, Quality 5,130 of 10,000 with its five scores, modularity the weakest, and the five files to fix first" src="docs/assets/run-0.0.5-light.svg">
</picture>

- **Slop**: how much of the code has eroded into functions past cyclomatic complexity 10, and how much of it is copied (near copies, renamed ones too, in groups).
- **Quality**: one score from 0 to 10,000, the geometric mean of five: modularity (dependencies stay within folders), acyclicity, depth of dependency chains, equality of complexity, and redundancy (dead and copied code). Its change since the parent commit is shown where the store holds it; the weakest score is marked `!`.
- **Fix first**: the weakest score that names files, and the five files that cost it the most.

`mutation query structure` gives every cause and its files, and holds rules in CI (scores' floors, complexity, layers, boundaries; exit 3 where one decides against); `--at main..HEAD` tells what a branch made worse. `mutation run --format json` writes all of it for a script.

## Ask your code

Each query indexes the revision it reads if the store lacks it, then answers from the index:

```sh
mutation query find refund               # the definitions named refund, each with its key and place
mutation query callers run               # what calls a definition
mutation query impact run                # what depends on it
mutation context run --budget 4000       # the code around it, for an agent
mutation query sql 'SELECT language, COUNT(*) AS files FROM files GROUP BY language'
```

Any other question is SQL or openCypher over the same graph. The definitions called most, in SQL:

```console
$ mutation query sql 'SELECT d.name, d.path, COUNT(*) AS callers
    FROM calls c JOIN definitions d ON d.path = c.callee_path AND d."order" = c.callee_order
    GROUP BY d.name, d.path ORDER BY callers DESC LIMIT 3'
name            path             callers
executeCommand  command_test.go  306
Flags           command.go       190
AddCommand      command.go       138
✓ 3 rows in 0.03s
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

`mutation query schema` lists every relation and column, and the graph's labels and kinds.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/query-0.0.5-dark.svg">
  <img alt="mutation query impact ExecuteC --rows 10 in spf13/cobra: the definitions that depend on ExecuteC, hop by hop, then a partial line: 10 rows given, --rows N gives more" src="docs/assets/query-0.0.5-light.svg">
</picture>

A key is a definition's name, or `PATH#ORDER` where a name has several (`main.rs#3`); a name of none or of several exits 2 and lists them. Rows go to stdout and everything else to stderr, so `mutation query ... | head` and `--format json` (or `jsonl`, `csv`) work in scripts. `mutation query schema` lists what the index holds, and `--print-sql` shows the SQL behind any kind.

The kinds: `find`, `definition`, `outline`, `references`, `callers`, `callees`, `importers`, `impact`, `path`, `diff` (definitions added, removed or changed between two revisions), `search` (names and string literals), `metrics`, `structure` (complexity, coupling and layering rules; exit 3 where a rule decides against), `similar`, `schema`, and `sql` and `cypher` for anything else. Every one is in [commands](docs/commands.md).

`mutation query` with no kind opens a shell, as `psql` or `sqlite3` do: type a kind (`callers refund`), or SQL or openCypher over several lines, ended by `;` or a blank line, with history, Tab completion and `\help`. Statements piped in or given with `-f FILE` run as a batch, the index opened once for all of them. Both index HEAD as they open.

To keep the index current while you or an agent edit, `mutation studio` indexes the worktree on each change, so every query of the worktree reads its latest state at once, and opens its pages in your browser.

## Use it with coding agents

```sh
mutation install agent --dry-run         # what it would write, for the agents it finds
mutation install agent
```

It writes the [`mutation` skill](skills/mutation/SKILL.md) into each agent's skills folder and a marked block of lines into `AGENTS.md` (imported by `CLAUDE.md` for Claude Code); running it again, upgrading or `--remove` touches only its own. It changes no agent settings. The skill teaches an agent to understand the code with `query` and `context` before it edits.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/context-0.0.5-dark.svg">
  <img alt="mutation context HasParent --budget 130 in spf13/cobra: the target's code and its first caller's, cut at the budget, as Markdown, then 114 of 130 tokens, partial: budget" src="docs/assets/context-0.0.5-light.svg">
</picture>

For an agent that speaks the [Model Context Protocol](https://modelcontextprotocol.io), `mutation mcp` serves the same answers as tools (`code`, `context`, `quality`, `query`) over stdio: `claude mcp add mutation -- mutation mcp`, `codex mcp add mutation -- mutation mcp`, and Cursor's and other clients' own files in [MCP](docs/mcp.md).

To install the skill for every project instead, in the open [Agent Skills](https://agentskills.io) format:

| Agent | Install |
| --- | --- |
| Claude Code | `/plugin install mutation --marketplace mutationhq/cli` |
| Codex CLI | `codex plugin marketplace add mutationhq/cli`, then `codex plugin add mutation@mutation` |
| Kiro CLI | `npx skills add mutationhq/cli -a kiro-cli` (add `-g` for every workspace) |
| Any other agent | `npx skills add mutationhq/cli` |

In Kiro IDE: **Powers**, **Add Custom Power**, then import `https://github.com/mutationhq/cli`.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/how-it-works-0.0.5-dark.svg">
  <img alt="How Mutation works: your repository is read by Mutation's own parsers into a code graph in .mutation/store; query, context, watch and the agents' skill read it, for you, your CI and your coding agents" src="docs/assets/how-it-works-0.0.5-light.svg">
</picture>

`mutation` reads code with its own lexers and parsers; it does not use tree-sitter. Files stream through it once into the store, `.mutation/store` in your repository, which its worktrees share: each commit's definitions, references, calls, imports, metrics and history. Every command answers from the store, never by reading the source again, so the same question at the same revision gets the same answer for each caller, and a commit already indexed is never built again.

**Languages.** The code graph, with calls and impact, for Rust, Go, TypeScript, JavaScript, Python, Java, Kotlin, C, C++, Objective-C, C#, Swift, PHP, Ruby, shell scripts (sh, Bash, zsh), SQL, openCypher and Protobuf. Some support for 200+ more.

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
| 3 | `query structure` decided against a rule |
| 4 | Incomplete answer |
| 5 | A feature this build does not have yet |

In a script, 0 and 4 are completed runs; 1 and 2 mean `mutation` did not do the work, so never hide them with `|| true`.

- [Commands](docs/commands.md): `run`, `query` and its kinds, `context`, `studio`, `mcp`, `config`, `install`, `completions`, and every flag and format.
- [MCP](docs/mcp.md): `mutation mcp` registered with Claude Code, Codex, Cursor or another client, its tools and what a session reaches.
- [Configuration](docs/configuration.md): the repository's `mutation.yml` and the machine's `config.yml` and `MUT_*` variables.
- [Exit codes](docs/exit-codes.md), [installation and updates](docs/installation.md), [verifying releases](docs/verifying-releases.md), [changelog](CHANGELOG.md).

This repository holds the CLI's docs, npm launcher, agent skills and releases; the source of `mutation` is not public. Bugs and ideas go to [issues](https://github.com/mutationhq/cli/issues); report a vulnerability privately to support@mutation.sh ([SECURITY.md](SECURITY.md)).

## License

The `mutation` program is under the [Mutation CLI License](LICENSE-BINARY): free on your machine, including your agents and git hooks, and free in CI for public repositories and personal non-commercial projects; CI for other private repositories needs a [Runner License](https://mutation.sh/pricing). The docs, skills and npm launcher here are [MIT](LICENSE). See the [privacy notice](docs/privacy.md) and the [legal documents](docs/legal.md) for export and everything else.
