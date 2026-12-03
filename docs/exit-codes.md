# Exit codes

Every command exits with one of these codes. Scripts and CI can tell a failure of the tool (1) from a usage error (2), a rule decided against (3) and an incomplete answer (4).

| Code | Meaning | Error codes |
| --- | --- | --- |
| 0 | Done | |
| 1 | Failed: I/O, an output not written, a corrupt or incompatible store | `io`, `output`, `corrupt`, `incompatible` |
| 2 | Usage: arguments, configuration, a query that does not parse, or a revision or key that does not resolve; a step of `install` refused because a file of that name is not Mutation's | `usage`, `config`, `revision_unknown`, `key_unknown`, `key_ambiguous`, `query_syntax`, `query_unknown`, `query_unsupported`, `query_type`, `conflict` |
| 3 | `query structure` decided against a rule | `findings` |
| 4 | Incomplete: an answer under `--exact`, a bound that cut an answer or a build, `--no-index` past what is stored, `context` past its budget | `inexact`, `not_indexed`, `over_budget`, `incomplete` |
| 5 | A feature this build does not have | `not_implemented` |
| 130 | Interrupted (Ctrl-C); the message names the phase reached | `interrupted` |

When several apply, the first of 2, 5, 1, 130, 3, 4 is the exit code.

## Error output

An error is one line on stderr, followed by what is allowed and a fix where there is one; `-v` (`--verbose`) adds its code:

```console
$ mutation query callers x --at main..HEAD -v
✗ query callers reads one revision, and --at compares two (usage)
  allowed: REV or worktree; A..B for diff, metrics and structure alone
  fix: give --at B, or run `mutation query diff --at main..HEAD`
```

Under GitHub Actions the error is also written as an `::error::` line, so the run's page shows it.

Under a machine format (`--format json`, for example), the error is one JSON line instead, an [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem: `type`, `title`, `detail` (the message), and the members `code`, `exit`, and `allowed`, `fix` and `details` where the error has them. It has no `status`, which is HTTP's; the studio's API answers the same problem with one.

```json
{"format":{"name":"mutation-error","version":2},"type":"about:blank","title":"Not Found","detail":"no definition is 'rnu'","code":"key_unknown","fix":"`mutation query find NAME` lists the definitions of a name","exit":2}
```

Scripts should match the `code`, never the `detail`, which may change.

## Incomplete is never a pass

An answer that did not cover everything says so: a bounded search's frontier, files skipped, rows past a limit, each with its reason, in its completeness (the JSON field) and on stderr in text.
