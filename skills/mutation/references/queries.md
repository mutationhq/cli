# Queries over the code graph

`mutation query sql` reads `mutationql/1`: standard SQL, with SQL/PGQ's `GRAPH_TABLE` for graph patterns. `mutation query cypher` reads a read-only subset of openCypher, compiled into the same patterns. Pass the query as an argument, or `-` to read it from stdin; `--param VALUE` binds `$1`, then `$2`.

Run `mutation query schema` first: it lists every relation and column, the graph's labels and edges, and the metrics this index holds. The names below are the main ones; the schema is the authority.

## Relations

| Relation | What a row is |
| --- | --- |
| `definitions` | A definition: `id` (`PATH#N`), `path`, `name`, `kind` (the language's word), `category` (`function`, `type`, `field`, `module` and others), `parent_id`, its place (`start_line`, `start_column`, `start_byte` and the ends), `visibility`, `is_test` |
| `uses` | A use that reaches a definition: `source_id` and `target_id`, `use_kind`, `is_call`, its place, `certainty` (`exact`, `likely`, `ambiguous`) |
| `reference_sites` | Every place that names something, with its `outcome` (`resolved`, `external`, `unresolved`, `ambiguous`, `local`) and `reason`: where to look for uses with no link |
| `dispatch_targets`, `overrides` | What a call through an interface or a base may run; which method overrides which |
| `test_reach` | The tests that reach a definition, with the distance |
| `files`, `folders`, `lines` | Each file: `language`, `is_test`, `is_vendored`, `is_generated`, `read_status`, `byte_count`, `line_count`; each folder; each line's text |
| `metrics` | A metric's `value` and `status` for a definition, a file, a folder or the repository (`level`, `id`, `path`) |
| `metric_changes`, `metric_history` | How a metric moved over `--at A..B`; its value at each revision held |
| `duplicates`, `similar_pairs` | Copied code by its group; definitions alike in structure |
| `changes`, `change_reach` | What `--at A..B` or the worktree changed, by file and definition; what those definitions reach |
| `revisions`, `file_history`, `ownership`, `cochanges` | The commits held, what each did to each file, who wrote it, which files change together |
| `ts_hits(query)` | The places of a text in code, strings and comments |

The graph (`GRAPH_TABLE (code ...)`, or openCypher) has the definitions as nodes with the same columns, and the edges `CALLS`, `REFERS`, `IMPORTS`, `CONTAINS`, `OVERRIDES`, `MAY_DISPATCH_TO`, `HOLDS`, `TESTS`; the schema lists the rest.

## Recipes

Start from what a built-in kind runs, then adapt it:

```sh
mutation query callers run --print-sql     # the SQL behind callers
mutation query schema --format json        # the schema, for a program
```

Functions of a file:

```sql
SELECT id, name FROM definitions WHERE category = 'function' AND path = 'src/app.rs'
```

The definitions called most:

```sql
SELECT d.id, d.name, COUNT(*) AS callers
FROM uses u JOIN definitions d ON d.id = u.target_id
WHERE u.is_call
GROUP BY d.id, d.name ORDER BY callers DESC LIMIT 10
```

Callers of a definition, with SQL/PGQ:

```sql
SELECT caller FROM GRAPH_TABLE (code
  MATCH (c)-[:CALLS]->(t WHERE t.name = 'refund')
  COLUMNS (c.name AS caller))
```

The same in openCypher:

```sh
mutation query cypher "MATCH (c)-[:CALLS]->(t {name: 'refund'}) RETURN c.name"
```

Places that write a name and have no link:

```sql
SELECT path, start_line, use_kind, reason FROM reference_sites
WHERE name = 'refund' AND outcome = 'unresolved' ORDER BY path, start_line
```

The most complex functions:

```sql
SELECT id, value FROM metrics
WHERE metric = 'complexity.cyclomatic' AND level = 'definition' AND value > 10
ORDER BY value DESC LIMIT 20
```

Files by language:

```sql
SELECT language, COUNT(*) AS files, SUM(byte_count) AS bytes FROM files WHERE read_status = 'read' GROUP BY language
```

## Answers

- Every answer states what it did not cover: rows past `--rows` (1,000 by default), files skipped, uses with no link, languages that lack what was asked. With `--exact`, an inexact answer exits 4.
- `--at REV`, `--at A..B` or `--at worktree` picks the revision; the worktree is the default. A relation of a change (`changes`, `metric_changes`, `change_reach`) reads the change of `--at`.
- `--format json`, `jsonl` or `csv` for programs; `text` for people.
