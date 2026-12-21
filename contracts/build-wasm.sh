#!/usr/bin/env bash
# Builds the release wasm of every contract with Stellar CLI 30.0.1 and records its SHA-256.
# Run it through wsl.sh from the Windows repo root:
#   wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh'          writes wasm/*.wasm and wasm/SHA256SUMS
#   wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh --check'  rebuilds in a temp dir and compares
# --optimize=false: the CLI's optimizer depends on how the CLI binary was built, so the committed hash
# would depend on the machine. The unoptimized release build is deterministic and well under the size limit.
set -euo pipefail
cd "$(dirname "$0")"
expected="stellar 30.0.1"
actual="$(stellar --version | head -n 1)"
case "$actual" in
  "$expected "*) ;;
  *) echo "WASM FAIL: need $expected, found: $actual" >&2; exit 1 ;;
esac
export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$HOME/.cache/afterhours-target}"
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
stellar contract build --locked --optimize=false --out-dir "$tmp"
names="afterhours_desk.wasm afterhours_nav_feed.wasm"
(cd "$tmp" && sha256sum $names) > "$tmp/SHA256SUMS"
if [ "${1:-}" = "--check" ]; then
  for file in $names SHA256SUMS; do
    if ! cmp -s "$tmp/$file" "../wasm/$file"; then
      echo "WASM FAIL: $file differs from the committed wasm/$file" >&2
      exit 1
    fi
  done
  echo "WASM OK: rebuild matches wasm/SHA256SUMS"
else
  mkdir -p ../wasm
  cp "$tmp/afterhours_desk.wasm" "$tmp/afterhours_nav_feed.wasm" "$tmp/SHA256SUMS" ../wasm/
  echo "WASM BUILT: $(tr '\n' ' ' < ../wasm/SHA256SUMS)"
fi
