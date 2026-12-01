# Sources of the pictures

Each terminal picture is the real output of `mutation` as built for 0.0.5 on a public repository, cloned from its default branch, run from the clone's root in a pipe with color forced (`CLICOLOR_FORCE=1`, `COLUMNS=100`, `CI=1`, so no update is checked): stdout and stderr together, in the order written, each style drawn in GitHub's light and dark palettes for a `<picture>` element with `prefers-color-scheme`. Times are those of that run on a laptop. Nothing is edited but the `$` line, which shows the command as typed.

## The commands

`docs/assets/run-*.svg`, `query-*.svg`, `context-*.svg`, `config-*.svg`: [spf13/cobra](https://github.com/spf13/cobra) at `adbc8813901bba65827259daa8e22ff94ec1f30e`, its store made by the first command.

- `run`: `mutation`
- `query`: `mutation query impact ExecuteC --rows 10`
- `context`: `mutation context HasParent --budget 130`
- `config`: `mutation config show`

## Tokio at a glance

`gallery/tokio-*.svg`: [tokio-rs/tokio](https://github.com/tokio-rs/tokio) at `bc38d827d2c0745120683e5e6a4e7fa2c4d32f98`.

- `mutation`
- `mutation query sql "SELECT language, COUNT(*) AS files FROM files GROUP BY language ORDER BY files DESC LIMIT 6"`

## How it works

`docs/assets/how-it-works-*.svg` is a drawing, not an output: a repository read by Lingua into the store, and what reads the store (`query`, `context`, `watch`, the agents' skill from `mutation install agent`).
