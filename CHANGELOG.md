# Changelog

Every notable change to the `mutation` CLI, and to its [legal documents](docs/legal.md), is recorded here. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0, a minor version may change commands, flags or output.

## [Unreleased]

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

