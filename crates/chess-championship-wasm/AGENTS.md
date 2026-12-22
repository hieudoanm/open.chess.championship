# AGENTS.md — chess-championship-wasm

Serialization boundary between the Rust engine and JavaScript. Keep it thin.

## Rules

- **No competition logic here.** Only `#[wasm_bindgen]` wrappers that call
  `chess-championship-core` and serialize with `serde_json`. If a change
  requires domain rules, it belongs in the core crate.
- Inputs are `&str` seeds; outputs are JSON `String`s (or `Result<String,
JsValue>` on the simulate calls). Do not leak Rust types across the
  boundary — the landing adapter mirrors the JSON shapes.
- `wasm-bindgen = "=0.2.130"` is pinned. The CLI in `build-wasm.sh` must be
  the same version (`cargo install wasm-bindgen-cli --version 0.2.130
--locked`).
- `pkg/` and `pkg-node/` are gitignored build artifacts — never commit them,
  never hand-edit them.
- The crate builds as both `cdylib` (wasm) and `rlib`; keep it
  `wasm32-unknown-unknown` compatible (no std-only APIs beyond what core
  already uses).

## Commands (from repo root)

```bash
./crates/chess-championship-wasm/scripts/build-wasm.sh   # or: pnpm wasm
node crates/chess-championship-wasm/scripts/smoke-wasm.mjs
cargo test -p chess-championship-wasm
```

## Validation

After any change: `build-wasm.sh` succeeds, `smoke-wasm.mjs` passes, and
`cargo clippy --workspace --all-targets -- -D warnings` stays clean. Landing
typecheck/build exercises the `pkg/` bundle end-to-end.
