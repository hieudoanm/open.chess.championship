#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v cargo-llvm-cov >/dev/null 2>&1; then
  echo "cargo-llvm-cov is required: cargo install cargo-llvm-cov --locked" >&2
  exit 1
fi

cargo llvm-cov test \
  -p chess-championship-core \
  --all-targets \
  --summary-only \
  --fail-under-regions 80 \
  --fail-under-functions 80 \
  --fail-under-lines 80

cargo llvm-cov test \
  -p chess-championship-wasm \
  --all-targets \
  --summary-only \
  --fail-under-regions 80 \
  --fail-under-functions 80 \
  --fail-under-lines 80
