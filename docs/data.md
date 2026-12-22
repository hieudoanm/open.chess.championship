# Data

## Player snapshot

The simulation embeds the current top 128 open chess players sourced from the
2700chess.com live-ratings endpoint, captured via the Wayback Machine so builds
stay reproducible.

## Pipeline

`packages/data/sync_players.py` (Python 3.12+, stdlib only, run through uv):

1. Fetches the 2700chess `main-table-men` JSON endpoint — by default the
   **frozen capture** `20261222142123` (`--live-save` asks the Wayback Machine
   to capture the current endpoint first; `--input` reads a previously
   downloaded file).
2. Normalizes the top 128 rows (rank, name, federation, age, classical/rapid/
   blitz ratings) into `packages/data/json/players.json` with source metadata.
3. Propagates the snapshot into `crates/chess-championship-core/data/` and
   `packages/landing/src/data/` — generated outputs are committed; do not
   hand-edit them.

## Commands

```bash
pnpm players:sync          # = pnpm --filter @open.chess.championship/data sync
cd packages/data && uv run python sync_players.py --help
```

The `packages/data` uv project carries no runtime dependencies; `ruff` is the
only dev tool (`uv run ruff check .`).

## Rules

- The player count is fixed at 128 — the engine and landing both assume it.
- Generated JSON is produced by the script only; edit `sync_players.py`, not
  its outputs.
- The frozen Wayback capture is the default input precisely so local and CI
  builds are byte-reproducible.
