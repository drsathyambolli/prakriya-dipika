#!/bin/sh
# Rebuilds web/engine from the Rust source. Needs Rust with the wasm32-unknown-unknown target, wasm-bindgen-cli 0.2.99 and binaryen.
set -e; cd "$(dirname "$0")/.."
T="${CARGO_TARGET_DIR:-target}"
cargo build --release --target wasm32-unknown-unknown -p dipika-wasm
wasm-bindgen --target no-modules --out-name engine --out-dir "$T/web" "$T/wasm32-unknown-unknown/release/dipika_wasm.wasm"
wasm-opt --all-features -O2 --strip-debug "$T/web/engine_bg.wasm" -o "$T/web/o.wasm"
mkdir -p web/engine; cp "$T/web/engine.js" web/engine/engine.js; gzip -9 -n -c "$T/web/o.wasm" > web/engine/engine.wasm.gz
