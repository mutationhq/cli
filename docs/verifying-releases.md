# Verifying releases

What each release carries and how to check it. The release key's public half is `cosign.pub` in this repository's root.

## What each release carries

| File | What it is |
| --- | --- |
| `mutation-<version>-<os>-<arch>.tar.gz` (`.zip` on Windows), `<os>-<arch>` one of `macos-arm64`, `linux-x64`, `linux-arm64`, `windows-x64` | At its root: the binary (`mutation`, `mutation.exe`), `LICENSE-BINARY`, `THIRD-PARTY-NOTICES`, `README.md` and `LICENSE` (the MIT licence of the README) |
| `mutation-<version>-<os>-<arch>.cdx.json` | The software bill of materials of the binary in that archive (CycloneDX): every component compiled into it, with its version and licence |
| `option-ext-0.2.0.crate` | The source of `option-ext`, the one component under the Mozilla Public License 2.0, included unmodified (see `THIRD-PARTY-NOTICES`) |
| `SHA256SUMS` | The SHA-256 of every archive, bill of materials and source file above |
| `SHA256SUMS.sigstore.json` | A cosign signature of `SHA256SUMS`, made with the release key |
| `<archive>.intoto.sigstore.json` | A provenance statement for each archive: the source commit, the build host's system and architecture, the build tool and the compiler's version |

The provenance is self-attested (SLSA Build L1): releases are built on Mutation's own machines, not on a hosted CI service, so they carry no GitHub artifact attestation and no npm provenance.

Beyond these files, the macOS binary is signed with an Apple Developer ID and notarized. The Windows binary carries no Authenticode signature yet: `SHA256SUMS` and its cosign signature are what vouch for it.

## Check the release key first

`cosign.pub` comes from this repository, the same channel as the files it verifies: whoever could replace a release could replace the key beside it, and the signature would still verify. Before you use the key, compare its fingerprint, the SHA-256 of the file, with the one published at https://mutation.sh/content/security#release-key, which is served from Mutation's own site and not from GitHub:

```sh
# Linux
sha256sum cosign.pub

# macOS
shasum -a 256 cosign.pub
```

```powershell
# Windows (PowerShell)
(Get-FileHash .\cosign.pub -Algorithm SHA256).Hash.ToLower()
```

That page lists each release key Mutation has used, with its fingerprint and the releases it signed, so the key of an older release is checked the same way, with `cosign.pub` taken at that release's tag. A fingerprint that differs, or a key the page does not list, means the key is not Mutation's: stop, and report it to support@mutation.sh.

## Check an archive's checksum

Download the archive and `SHA256SUMS` into one folder, keep the archive's name as it was published, and check that archive's own line (here the Linux x64 archive of 0.1.0; put the name of yours):

```sh
# Linux
awk '$2 == "mutation-0.1.0-linux-x64.tar.gz"' SHA256SUMS | sha256sum --check

# macOS
awk '$2 == "mutation-0.1.0-macos-arm64.tar.gz"' SHA256SUMS | shasum -a 256 --check
```

```powershell
# Windows (PowerShell): True when the archive matches its line
$archive = "mutation-0.1.0-windows-x64.zip"
$line = Select-String -Path SHA256SUMS -SimpleMatch -Pattern "  $archive" | Where-Object { $_.Line.EndsWith("  $archive") }
$line -and $line.Line.Split(" ")[0] -eq (Get-FileHash $archive -Algorithm SHA256).Hash.ToLower()
```

`OK` (or `True`) is the only pass: a name that `SHA256SUMS` does not list matches nothing, and the check fails.

## Check the signature of `SHA256SUMS`

With [cosign](https://github.com/sigstore/cosign) and `cosign.pub` from this repository, at the release's tag, once its fingerprint matched ([above](#check-the-release-key-first)):

```sh
cosign verify-blob \
  --key cosign.pub \
  --bundle SHA256SUMS.sigstore.json \
  SHA256SUMS
```

`Verified OK` means `SHA256SUMS` is the one the release key signed, so each archive whose checksum matches is too.

## Check the provenance

With the archive's own name:

```sh
cosign verify-blob-attestation --key cosign.pub --type slsaprovenance1 --bundle mutation-0.1.0-linux-x64.tar.gz.intoto.sigstore.json mutation-0.1.0-linux-x64.tar.gz
```

```powershell
cosign verify-blob-attestation --key cosign.pub --type slsaprovenance1 --bundle mutation-0.1.0-windows-x64.zip.intoto.sigstore.json mutation-0.1.0-windows-x64.zip
```

## Check the platform signatures

Run these on the binary unpacked from the archive (with npm, `mutation` on your `PATH` is the launcher, not the binary):

```sh
# macOS
codesign --verify --strict --verbose=2 ./mutation
```

The npm packages and the Homebrew formula install the same binaries as the archives.

## What `mutation` checks when it updates itself

When `mutation` [updates itself](installation.md#updates) (installed from an archive, by Homebrew or by npm's global install), it makes these checks before it keeps a release, with the release key built into it in place of `cosign.pub`, so its key needs no fingerprint: the signature of `SHA256SUMS`, then the one line of `SHA256SUMS` that names the archive for your platform, which alone gives the version, the archive's name and its SHA-256; the archive must match it. It does not check the provenance or the platform signatures, which are for your own checks above. The binary must then answer `--version` with that version. It does not consult the transparency log. A release that fails a check is not kept, and `mutation` tells you so. The first time it starts a kept version, and again whenever that file's size, times or (on Linux and macOS) inode have changed since, it checks the binary's SHA-256 once more.

## Whether to check

Checking is your decision. For business use, the risk of running a file you did not check, or one that failed a check, is yours (section 8.4 of the [Mutation CLI License](../LICENSE-BINARY)). A copy stays authentic when an Official Channel's own installer unpacks, relinks, relocates or re-signs it (section 1.2); any other change makes it an Unauthentic Copy. npm and Homebrew do not run cosign for the binary they install: npm checks each package against the registry's own integrity hash, and Homebrew checks each archive's SHA-256 against the formula. To check the binary npm installed, compare it with the one in the release archive for your platform. The updates `mutation` downloads later are checked by the release key, as above.
