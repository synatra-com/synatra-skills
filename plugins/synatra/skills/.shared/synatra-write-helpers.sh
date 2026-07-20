#!/bin/bash
#
# Shared write-side helpers for Synatra assistant skill scripts.
#
# Provides three things:
#
#   1. init_write_session
#      Exports RUN_ID (UUID v4) and WRITE_RUNS_LOG (path under
#      ~/.openclaw/logs/). All write-capable Synatra scripts use these to correlate
#      requests back to an agent session through the webhook plugin. Defines
#      stable variable names so existing inline references keep working.
#
#   2. surface_write_response
#      Inspects a curl response (body + status appended via -w "\n%{http_code}"),
#      detects approval-required responses (HTTP 402 or APPROVAL_REQUIRED in the
#      body), extracts challengeId + approvalUrl, appends a structured log line
#      to WRITE_RUNS_LOG, and prints a user-facing approval message. Falls
#      through to plain output for non-approval responses.
#
#   3. record_write_run
#      Lower-level helper that appends a single JSON log line. Use this when a
#      script needs to log without going through the full response-surface
#      path (e.g. recording an idempotent retry).
#
# Usage:
#   source "$(dirname "$0")/../../shared/synatra-write-helpers.sh"
#   init_write_session
#   response=$(curl ... -w "\n%{http_code}" ...)
#   surface_write_response "$response" "create"
#

init_write_session() {
  if [[ -z "${RUN_ID:-}" ]]; then
    RUN_ID=$(uuidgen 2>/dev/null | tr '[:upper:]' '[:lower:]' \
      || cat /proc/sys/kernel/random/uuid 2>/dev/null \
      || echo "run-$(date +%s)-$$")
  fi
  WRITE_RUNS_LOG="${WRITE_RUNS_LOG:-${HOME}/.openclaw/logs/write-runs.log}"
  export RUN_ID WRITE_RUNS_LOG
}

# Append a JSON log line to WRITE_RUNS_LOG.
# Arguments: $1 = action name, $2 = challengeId (may be empty), $3 = env slug
record_write_run() {
  local action="$1"
  local challenge_id="${2:-}"
  local env_slug="${3:-${SYNATRA_ENV:-}}"
  mkdir -p "$(dirname "$WRITE_RUNS_LOG")"
  printf '{"timestamp":"%s","runId":"%s","challengeId":"%s","action":"%s","environment":"%s","pid":%d,"ppid":%d}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    "$RUN_ID" \
    "$challenge_id" \
    "$action" \
    "$env_slug" \
    "$$" \
    "${PPID:-0}" \
    >> "$WRITE_RUNS_LOG"
}

# Process a curl response captured with -w "\n%{http_code}".
# Arguments: $1 = full response (body + final-line status), $2 = action name
surface_write_response() {
  local full_response="$1"
  local action="$2"

  local http_code body
  http_code=$(echo "$full_response" | tail -1)
  body=$(echo "$full_response" | sed '$d')

  local is_approval=""
  if [[ "$http_code" == "402" ]]; then
    is_approval="true"
  elif echo "$body" | grep -q '"APPROVAL_REQUIRED"' 2>/dev/null; then
    is_approval="true"
  fi

  if [[ -n "$is_approval" ]]; then
    local challenge_id approval_url
    challenge_id=$(echo "$body" | jq -r '.challengeId // .error.details.challengeId // empty' 2>/dev/null || true)
    approval_url=$(echo "$body" | jq -r '.approvalUrl // .error.details.approvalUrl // empty' 2>/dev/null || true)

    record_write_run "$action" "${challenge_id:-}" "${SYNATRA_ENV:-}"

    echo "Approval required."
    echo "Run ID: $RUN_ID"
    if [[ -n "${challenge_id:-}" ]]; then
      echo "Challenge ID: $challenge_id"
    fi
    if [[ -n "${approval_url:-}" ]]; then
      echo "Approve at: $approval_url"
    fi
    echo ""
    echo "$body" | jq . 2>/dev/null || echo "$body"
  else
    echo "$body" | jq . 2>/dev/null || echo "$body"
  fi
}
