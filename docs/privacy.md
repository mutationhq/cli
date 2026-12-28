# Privacy notice: the `mutation` CLI

Version 1.7, effective 2026-12-28. Applies to `mutation` 0.0.7 and later until a new version of this notice replaces it. This is the Privacy Notice that the [Mutation CLI License](../LICENSE-BINARY) (section 7) refers to; capitalized terms (Software, Telemetry, Official Channels) mean what the licence defines.

## Who we are

Mutation.sh ("Mutation") is responsible for the processing this notice describes. Contact: support@mutation.sh. When a version of the Software first sends Telemetry, this notice will name Mutation's representatives in the European Union and the United Kingdom where the law requires them.

## Your code stays on your machine

`mutation` reads your repositories and writes its results on your machine. Its one network feature is its update, below. It does not send your code, file names, paths, repository names, queries or results to Mutation or anyone else, unless you use a feature that you start for the purpose of sending them to a Mutation service, which then has its own terms. Mutation does not process the personal data that may be inside your repositories; you decide what to run it on.

## What each version sends

| Versions | Network feature | What is sent | To whom | Why | How to turn it off |
| --- | --- | --- | --- | --- | --- |
| 0.0.7 and later, until a row below says otherwise | Update check: when you run a command and the last check began 6 hours ago or more, never in CI | An HTTPS GET of the latest release's details from GitHub's API (`api.github.com`), with the User-Agent `mutation/<version>` and an `Accept` header naming the answer's type. Nothing else: no identifier, no path, nothing of your repositories | GitHub, Inc., under its own privacy statement; it receives your IP address with the connection | To tell you of, or download, a newer release | `update: off` in `config.yml`, `MUT_UPDATE=off`, or `NO_UPDATE_NOTIFIER=1` where `MUT_UPDATE` is not set ([installation](installation.md#updates)) |
| 0.0.7 and later, until a row below says otherwise | Automatic update (`update: auto`, the default), where `mutation` was installed from an archive, by Homebrew or by npm's global install (other installations never update: [installation](installation.md#updates)) | The update check's GET once more, then HTTPS GETs of the release's `SHA256SUMS`, its signature and the archive for your platform, by the ids of the release's files that GitHub's answer gave, from GitHub's API (`api.github.com`), which redirects to GitHub's storage (`objects.githubusercontent.com`, `release-assets.githubusercontent.com`), with the User-Agent `mutation/<version>` | GitHub, Inc., as above | To download the newer release into your folder of versions | `update: notify` or `update: off`, or the controls above |
| 0.0.7 and later, until a row below says otherwise | The system's check of GitHub's certificate during the requests above, on Windows and macOS | On Windows, and on macOS where the system decides to, the operating system's certificate verifier may ask the certificate authority that issued GitHub's certificate (at the addresses that certificate names) whether it was revoked, or for an intermediate certificate: the certificate's identifiers, nothing of yours. On Linux nothing is fetched for this | That certificate authority, under its own privacy statement; it receives your IP address with the connection | To check that the server is GitHub's | The controls above, which stop the requests themselves |

If you set a proxy (`ALL_PROXY`, `HTTPS_PROXY` or `HTTP_PROXY`), each request `mutation` itself makes to GitHub, to a host that `NO_PROXY` does not name, passes through it: its operator receives each request's host and port, and any credentials you put in the proxy's address, and processes them under its own terms; `mutation`'s requests follow GitHub's redirects, by HTTPS, wherever they lead. The operating system's certificate checks on Windows and macOS are the system's own requests: they follow the system's network settings, not these variables, and may concern the certificates of a redirect's host too. A version sends nothing that this table does not list for it. Each later version that adds a network feature, or Telemetry, adds a row here, and updates this notice, before it is released.

## Usage data (Telemetry)

No version sends Telemetry yet. Mutation plans to add it, and this section sets the rules it will follow, so that what you read today stays true when it arrives.

- **When it is sent.** In the free Software, Telemetry is always on once a version sends it: it is a condition of the free licence (section 7.4 of the [Mutation CLI License](../LICENSE-BINARY)) and cannot be turned off. If you do not want it sent, do not use the free Software. A Runner License is a paid agreement that lets you turn it off (opt-out) during its term, for the uses its Order covers; another paid agreement with Mutation that covers the CLI may do the same. The first version that sends Telemetry shows this on its first run and in `mutation --help`.
- **Controls, with a Runner License or another paid agreement.** Any of these turns Telemetry off: `telemetry: off` in your `config.yml`, `MUT_TELEMETRY=off`, or `DO_NOT_TRACK=1`. In the free Software these settings are accepted and have no effect. Today's versions send nothing and do not know these settings yet: they pass by `MUT_TELEMETRY` and the `telemetry` key with a warning that they are unknown, and `mutation config validate` refuses the key ([configuration](configuration.md)).
- **What may be sent:** the CLI version; the operating system and its version; the CPU architecture; how it was installed (npm, Homebrew, an archive); the command and subcommand name, never its arguments or flag values; the stable error code from [exit codes](exit-codes.md), never the message; the exit code; durations and sizes rounded into ranges; whether it runs in CI; and, only if the version's row says so, a random installation identifier created on your machine, not derived from its hardware, which you can reset and which is deleted when you turn Telemetry off.
- **What is never sent:** the contents of your repositories; file, folder or repository names; paths; remote URLs; branch names; commit hashes; queries; settings files; environment variables; user or host names; email addresses; error text or stack traces; or a hash of any of these.
- **Your IP address** reaches the receiving server as part of the connection. The endpoint discards it on receipt and does not log it, and any provider that runs the endpoint is bound to the same.
- **Purpose and legal basis:** to understand how the CLI is used and where it fails, so it can be improved. The basis is Mutation's legitimate interest (Article 6(1)(f) GDPR) and, where Article 5(3) of Directive 2002/58/EC or its UK equivalent requires consent, your consent, given by using the free Software after this notice was made available to you and withdrawn by no longer using it. The data is kept as small as the lists above allow, so that it identifies no one.
- **Retention:** individual events for at most 90 days; after that, only totals that cannot be linked to an installation.
- **Recipients and transfers:** the row that adds Telemetry names each provider that receives the data, its country, and the safeguard for any transfer outside the EU or the UK.

## When you contact us

If you email support@mutation.sh, Mutation uses your name, address and message to answer you and, for a security report, to fix the issue and credit you if you wish. The mailbox is run by Zoho Mail in Zoho's data centres in the European Union, under Zoho's data processing agreement. The legal basis is Mutation's legitimate interest in supporting users and securing the product (Article 6(1)(f) GDPR) and, for security reports, its legal obligations under Regulation (EU) 2024/2847 (Article 6(1)(c) GDPR). Mutation keeps this correspondence for two years after the matter is closed.

## When you buy a Runner License

For purchases, Mutation processes customer identity, contact details, organization, order, billing and tax information to administer the contract and comply with legal obligations, such as tax and accounting records. The legal bases are the contract (Article 6(1)(b) GDPR) and Mutation's legal obligations (Article 6(1)(c) GDPR). Payments, invoices and the computation of sales tax and VAT are handled by Stripe (Stripe, Inc., and Stripe Payments Europe, Limited for customers in the European Economic Area and the United Kingdom), which processes this data as Mutation's payment processor and, for its own legal and fraud-prevention obligations, as an independent controller under its privacy policy (https://stripe.com/privacy); that policy states where Stripe transfers the data and the safeguards it uses. Mutation does not receive full payment-card details: Stripe handles them directly. Order records are kept in Stripe for as long as Stripe retains them.

## Where you get the CLI

npm, GitHub and Homebrew process data about your downloads under their own privacy notices; Mutation receives at most download totals from them. Homebrew collects its own usage analytics unless you turn them off (`brew analytics off`). A registry mirror, proxy or cache you use processes data under its operator's terms.

## United States

With a Runner License or another paid agreement, `DO_NOT_TRACK=1` turns Telemetry off, as described under Usage data; the free Software sends Telemetry regardless of it. Before the version that adds Telemetry is released, this section will state the rights that US state privacy laws give you, where Mutation meets their thresholds.

## Your rights

You can ask Mutation for access to, correction or deletion of your personal data, restriction of or objection to its processing, and its portability (Articles 15 to 21 GDPR, and the UK GDPR). Usage data carries no name, so Mutation may be unable to find yours unless you give it your installation identifier, where a version has one. You can complain to the data protection authority where you live or work; in the UK, the Information Commissioner's Office. No decision with legal effect is made about you by automated means.

## Changes

Each version of this notice is published here with its effective date, and its history is this file's history in git. If Mutation changes what the CLI sends, this notice is updated before the version that sends the new data is released.
