#!/usr/bin/env bash
# Runs one command inside contracts/ with a Linux-native cargo target directory and two build jobs
# (WSL on this machine has about 7.8 GB of RAM; more parallel rustc jobs have been OOM-killed).
# Call it from the Windows repo root:  wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk'
set -euo pipefail
cd "$(dirname "$0")"
export CARGO_TARGET_DIR="$HOME/.cache/afterhours-target"
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
exec "$@"
