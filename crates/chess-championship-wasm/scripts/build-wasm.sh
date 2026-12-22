#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"
cargo build --release -p chess-championship-wasm --target wasm32-unknown-unknown
mkdir -p crates/chess-championship-wasm/pkg crates/chess-championship-wasm/pkg-node
wasm-bindgen --target web --out-dir crates/chess-championship-wasm/pkg target/wasm32-unknown-unknown/release/chess_championship_wasm.wasm
wasm-bindgen --target nodejs --out-dir crates/chess-championship-wasm/pkg-node target/wasm32-unknown-unknown/release/chess_championship_wasm.wasm
printf '{ "type": "commonjs" }\n' > crates/chess-championship-wasm/pkg-node/package.json
