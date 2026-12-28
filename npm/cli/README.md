# Mutation CLI

**Review a change by what it reaches: a local code graph of your repository, with callers, impact, tests, metrics and rules, asked by command, SQL or openCypher.**

`mutation` reads a git repository (or a folder) offline, with Mutation's own parsers, into a code graph of definitions, uses, calls, imports, metrics and history, and answers from it for you, your scripts and your coding agents.

![The studio's Dashboard of nestjs/nest: maintainability 55.6, friction 6.1% and 1,306 duplicated lines over the last 100 commits, 391 files beyond the tests' reach, and two ranked lists, change hotspots led by injector.ts and risk by file led by orders.service.ts](https://raw.githubusercontent.com/mutationhq/cli/main/docs/assets/studio-light.png)

## Install

```sh
npm install --global @mutationhq/cli
```

Then, in any git repository:

```sh
mutation                                 # index the repository and measure it
```

Also installed as `mut`. Or without installing: `npx @mutationhq/cli`. Supported: macOS ARM64, Linux x64 and ARM64 (any distribution: the binary is static, for glibc and musl systems such as Alpine alike), Windows x64. npm installs the one binary for your platform from an optional dependency; no install script runs.

By installing or using `mutation` you accept the [Mutation CLI License](https://github.com/mutationhq/cli/blob/main/LICENSE-BINARY). The npm package named `mutation` without a scope is not Mutation's: install `@mutationhq/cli`.

## Studio

`mutation studio` opens your repositories in the browser, served on your machine alone, and keeps their index current while you or an agent edit: a dashboard, a map of folders and links, metrics along the history, commits and local changes with their impact, files, search and SQL. `mutation studio ~/src/app` opens another folder, `--no-open` prints the link, `--port` sets the port, `--detach` hands a folder to the studio that runs. `q` or Ctrl-C stops it.

## Measure your code

`mutation` tells how much of the code is eroded (complexity in functions past 10) or copied, and a quality from 0 to 10,000 out of five scores: modularity, acyclicity, depth, equality and redundancy. Every function, file and folder has its own measures, over the history too. [What each means and what to do with it](https://github.com/mutationhq/cli/blob/main/docs/metrics.md).

![mutation in nestjs/nest: indexed in 0.90s, 2,581 files and 7.31 MB of code, TypeScript 78.6%; Slop 24.3% eroded and 0.8% copied; Quality 3,507 of 10,000 with its five scores, modularity the weakest; then the last 100 commits indexed in 14.2s](https://raw.githubusercontent.com/mutationhq/cli/main/docs/assets/cli-run-light.svg)

## Ask your code

```sh
# put a function of yours in place of `run`
mutation query callers run               # what calls a definition
mutation query impact run                # what depends on it
mutation query tests run                 # the tests that reach it
mutation query review --at main..HEAD    # what a branch changed, reaches and must test, and your rules' decision
mutation query metrics FOLDER --level file --metric complexity.cognitive  # one metric of a folder's files; without --metric every one
mutation query sql 'SELECT language, COUNT(*) AS files FROM files GROUP BY language'
mutation query cypher "MATCH (c)-[:CALLS]->(t {name: 'run'}) RETURN c.name"
```

Every query reads your worktree as it is on disk, and `--at` names a commit or a range. Rules for your code (limits on any metric, layers, boundaries, SQL of your own) go into `mutation.yml`; `mutation install hooks` holds them before each push. An answer that may miss something says so and why. Every command is in [commands](https://github.com/mutationhq/cli/blob/main/docs/commands.md).

## For coding agents

`mutation install agent` writes a skill that teaches your agent to ask before it edits, and `mutation mcp` serves the same answers over the Model Context Protocol: `claude mcp add mutation -- mutation mcp`, `codex mcp add mutation -- mutation mcp`, others in [MCP](https://github.com/mutationhq/cli/blob/main/docs/mcp.md).

## Languages

Links are best in Rust, Go, Python, TypeScript, Java, shell scripts and R, and weak in C, C++, Lua, Swift and PowerShell: [what each language gives, and how right its links are](https://github.com/mutationhq/cli/blob/main/docs/languages.md).

## Your code stays on your machine

`mutation` sends nothing of your repositories anywhere. Its one network feature is updating itself, never in CI; `MUT_UPDATE=off` turns it off ([privacy notice](https://github.com/mutationhq/cli/blob/main/docs/privacy.md)).

## License

This package holds only the launcher, under the MIT License ([`LICENSE`](LICENSE)). The `mutation` binary it runs comes in a platform package and is under the [Mutation CLI License](https://github.com/mutationhq/cli/blob/main/LICENSE-BINARY), published only by Mutation; byte-identical copies from registry mirrors, proxies and caches are covered. `mutation` is free for personal and commercial use in a person's workstation development session, including agents and git hooks within that session. Pipeline Use is free for Public Repositories and Personal Non-Commercial Projects. Other Pipeline Use requires a paid Runner License (write to support@mutation.sh) after one 15-day evaluation per organization or independent individual. Hosted and self-hosted workflows are treated alike. Licensing is a legal requirement; the Software performs no license check. See sections 1.14–1.17 and 3.4 of the [licence](https://github.com/mutationhq/cli/blob/main/LICENSE-BINARY) for the definitions and evaluation rules. What each version sends over a network: [privacy notice](https://github.com/mutationhq/cli/blob/main/docs/privacy.md). Report issues at [mutationhq/cli](https://github.com/mutationhq/cli/issues).

Mutation and the Mutation logo are trademarks of Mutation; neither licence grants any right to use them, except to refer accurately to Mutation and its CLI.
