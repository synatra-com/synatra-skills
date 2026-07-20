#!/usr/bin/env bash

# Backwards-compatible launcher only. Company operation names, fields,
# permissions, validation, confirmation, and transport all belong to the
# canonical synatra-cli catalog; this file must not reproduce them.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
CLI_LAUNCHER=""
for candidate in \
  "${SCRIPT_DIR}/../../shared/synatra-cli.sh" \
  "${SCRIPT_DIR}/../../.shared/synatra-cli.sh"
do
  if [[ -x "$candidate" ]]; then
    CLI_LAUNCHER="$(cd "$(dirname "$candidate")" && pwd -P)/$(basename "$candidate")"
    break
  fi
done

if [[ -z "$CLI_LAUNCHER" ]]; then
  echo "Error: could not locate the bundled synatra-cli launcher." >&2
  exit 1
fi

exec "$CLI_LAUNCHER" "$@"
