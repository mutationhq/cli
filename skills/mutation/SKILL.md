---
name: mutation
description: Answer questions about a repository's code with the Mutation CLI (`mutation`). Use it to find who calls a function, what a change impacts, where a definition is, the references to it, a call path between two definitions, what changed between revisions, metrics, or any question over the code graph in SQL or openCypher; and to gather the code around a target within a token budget before editing. Prefer it over grep for questions about definitions, calls and dependencies.
license: MIT
compatibility: Requires the `mutation` CLI on PATH (npm install --global @mutationhq/cli, or brew install mutationhq/tap/mutation), run inside a git repository or a folder of source files.
---

# Mutation CLI

`mutation` indexes a repository into a code graph (definitions, uses, calls, imports, metrics, history) and answers from it. It reads git directly: any revision, a comparison, or the worktree. Answers come from the index, never from re-reading files, so they are fast and the same for every caller.

## The loop

1. **Before editing**, understand the target:
   - `mutation query find <name>` to list the definitions of a name, each with its identity `PATH#N`.
   - `mutation context <key> --budget 8000` for the code around it, as Markdown with paths and line numbers.
   - `mutation query callers <key>` and `mutation query impact <key>` to see what your change can break.
2. **Edit.** Every command reads the worktree as it is on disk, your uncommitted changes among it; `--at HEAD` reads the last commit.
3. **Before you say you are done**, `mutation query review` tells on one page what you changed against HEAD, what depends on it, which tests reach it, which measures got worse and whether a rule of the repository is broken, each with the command that opens it. `mutation query diff` lists the definitions, `mutation query tests` the tests to run.

## Keys

A definition's key is its name (`run`), its identity `PATH#N` (`src/app.rs#3`) where a name has several, or a place in it, `PATH:LINE:COLUMN`. If you are unsure, run `query find` first. A key that names nothing exits 2 (`key_unknown`); one that names several exits 2 (`key_ambiguous`) and lists each `PATH#N`, so pick one and run the command again.

## Queries

| Question | Command |
| --- | --- |
| Where is it defined? | `mutation query definition <key>` |
| What is in this file? | `mutation query outline <path>` |
| Who uses it? | `mutation query references <key>` |
| Who calls it? What does it call? | `mutation query callers <key>`, `mutation query callees <key>` |
| What does it use? | `mutation query uses <key>` |
| What depends on it? | `mutation query impact <key> --bound 3` |
| Which tests reach it? | `mutation query tests <key>` |
| How does A reach B? | `mutation query path <from> <to>` |
| Who imports this file? | `mutation query importers <path>` |
| What changed, definition by definition? | `mutation query diff --at main..HEAD` |
| Is my change complete? | `mutation query review` |
| Where does this text stand, in code, strings or comments? | `mutation query search '<text>'` |
| Size and complexity | `mutation query metrics <path> --level file` |
| What changes most, and who knows it? | `mutation query history <path> --of hotspots --at HEAD~50..HEAD` (files whose complexity isn't measured come first), `mutation query history <path> --of ownership` |
| Is this code copied elsewhere? | `mutation query duplicates <path>`, `mutation query similar <key>` |
| Anything else | `mutation query sql '...'` or `mutation query cypher '...'` |

Before writing SQL or openCypher, run `mutation query schema` to see the relations, columns, labels and metrics. Never guess the schema. Most kinds accept `--print-sql` to show the SQL it runs, a good start for your own query. See [references/queries.md](references/queries.md).

## Output for agents

- Use `--format json` (or `jsonl`) whenever you parse the output; the text form is for people.
- Results go to stdout; progress, the count of rows, warnings and errors to stderr. `-q` keeps stderr to errors.
- Under `--format json`, an error is one JSON line with `code`, `exit`, `detail` and `fix`. Match on `code`, never on the message.
- `--rows N` limits rows (1,000 by default). An answer cut there says so and gives `next`: `--next <token>` gives the rest.
- `--at REV`, `--at A..B` (for a change or a history) or `--at worktree` (the default) picks what a query reads.

## Rules

- Run `mutation` from inside the repository, or name it with `--path <path>` (`-p`).
- The first command indexes the repository into `~/.mutation`; later ones read only what changed. Never delete that folder to "refresh" it.
- Read what an answer says of itself. `partial` names what may be missing, and `unlinked` means that some places write the name and have no link: run the statement it prints, or search for the name, before you conclude that there are no more callers. In C, C++, Lua, Swift and PowerShell do so always.
- Exit 4 means an incomplete answer: say so, and never report it as whole. Exit 3 means a rule of the repository is broken.

More: [references/commands.md](references/commands.md) for every command and flag, and the exit codes.
