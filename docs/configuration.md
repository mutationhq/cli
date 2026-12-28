# Configuration

Two kinds of settings, kept apart: the **repository's** (`mutation.yml`, committed with the code) and the **machine's** (the user's `config.yml`, `MUT_*` variables and flags). A repository's file can never set a machine key, and the machine's settings can never set a repository key.

Both are YAML 1.2, read strictly: values have JSON's types, and a file holds at most 64 KB and 100 items in a list. A key this version does not know is refused by `mutation config validate` (exit 2, `config`); a command that reads the file passes it by with a warning on stderr, so a file written for a later version still works. `mutation config schema repository` and `mutation config schema machine` print each one's JSON Schema.

## The repository's `mutation.yml`

Mutation reads the first of these present at the revision it reads, in this order, on every git host:

1. `.github/mutation.yml` (or `.yaml`)
2. `.gitlab/mutation.yml` (or `.yaml`)
3. `mutation.yml` (or `.yaml`) at the root

`mutation config init` writes `mutation.yml` at the root with every default, and where a settings file exists it writes nothing and exits 2.

| Key | Default | Meaning |
| --- | --- | --- |
| `version` | `1` | The version of this file's form |
| `invariants` | `[]` | [Rules](#invariants) the repository must hold, decided by `query metrics --judge`, `query review` and the pre-push hook |
| `ignore` | `[]` | Globs of paths whose findings are dropped before the decision; the index still reads the files |
| `exclude` | `[]` | Globs of files the index names and never opens: generated or bundled files |
| `history` | `100` | How many commits behind HEAD `mutation run` and the studio index (0 to 1,000) |
| `review.comments` | `true` | Inline review comments on findings (on a git host, through Mutation's service) |
| `review.request_changes` | `false` | Request changes on blocking findings (on a git host) |
| `review.min_confidence` | `80` | Findings below this confidence (percent) stay off the host conversation (through Mutation's service) |
| `review.summary` | `true` | One summary comment per change request (on a git host) |
| `review.labels` | `true` | Outcome labels (on a git host) |

An invalid file never stops an index or a query, unless it names `exclude`: the defaults apply, and `mutation config show` names the invalid fields. A decision of rules is refused over it. `mutation config validate` reports each with its line and column.

### Invariants

Each has an `id` (kebab-case) and one measure; `description`, `severity` (`blocking` by default, `warning`, `notice` or `off`), `paths` and `except` (globs) are optional.

```yaml
invariants:
  - id: simple-functions
    description: No function branches more than fifteen times
    metric: complexity.cyclomatic
    level: callable
    max: 15
  - id: quality-holds
    metric: structure.quality
    level: repository
    worsen: 0.01
  - id: domain-is-pure
    boundary:
      from: ["src/domain/**"]
      to: ["src/web/**"]
  - id: no-test-imports
    sql: "SELECT path FROM uses WHERE target_path LIKE 'tests/%' AND path NOT LIKE 'tests/%'"
```

- `metric` with `max`, `min` or `worsen` (how far it may move for the worse from the base to the head), at a `level`: `callable`, `definition`, `file`, `folder`, `module` or `repository`. `mutation query schema` lists the metrics.
  In `mutation.yml` a score is a share from 0 to 1: `worsen: 0.01` lets it fall by 100 of its 10,000 points, `worsen: 0` refuses a fall of a single point, and `min: 0.35` asks for 3,500. `--tolerance` on the command line counts in points.
- `layers`: names with globs, the highest first; no file uses a file of a layer above its own. `boundary`: no file of `from` uses a file of `to`.
- `sql` or `cypher`: a statement whose rows are the breaches, each with a column `path` (in openCypher `RETURN f.path AS path`); it names the relations of [the schema](../skills/mutation/references/queries.md).

A rule this version does not understand, one of another form or one whose statement names a relation that is gone, blocks (exit 3, `not_understood`) until it is mended: a rule never passes unread. That holds for the `guard` and `target` that this page described up to 0.0.6. `mutation config validate` names them all, each with its line, and the new name of a relation of 0.0.6.

### Which revision's settings

`mutation config show` reads the file of the state last indexed, at `--at REV`, or at `--settings REV` (marked `pinned`, as CI pins the target branch's tip; otherwise `local`), and prints its revision, path and SHA-256 with each key's origin.

## The machine's settings

| Key | Variable | Default | Meaning |
| --- | --- | --- | --- |
| `threads` | `MUT_THREADS` | each CPU | The CPUs the work uses |
| `memory` | `MUT_MEMORY` | what the machine has free, less a quarter, or its container's limit | The memory the process may use (`4GiB`); a build past it writes to disk |
| `format` | `MUT_FORMAT` | `text` | The format of the results where a command takes it |
| `color` | `MUT_COLOR` | `auto` | `auto`, `always` or `never`; `auto` honours `NO_COLOR`, `CLICOLOR_FORCE`, `FORCE_COLOR` and `CLICOLOR=0` |
| | `MUT_QUIET` | `0` | `1` (or `true`) prints nothing on stderr but errors, as `--quiet` |
| `home` | `MUT_HOME` | `~/.mutation`; on Windows `%LOCALAPPDATA%\Mutation` | The folder of every repository's index, the studio's state and the downloaded versions |
| `spill` | `MUT_SPILL` | the home, where it can be written | Where work past the memory's share is written |
| | `MUT_HISTORY` | `100` | The repository's `history`, for one machine or run |
| | `MUT_STUDIO_PORT` | `5388` | The studio's port |
| `git` | `MUT_GIT` | `2.52` | The version of git whose reading of ignore patterns to follow |
| `studio.worktrees` | `MUT_STUDIO_WORKTREES` | every linked worktree | `named`: the studio builds only the worktrees you named or opened |
| `store.cleanup` | `MUT_STORE_CLEANUP` | `true` | Whether a running studio removes the index of a worktree gone for an hour and of a repository gone for 24 hours |
| `store.read_only` | `MUT_STORE_READ_ONLY` | `false` | Answer from the index and never write it |
| `update` | `MUT_UPDATE` | `auto` | Where the installation updates itself (an archive, Homebrew or npm's global install; never one by npx, pnpm, Yarn, Bun or a project, [which](installation.md#updates)), `auto` downloads a newer release in the background, 6 hours after it and its files were published at the earliest (it checks about every 6 hours while you run commands, [which ones](installation.md#updates)), and runs it from then on; `notify` tells of it on stderr once a day; `off` does neither and, from the command after the first that reads it (any command but `--help`), runs the binary you installed; `MUT_UPDATE=off` holds from its command's start ([updates](installation.md#updates)) |
| | `MUT_CONFIG` | | A settings file read over the user's; it must exist |

The user's file:

| System | Path |
| --- | --- |
| Linux | `$XDG_CONFIG_HOME/mutation/config.yml`, or `~/.config/mutation/config.yml` when `XDG_CONFIG_HOME` is unset |
| macOS | `~/Library/Application Support/mutation/config.yml` |
| Windows | `%APPDATA%\mutation\config.yml` |

### Precedence

Each layer overrides the one before it:

1. The defaults
2. The user's `config.yml`
3. `--config FILE`, or `MUT_CONFIG` (the file must exist)
4. `MUT_*` variables
5. Flags

Any other variable starting with `MUT_` is passed by with a warning on stderr that names the allowed ones, so a misspelled variable does not pass unnoticed. `mutation config show` prints each value with where it came from.

`NO_UPDATE_NOTIFIER`, set and not empty, means `update: off`, as it does for the many npm programs that honour it; `MUT_UPDATE` wins over it, unless it is set empty, which counts as unset like every `MUT_` variable. A repository's `mutation.yml` cannot set `update`.

```yaml
# config.yml
threads: 8
color: never
```
