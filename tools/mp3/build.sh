#!/bin/sh
# tools/mp3/mp3.c -> src/data/mp3Wasm.js (needs clang with the wasm32 target and wasm-ld). -mcpu=mvp: also for old phones.
set -e;cd "$(dirname "$0")/../..";T=$(mktemp -d)
clang --target=wasm32 -mcpu=mvp -Oz -fno-builtin -nostdlib -Itools/mp3/inc -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=65536 -o "$T/mp3.wasm" tools/mp3/mp3.c
{ echo '// minimp3 (CC0) as WebAssembly, base64: the MP3 decoder of src/mp3.js. Made by tools/mp3/build.sh: do not edit by hand.';printf "exports.WASM='";base64 -w0 "$T/mp3.wasm";echo "';"; } > src/data/mp3Wasm.js
ls -l "$T/mp3.wasm" src/data/mp3Wasm.js | awk '{print $5,$9}'
