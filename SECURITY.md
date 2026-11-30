# Security policy

Version 1.5, effective 2026-11-30. The coordinated vulnerability disclosure policy for `mutation`, the command line of Mutation, published by Mutation.sh, support@mutation.sh ("Mutation"). Capitalized terms (Software, Official Channels, Unauthentic Copy, Compromise Event) mean what the [Mutation CLI License](LICENSE-BINARY) defines; [legal documents](docs/legal.md) lists the others.

## Report a vulnerability

Mutation's single point of contact for security is **support@mutation.sh**. Do not open a public issue, pull request or discussion for a vulnerability.

Please include:

- the version (`mutation --version --format json`) and your system;
- what an attacker can do, and the steps or input that show it (a repository, a settings file, a patch);
- whether anyone else knows of it.

## What we do

The times below are targets, not contractual promises: section 13.1 of the licence says so, and section 8.5 governs notices of a Compromise Event.

- We aim to acknowledge your report within 3 working days and to give you a first assessment within 10 working days.
- We keep you informed until the issue is fixed, and agree a disclosure date with you. Our target is a fix within 90 days of the report; we may ask for more time for a complex issue, and we disclose sooner if the vulnerability is actively exploited.
- Once a fix is released, we publish an advisory with a description, the affected and fixed versions, its severity (CVSS) and, where one is assigned, a CVE identifier, in this repository's [security advisories](https://github.com/mutationhq/cli/security/advisories) and the release notes. We may hold back details while users need time to update.
- We credit you in the advisory unless you ask us not to.
- Where the law requires it, we notify actively exploited vulnerabilities and severe incidents to the competent CSIRT and to ENISA, under Article 14 of Regulation (EU) 2024/2847 (the Cyber Resilience Act), and tell affected users what to do.
- If the vulnerability is in a component we use, we report it to that component's maintainer as well.

## Good faith research

We will not pursue or support legal action against you for research that follows this policy: you act in good faith, test only against your own installation and data, do not access or change other people's data, do not degrade any service, and give us reasonable time to fix the issue before you disclose it. Section 4 of the licence permits the disassembly that such research needs, to the extent needed to find, show and report a vulnerability. This does not authorize access to Mutation's hosted service or to any third party's systems.

## Install only from the Official Channels

Mutation publishes `mutation` only through:

- the npm packages under the `@mutationhq` scope (`@mutationhq/cli` and its four platform packages);
- the Homebrew formula in [mutationhq/homebrew-tap](https://github.com/mutationhq/homebrew-tap), installed as `brew install mutationhq/tap/mutation`;
- the [GitHub Releases](https://github.com/mutationhq/cli/releases) of this repository.

A byte-identical copy of one of these served by a registry mirror, a package proxy, a CDN or your organization's cache is the same release, and the checksums below confirm it. The npm package named `mutation` without a scope is not Mutation's.

Mutation never asks you to install it from anywhere else: not from a link in an email, a chat message, an issue comment or another website, and not from a package under another name or scope. Treat any such request as an attack, and report it to support@mutation.sh.

## Verifying a release

Each release carries a `SHA256SUMS` file, a cosign signature of it made with the release key (`cosign.pub` in this repository's root), and a provenance statement for each archive. The macOS binary is signed with an Apple Developer ID and notarized. The Windows binary carries no Authenticode signature yet; check it by `SHA256SUMS` and its cosign signature.

First check the key itself: `cosign.pub` comes through the same channel as the release, so compare its fingerprint, the SHA-256 of the file (`shasum -a 256 cosign.pub`, or `sha256sum cosign.pub`), with the one published at https://mutation.sh/content/security#release-key, which lists every release key and the releases it signed. A key whose fingerprint differs is not Mutation's: do not use it. Then, before you use a download:

```sh
cosign verify-blob --key cosign.pub --bundle SHA256SUMS.sigstore.json SHA256SUMS
awk '$2 == "mutation-0.1.0-linux-x64.tar.gz"' SHA256SUMS | sha256sum --check    # your archive's name; macOS: shasum -a 256 --check
```

[Verifying releases](docs/verifying-releases.md) has every step. A file that fails any of them may have been tampered with: do not run it, and report it to support@mutation.sh. Whether you check is your decision; for business use, the risk of not checking is yours (section 8.4 of the licence).

## Updates and the release key

Installed from an archive, by Homebrew or by npm's global install, `mutation` [updates itself](docs/installation.md#updates) one way: it downloads a newer release from this repository's GitHub Releases, checks the signature of `SHA256SUMS` against the release key built into it and the archive against its line, and runs that release from your own folder of versions in place of the binary you installed. So if you installed with npm globally or Homebrew, you trust Mutation's release key (`cosign.pub`) as well as your package manager's own checks: a release signed with that key runs on your machine without your package manager seeing it. To keep to your package manager alone, set `MUT_UPDATE=off` in your environment, which holds from a command's very start, or `update: off` in your `config.yml`, which holds from the command after the first that reads it (any command but `--help`); an administrator can turn updates off for a whole machine with the file named in [installation](docs/installation.md#updates). No version from that folder runs as root, with rights it was not started with, or in CI.

**When the release key changes.** Each `mutation` binary trusts the one key built into it, and each downloaded version is bound to the key that verified it. After Mutation changes its key:

- a binary you installed before the change still trusts the earlier key: it downloads no release signed with the new key, and runs the newest version in your folder that the earlier key verified, or itself where there is none. Mutation releases, signed with the earlier key, a last version that carries the new key, and keeps it the latest release for a while: your installation downloads it only while it is the latest, and runs it. That version, carrying the new key, may itself download the new key's releases into your folder, but your installed binary keeps running that version and no later one, until npm, Homebrew or a new archive installs a binary of the new key;
- a binary of the new key never runs a version the earlier key verified, and removes those at or below its own version; a binary of either key never removes or replaces a newer version verified by a key it does not know;
- the installed binary is the only one that runs when your folder holds no newer version verified by its key: after `update: off`, after a newer installation, or when every version there was verified by another key.

If Mutation announces that a release key was compromised, an installation that still carries that key keeps trusting it until you reinstall: set `MUT_UPDATE=off` (or the administrator's file) at once, which stops every downloaded version from running, then install the latest release again through its Official Channel (`npm install --global @mutationhq/cli`, `brew upgrade mutationhq/tap/mutation`, or a new archive checked as above), and remove the folder of versions named in [installation](docs/installation.md#updates).

## Compromise of a release or channel

When Mutation becomes aware that a release, a package, the Homebrew formula, a signing key or one of its accounts has been compromised (a Compromise Event, or an Unauthentic Copy published through an Official Channel), it uses commercially reasonable efforts to publish an advisory here, deprecate or withdraw the affected versions and revoke the affected keys, then publishes a clean release. The licence to the affected versions ends with that advisory (section 8.6 of the licence); the latest version stays free to install. Notifications the law requires, such as those of the Cyber Resilience Act, are made as the law requires. Report a file that fails verification, or a package under Mutation's name that Mutation did not publish, to support@mutation.sh.

## In scope

The `mutation` binaries, the npm packages and launcher in this repository, the release archives and their signatures, the Homebrew formula, the release and signing process, and any network feature or Telemetry endpoint of the CLI once a version has one. For example: a repository's content (files, names, settings, history) that makes `mutation` run code, write outside its own files, exhaust memory, disk or time without bound, or put active content into an HTML, Markdown or SARIF output.

## Support period

The free `mutation` comes with no promised support period: Mutation may fix a vulnerability in a new version, and only the latest version is updated; you can always update to it free of charge through any Official Channel. What the law requires (including, once its obligations apply, the EU Cyber Resilience Act's vulnerability handling) is done regardless. A paid agreement with Mutation that covers the CLI states its own support and updates, for its paid term.

| Version | Security updates |
| --- | --- |
| Latest release | Yes, from its release |
| Older releases | No: update to the latest |
