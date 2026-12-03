# MCP

`mutation mcp` is a [Model Context Protocol](https://modelcontextprotocol.io) server for one coding agent's session. Its client starts it and talks to it over stdin and stdout; it runs offline, in its own process, and ends when the client closes stdin. It answers from the same index as `mutation query` and `mutation context`, so it needs nothing but `mutation` on the `PATH`.

`mutation` never edits an agent's settings. You register the server with your agent, in its own configuration, as below.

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
| `code` | The code's definitions and their calls: `find` a name, its `callers`, `callees` or `references`, the `impact` up its callers, a `path` of calls between two definitions, or the definitions `changed` |
| `context` | The code around targets (definitions or files) within a budget of tokens; without targets, the worktree's changes since HEAD and what they reach |
| `quality` | The structure's scores and the files that cost each, at a revision, or the gate of `A..B` with its rules |
| `query` | SQL or openCypher over the index; `schema` gives the catalog |

Each tool also takes `folder` (any folder of the repository) and `at` (`HEAD`, a commit, `A..B` or `worktree`). By default a call reads the worktree, the files as they are on disk, indexing what changed within the call. Its answer is the JSON document `--format json` gives for the same question, as the tool's structured content and as its text. An answer past 128 KiB is cut by whole rows (or excerpts) from its end, its counts told again, and says so in its `completeness`: `{"incomplete": "size", "cut": N}`, or `cut` beside a graver reason it already had. A failure is a tool error, with its code, message and fix, as in [errors](commands.md#errors).

## What a session reaches

A session reads only the repositories it was started with: each folder named after `mcp` (`mutation mcp ~/src/app ~/src/lib`), or, with none named, the folder the server started in (`--path` names another), each resolved upward to its repository. A client that starts the server outside the repository names it in the command's arguments: `claude mcp add mutation -- mutation mcp /path/to/repo`, or `"args": ["mcp", "/path/to/repo"]`. A folder a call gives (absolute, or relative to the one repository) is read within them; one outside them, through `..` or a link too, is refused (`usage`), and so is a network share: only this machine's own paths are read. The client's roots (MCP's `roots`, deprecated by the protocol) are not asked.

A client that cancels a call stops it, its indexing among it. The server answers one call at a time, and never looks for updates: it opens no network. Global options apply: `--threads N`, `--no-index`, `--config FILE`.
