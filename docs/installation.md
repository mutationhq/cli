# Installation

By installing or using `mutation` you accept the [Mutation CLI License](../LICENSE-BINARY): `mutation` is free for personal and commercial use in a person's workstation development session, including agents and git hooks within that session. Pipeline Use is free for Public Repositories and Personal Non-Commercial Projects. Other Pipeline Use requires a paid Runner License (write to support@mutation.sh) after one 15-day evaluation per organization or independent individual. Hosted and self-hosted workflows are treated alike. Licensing is a legal requirement; the Software performs no license check. See sections 1.14–1.17 and 3.4 of the [licence](../LICENSE-BINARY) for the definitions and evaluation rules. The licence states the rest of its rights and limits. The [privacy notice](privacy.md) says what each version sends over a network.

> [!WARNING]
> The npm package named `mutation`, without a scope, is someone else's package, not Mutation's. Install `@mutationhq/cli`.

## Supported platforms

| System | Architecture | Requirement |
| --- | --- | --- |
| macOS | ARM64 (Apple silicon) | |
| Linux | x64 | Any distribution: the binary is static, for glibc and musl systems (Alpine) alike; a CPU with x86-64-v2 |
| Linux | ARM64 | Any distribution, glibc or musl; ARMv8.2 with LSE atomics and dot product (Neoverse N1, AWS Graviton 2 and newer; not a Raspberry Pi 4) |
| Windows | x64 | A CPU with x86-64-v2 |

Not supported: Intel Macs and Windows on ARM.

Each build is one native binary with no runtime dependency: the npm launcher needs Node, the binary does not.

Every way of installing gives two commands, `mutation` and `mut`, the same program: npm installs both, and the archives and Homebrew add `mut` beside `mutation`. Help and errors name the one you typed, but for npm's commands on Windows, which always say `mutation`.

## npm

```sh
npm install --global @mutationhq/cli
mutation --version
```

`npm install --global mutation` would install the unrelated package above: always include the `@mutationhq/` scope.

npm installs `@mutationhq/cli` and, through its optional dependencies, only the one platform package that matches your system. No install script runs. If your package manager skips optional dependencies (`--omit=optional`, `--no-optional`), `mutation` cannot find its binary and says so; install again with optional dependencies included.

pnpm, Yarn and Bun install it the same way (`pnpm add --global @mutationhq/cli`, or `@mutationhq/cli` as a dev dependency of a project run with `pnpm exec mutation`), but such an installation never [updates itself](#updates): your package manager chooses its version. Only npm's global install updates itself.

## npx

```sh
npx @mutationhq/cli --help
```

## Homebrew (macOS and Linux)

```sh
brew install mutationhq/tap/mutation
```

The formula lives in [mutationhq/homebrew-tap](https://github.com/mutationhq/homebrew-tap) and installs the prebuilt binary of each release, with `mut` linked to it. Always give the full name `mutationhq/tap/mutation`: it cannot be confused with a formula of the same short name elsewhere.

## Mirrors, proxies and caches

A copy fetched through a registry mirror, your organization's npm proxy, a CDN such as unpkg or jsDelivr, or a CI cache is covered by the licence when it is byte-identical to Mutation's release (licence section 3.2). The [checksums](verifying-releases.md) confirm it. Publishing the binary yourself, repackaged or under another name, is not allowed.

## Archives

Each [GitHub Release](https://github.com/mutationhq/cli/releases) carries one archive per platform: `mutation-<version>-macos-arm64.tar.gz`, `mutation-<version>-linux-x64.tar.gz`, `mutation-<version>-linux-arm64.tar.gz` and `mutation-<version>-windows-x64.zip`. Each holds, at its root, the binary, `mut` (a symbolic link to it; on Windows `mut.exe`, a copy), `LICENSE-BINARY` (its licence), `THIRD-PARTY-NOTICES`, `README.md` and `LICENSE` (the MIT licence of that README). Check the archive before you unpack it ([verifying releases](verifying-releases.md)), then put the folder on your `PATH`; `mutation` [updates](#updates) itself without changing it.

## Updates

To turn updates off for good, write `update: off` in your `config.yml` ([configuration](configuration.md)). For one command or one shell, set `MUT_UPDATE=off`. `update: notify` tells you of a new release and downloads nothing.

Installed from an archive, by Homebrew or by npm's global install, `mutation` updates itself one way, and never writes the files your installer put in place. When you run a command (any but `--version`, `--help`, `install completions`, `mcp` and `debug`) and its last look was 6 hours ago or more, it looks for a newer release on this repository's [GitHub Releases](https://github.com/mutationhq/cli/releases), so it checks about every 6 hours on a machine you use; by default a later command downloads that release in the background, checks it ([verifying releases](verifying-releases.md#what-mutation-checks-when-it-updates-itself)) and keeps it in `versions`, in its home folder:

| System | The home |
| --- | --- |
| macOS, Linux | `~/.mutation` |
| Windows | `Mutation` in your local application data folder (`%LOCALAPPDATA%`) |

`MUT_HOME` names another home.

From then on, the `mutation` you installed starts the newest version there in its place, at once (on Windows as a child whose exit code it passes on). It takes a release 6 hours after its publication, and after its files were last uploaded, at the earliest; never a pre-release or a version older than the one it runs. When npm, Homebrew or a new archive installs a version at least as new, that one runs, and the older ones in the folder are removed. A command never waits for the download, and its own output and exit code never depend on it.

It runs none of this, and starts no version of the folder, when:

- it runs **in CI**, recognized by `CI=true` and the variables each CI service sets (GitHub Actions, GitLab CI, Azure Pipelines, Jenkins, TeamCity, Bitbucket Pipelines, CircleCI, Buildkite and about thirty more: the list of the crate [is_ci](https://github.com/zkat/is_ci) and the services it misses). A pipeline that sets none of them should set `CI=true`, or `MUT_UPDATE=off`;
- it runs **as root** or with rights it was not started with (`sudo`, setuid or setgid; on Windows, an elevated prompt): the installed binary runs;
- an **administrator** turned updates off for the machine with a file, of any content, at `/etc/mutation/update-off` (Linux), `/Library/Preferences/mutation/update-off` (macOS) or `C:\Program Files\mutation\update-off` (Windows; the Program Files folder of the system, wherever it is). No user setting overrides it, and it is read again before each step of an update already under way. On Linux and macOS the file's absence counts only where the folders above it belong to root and no other account can write them: give the `mutation` folder to root, mode `755`, or updates stay off. On Windows the Program Files folder's own permissions keep it an administrator's;
- it was installed **as a Node package other than by npm's global install**: with npx or `pnpm dlx`, as a project's dependency, or globally by pnpm, Yarn or Bun. npx, your lockfile or your package manager choose the version; update it there. Of the Node packages, only npm's global install, recognized by the command npm links in its prefix, updates itself.

A version in the folder runs only when the release key built into the binary you run verified it and, on Linux and macOS, while that folder and the folders above it belong to you (or to root) and no other account can write them, as ssh requires of a key file; otherwise the installed binary runs. On Windows no owner is read: the folder is under your profile, whose permissions keep it yours. Where a release is refused (it does not verify, or its binary does not answer as that version), `mutation` tells you once a day on stderr, when stderr is a terminal; it tries again 6 hours later, as it does after a network failure, which it does not tell. Where a downloaded version does not start (a `noexec` mount, an application control policy, an antivirus), the installed binary runs the command and says so once a day.

To turn updates off: `update: off` in your `config.yml` ([configuration](configuration.md)). Every command that reads your own `config.yml` and all its settings without an error records it, `mutation --version` among them (all but `--help` and a command line `mutation` refuses), and removes the folder's versions; where `MUT_UPDATE`, `NO_UPDATE_NOTIFIER` or another file named by `--config` or `MUT_CONFIG` gives that command its setting, it holds for that command alone and nothing is recorded (naming your own `config.yml` there records it as usual); that first command may still run a version of the folder, since the choice of a version comes before the settings are read; from the next command on none runs, whatever the command. `MUT_UPDATE=off` (or `NO_UPDATE_NOTIFIER=1`, when `MUT_UPDATE` is not set) turns updates off for the command it is set for, from its very start: use it when no downloaded version may run even once. `update: notify` tells you of a new release once a day without downloading it. What the checks send is in the [privacy notice](privacy.md). Their state is a small file in the home.

## Shell completions

```sh
mkdir -p ~/.local/share/bash-completion/completions
mutation install completions bash > ~/.local/share/bash-completion/completions/mutation
mutation install completions zsh > "${fpath[1]}/_mutation"
```

## Uninstall

```sh
npm uninstall --global @mutationhq/cli
brew uninstall mutationhq/tap/mutation
```

Mutation keeps everything it makes in its home (`~/.mutation`, on Windows `%LOCALAPPDATA%\Mutation`; `mutation storage path` prints it): the index of every repository, the studio's state and the versions it downloaded. Your settings are in your `config.yml` ([configuration](configuration.md)). Remove both by hand if you want them gone.
