# Sources of the pictures

All show [nestjs/nest](https://github.com/nestjs/nest) at `c215fd9`, read by the program of 0.0.7, each in light and in dark for a `<picture>` with `prefers-color-scheme`. Nothing is edited but the home folder's path, shown as `~/.mutation`. Times are those of that run.

- `studio-*.png`, `studio-map-*.png`, `studio-metrics-*.png`, `studio-review-*.png`: pages of `mutation studio`: the Dashboard, the Map of `packages/core`, Metrics, and a commit's review.
- `cli-run-*.svg`: `mutation`, its output drawn with its own colors.
- `cli-sql-*.svg`: `mutation query sql` with

  ```sql
  SELECT d.name, d.path, d.start_line, m.value FROM metrics m JOIN definitions d ON d.id = m.id WHERE m.metric = 'complexity.cognitive' AND m.value > 0 ORDER BY m.value DESC LIMIT 8
  ```
