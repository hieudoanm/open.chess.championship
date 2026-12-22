# Data

## Circuit-specific player snapshots

The two simulations intentionally use different 128-player fields:

- **FIDE circuit** — the current top 128 open classical players sourced from
  the 2700chess.com live-ratings endpoint, captured through the Wayback
  Machine so that snapshot remains reproducible.
- **chess.com circuit** — a 128-player online speed-chess field read from the
  chess.com Published Data API using the OpenAPI description vendored at
  `packages/data/apis/api.chess.com.yaml`.

Both generated snapshots are committed, embedded in the Rust engine at build
time, mirrored into the landing application, and fixed until the data pipeline
is run again.

## FIDE pipeline

`packages/data/sync_players.py` (Python 3.12+, run through uv):

1. Fetches the 2700chess `main-table-men` JSON endpoint — by default the
   **frozen capture** `20261222142123` (`--live-save` asks the Wayback Machine
   to capture the current endpoint first; `--input` reads a previously
   downloaded file).
2. Normalizes the top 128 rows (rank, name, federation, age,
   classical/rapid/blitz ratings) into `packages/data/json/players.json` with
   source metadata. The engine schema also carries `bulletRating`; for the
   over-the-board roster it is currently initialized from the blitz rating
   because the source has no bullet list.
3. Propagates the snapshot into `crates/chess-championship-core/data/` and
   `packages/landing/src/data/`.

## chess.com Published Data API pipeline

`packages/data/sync_chesscom_players.py`:

1. Downloads and validates the OpenAPI YAML contract from
   `https://hieudoanm.github.io/api/apis/yaml/api.chess.com.yaml`, stores it in
   `packages/data/apis/api.chess.com.yaml`, and reads the API server plus the
   `/leaderboards` and `/player/{username}/stats` endpoint definitions from it.
2. Builds the candidate pool from the union of the top-50 `live_blitz`,
   `live_bullet`, and `live_rapid` leaderboards. If that union ever exceeds
   128 players, candidates are ordered by their best primary leaderboard score.
   Because the union currently contains fewer than 128 players, the remaining
   places are filled in ranked order from `live_blitz960` without duplicating
   a player.
3. Fetches `/player/{username}/stats` for every selected username. Rapid,
   blitz, and bullet ratings come from the stats response first and fall back
   to the relevant leaderboard score when necessary. If neither source has a
   category, the pipeline conservatively uses the low decile of observed
   selected-field ratings for that category rather than treating a specialist
   as elite in a format they have not demonstrated.
4. Uses the chess.com `player_id` as the engine's numeric player key. The key
   is still serialized as `fideId` for engine/schema compatibility, but in the
   chess.com snapshot it is a chess.com identifier, not a FIDE identifier.
5. Uses the API-reported FIDE rating for `classicalRating` when available.
   chess.com does not provide birth dates through these endpoints, so `age` is
   zero in this snapshot and is not displayed.
6. Writes `packages/data/json/chesscom_players.json` with metadata and mirrors
   the player array into `crates/chess-championship-core/data/` and
   `packages/landing/src/data/`.

## Commands

```bash
pnpm players:sync                                            # both pipelines
pnpm --filter @open.chess.championship/data sync:fide
pnpm --filter @open.chess.championship/data sync:chesscom
cd packages/data && uv run python sync_players.py --help
cd packages/data && uv run python sync_chesscom_players.py --help
```

The `packages/data` uv project uses `pyyaml` to parse the OpenAPI contract;
`ruff` and `coverage` are development tools.

## Rules

- Each circuit's player count is fixed at 128 — the engine and landing both
  assume it.
- Generated JSON is produced by the scripts only; edit the scripts, not their
  outputs.
- The frozen Wayback capture is the default FIDE input precisely so that
  roster is byte-reproducible. The chess.com input is live Published Data API
  state, so its committed output represents the snapshot date recorded in
  `chesscom_metadata.json`.
