# crates/ — open.chess.championship Rust workspace

The Rust workspace behind the championship engine — shared tournament logic
consumed by the wasm surface and clients.

Members of the root Cargo workspace. Clients (CLI, desktop, extensions, landing)
never reimplement shared logic — they consume these crates.

| Crate                                                 | Kind    | Purpose                                                   |
| ----------------------------------------------------- | ------- | --------------------------------------------------------- |
| [`chess-championship-core`](chess-championship-core/) | library | Deterministic chess championship season simulation engine |
| [`chess-championship-wasm`](chess-championship-wasm/) | library | Chess championship simulator wasm bindings                |

## Layering

```
chess-championship-wasm ──▶ chess-championship-core
```

`chess-championship-core` owns the shared logic; consumers stay thin shells over
it.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
```
