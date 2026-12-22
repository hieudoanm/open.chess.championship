# Development

## Setup

```bash
pnpm install
```

Python tooling for `packages/data` uses [uv](https://docs.astral.sh/uv/):

```bash
cd packages/data && uv sync
```

## Commands

```bash
pnpm dev                    # Next.js dev server
pnpm build                  # turbo: all package builds
pnpm typecheck && pnpm lint && pnpm test

cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
./crates/chess-championship-wasm/scripts/build-wasm.sh
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs

pnpm players:sync           # refresh both embedded player snapshots
cd packages/data && uv run ruff check . && uv run ruff format --check .
```

## Conventions

- Competition logic lives only in `chess-championship-core`; the wasm crate is
  a thin serialization boundary and the landing owns browser state.
- Determinism is load-bearing — see [Simulation](simulation.md#determinism).
- Keep `output: "export"` in the landing Next config; `basePath` is
  `/open.chess.championship` in production.
- Generated player JSON is produced by `pnpm players:sync`; never hand-edit. The chess.com pipeline stores its OpenAPI input at `packages/data/apis/api.chess.com.yaml`.
- Commit messages follow Conventional Commits (husky + commitlint +
  lint-staged: prettier on web files, ruff on Python).
- Canonical brand assets live in `assets/branding/`; `packages/landing/public/`
  files are synced copies — see `assets/README.md`.

## Validation checklist

Before considering engine or UI work done:

- [ ] `cargo fmt --all -- --check`
- [ ] `cargo clippy --workspace --all-targets -- -D warnings`
- [ ] `cargo test --workspace`
- [ ] WASM build + smoke test
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`
- [ ] `cd packages/data && uv run ruff check .` when data scripts change
