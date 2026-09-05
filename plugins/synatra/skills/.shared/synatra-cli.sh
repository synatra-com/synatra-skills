#!/usr/bin/env bash
set -euo pipefail

shared_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
distribution_root="$(cd "${shared_dir}/../.." && pwd -P)"
export SYNATRA_CLI_LAUNCHER="${shared_dir}/synatra-cli.sh"

if [[ -n "${SYNATRA_CLI_BIN:-}" && -x "${SYNATRA_CLI_BIN}" ]]; then
  exec "${SYNATRA_CLI_BIN}" "$@"
fi

if [[ -x "${distribution_root}/bin/synatra" ]]; then
  exec "${distribution_root}/bin/synatra" "$@"
fi

source_cli="${distribution_root}/packages/synatra-cli/src/cli.ts"
if [[ -f "$source_cli" ]] && command -v bun >/dev/null 2>&1; then
  exec bun "$source_cli" "$@"
fi

if command -v synatra >/dev/null 2>&1; then
  exec synatra "$@"
fi

echo "Error: Synatra CLI is unavailable in this skill distribution" >&2
exit 127
