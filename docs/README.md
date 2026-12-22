# open.chess.championship documentation

A deterministic chess-season simulator with two parallel tennis-like
calendars — an over-the-board FIDE circuit and an online chess.com circuit —
both racing circuit-specific 128-player fields through majors toward a season
championship.

## Topics

- [Architecture](architecture.md) — Rust core, wasm boundary, landing adapter,
  and the data pipeline.
- [Simulation](simulation.md) — the FIDE and chess.com calendars, scoring,
  venues and the determinism contract.
- [Data](data.md) — how the two 128-player snapshots are sourced and embedded.
- [Development](development.md) — commands, validation and conventions.

For contributor-facing agent rules see [`AGENTS.md`](../AGENTS.md); for product
copy see [`README.md`](../README.md).
