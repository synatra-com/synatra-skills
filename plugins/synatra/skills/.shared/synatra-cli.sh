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

source_package="${distribution_root}/packages/synatra-cli"
source_cli="${source_package}/src/cli.ts"
# An unbootstrapped worktree has the entry point but lacks its Ajv dependency.
ajv_entry="node_modules/ajv/dist/2020.js"
if [[ -f "$source_cli" && ( -f "${source_package}/${ajv_entry}" || -f "${distribution_root}/${ajv_entry}" ) ]] &&
  command -v bun >/dev/null 2>&1; then
  exec bun "$source_cli" "$@"
fi

if [[ -x "${distribution_root}/plugins/synatra/bin/synatra" ]]; then
  exec "${distribution_root}/plugins/synatra/bin/synatra" "$@"
fi

if command -v synatra >/dev/null 2>&1; then
  exec synatra "$@"
fi

# Compare two nonempty dot-separated lists of valid SemVer identifiers.
semver_identifiers_greater() {
  local LC_ALL=C
  local -a left_ids right_ids
  local i left right
  IFS=. read -r -a left_ids <<< "$1"
  IFS=. read -r -a right_ids <<< "$2"
  for ((i = 0; i < ${#left_ids[@]} && i < ${#right_ids[@]}; i++)); do
    left="${left_ids[i]}"
    right="${right_ids[i]}"
    [[ "$left" != "$right" ]] || continue

    if [[ "$left" != *[!0-9]* ]]; then
      [[ "$right" != *[!0-9]* ]] || return 1
      # Comparing digit counts first avoids overflowing shell integers.
      if (( ${#left} != ${#right} )); then
        (( ${#left} > ${#right} ))
        return $?
      fi
    elif [[ "$right" != *[!0-9]* ]]; then
      return 0
    fi
    [[ "$left" > "$right" ]]
    return $?
  done
  (( ${#left_ids[@]} > ${#right_ids[@]} ))
}

exec_cached_cli() {
  local LC_ALL=C
  local candidate version_dir version prerelease cached_cli="" best_version="" best_prerelease=""
  local semver='^((0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*))(-([0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*))?(\+[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$'
  local leading_zero='(^|\.)0[0-9]+(\.|$)'
  for candidate in "$HOME"/.codex/plugins/cache/synatra/synatra/*/bin/synatra \
    "$HOME"/.claude/plugins/cache/synatra/synatra/*/bin/synatra; do
    [[ -f "$candidate" && -x "$candidate" ]] || continue
    version_dir="${candidate%/bin/synatra}"
    [[ "${version_dir##*/}" =~ $semver ]] || continue
    version="${BASH_REMATCH[1]}"
    prerelease="${BASH_REMATCH[6]:-}"
    [[ "$prerelease" =~ $leading_zero ]] && continue

    # A release outranks its prereleases. Keep the first candidate on ties,
    # since build metadata has no precedence.
    if [[ "$version" == "$best_version" ]]; then
      [[ -n "$best_prerelease" ]] || continue
      [[ -z "$prerelease" ]] || semver_identifiers_greater "$prerelease" "$best_prerelease" || continue
    elif [[ -n "$cached_cli" ]]; then
      semver_identifiers_greater "$version" "$best_version" || continue
    fi

    cached_cli="$candidate"
    best_version="$version"
    best_prerelease="$prerelease"
  done
  [[ -n "$cached_cli" ]] || return 0
  exec "$cached_cli" "$@"
}

if [[ -n "${HOME:-}" ]]; then
  exec_cached_cli "$@"
fi

echo "Error: Synatra CLI is unavailable. Run 'bun run worktree:bootstrap --profile full' from the repository root or set SYNATRA_CLI_BIN to an executable Synatra CLI." >&2
exit 127
