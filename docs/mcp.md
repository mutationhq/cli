# MCP

`mutation mcp` is a [Model Context Protocol](https://modelcontextprotocol.io) server for one coding agent's session. Its client starts it and talks to it over stdin and stdout; it runs offline, in its own process, and ends when the client closes stdin. It answers from the same index as `mutation query` and `mutation context`, so it needs nothing but `mutation` on the `PATH`.

`mutation` edits an agent's settings only where you ask it to (`install agent --after-edit`). You register the server with your agent, in its own configuration, as below.

## Register it

**Claude Code.** For one repository, shared with your team through its `.mcp.json`:

```sh
claude mcp add --scope project mutation -- mutation mcp
```

or for every project, `--scope user`. The [Claude Code plugin](../README.md#use-it-with-coding-agents) declares the same server, with the skill.

**Codex CLI.**

```sh
codex mcp add mutation -- mutation mcp
```

which writes to `~/.codex/config.toml`:

```toml
[mcp_servers.mutation]
command = "mutation"
args = ["mcp"]
```

**Cursor.** In the repository's `.cursor/mcp.json`, or `~/.cursor/mcp.json` for every project:

```json
{
  "mcpServers": {
    "mutation": { "command": "mutation", "args": ["mcp"] }
  }
}
```

**Any other client** that starts a stdio server: the command `mutation`, the argument `mcp`. On Windows, where npm installed `mutation` as `mutation.cmd`, give the client `mutation.cmd`, or `cmd /c mutation mcp`.

## Tools

| Tool | What it answers |
| --- | --- |
| `code` | Definitions, the graph of their uses, and what a change did: `review`, `find`, `definition`, `outline`, `references`, `uses`, `callers`, `callees`, `importers`, `imports`, `impact`, `path`, `tests`, `search`, `similar`, `duplicates`, `diff`, `descent`, `history` |
| `context` | The code around targets (definitions, files or lines) within a budget of tokens; without targets, the worktree's changes since HEAD and what they reach |
| `metrics` | Any metric of a definition, a file, a folder, a module or the repository, at a revision or along a range; what a change moved; the decision of the repository's rules; a treemap |
| `query` | SQL or openCypher over the index, its `schema`, or a batch of up to 16 calls of any tool |

A call names its question in `ask`: `{"ask": {"ask": "callers", "key": "src/app.rs#3"}}` for `code`, `{"query": {"language": "sql", "statement": "SELECT ..."}}` for `query`. Each tool also takes `folder` (any folder of the repository), `at` (`HEAD`, a commit, `A..B` or `worktree`), `budget` and `next`. By default a call reads the worktree, the files as they are on disk, indexing what changed within the call. Its answer is the JSON document `--format json` gives for the same question, as the tool's structured content and as its text.

`budget` is the most tokens an answer may take: 4,000 by default, 8,000 for `context`, 12,000 at most. An answer past it is cut by whole rows and gives `next`; the same call with that token gives the rest. A page of an answer whose state has changed since is refused (`stale_continuation`). A failure is a tool error, with its code, message and fix, as in [errors](commands.md#errors). A review, or a judgment of rules, that finds a broken rule is one too (`findings`), with its rows.

The `treemap` tool of 0.0.6 is a view of `metrics` now: an agent's list of allowed tools that names it needs the change.

## What a session reaches

A session reads only the repositories it was started with: each folder named after `mcp` (`mutation mcp ~/src/app ~/src/lib`), or, with none named, the folder the server started in (`--path` names another), each resolved upward to its repository. A client that starts the server outside the repository names it in the command's arguments: `claude mcp add mutation -- mutation mcp /path/to/repo`, or `"args": ["mcp", "/path/to/repo"]`. A folder a call gives (absolute, or relative to the one repository) is read within them; one outside them, through `..` or a link too, is refused (`usage`), and so is a network share: only this machine's own paths are read. The client's roots (MCP's `roots`, deprecated by the protocol) are not asked.

A client that cancels a call stops it, its indexing among it. The server answers one call at a time, and never looks for updates: it opens no network. Global options apply: `--threads N`, `--no-index`, `--config FILE`.
