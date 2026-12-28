# Changelog

Every notable change to the `mutation` CLI, and to its [legal documents](docs/legal.md), is recorded here. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0, a minor version may change commands, flags or output.

## [Unreleased]

## [0.0.7] - 2026-12-28

This release has a new index, links in many more languages, and answers that say what they may be missing. It also breaks things: the SQL relations have new names, the gate decides by other rules, and a store of 0.0.6 is built again. Read [Upgrading](#upgrading-from-006) before you let CI take it.

### Upgrading from 0.0.6

- **The index is built again** at the first command in each repository, and the indexes of earlier versions are deleted then, without a message: 0.0.6's in the home folder, 0.0.5's `.mutation/store` in the repository. 0.0.6 can't read this version's index: to go back to it, give it a home of its own (`MUT_HOME`), where it builds its index again.
- **Restart a studio of 0.0.6**, and turn its watched folders on again with `mutation storage watch on FOLDER`: this version doesn't read the old list.
- **SQL, openCypher and scripts over JSON or CSV**: most relations and columns were renamed, and the kinds of `query` print the new columns. A statement that names an old relation exits 2; a rule in `mutation.yml` whose `sql:` does so blocks (exit 3, `not_understood`). [The table](#renamed-relations) gives the new names, and `mutation config validate` names every rule to mend, each with its line.
- **Rules of the form `guard` and `target`** in `mutation.yml` are not understood any more, and they block too. `mutation config validate` finds them.
- **Your figures move though your code doesn't.** Complexity, maintainability, copies and the scores are counted in another way ([Changed](#changed)). Run `mutation query metrics --judge` on your main branch and set your limits anew.
- **A fall of a score no longer refuses a change.** Write a rule with `worsen`, or give `--tolerance 0`, to keep the old gate.
- **Run `mutation install hooks` again.** The hooks 0.0.6 wrote let every push through. The new pre-push hook refuses a push that breaks a rule, and also one it can't judge.
- The first push to an empty remote has nothing to compare with: the hook judges it by the rules alone.
- **A CI job that runs `mutation storage prune --keep`, `--older-than` or `--grace` fails** (exit 2): the flags are gone in this version, and so is `store.max`. See [Known limits](#known-limits).
- **A CI that clones with `--depth` and keeps its home** builds anew whenever the cut moves. Clone whole (`fetch-depth: 0`) to reuse the index.

### Added

- `mutation query review`: a change in six rows, before you commit or merge it. It counts the definitions changed, what depends on them, the tests that reach them, the measures that got worse, the order to read the files in and the decision of your rules, each with the command that opens it. It reads the worktree, a commit or `--at A..B`.
- `mutation query impact` and `mutation query tests` without a key answer for a change: what depends on it, and which tests reach it. `tests --selectors pytest` (or `unittest`) prints names a runner takes.
- `mutation query uses`, `imports`, `duplicates` and `history` (churn, hotspots, ownership, files that change together).
- `mutation install agent --after-edit --agent claude` (or `codex`): a hook that shows the agent, after each edit, the calls and references the edit broke and the rules it newly breaks.
- A name or a text is searched whatever its case. `--case` makes the case count, `--like` and `--fuzzy` match a part or a misspelling, `--in` keeps to code, strings or comments.
- `--next TOKEN` gives the next page of an answer cut by `--rows`, at the state the first page read.
- `--memory` (`MUT_MEMORY`) bounds the memory of the process. `--exclude` and `exclude` in `mutation.yml` name files that are never opened, `mutation context` takes lines of a file (`src/app.rs:10-40`), and `context --reuse` leaves out code already given.
- Variables of the environment are definitions: `mutation query references DATABASE_URL` finds who sets and who reads one.
- Routes of web frameworks: a client's request leads to the handler that serves it, for the frameworks known; an import of one that isn't known is told.
- **Links in more languages.** C# (its names, types, members and calls), OCaml, Haskell, Elm, PureScript, Nix, Terraform, Vue and Svelte components have links between uses and definitions where they had few or none. Java, Kotlin and C have several times more right ones than in 0.0.6. A call through an interface or a base knows what may run in its place in fourteen languages.
- **Links in the other languages too**: Swift, PHP, Ruby, Scala, Dart, D, Lua, Zig, Solidity, Perl, shell scripts and others name more definitions and link more uses. [Languages](docs/languages.md) counts what each one gives.
- TypeScript and JavaScript: a value made in another place keeps its type (`const store = make()`), and the properties of a returned object (`return { width }`) are definitions with their uses. Python: names that take a value apart (`a, b = f()`, `for k, v in d.items()`) have types, so calls on them are linked.
- The number of a function's paths (`complexity.npath`), its handlers (`handlers.*`) and its copies are measured for PureScript, Julia, Common Lisp, Scheme and Clojure as well.
- [Languages](docs/languages.md): what the index gives of each language, and how right its links are.
- [Metrics](docs/metrics.md): what `mutation` measures, what to do with each figure, and all of them with their formulas.

### Changed

- **`mutation run` builds HEAD first, then your worktree, then the last 100 commits, newest first**, and each can be asked as soon as it is built. 0.0.6 went from the oldest commit to HEAD. So HEAD is ready after about 0.5 s on NestJS and 1.7 s on PowerShell, where a first run told it after 10 s and 6 s. Stop it with Ctrl-C and the next run goes on. `history: 0` in `mutation.yml`, or `MUT_HISTORY=0`, keeps to HEAD and the worktree.
- `run --format json` lists the newest entry first (the worktree, HEAD, then the history), where it was the last. Find a commit by its `commit`, not by its place. The files to fix first (`quality.fix`) are gone from it: the text names a command that lists them.
- **The gate** (`query metrics --judge`, `query review`, the pre-push hook):
  - A fall of a repository's own score (`structure.*`) is told and refuses nothing, unless a rule or `--tolerance N` says how far it may fall. `--tolerance 0` brings the old gate back.
  - A rule proven broken exits 3, also where 0.0.6 said 4 because another value was unknown.
  - A rule that can't be decided is `left_out`, with the first place and the count, and exits 0 where it was 4. No flag refuses it: a pipeline that must reads the records whose `state` is `left_out`.
  - For `--at A..B` the rules are the base's, so a change can't loosen its own. `--settings head` reads the head's.
- **Exit codes.** 5 is gone: a form this version doesn't take exits 2 and says what it takes. `mutation run` exits 4 where it had to leave something out of the index, a file you may not read among it (it stopped with 1), and names it with `-v`. A fault of the program itself is `defect` in place of `io`, still 1.
- **An answer says what it may be missing.** `partial: unlinked` tells that places write the name you ask and have no link, and prints the statement that lists them. `callees` and `uses` tell how many calls of the function have no target. SQL and openCypher say the same as the kinds. Expect fewer answers called `complete`: 0.0.6 used the word where it didn't know.
- A use that no proof calls a library's is `unresolved` where it was `external`, save in Java, Kotlin, TypeScript, JavaScript, Vue and Svelte ([Known limits](#known-limits)).
- `query callers` also gives calls that may reach the definition through an interface or a base, and its name in a macro's tokens. `query path` gives one row for the whole path, not one a step.
- Metrics that change without your code: `complexity.npath` counts one way in every language, so it is higher in some functions (`assert` in C, conditions behind a statement in Perl and Ruby, Haskell's equations) and lower in others (defaults of parameters, `${x:-y}` in shell scripts); it has no value where a part of the function is decided by `#if`. `complexity.cyclomatic` and `complexity.cognitive` count more constructs in Kotlin, Rust, C#, TypeScript, Swift, Ruby, shell scripts and others, and fewer in Go (`for {}`), C and C++ (`for (;;)`), and with them move `complexity.mass`, `maintainability.index`, the share of eroded code and the scores: a limit on any of these may be crossed by code you didn't touch. A function's attributes and annotations count among its lines, so its mass rises and its maintainability falls. Where a branch of an `#if` is left unread, these figures say at least, or at most, and no longer `exact`. `coupling.fan_out` is told as a lower bound, and `coupling.unreached` as at most 1 where a use may be hidden, so a `max` on them seldom refuses. A line changed counts as added and removed in `history.*`, as git counts. Copied code and its share are `unsupported` for languages whose code isn't compared (CSS, SQL, HCL and others), where they were 0.
- A function's attributes, annotations and decorators written on lines of their own count as its lines, so `complexity.mass` and `maintainability.index` of such a function move: a Rust test with `#[test]` goes from 1.732 to 2.000 and from 77.70 to 74.97. A limit on either may be crossed.
- Copies (`duplicates`, `similar_pairs`, `duplication.*`) are compared by what the code calls, no longer by what it reads, and a call on a method's own object matches across classes. Pairs near the bound of 0.9 may appear or go: functions that differ only in the names of the routines they call may now stand below it.
- A folder is taken for someone else's code only where its path proves it (`node_modules/`, `vendor/`, a version in the name). `dist/`, `cache/`, `deps/`, test fixtures and code under `docs/` or `examples/` count as yours, so scores and lists of unused code move. `linguist-vendored` in `.gitattributes` still decides.
- Files of no known language are indexed as plain text. Values in `.env` files are never shown, only their names.
- By default a build may use most of the memory that is free, and writes what doesn't fit into the home, not into the system's temporary folder. On a small machine set `--memory`.
- A query is no longer cut by a limit of work of ours; `--work N` sets one.
- `mutation context FILE` gives the file alone; `--depth 1` adds what it uses and what uses it. A file past the 8,000 tokens of the default needs a greater `--budget`.
- MCP: four tools. `treemap` is a part of `metrics`, and an answer takes 4,000 tokens by default (`context` 8,000), the rest by `next`.
- The studio's link has no token, `q` or Ctrl-C stops it at once with exit 0, and it also builds every linked worktree of a repository: `studio.worktrees: named` (`MUT_STUDIO_WORKTREES=named`) in your `config.yml` keeps to those you named or opened. It removes the index of a worktree gone from the disk for an hour, and of a repository gone for 24: `store.cleanup: false` (`MUT_STORE_CLEANUP=0`) turns that off.
- `mutation config show` reads the settings of the state last indexed. `summary_comment` and `labels`, as the documents called them, are `review.summary` and `review.labels`.
- `file_history` at a worktree's save lists what differs from the commit it stands on, with added and removed lines, where it listed what changed since the save before it, with none. `observation_changes` still tells each save's own step.

### Fixed

- After a commit, a pull or a rebase under a running studio, the history holds the new commits at once.
- A worktree counts as one change over its commit, however many times you saved. `revision_id` of a worktree is one value in every relation, so joins with `revisions` give rows.
- A clone cut by `--depth` answered with a wrong history once it was fetched whole. It is built again.
- A temporary file that an editor renames away no longer stays in the answers.
- One file that can't be read no longer ends the whole run.
- A repository with hundreds of thousands of files in one folder is indexed whole, where 0.0.6 ended incomplete or stopped at once with an error about memory.
- An update of a large repository after a small commit takes far less work: 0.6 s where it was 12 on a repository of 27,000 files.
- Kotlin's `main`, functions named only in a macro or an attribute, and exported functions are no longer told unused with certainty.
- The fix printed under an answer is a command that the program takes.

### Removed

- `store.max`, `MUT_STORE_MAX`, `MUT_STATES`, and `storage prune --keep`, `--older-than` and `--grace`.
- The `pre-commit` hook, which let everything through.
- The exit code 5.

### Known limits

- **Links are not yet the compiler's.** Of all uses of a repository's own definitions, uses of local variables left aside, this share leads to the definition the language's compiler or indexer names:

  | Language | Repository | 0.0.6 | 0.0.7 |
  | --- | --- | --- | --- |
  | Rust | Mutation itself | 93.5% | 94.6% |
  | Go | Kubernetes | 95.3% | 96.7% |
  | Python | Django | 97.1% | 98.2% |
  | Shell | nvm | 81.1% | 97.0% |
  | Java | Guava | 0.7% | 96.3% |
  | Java | Apache Commons Lang | 38.6% | 91.9% |
  | TypeScript | NestJS | 94.9% | 96.3% |
  | TypeScript | Mutation itself | 88.1% | 93.0% |
  | TypeScript | Excalidraw | 88.6% | 91.5% |
  | R | dplyr | 21.0% | 92.4% |
  | Vue | Element Plus | 0.0% | 83.8% |
  | C# | MediatR | 0.0% | 80.2% |
  | Svelte | Svelte itself | 0.0% | 78.3% |
  | Kotlin | detekt | 58.4% | 75.2% |
  | Kotlin | Ktor | 32.3% | 59.9% |
  | JavaScript | ESLint | 68.4% | 69.1% |
  | Ruby | Rails | 36.7% | 68.3% |
  | Dart | dart_style | 23.1% | 63.9% |
  | C | curl | 14.8% | 79.5% |
  | C | libuv | 10.0% | 65.2% |
  | C++ | LevelDB | 5.5% | 63.2% |
  | C++ | {fmt} | 9.5% | 48.8% |
  | Swift | SwiftNIO | 22.5% | 51.0% |
  | Lua | Neovim | 0.3% | 48.9% |
  | PowerShell | PowerShell itself | 0.0% | 1.1% |

  The rest is missing or leads elsewhere, and an answer doesn't always say so. **C, C++, Lua, Swift and PowerShell are weak**: take their callers and impact as leads, and expect next to none in PowerShell. JavaScript stands where it did. PHP, Scala and the other languages not named here have no figure.
- With far more right links come some more wrong ones in Kotlin: on Ktor 77,474 right and 756 wrong, where 0.0.6 had 41,756 and 597; on detekt 29,193 and 333, where it had 22,681 and 54.
- A call of an overloaded name may name another overload, or several: in Kotlin, Scala, Groovy, Swift, D, TypeScript and Java.
- In Java, Kotlin, TypeScript, JavaScript, Vue and Svelte a name that nothing here answers is told `external` with no proof. Most are a library's (96% to 99% where we measured), and a few are your own code that we failed to link.
- `query impact` and `query tests` may say `complete` though a use with no link reaches further: ask `query callers` of a function on the way.
- In VB.NET and ReScript a parameter named as its type (`circle As Circle`) gives no use of the type, in Clojure a type hint of an imported record gives none, and Lua's tests outside a test folder aren't told as tests; a note stands beside such an answer, and it still says `complete`.
- In Dart a call of a method that a base class gives (`circle.label()`) is told `external`.
- C++: where a repository holds copies of one class in several folders, as Flutter's plugins do, `dispatch_targets` and `overrides` also tie each copy to the others: most of those rows are false.
- **An answer doesn't tell of code the parser couldn't read.** In a file that is broken, or that the parser misreads, a name in the unread part is found by nothing: `query find` may give no row and say `complete`. `mutation query sql "SELECT path, value FROM metrics WHERE level = 'file' AND metric = 'size.parse_errors' AND value > 0"` lists such files. Large Pascal files with many conditionals are often read in part: in mORMot 2,534 of 23,996 routines have no definition.
- In a language whose names share one scope for the whole program, the graph of modules and every measure by module (`--level module`) take all of a repository's files of that language as one module: C, C++, Objective-C, GLSL, Metal, Ada, Assembly, Fortran, Perl, Protocol Buffers, Ruby, SQL, SystemVerilog, VHDL and Tcl. In Java, C# and PHP so are the files that name no package or namespace. In 0.0.6 each file of Fortran was a module of its own, and Perl had none.
- `--min` on a score (`structure.*`) refuses every repository: it compares your points with a share from 0 to 1. Write the limit into `mutation.yml` as a share: `min: 0.35` for 3,500 points.
- `mutation query history --of hotspots` lists the files whose complexity isn't measured before the hottest ones.
- The scores of modularity, acyclicity and depth name no files that cost them the most yet.
- `coupling.unreached` may call code unused that a library or the runtime runs. Look at `query callers` before you delete.
- The scores (`structure.equality`, `structure.quality`) say `exact` though a function they count leaves a branch of an `#if` unread. `metric_changes` calls two values known only as bounds `incomparable`, so a sum of complexity over such a function shows neither better nor worse; a rule with `worsen` still judges it.
- **An index only grows.** This version removes no commit or saved state of one by age or size, and has no ceiling for the home. Each save under a running studio adds about 0.1 MB. To shrink one: `mutation storage prune --namespace PATH --force`, then index again. The ceiling (`store.max`), `--keep`, `--older-than` and the thinning of saved states come back after this version.
- With the home in memory (`/dev/shm`, a `/tmp` on tmpfs, as in some containers and CI), what lies there isn't counted in the memory budget. Give the container the budget, the size of the index and room for temporary files: on a repository of chasm's size with a budget of 310 MiB that was 838 MB, where a home on a disk took 359 MB.
- **Indexing from nothing costs more than in 0.0.6**, since far more links, paths and copies are found. A plain first run of HEAD and the worktree alone (`MUT_HISTORY=0`) executes 1.4 times the instructions on Django, 1.5 on NestJS, 2.0 on Guava, 2.6 on Ktor, 3.2 on Rails and 4.0 on PowerShell, at the default settings on 64 CPUs, and takes more memory. In Pascal it is about 2.5 times on Lazarus, for four times the uses; the new links of C and C++ add 0.7 to 2.6%. A whole first run, with its 100 commits, takes longer on some repositories and less on others (64 CPUs beside other work, the two versions in turns, the better of two runs):

  | Repository | Time, 0.0.6 | 0.0.7 | Memory, 0.0.6 | 0.0.7 |
  | --- | --- | --- | --- | --- |
  | PowerShell | 5.5 s | 8.0 s | 185 MB | 542 MB |
  | Rails | 17 s | 27 s | 219 MB | 548 MB |
  | Ktor | 12 s | 13 s | 179 MB | 411 MB |
  | NestJS | 11 s | 9 s | 148 MB | 300 MB |
  | Django | 11 s | 7 s | 262 MB | 449 MB |
  | Guava | 19 s | 13 s | 221 MB | 433 MB |

  An update after a small commit takes about half the work it did. One that adds, removes or moves a file works again only on the files that use what it gives. Two cases still take far more: TypeScript with `baseUrl` set to the root in its configuration, where an added file looks at the whole repository again, and Ruby, where a file opens a module that hundreds of others open (Rails' `ActiveSupport`).

### Legal

- The privacy notice 1.7 (effective 2026-12-28) applies to 0.0.7 and later, where it named 0.1.0. What a version sends hasn't changed: its update, and nothing else. It says that today's versions pass by the Telemetry settings with a warning, where it said that they refuse them.
- [Legal documents](docs/legal.md) 1.4 (effective 2026-12-28) is a guide for users alone: which documents apply, to what, who publishes `mutation` and how to reach us, with the main terms and their sections. The publisher's own notes are gone. No term of a licence or notice changes by it.
- The security policy 1.6 (effective 2026-12-28): its example names an archive of 0.0.7.

### Renamed relations

| 0.0.6 | 0.0.7 |
| --- | --- |
| `calls`, `callers`, `callees` | `uses` with `WHERE is_call`: `source_id` is the caller, `target_id` the callee |
| `references`, `referrers` | `uses`; the places with no link are in `reference_sites` |
| `importers` | `uses` with `use_kind = 'import'` |
| `definitions."order"`, `label`, `start`, `end`, `parent`, `flags` | `definitions.id` (`PATH#N`), `category`, `start_byte`, `end_byte`, `parent_id`, `is_test`, `visibility` and `definition_marks` |
| `uses.kind`, `how`, `start`, `end`, `caller_order`, `target_order` | `use_kind`, `certainty`, `start_byte`, `end_byte`, `source_id`, `target_id` |
| `files.state`, `bytes`, `test`, `vendored`, `generated`, `documentation`, `content` | `read_status` and `skip_reason`, `byte_count`, `is_test`, `is_vendored`, `is_generated`, `is_documentation`, `content_id` |
| `metrics.revision`, `order`, `stated` | `revision_id`, `id`, `status` |
| `measures`, `structure`, `modules` | `metrics` at its `level` |
| `graph`, `module_graph`, `definition_graph`, `outline` | `graph_units` and `dependency_graph(...)`; the figures in `metrics` |
| `module_dependencies`, `definition_dependencies`, `outline_dependencies`, `outline_neighbors` | `dependencies` with its `graph_kind`, or `dependency_graph(...)` |
| `definition_reach`, `definition_cheapest_path` | `reach`, `cheapest_path` with `graph_kind` |
| `impact_matrix`, `definition_impact_matrix` | `change_reach` |
| `tests_reaching` | `test_reach` |
| `similar`, `duplicated` | `similar_pairs`, `duplicates` |
| `ts_matches` | `ts_hits` |
| `series`, `exact_series` | `metric_history`; one line followed back, `metric_lineage` |
| `metrics_delta` | `metric_changes` |
| `churn` | `file_history` with `GROUP BY`; `mutation query history --of churn --at A..B` |
| `cochange` | `cochanges` |
| `definition_change_size` | `change_size` with `graph_kind` |
| `commits`, `parents` | `revisions`, `revision_parents` |
| `module_changes` | `file_history` with its `module_id` |
| `changes.kind`, `from_path`, `added`, `removed` | `change_kind`, `before_path`, `added_lines`, `removed_lines` |
| `states`, `saves` | `observations` |
| `save_changes`, `save_buckets` | `observation_changes`, `observation_buckets` |
| `save_extent`, `roots` | `index_extent` |

In openCypher the edge kinds are the same, with `HOLDS`, `MAY_DISPATCH_TO` and `TESTS` new; the node `Module` is `ModuleDeclaration`, and the properties are the columns above. `mutation query schema --relation NAME` gives the columns of one relation, and `--print-sql` the statement of a kind.

## [0.0.6] - 2026-12-14

### Added

- `mutation studio`: one per user, in the foreground of its terminal, it indexes the folders it holds on each change and serves their pages on `127.0.0.1`, behind a token its link carries; the link opens in the browser on macOS and Windows and is printed on Linux, over SSH, in CI or with `--no-open`. `q` or Ctrl-C stops it, asking first while pages are open; a second start prints the first's link. Its pages list the folders it holds, each with its watch's state, and for a folder its code (a name's definitions, callers, callees, references, impact and paths), the context an agent would get, the quality's scores, SQL and openCypher queries beside the catalog, and the worktree's changes, at the worktree, `HEAD` or a commit; each answer states whether it is complete, and a view of the worktree asks again when a new state is published ([commands](docs/commands.md#studio)).

- `mutation mcp`: a Model Context Protocol server over stdio for a coding agent's session, offline and in its own process. Its tools are `code` (`find`, `callers`, `callees`, `references`, `impact`, `path`, `changed`), `context`, `quality` and `query` (SQL, openCypher, or `schema` for the catalog), each answered as the command's JSON document; an answer past 128 KiB is cut by whole rows and marked `{"incomplete": "size", "cut": N}`. A call reads the worktree by default, indexing what changed within the call, and a client's cancellation stops it. A session reaches the folders it is started with (`mutation mcp FOLDER...`), each its repository, else the folder it started in. Register it with `claude mcp add mutation -- mutation mcp`, `codex mcp add mutation -- mutation mcp`, or Cursor's `.cursor/mcp.json` ([MCP](docs/mcp.md)); the Claude Code plugin declares it.

### Changed

- `mutation watch` is replaced by the studio: `mutation studio --no-open --format jsonl` writes the same events, `sync` lines on stdin included. The hidden `--workflow` and `--probes` are gone.

- Every command reads the worktree by default, the files as they are on disk: `run`, `query` and its kinds, `context`, the query shell and its `\at`. `--at HEAD`, a commit or `A..B` reads commits. `mutation run` builds HEAD first, then the worktree as its update, and its quality's change is counted since HEAD (`✓ The worktree of b8c57d1 (main) is indexed`); `run --at HEAD` and `--history` read commits alone. `query diff` compares the worktree with HEAD by default. A bare repository reads HEAD, a folder without git itself, as before.
- Ctrl-C in the query shell stops a statement's indexing too, not only its reads.

- An error under a machine format is a `mutation-error/2` line, an RFC 9457 problem: `type`, `title`, `detail` (the message, which was `error.message`), and `code`, `exit`, `allowed`, `fix` and `details` beside them at the top, where they were under `error` ([exit codes](docs/exit-codes.md)). The studio's API gives its problems the same members, the fix its own where it was folded into `detail`. MCP's tool errors carry the new line.
- `mutation run` and every answer name an index a build left out whole, with why (`left_out.indexes`; a query that needs it exits 4, `not_indexed`, with the index and the reason), where such a commit read as complete.
- The studio's folders tell their watch's state (`watching`, `building`, `failed`) and the last state each published, its time, revision, files and duration, where the page knew only the builds since it opened.
- MCP's tool schemas give each field one JSON type, so clients that take a single type (the MCP Inspector among them) accept every tool.
- CSV ends every record with CRLF, as RFC 4180 does; the last record of some answers ended with a line feed alone. A record of a single empty field is written `""`.

- `mutation run` names what the index left out: where it had to leave part of a file out, the run ends with `! N entries left out of the index` and each file with its reason (`too_large`, `key`, `memory`, ...), at most ten, in place of an error whose fix pointed to JSON that did not name them; it still exits 4. `--format json` gives each commit `left_out`, and a query incomplete for the same reason lists the files under its error.

## [0.0.5] - 2026-12-01

### Added

- `mutation run`: indexes HEAD (or `--at REV`, or `--history SPAN`) into the store and tells what it holds, and how long it took: the store, the files read and their code's size, the binary and the skipped files, and the five languages with the most bytes, their shares in one bar. `--format json` writes `mutation-run`, with `languages` (`language`, `title`, `files`, `bytes`) and `skipped` (`reason`, `language`, `files`).
- `mutation` with no command runs `run`, where it printed an error.
- `run` measures what it indexed: Slop (SlopCodeBench's erosion and copied code), Quality from 0 to 10,000 with its five scores and its change since the parent commit, and the files to fix first.
- Duplication (copies, `mutation query similar`) in TypeScript, TSX, JavaScript and JSX.
- `mutation` with no path in a folder without git reads at most 50,000 files and says the run is incomplete (exit 4), so a run in `/` or your home folder stops there; `mutation --path PATH` reads a folder whole.
- `-p`, `--path PATH` on every command: the repository or folder to work on, relative to the current folder. It replaces `-C DIR` and `run`'s own path.
- OpenAPI (Swagger) documents in JSON and YAML, SVG and other dialects of JSON, YAML, XML, TOML and INI are read as their format, under their own language; TLC's model configurations (`.cfg`) are read as TLA+.
- `--silent`, the same as `--quiet`, and `MUT_QUIET=1` for both.
- `-v`, `--verbose`: an error's line names its code.
- Under GitHub Actions an error is also written as an `::error::` line.
- `mutation query` without a kind: a shell at a terminal, with history, Ctrl-R search, Tab completion and meta commands (`\help`, `\q`, `\timing`, `\format`, `\x`, `\at`, `\d` or `\t`, `\index on|off`); with stdin through a pipe or `-f FILE`, a batch of statements. Both index HEAD once as they open (not with `--no-index`), and again before a statement where HEAD moved. A statement is a kind's words, or SQL or openCypher text ending with `;` or a blank line, all answered on the index opened once; a batch exits the worst of its statements', the shell 0.

### Changed

- `mutation watch` is replaced by the studio: `mutation studio --no-open --format jsonl` writes the same events, `sync` lines on stdin included. The hidden `--workflow` and `--probes` are gone.

- A folder's or a repository's metrics leave out the files no metric is of (binary files, data, markup, prose, configuration), so a sum is partial only where some code was not measured.
- New output for every command: on a terminal a spinner while it works, then its result in color (`✓ Indexed 6136264 (main) in 0.13s`); through a pipe, in CI or with `TERM=dumb`, plain lines with no animation and no color unless forced (`CLICOLOR_FORCE`, `FORCE_COLOR`, `--color always`); ASCII symbols on a dumb terminal. Data stays on stdout and everything else on stderr.
- Errors read `✗ <message>` with what is allowed and a fix (`fix: did you mean \`query\`?`), in place of `mutation: <message> (<code>)`; the code stays the exit code and the JSON error's field, and `-v` shows it.
- `query` in text: on a terminal the table fits its width, its header bold and a long cell cut in its middle; stderr ends with `✓ 51 rows in 0.04s`, or `! partial: …` with its fix, in place of the JSON trailer, which CSV keeps.
- `context` tells its tokens on stderr: `✓ 176 of 4,000 tokens · complete`.
- `watch` writes a line an update in text by default, with the time since it began (`✓ Indexed +12.4s · 2 files in 0.21s`); `--format jsonl` keeps the JSON events.
- `install hooks`: its help says what the hook does today, letting every push or commit through until verify is built.
- `config validate`, `config init` and `install` tell their result on stderr (`✓ mutation.yml is valid`, `✓ Wrote …`, `· Kept …`), and stdout carries data alone.
- `mutation --version` on a terminal adds the platform, the installation and the update's setting on a second line; through a pipe it stays `mutation X.Y.Z`.

### Removed

- `mutation index`: `mutation run` takes its arguments.
- `mutation verify`, its `--output` flag and the formats `sarif`, `codeclimate` and `html`, which a build answered with exit 5: they return when verification is built.
### Fixed

- `query`: a join from calls, uses or references to `definitions` on its key looks up one definition a row, where it read the target's whole file and stopped incomplete on a repository of a few thousand files.

## [0.0.3] - 2026-11-30

### Changed

- `mutation watch` is replaced by the studio: `mutation studio --no-open --format jsonl` writes the same events, `sync` lines on stdin included. The hidden `--workflow` and `--probes` are gone.

- One way of updating for the archives, Homebrew and npm's global install: `mutation` keeps verified releases in your own folder of versions and runs the newest, and never writes the files your installer put in place. It looks for a release about every 6 hours, takes one 6 hours after it is published, and never updates in CI or where an administrator turned updates off for the machine. A version from the folder never runs as root or from a folder another account can write ([installation](docs/installation.md#updates)).
- The npm launcher only starts its own platform package's binary, and installs nothing.
- Homebrew installs now update themselves like the others; `brew upgrade` keeps working.
- An update takes the version, the archive's name and its checksum from the signed `SHA256SUMS` alone, and downloads each file by the id of the very upload whose time it waited for. A downloaded version's SHA-256 is checked again whenever its file's size, times or (on Linux and macOS) inode have changed since its last check. `update: off` in `config.yml` is recorded by every command that reads it, `mutation --version` among them. CI is also recognized on Jenkins without a configured URL, TeamCity, Bitbucket Pipelines and other services. The administrator's file counts as absent only where root owns the folders above it.
- The npm launcher runs its platform package only at the exact version it declares, and under Yarn Plug'n'Play only the dependency Yarn gives it; it waits for the binary on Ctrl+Break on Windows.
- Installations by pnpm, Yarn or Bun, global ones included, never update themselves: their package manager chooses the version. Of the installs under `node_modules`, only npm's global install updates itself.

### Legal

- The security policy 1.4 (effective 2026-11-29): check the release key's fingerprint against [mutation.sh/content/security](https://mutation.sh/content/security#release-key) before using it, and what happens to installed versions when the release key changes or is compromised. The privacy notice 1.5 (effective 2026-11-29): the update's downloads from GitHub's API and storage, the certificate checks of Windows and macOS, and a proxy you set. The security policy 1.5 and the privacy notice 1.6 (effective 2026-11-30): a checksum checked by the archive's own line of `SHA256SUMS`, what a key's bridge release downloads, which installations update, the request's headers and what a proxy receives.

## [0.0.2] - 2026-11-27

The first release.

### Added

- The full command surface: `index`, `query` with its 14 kinds, `verify`, `context`, `watch`, `config`, `completions` and `debug`. Every command, flag and kind parses and checks its arguments before it does any work.
- `mutation config show`, `validate`, `schema` and `init` for the repository's `mutation.yml` and the machine's `config.yml`, with `MUT_*` variables and a stated precedence. Unknown keys and variables are refused.
- `mutation completions` for bash, zsh, fish, PowerShell and elvish.
- `mutation debug index`, `debug shares` and `debug detect`: measurements, unstable across releases.
- Exit codes 0 to 5 and 130, and errors as `mutation: <message> (<code>)` on stderr, or one `mutation-error/1` JSON line under a machine format.
- `mutation --version --format json` with the build's target and date.
- The `mutation` agent skill (`skills/mutation`, the Agent Skills format) with its manifests for Claude Code (`.claude-plugin/marketplace.json`), Codex (`.agents/plugins/marketplace.json`) and Agent Plugins (`plugin.json`: Kiro powers and others); `npx skills add mutationhq/cli` installs it for any agent.
- Builds for macOS ARM64, Linux x64 and ARM64 (static, any distribution: glibc and musl alike), and Windows x64, published to npm as `@mutationhq/cli` and to Homebrew as `mutationhq/tap/mutation`.

### Legal

- The Mutation CLI License 1.3 (effective 2026-11-25), with a Runner License, revised after the panel's review of its draft. `mutation` is free for personal and commercial use in a person's workstation development session, including agents and git hooks within that session. Pipeline Use is free for Public Repositories and Personal Non-Commercial Projects. Other Pipeline Use requires a paid Runner License from https://mutation.sh/pricing after one 15-day evaluation per organization or independent individual. Hosted and self-hosted workflows are treated alike. Licensing is a legal requirement; the Software performs no license check. See sections 1.14–1.17 and 3.4 for the definitions and evaluation rules. A Repository is classed by its source, not by its checkout or pipeline (1.15); exempt use does not start the evaluation, which is counted once per group of affiliates (3.4); acceptance charges nothing for earlier use (2.4). Each Order states its full terms (3.6); taxes are shown before purchase (3.7); a Runner License renews monthly or annually with consent at checkout, reminders (and the notices California requires) and online cancellation (3.8); consumers in the EU, the EEA and the UK may withdraw within 14 days by any clear statement sent in time (11.5, with a [model withdrawal form](docs/withdrawal-form.md)). The seller's identity is written as placeholders until its entity exists (1.1). For a Business User, the liability cap is the greater of USD 50 and Runner License fees paid in the twelve months before the event giving rise to the first claim (10.2), and a Runner License's paid obligations are not excluded (10.6); paid terms survive, expire and refund as 15.4 and 16 state, and support comes only as an Order states (13.2). A Runner License is the paid agreement under which Telemetry may be turned off during its term (7.4). Each platform package's `LICENSE-BINARY` is the same file. `docs/legal.md` 1.3 records the decisions and the pricing page's requirements, and the privacy notice 1.2 adds purchase data, processed with Stripe.
- The Mutation CLI License 1.2 (effective 2026-11-24), with the owner's decisions: Mutation.sh is the licensor, reached at support@mutation.sh, and legal notices go by email; Delaware law and courts (17.1); export classification EAR99, self-classified (14.2); no promised support period for the free Software beyond what the law requires, and a paid agreement's own terms for its paid term (13); Telemetry a condition of the free licence, opt-out under a paid agreement (7.4). `SECURITY.md` 1.2 and the privacy notice 1.1 follow it.
- The Mutation CLI License 1.1 (effective 2026-11-24), after the panel's second round: authenticity follows the signed release, so an Official Channel's installer may unpack, relink, relocate or re-sign a copy; public mirrors' automatic copies are no longer refused; good-faith security research under `SECURITY.md` may disassemble the Software; security notices start when Mutation becomes aware, without holding back a notice the law requires; `SECURITY.md`'s response times are targets; the risk of not verifying, the retroactive acceptance, the non-reliance clause and the one-year claim window apply to Business Users only; the Consumer warranty disclaimer names merchantability; preview versions get security updates for the support period; a Telemetry defect falls under the warranty and liability sections and is corrected; "country or state" for a Consumer's home law; narrower indemnity, survival and trademark wording. `LICENSE` and `SECURITY.md` move to 1.1, and `docs/legal.md` lists the decisions still open.
- The Mutation CLI License 1.0 (`LICENSE-BINARY`, effective 2026-11-24), revised after a legal review for the US, the EU and the UK before its first release: free of charge for any lawful use; published only by Mutation, with byte-identical copies from registry mirrors, proxies, CDNs and caches allowed; the MIT-licensed Open Files carved out; Unauthentic Copies and Compromise Events defined, with verification left to the user at the user's risk and security notices given with commercially reasonable efforts; one tiered set of warranty and liability terms for Business Users (a cap of USD 50 or its equivalent) and Consumers (the protection of their own law); a Telemetry clause that defers to the privacy notice; export and sanctions, eligibility, preview status, Feedback, trademarks, US Government end users, notices and general terms. It ships in each platform package and release archive, not in `@mutationhq/cli`.
- `@mutationhq/cli` is MIT: it holds only the launcher (with an SPDX header), its manifest, its README and `LICENSE`.
- `LICENSE` (MIT, here, in `npm/cli/` and in mutationhq/homebrew-tap) gains a scope note: it does not cover the program in executable form.
- The [privacy notice](docs/privacy.md) 1.0: no version sends anything yet; the rules Telemetry will follow: always on in the free Software, opt-out under a paid agreement (`telemetry: off`, `MUT_TELEMETRY=off`, `DO_NOT_TRACK=1`).
- `SECURITY.md` 1.0: the coordinated vulnerability disclosure policy, with response times, advisories, Cyber Resilience Act notifications, good-faith research, compromise handling and the support period.
- `CONTRIBUTING.md` 1.0: pull requests are MIT with a DCO sign-off; issues and other feedback are licensed to Mutation as Feedback.
- [Legal documents](docs/legal.md): each document, its version, whom it binds, and the placeholders to fill before a release.
- Each release must carry, and the release must refuse to publish without:
  - `THIRD-PARTY-NOTICES`, the same for all four platforms, covering: every crate linked into the binary with its own licence text and copyright line; the Rust standard library at the pinned toolchain (`COPYRIGHT`, `LICENSE-MIT`, `LICENSE-APACHE`); GitHub Linguist v9.7.0's `LICENSE`, for its data compiled into the language detection tables; jemalloc's `COPYING` (BSD-2-Clause) and libdeflate's `COPYING` (MIT); the MIT text with the upstream copyright line for the Apple crates `objc2`, `objc2-encode`, `block2` and `dispatch2`, which ship no licence file; the Unicode-3.0 licence, the WHATWG BSD-3-Clause text of `encoding_rs` and the Apache-2.0 text; and the MPL-2.0 text;
  - the MPL-2.0 source offer for `option-ext` 0.2.0, included unmodified: its source at crates.io and as `option-ext-0.2.0.crate` attached to the release, and on request to support@mutation.sh for at least three years;
  - a CycloneDX software bill of materials for each archive, listed in `SHA256SUMS`;
  - `LICENSE` beside `README.md` in each archive;
  - a formula that installs `LICENSE-BINARY`, `LICENSE` and `THIRD-PARTY-NOTICES`;
  - no published file that holds two opening square brackets, the form of the placeholders [legal documents](docs/legal.md) lists.
- `docs/installation.md` warns that the unscoped npm package `mutation` is someone else's, and gives Homebrew's full name `mutationhq/tap/mutation` only.

