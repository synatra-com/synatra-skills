#!/bin/bash
# Read-only Synatra workspace user directory helper.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SCRIPT_DIR_PHYSICAL="$(cd "$(dirname "$0")" && pwd -P)"
REPO_ROOT="$(cd "${SCRIPT_DIR_PHYSICAL}/../../.." && pwd -P)"

RESOLVE_ENV_CANDIDATES=(
  "${SCRIPT_DIR_PHYSICAL}/../../shared/resolve-env.sh"
  "${SCRIPT_DIR_PHYSICAL}/../../.shared/resolve-env.sh"
  "${REPO_ROOT}/skills/shared/resolve-env.sh"
  "${SCRIPT_DIR}/../../shared/resolve-env.sh"
  "${REPO_ROOT}/openclaw-skills/shared/resolve-env.sh"
)

RESOLVE_ENV_SH=""
for candidate in "${RESOLVE_ENV_CANDIDATES[@]}"; do
  if [[ -f "$candidate" ]]; then
    RESOLVE_ENV_SH="$candidate"
    break
  fi
done

if [[ -z "$RESOLVE_ENV_SH" ]]; then
  echo "Error: could not find resolve-env.sh from ${SCRIPT_DIR}" >&2
  exit 1
fi

# shellcheck disable=SC1091
source "$RESOLVE_ENV_SH"

eval "$(extract_env_flag "$@")"
resolve_synatra_env "$ENV_ARG"

usage() {
  cat <<'USAGE'
Synatra Directory CLI

Usage: synatra-directory.sh [--env <workspace>] <command> [options]

Commands:
  list                       List workspace users
  search <name-or-email>     Find users by display name or email
  get <user-id>              Verify one canonical user ID

Options:
  --limit <n>                Maximum results (default 50, max 100)
  --include-inactive         Include invited and suspended memberships
  --active-only <bool>       Explicitly set the active membership filter

Examples:
  synatra-directory.sh search "Alex Morgan"
  synatra-directory.sh --env dev search "alex@example.com"
  synatra-directory.sh get USER-ID
USAGE
}

if [[ -z "${1:-}" || "${1:-}" == "help" || "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "Error: jq is required" >&2
  exit 1
fi
if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 0 && -z "${API_KEY:-}" ]]; then
  echo "Error: No API key found for workspace '${SYNATRA_ENV}'" >&2
  exit 1
fi
if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 0 ]] && ! command -v curl >/dev/null 2>&1; then
  echo "Error: curl is required" >&2
  exit 1
fi

urlencode() {
  jq -rn --arg value "$1" '$value|@uri'
}

request_directory() {
  local search_term="$1" user_id="$2" active_only="$3" limit="$4"
  local input
  input=$(jq -cn \
    --arg searchTerm "$search_term" \
    --arg userId "$user_id" \
    --arg activeOnly "$active_only" \
    --arg limit "$limit" \
    '{}
      + (if $searchTerm == "" then {} else {searchTerm:$searchTerm} end)
      + (if $userId == "" then {} else {userId:$userId} end)
      + {activeOnly:($activeOnly == "true")}
      + (if $limit == "" then {} else {limit:($limit|tonumber)} end)')

  if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 1 ]]; then
    local env_args=()
    [[ -n "${ENV_ARG:-}" ]] && env_args=(--env "$ENV_ARG")
    _synatra_cli_exec request "${env_args[@]}" \
      --operation directory.users.list --input "$input" --json \
      | jq 'if .version == 1 and .command == "request" and has("data") then .data.body else . end'
    return
  fi

  local query="?activeOnly=$(urlencode "$active_only")"
  [[ -z "$search_term" ]] || query+="&searchTerm=$(urlencode "$search_term")"
  [[ -z "$user_id" ]] || query+="&userId=$(urlencode "$user_id")"
  [[ -z "$limit" ]] || query+="&limit=$(urlencode "$limit")"
  synatra_curl -s \
    -H "Authorization: Bearer $API_KEY" \
    -H "Content-Type: application/json" \
    "${BASE_URL}/api/v1/synatra/directory/users${query}" | jq .
}

command_name="$1"
shift
search_term=""
user_id=""
active_only="true"
limit=""

case "$command_name" in
  list) ;;
  search)
    search_term="${1:-}"
    [[ -n "$search_term" ]] || { echo "Error: search requires a name or email" >&2; exit 2; }
    shift
    ;;
  get)
    user_id="${1:-}"
    [[ -n "$user_id" ]] || { echo "Error: get requires a user ID" >&2; exit 2; }
    shift
    ;;
  *) usage >&2; exit 2 ;;
esac

while [[ $# -gt 0 ]]; do
  case "$1" in
    --limit) limit="${2:-}"; [[ -n "$limit" ]] || { echo "Error: --limit requires a value" >&2; exit 2; }; shift 2 ;;
    --include-inactive) active_only="false"; shift ;;
    --active-only) active_only="${2:-}"; [[ "$active_only" == "true" || "$active_only" == "false" ]] || { echo "Error: --active-only must be true or false" >&2; exit 2; }; shift 2 ;;
    *) echo "Error: unknown option $1" >&2; usage >&2; exit 2 ;;
  esac
done

if [[ -n "$limit" ]]; then
  if ! [[ "$limit" =~ ^[0-9]+$ ]] || (( limit < 1 || limit > 100 )); then
    echo "Error: --limit must be an integer from 1 to 100" >&2
    exit 2
  fi
fi

request_directory "$search_term" "$user_id" "$active_only" "$limit"
