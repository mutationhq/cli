<h1 align="center">Mutation CLI</h1>

<p align="center"><b>Review a change by what it reaches: a local code graph of your repository, with callers, impact, tests, metrics and rules, asked by command, SQL or openCypher.</b></p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#studio">Studio</a> ·
  <a href="#measure-your-code">Measure</a> ·
  <a href="#ask-your-code">Ask your code</a> ·
  <a href="#use-it-with-coding-agents">Agents</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="docs/commands.md">Commands</a> ·
  <a href="#license">License</a>
</p>

`mutation` reads a git repository (or a folder) offline, with Mutation's own parsers, into a code graph of definitions, references, calls, imports and metrics, measures how healthy its structure is, and answers from it for you, your scripts and your coding agents: who calls this, what depends on it, how one function reaches another, the code around a target within a token budget, or any question in SQL or openCypher.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/studio-dark.png">
  <img alt="The studio's Dashboard of nestjs/nest: maintainability 55.6, friction 6.1% and 1,306 duplicated lines over the last 100 commits, 391 files beyond the tests' reach, and two ranked lists, change hotspots led by injector.ts and risk by file led by orders.service.ts" src="docs/assets/studio-light.png" width="100%">
</picture>
</p>

The studio on [nestjs/nest](https://github.com/nestjs/nest). *Maintainability* runs from 0 to 100, higher is better. *Friction* is the share of complexity above what a function should hold, lower is better. A *hotspot* is a complex file that changes often. *Beyond test reach* counts the files that no test leads to.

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

## Studio

`mutation studio` opens your repositories in the browser, served on this machine alone, and indexes them as you or an agent edit, so every page, query and agent reads the latest state.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/studio-map-dark.png">
  <img alt="The studio's Map of nestjs/nest's packages/core: each file a block sized by its lines of code and colored by maintainability, the tests green, injector.ts and the router's files red" src="docs/assets/studio-map-light.png" width="49%">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/studio-metrics-dark.png">
  <img alt="The studio's Metrics of nestjs/nest since October 16: maintainability falling to 55.6 while the lines of code grow by 9,496 to 195,559, friction at 6.1%" src="docs/assets/studio-metrics-light.png" width="49%">
</picture>
</p>

First the Map: each block is a file, its size the lines of code, its color the maintainability, green is good. Then Metrics: maintainability falls while the lines of code grow. Below, the review of a commit.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/studio-review-dark.png">
  <img alt="A commit's review in the studio: three changed files in the order to read them, and the diff of fastify-adapter.ts with each line's complexity as a color at its edge" src="docs/assets/studio-review-light.png" width="100%">
</picture>
</p>

| Command | What it does |
| --- | --- |
| `mutation studio` | Opens the current folder's repository |
| `mutation studio ~/src/app ~/src/lib` | Opens the folders you name |
| `mutation studio --no-open` | Prints the link instead of opening the browser, as it does on Linux, over SSH and in CI |
| `mutation studio --port 7000` | Serves on this port. The usual one is 5388, or another where that is taken |
| `mutation studio --detach` | Hands the folders to the studio that runs, opens its page and gives the terminal back. Where none runs, the next one takes them |
| `q` or Ctrl-C | Stops the studio at once. It runs in its terminal until then: there is no hidden service |
| `mutation storage watch on ~/src/app` | Has the studio that runs, or the next one, follow a folder. `off` ends it |

One studio runs per user. Its pages:

- **Dashboard**: the repository's measures and their trend, the files beyond the tests' reach, its hotspots, its riskiest files and its largest regressions. **Add widget** adds others, such as ownership and recent commits.
- **Map**: folders and files by size and a metric of your choice, along the history, and the graph of their links.
- **Metrics**: every measure over the last 100 commits, and the parts behind it.
- **Commits** and **Local changes**, under Git: a change's files, and its **Impact**: what depends on it.
- **Files**: the code, each name linked to its definition and its uses.
- **Search**, **SQL** and **Cypher**.
- **Repositories**, **Agents** (how to connect yours) and **Configuration**.

More in [commands](docs/commands.md#studio).

## Measure your code

`mutation` indexes HEAD, then the worktree, then the last 100 commits, and tells how the code stands. Here in [nestjs/nest](https://github.com/nestjs/nest):

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/cli-run-dark.svg">
  <img alt="mutation in nestjs/nest: indexed in 0.90s, 2,581 files and 7.31 MB of code, TypeScript 78.6%; Slop 24.3% eroded and 0.8% copied; Quality 3,507 of 10,000 with its five scores, modularity the weakest; then the last 100 commits indexed in 14.2s" src="docs/assets/cli-run-light.svg" width="100%">
</picture>
</p>

**Slop** is how much of the code is hard to work in. *Eroded* is the share of the complexity that sits in functions past cyclomatic complexity 10; *copied* is the share of code that is alike to other code. Split the one, merge the other, and both fall.

**Quality** is one figure from 0 to 10,000 out of five scores, so a weak one can't hide behind strong ones. The weakest is marked `!`.

| Score | It asks | It falls with |
| --- | --- | --- |
| modularity | Do files depend within their folders? | Links across folders |
| acyclicity | How many modules are on no cycle? | Modules that depend on each other in a circle |
| depth | How short are the chains of dependencies? | Modules on modules on modules |
| equality | Is complexity spread evenly? | A few functions that hold most of it |
| redundancy | How little code is dead or copied? | Functions nothing reaches, and copies |

**Fix first** names the weakest score that has files to show, and the command that lists them.

Below that stand the measures of every function, file and folder: complexity (`complexity.cyclomatic`, `complexity.cognitive`, `complexity.npath`), `maintainability.index`, coupling (`coupling.fan_in`, `coupling.fan_out`), copies (`duplication.lines`), and from the history how often a file changes and where change meets complexity (`history.changes`, `history.hotspot`). The eight functions of nest that are hardest to follow:

```console
$ mutation query sql "SELECT d.name, d.path, d.start_line, m.value
    FROM metrics m JOIN definitions d ON d.id = m.id
    WHERE m.metric = 'complexity.cognitive' AND m.value > 0
    ORDER BY m.value DESC LIMIT 8"
```

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/cli-sql-dark.svg">
  <img alt="The eight functions of nestjs/nest that are hardest to follow, by SQL: createRedactor with a cognitive complexity of 127, applyVersionFilter with 89, sse with 83, transform with 69 and four more, each with its file and line" src="docs/assets/cli-sql-light.svg" width="100%">
</picture>
</p>

- **See the worst:** a statement as above, `mutation query metrics --level file --metric structure.equality.cost` for the files that cost the equality score the most, and [more statements](docs/metrics.md#see-the-worst), such as the files where change meets complexity.
- **Compare a change:** `mutation query review --at main..HEAD` counts what the change touches, what it reaches, its tests and the measures it made worse (`movement`), gives the decision of your rules, and names the command that lists each. `mutation query metrics --delta --at main..HEAD` gives every measure of the changed files before and after.
- **Hold a limit:** write it into `mutation.yml`. `mutation query metrics --judge` exits 3 where it is broken, in old code too. With `--at main..HEAD` only what the change broke counts, and `mutation install hooks` judges each push that way.

```yaml
invariants:
  - id: simple-functions
    metric: complexity.cyclomatic
    level: callable
    max: 15
```

What each figure means, and all 131 of them: [metrics](docs/metrics.md).

### Gate a pull request

On GitHub Actions:

```yaml
on: pull_request
jobs:
  mutation:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - run: npm install --global @mutationhq/cli
      - run: mutation query review --at "origin/$GITHUB_BASE_REF..HEAD"
```

It exits 3 where the change breaks a rule of `mutation.yml`; what was broken before doesn't count. The rules are those of the base branch, so a new rule counts from the next pull request on. `fetch-depth: 0` is needed: a shallow clone lacks the base. To choose yourself when a new version comes in, pin it (`@mutationhq/cli@0.0.7`). For private repositories see the [license](#license).

## Ask your code

Each query reads your worktree, as the files are on disk, and indexes what changed first; `--at` names a commit or a range:

```sh
# put functions of yours in place of `refund` and `run`
mutation query find refund               # the definitions named refund, each with its key and place
mutation query callers run               # what calls a definition
mutation query impact run                # what depends on it
mutation query review --at main..HEAD    # what a branch changed, reaches and must test, and the gate
mutation context run --budget 4000       # the code around it, for an agent
mutation query sql 'SELECT language, COUNT(*) AS files FROM files GROUP BY language'
```

Any other question is SQL or openCypher over the same graph. The definitions called most in [spf13/cobra](https://github.com/spf13/cobra), in SQL:

```console
$ mutation query sql 'SELECT d.name, d.path, COUNT(*) AS calls
    FROM uses u JOIN definitions d ON d.id = u.target_id WHERE u.is_call
    GROUP BY d.name, d.path ORDER BY calls DESC LIMIT 3'
name            path             calls
executeCommand  command_test.go  306
Flags           command.go       197
AddCommand      command.go       141
! partial: unlinked · 3 rows given
  uses the index does not give: 1 files, Makefile 1 (`$(call f,..)`, told as a use of the variable that holds its text)
```

`partial` means that the answer may miss something, and the line under it says what. Here it is one use in a Makefile that the index doesn't link.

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

How right the links are differs by language: see [languages](docs/languages.md).

`mutation query schema --rows 5000` lists every relation, column and metric, and the graph's labels and kinds. `--relation NAME` gives one relation.

A key is a definition's name. Where several share it, use the identity `PATH#N` (`main.rs#3`) or the place `PATH:LINE:COLUMN`. A name that several share exits 2 and lists them. A name that nothing has exits 2 too. Rows go to stdout and everything else to stderr, so `mutation query ... | head` and `--format json` (or `jsonl`, `csv`) work in scripts. `--print-sql` shows the SQL behind any kind.

The kinds: `find`, `definition`, `outline`, `references`, `uses`, `callers`, `callees`, `importers`, `imports`, `impact`, `tests` (the tests that reach a definition or a change), `path`, `diff` (definitions added, removed or changed between two revisions), `review`, `search` (words in code, strings and comments), `metrics`, `history` (churn, hotspots, ownership, files that change together), `descent`, `similar`, `duplicates`, `schema`, and `sql` and `cypher` for anything else. Every one is in [commands](docs/commands.md).

`mutation query` with no kind opens a shell, as `psql` or `sqlite3` do: type a kind (`callers refund`), or SQL or openCypher over several lines, ended by `;` or a blank line, with history, Tab completion and `\help`. Statements piped in or given with `-f FILE` run as a batch, the index opened once for all of them. Both read the worktree.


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
> **Want it hosted?** A service that reviews every pull request and merge request is in development. [Join the waitlist](https://mutation.sh).

## Signed releases

Each release carries a `SHA256SUMS` signed with cosign, a provenance statement and a software bill of materials for every archive; the macOS binary is notarized, and `mutation` checks the signature itself before it installs an update. How to check a download before you run it is in [verifying releases](docs/verifying-releases.md).

## Reference

| Code | Every command exits with |
| --- | --- |
| 0 | Done |
| 1 | Failed: I/O, an output not written, a corrupt store |
| 2 | Usage: arguments, settings, or a revision or key that does not resolve; an `install` step refused |
| 3 | `query metrics --judge` or `query review`: a rule is broken |
| 4 | Incomplete: a build that left files out, a partial answer under `--exact`, a `context` target larger than its budget, or `--no-index` past what is stored. Without `--exact` a partial answer exits 0 and says `partial` on stderr |

In a script, 0 and 4 are completed runs; 1 and 2 mean `mutation` did not do the work, so never hide them with `|| true`.

- [Commands](docs/commands.md): `run`, `query` and its kinds, `context`, `studio`, `mcp`, `config`, `install`, `storage`, and every flag and format.
- [Metrics](docs/metrics.md): what is measured, what to do with it, and every figure with its formula.
- [Languages](docs/languages.md): what the index gives of each, and how right its links are.
- [MCP](docs/mcp.md): `mutation mcp` registered with Claude Code, Codex, Cursor or another client, its tools and what a session reaches.
- [Configuration](docs/configuration.md): the repository's `mutation.yml` and the machine's `config.yml` and `MUT_*` variables.
- [Exit codes](docs/exit-codes.md), [installation and updates](docs/installation.md), [verifying releases](docs/verifying-releases.md), [changelog](CHANGELOG.md).

This repository holds the CLI's docs, npm launcher, agent skills and releases; the source of `mutation` is not public. Bugs and ideas go to [issues](https://github.com/mutationhq/cli/issues); report a vulnerability privately to support@mutation.sh ([SECURITY.md](SECURITY.md)).

## License

The `mutation` program is under the [Mutation CLI License](LICENSE-BINARY): free on your machine, including your agents and git hooks, and free in CI for public repositories and personal non-commercial projects; CI for other private repositories needs a Runner License, after one free 15-day evaluation for each organization: write to support@mutation.sh. The docs, skills and npm launcher here are [MIT](LICENSE). See the [privacy notice](docs/privacy.md) and the [legal documents](docs/legal.md) for export and everything else.
