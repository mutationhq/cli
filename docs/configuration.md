# Configuration

Two kinds of settings, kept apart: the **repository's** (`mutation.yml`, committed with the code) and the **machine's** (the user's `config.yml`, `MUT_*` variables and flags). A repository's file can never set a machine key, and the machine's settings can never set a repository key.

Both are YAML 1.2, read strictly: values have JSON's types, and a file holds at most 64 KB and 100 items in a list. A key this version does not know is refused by `mutation config validate` (exit 2, `config`); a command that reads the file passes it by with a warning on stderr, so a file written for a later version still works. `mutation config schema repository` and `mutation config schema machine` print each one's JSON Schema.

## The repository's `mutation.yml`

Mutation reads the first of these present at the revision it reads, in this order, on every git host:

1. `.github/mutation.yml` (or `.yaml`)
2. `.gitlab/mutation.yml` (or `.yaml`)
3. `mutation.yml` (or `.yaml`) at the root

`mutation config init` writes `mutation.yml` at the root with every default, and never replaces an existing file.

| Key | Default | Meaning |
| --- | --- | --- |
| `invariants` | `[]` | Rules the repository declares must hold, each with an `id` (kebab-case), a `description` and optionally a `guard` and a `target` function: the target is reached only after the guard |
| `ignore` | `[]` | Shell patterns of paths the service's analysis skips; `mutation run` reads every file |
| `review.comments` | `true` | Inline review comments on findings (on a git host, through Mutation's service) |
| `review.request_changes` | `false` | Request changes on blocking findings (on a git host) |
| `review.min_confidence` | `80` | Findings below this confidence (percent) stay off the host conversation (through Mutation's service) |
| `summary_comment` | `true` | One summary comment per change request (on a git host) |
| `labels` | `true` | Outcome labels (on a git host) |
| `debug.layers` | `[]` | Unstable: layers of the code, read and checked |

An invalid file never stops a command: the defaults apply, and `mutation config show` names the invalid fields. `mutation config validate` reports each with its line and column.

### Which revision's settings

`mutation config show` reads the file at HEAD, at `--at REV`, or at `--settings REV` (marked `pinned`, as CI pins the target branch's tip; otherwise `local`), and prints its revision, path and SHA-256 with each key's origin.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/config-0.0.5-dark.svg">
  <img alt="mutation config show in spf13/cobra, which has no mutation.yml: each repository key and each machine key with its value and its origin, all defaults" src="assets/config-0.0.5-light.svg">
</picture>

## The machine's settings

| Key | Variable | Default | Meaning |
| --- | --- | --- | --- |
| `threads` | `MUT_THREADS` | each CPU | The CPUs the work uses |
| `format` | `MUT_FORMAT` | `text` | The format of the results where a command takes it |
| `color` | `MUT_COLOR` | `auto` | `auto`, `always` or `never`; `auto` honours `NO_COLOR`, `CLICOLOR_FORCE`, `FORCE_COLOR` and `CLICOLOR=0` |
| | `MUT_QUIET` | `0` | `1` (or `true`) prints nothing on stderr but errors, as `--quiet` |
| `data` | `MUT_DATA` | the repository's `.mutation/store` | The store's folder |
| `spill` | `MUT_SPILL` | the system's temporary folder | Where work past memory's share is written |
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
