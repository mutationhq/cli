---
name: mutation
description: Answer questions about a repository's code with the Mutation CLI (`mutation`). Use it to find who calls a function, what a change impacts, where a definition is, the references to it, a call path between two definitions, what changed between revisions, metrics, or any question over the code graph in SQL or openCypher; and to gather the code around a target within a token budget before editing. Prefer it over grep for questions about definitions, calls and dependencies.
license: MIT
compatibility: Requires the `mutation` CLI on PATH (npm install --global @mutationhq/cli, or brew install mutationhq/tap/mutation), run inside a git repository or a folder of source files.
---

# Mutation CLI

`mutation` indexes a repository into a code graph (definitions, references, calls, imports, metrics) and answers from it. It reads git directly: any revision, a comparison, or the worktree. Answers come from the index, never from re-reading files, so they are fast and the same for every caller.

## The loop

1. **Before editing**, understand the target:
   - `mutation query find <name>` to list the definitions of a name, each with its `PATH#ORDER` key.
   - `mutation context <key> --budget 8000` for the code around it, as Markdown with paths and line numbers.
   - `mutation query callers <key>` and `mutation query impact <key>` to see what your change can break.
2. **Edit.** `mutation context` and `mutation query --at worktree` read your uncommitted changes.
3. **After editing**, `mutation query diff --at worktree` lists the definitions you added, removed or changed against HEAD, and `mutation context` with no target gives the code around them.

## Keys

A definition's key is its name (`run`), or `PATH#ORDER` (`src/app.rs#3`) where a name has several. If you are unsure, run `query find` first. A key that names nothing exits 2 (`key_unknown`); one that names several exits 2 (`key_ambiguous`) and lists each `PATH#ORDER`, so pick one and run the command again.

## Queries

| Question | Command |
| --- | --- |
| Where is it defined? | `mutation query definition <key>` |
| What is in this file? | `mutation query outline <path>` |
| Who uses it? | `mutation query references <key>` |
| Who calls it? What does it call? | `mutation query callers <key>`, `mutation query callees <key>` |
| What depends on it? | `mutation query impact <key> --bound 3` |
| How does A reach B? | `mutation query path <from> <to>` |
| Who imports this file? | `mutation query importers <path>` |
| What changed, definition by definition? | `mutation query diff --at main..HEAD` |
| Names and string literals that hold a text | `mutation query search '<text>'` |
| Size and complexity | `mutation query metrics <path>` |
| Anything else | `mutation query sql '...'` or `mutation query cypher '...'` |

Before writing SQL or openCypher, run `mutation query schema` to see the relations, columns, labels and metrics. Never guess the schema. Every kind but the store's own accepts `--print-sql` to show the SQL it runs, a good start for your own query. See [references/queries.md](references/queries.md).

## Output for agents

- Use `--format json` (or `jsonl`) whenever you parse the output; the text form is for people.
- Results go to stdout; progress, the count of rows, warnings and errors to stderr. `-q` keeps stderr to errors.
- Under `--format json`, an error is one JSON line with `exit`, `error.code`, `error.message` and `error.fix`. Match on `code`, never on the message.
- `--rows N` limits rows (1,000 by default). An answer cut at its limit says so in its completeness; with `--exact` it exits 4.
- `--at REV`, `--at A..B` (for `diff`, `metrics`, `structure`) or `--at worktree` picks what a query reads (default: HEAD).

## Rules

- Run `mutation` from inside the repository, or name it with `--path <path>` (`-p`).
- The first command indexes the repository into `.mutation/store`; later ones read only what changed. Don't delete that folder to "refresh" it.
- Exit 4 means an incomplete answer: say so, and never report it as whole.

More: [references/commands.md](references/commands.md) for every command and flag, and the exit codes.
