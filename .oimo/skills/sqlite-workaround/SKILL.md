# SQLite Access Pattern — System Missing sqlite3 CLI

> **Scope caveat**: This skill lives under `~/.oimo/evolve/global/skills/` because the
> target workspace is a non-git worktree and collapses
> into the shared `global` evolve scope (BLOG-008). Project-local `.oimo/skills/`
> mirroring requires manual copy or the product fix in EVB-20260902.

## When to use
Any time you need to query or inspect a SQLite database in this environment. The `sqlite3` CLI is **not installed** (24+ "command not found" errors logged in 14d). Use Python's built-in `sqlite3` module instead.

## Pattern

```python
import sqlite3

db = sqlite3.connect('/path/to/database.db')
db.row_factory = sqlite3.Row  # enables column-name access

# Query
rows = db.execute("SELECT * FROM table WHERE col = ?", (value,)).fetchall()
for r in rows:
    print(r['column_name'])

db.close()
```

## Common gotchas
- `sqlite3` CLI (`bash` tool) → **FAILS** with `command not found`. Do not attempt.
- Always use the Python `sqlite3` module via `bash` with `python3 << 'PYEOF' ... PYEOF`.
- Use parameterized queries (`?` placeholders) — never string interpolation for values.
- Remember to `db.close()` at the end of the script.

## Alternatives (if Python also unavailable)
- `bun` or `node` with `better-sqlite3` if the project has a JS runtime.
- Install sqlite3 via `apt` if sudo is available (currently not in this environment).

## History
- 24 occurrences of `sqlite3: command not found` in the 14d window (2026-08-21 to 2026-09-04).
- This is tracked as system-wide issue BLOG-003 in the Self Improvement Backlog.
- Project-local capture here ensures this workspace's sessions don't re-attempt the CLI.
