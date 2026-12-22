.PHONY: wasm ci

wasm:
	./crates/chess-championship-wasm/scripts/build-wasm.sh

ci:
	cargo fmt --all -- --check
	cargo clippy --workspace --all-targets -- -D warnings
	cargo test --workspace
