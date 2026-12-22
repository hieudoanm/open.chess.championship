# Contributing to open.chess.championship

Thank you for helping build a deterministic, open chess season simulator.

## Before starting

Read `AGENTS.md` — it is the technical contract for this repository. The
determinism rules there are load-bearing, not stylistic.

## Development setup

Requirements:

- Node.js 26.15.1 (`.nvmrc`) and pnpm 12.30.1 (`packageManager`)
- Rust stable with the `wasm32-unknown-unknown` target (`rust-toolchain.toml`)
- `wasm-bindgen-cli` 0.2.130 (pinned — must match `wasm-bindgen` in the crate)
- Python 3.12+ via [uv](https://docs.astral.sh/uv/) for `packages/data`

Setup and validation:

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build

cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
./crates/chess-championship-wasm/scripts/build-wasm.sh
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs

pnpm players:sync   # only when refreshing the player snapshot
```

## Architectural rules

- Competition logic lives in `crates/chess-championship-core` and stays
  framework-free. `chess-championship-wasm` is a thin serialization boundary;
  the landing owns browser state and rendering.
- **Determinism is load-bearing.** Game randomness and pairings must derive
  only from the user seed plus stable event/game IDs. Never use wall-clock
  time, system entropy, or unordered iteration that can affect results.
- Exactly 128 players participate. FIDE uses half-value Rapid/Blitz in
  February and full-value Grand Swiss/World Cup/Championship events; chess.com
  uses its own five-event calendar. Keep event structure and achievement-point
  scales consistent with `AGENTS.md`.
- Generated player JSON is produced by `pnpm players:sync`; never hand-edit
  it. Preserve the generated agent-rules block in
  `packages/landing/AGENTS.md` when editing that file.
- Keep `output: "export"` in the landing Next config. Production
  `basePath`/`assetPrefix` are `/open.chess.championship`.

## Code expectations

- Rust 2021 edition, idiomatic and compact; WASM boundary stays thin.
- TypeScript adapter in `packages/landing/src/lib/simulation` owns no
  competition logic — it mirrors serializable types only.
- Python in `packages/data` is stdlib-only, managed by uv, linted by Ruff.
- Unit tests for deterministic logic; the WASM smoke test must stay green.
- Documentation updates when architecture, events, or commands change.

## Pull requests

- Keep changes focused.
- Explain user-visible behaviour changes.
- Include test/validation evidence (commands run and results).
- Follow Conventional Commits — enforced by commitlint.
- Do not introduce unrelated refactors or reformat files you did not change.

## Security reports

Do not open a public issue for a vulnerability. Follow `SECURITY.md`.
