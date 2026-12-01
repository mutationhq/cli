# Queries over the code graph

`mutation query sql` reads `mutationql/1`: standard SQL, with SQL/PGQ's `GRAPH_TABLE` for graph patterns. `mutation query cypher` reads a read-only subset of openCypher, compiled into the same patterns. Pass the query as an argument, or `-` to read it from stdin; `--param VALUE` binds `$1`, then `$2`.

Run `mutation query schema` first: it lists every relation and column, the graph's labels and edges, and the metrics this index holds. The names below are the main ones; the schema is the authority.

## Relations

| Relation | What a row is |
| --- | --- |
| `definitions` | A definition: its `path` and `order` (its key), `name`, `kind`, `label` (`Function`, `Type`, `Field`, `Module`, `Other`), place and parent |
| `uses`, `calls`, `references` | A use of a definition inside another: a call, a read, a write, a construction or an import, with its place and target |
| `callers(path, order)`, `callees(path, order)`, `referrers`, `importers` | The relations behind the kinds of the same names; `schema` names each one's arguments |
| `files` | Each file: `path`, `language`, its classes (`test`, `vendored`, `generated`, `documentation`), `state` (`read`, or why it was skipped) and `bytes` |
| `metrics`, `measures` | A metric's value for a definition, a file, a folder or the repository (`level`) |
| `series`, `rollup_series`, `metric_delta` | Metrics along `--at A..B`, and their change |
| `search`, `similar`, `duplicated` | Names and string literals; definitions alike in structure; duplicated code |

The graph (`GRAPH_TABLE (code ...)`, or openCypher) has the nodes of the definitions with their `name`, and the edges `CALLS`, `REFERS` and `IMPORTS`. A place is a path, and start and end offsets in UTF-8 bytes.

## Recipes

Start from what a built-in kind runs, then adapt it:

```sh
mutation query callers run --print-sql     # the SQL behind callers
mutation query schema --format json        # the schema, for a program
```

Functions of a file:

```sql
SELECT path, name FROM definitions WHERE label = 'Function' AND path = 'src/app.rs'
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

Files by language:

```sql
SELECT language, COUNT(*) AS files, SUM(bytes) AS bytes FROM files WHERE state = 'read' GROUP BY language
```

## Answers

- Every answer states what it did not cover: rows past `--rows` (1,000 by default), files skipped, links not resolved. With `--exact`, an inexact answer exits 4.
- `--at REV`, `--at A..B` or `--at worktree` picks the revision.
- `--format json`, `jsonl` or `csv` for programs; `text` for people.
