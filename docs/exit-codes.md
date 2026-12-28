# Exit codes

Every command exits with one of these codes. Scripts and CI can tell a failure of the tool (1) from a usage error (2), a broken rule (3) and an incomplete answer (4).

| Code | Meaning | Error codes |
| --- | --- | --- |
| 0 | Done | |
| 1 | Failed: I/O, a fault of the program itself, an output not written, a corrupt or incompatible store, a studio that is busy | `io`, `defect`, `output`, `corrupt`, `incompatible`, `busy` |
| 2 | Usage: arguments, configuration, a query that does not parse, a revision, a name or a key that does not resolve, a page token whose answer changed; a step of `install` refused because a file of that name is not Mutation's | `usage`, `config`, `revision_unknown`, `branch_unknown`, `worktree_unknown`, `name_invalid`, `not_a_repository`, `key_unknown`, `key_ambiguous`, `query_syntax`, `query_unknown`, `query_unsupported`, `query_type`, `stale_continuation`, `conflict` |
| 3 | A rule is broken: `query metrics --judge` (or a bound given to `query metrics`), `query review`, the pre-push hook | `findings` |
| 4 | Incomplete: under `--exact`, an answer that is not exact or that `--rows` cut; a build that left files out (each named with its reason); `--no-index` past what is stored; a target of `context` larger than its budget. Without `--exact` a partial answer exits 0 and says `partial`, and so does a `context` that left code out to fit (`partial: budget`) | `inexact`, `not_indexed`, `over_budget`, `incomplete` |
| 130 | Interrupted (Ctrl-C); the message names the phase reached | `interrupted` |

When several apply, the first of 2, 1, 130, 3, 4 is the exit code.

## Error output

An error is one line on stderr, followed by what is allowed and a fix where there is one; `-v` (`--verbose`) adds its code:

```console
$ mutation query callers x --at main..HEAD -v
✗ query callers reads one revision, and --at compares two (usage)
  allowed: REV or worktree; A..B for sql, cypher, impact, tests, diff, review, metrics, descent and history alone
  fix: give --at B, or run `mutation query diff --at main..HEAD`
```

Under GitHub Actions the error is also written as an `::error::` line, so the run's page shows it.

Under a machine format (`--format json`, for example), the error is one JSON line instead, an [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem: `type`, `title`, `detail` (the message), and the members `code`, `exit`, and `allowed`, `fix` and `details` where the error has them. It has no `status`, which is HTTP's; the studio's API answers the same problem with one.

```json
{"format":{"name":"mutation-error","version":1},"type":"about:blank","title":"Not Found","detail":"no definition is 'rnu'","code":"key_unknown","fix":"`mutation query find NAME` lists the definitions of a name","exit":2}
```

Scripts should match the `code`, never the `detail`, which may change.

## What exit 0 says of rules

`query metrics --judge` exits 0 when no rule is proven broken. A rule that could not be decided (a metric this version does not measure for a language, a value known only as a bound, a history shorter than the rule needs) is not a breach and not a pass: its record says `left_out`, with the first place and how many there are. A pipeline that must refuse those reads the records whose `state` is `left_out` in `--format json`.

## Incomplete is never a pass

An answer that did not cover everything says so: a bounded search's frontier, files skipped, rows past a limit, each with its reason, in its completeness (the JSON field) and on stderr in text.
