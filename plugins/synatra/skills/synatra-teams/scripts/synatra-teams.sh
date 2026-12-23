#!/bin/bash
#
# Synatra Teams CLI Helper
#
# Lists user-scoped Teams chats/messages and queues replies through the
# Synatra assistant REST API. Write calls send X-Run-Id and log
# approval challenges for webhook correlation.
#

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
  if [[ -f "${candidate}" ]]; then
    RESOLVE_ENV_SH="${candidate}"
    break
  fi
done

if [[ -z "${RESOLVE_ENV_SH}" ]]; then
  echo "Error: could not find resolve-env.sh from ${SCRIPT_DIR}" >&2
  exit 1
fi

# shellcheck disable=SC1091
source "${RESOLVE_ENV_SH}"
# shellcheck disable=SC1091
source "$(dirname "${RESOLVE_ENV_SH}")/synatra-write-helpers.sh"

eval "$(extract_env_flag "$@")"
resolve_synatra_env "$ENV_ARG"

init_write_session
CURL_BASE=(-s -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json")
ENV_PREFIX=$(print_env_prefix)

usage() {
  cat << 'USAGE'
Synatra Teams CLI

Usage: synatra-teams.sh [--env <workspace>] <command> [options]

Commands:
  status                           Show Teams channel availability for the current user
  chats                            List accessible Teams chats
  get <chatId>                     Get one Teams chat
  messages <chatId>                List messages in a Teams chat
  attachments <chatId> <messageId>  Discover live attachment references
  attachment-url <chatId> <messageId> <attachmentId>
                                   Resolve a temporary private download URL
  attachment-download <chatId> <messageId> <attachmentId> --out <path>
                                   Download file bytes (up to 25 MiB)
  reply <chatId>                   Reply in an existing Teams chat/thread
  post <chatId>                    Start a new top-level post in a channel

Global Options:
  --env <env>                      Target workspace/credential profile (e.g., spider-production, spider-staging, dev)

chats Options:
  --chat-type <type>               oneOnOne | group | meeting | channel
  --credential-id <id>             Filter to a specific Teams credential
  --limit <n>                      Max results (default: 50)
  --cursor <cursor>                Pagination cursor

messages Options:
  --limit <n>                      Max results (default: 50)
  --cursor <cursor>                Pagination cursor

reply Options:
  --body <text>                    Reply text (required)
  --reply-to <messageId>           Required for channel replies
  --body-content-type <type>       text (literal) | html (default; preserves lines)
  --importance <value>             normal | high | urgent
  --operation-id <id>              Reuse the same ID and input on a retry to avoid a second message

post Options:
  --body <text>                    Post text (required)
  --subject <text>                 Optional subject line
  --body-content-type <type>       text (literal) | html (default; preserves lines)
  --importance <value>             normal | high | urgent
  --operation-id <id>              Reuse the same ID and input on a retry to avoid a second message

Examples:
  synatra-teams.sh status
  synatra-teams.sh chats --chat-type meeting --limit 20
  synatra-teams.sh get TC-123
  synatra-teams.sh messages TC-123 --limit 25
  synatra-teams.sh reply TC-123 --body "I can do 3pm."
  synatra-teams.sh reply TC-456 --reply-to TM-789 --body "Looks good to me."
  synatra-teams.sh post TC-456 --subject "Friday release" --body "Starts at 3pm."
USAGE
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || "${1:-}" == "help" || -z "${1:-}" ]]; then
  usage
  exit 0
fi

if [[ -z "${API_KEY:-}" ]]; then
  echo "Error: No API key found for workspace '${SYNATRA_ENV}'. Check the native OS credential store, assistant workspace config, or run skills/shared/synatra-env-list.sh" >&2
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "Error: jq is required" >&2
  exit 1
fi
if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]] && ! command -v curl >/dev/null 2>&1; then
  echo "Error: synatra_curl is required" >&2
  exit 1
fi

HTTP_CODE=""
BODY=""

split_response() {
  local full_response="$1"
  HTTP_CODE=$(echo "$full_response" | tail -1)
  BODY=$(echo "$full_response" | sed '$d')
}

record_approval() {
  local action="$1"
  local body="$2"
  local challenge_id
  challenge_id=$(echo "$body" | jq -r '.challengeId // .error.details.challengeId // empty' 2>/dev/null || true)
  mkdir -p "$(dirname "$WRITE_RUNS_LOG")"
  printf '{"timestamp":"%s","runId":"%s","challengeId":"%s","action":"%s","workspace":"%s","pid":%d,"ppid":%d}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    "$RUN_ID" \
    "${challenge_id:-}" \
    "$action" \
    "$SYNATRA_ENV" \
    "$$" \
    "${PPID:-0}" \
    >> "$WRITE_RUNS_LOG"

  echo "Approval required."
  echo "Run ID: $RUN_ID"
  if [[ -n "${challenge_id:-}" ]]; then
    echo "Challenge ID: $challenge_id"
  fi
  echo ""
  echo "$body" | jq . 2>/dev/null || echo "$body"
}

is_approval_response() {
  local code="$1"
  local body="$2"
  if [[ "$code" == "402" || "$code" == "403" ]]; then
    if echo "$body" | grep -q '"APPROVAL_REQUIRED"' 2>/dev/null; then
      return 0
    fi
  fi
  return 1
}

request_json() {
  local method="$1"
  local path="$2"
  local body="${3:-}"
  local include_run_id="${4:-false}"
  local -a headers=("${CURL_BASE[@]}")

  if [[ "$include_run_id" == "true" ]]; then
    headers+=(-H "X-Run-Id: $RUN_ID")
  fi

  local response
  if [[ -n "$body" ]]; then
    response=$(synatra_curl "${headers[@]}" -w "\n%{http_code}" -X "$method" -d "$body" "${BASE_URL}${path}")
  else
    response=$(synatra_curl "${headers[@]}" -w "\n%{http_code}" -X "$method" "${BASE_URL}${path}")
  fi

  split_response "$response"
}

print_or_fail() {
  local action="${1:-}"

  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "$action" "$BODY"
    return 0
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    exit 1
  fi
}

uri() {
  printf '%s' "$1" | jq -sRr @uri
}

status() {
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Getting Teams channel status from ${BASE_URL}" >&2
  request_json GET "/api/v1/synatra/channels"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi
  echo "$BODY" | jq '{
    success: .success,
    teams: ([((.data.channels // [])[] | select(.type == "teams"))][0] // null)
  }'
}

list_chats() {
  local chat_type="" credential_id="" limit="50" cursor=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --chat-type) chat_type="$2"; shift 2 ;;
      --credential-id) credential_id="$2"; shift 2 ;;
      --limit) limit="$2"; shift 2 ;;
      --cursor) cursor="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  local query="?limit=$(uri "$limit")"
  if [[ -n "$chat_type" ]]; then
    query+="&chatType=$(uri "$chat_type")"
  fi
  if [[ -n "$credential_id" ]]; then
    query+="&credentialId=$(uri "$credential_id")"
  fi
  if [[ -n "$cursor" ]]; then
    query+="&cursor=$(uri "$cursor")"
  fi

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Listing Teams chats from ${BASE_URL}" >&2
  request_json GET "/api/v1/synatra/teams/chats${query}"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi
  echo "$BODY" | jq '{
    success: .success,
    pageStatus: .data.pageStatus,
    isDone: .data.isDone,
    continueCursor: .data.continueCursor,
    count: (.data.page | length),
    chats: [(.data.page // [])[] | {
      chatId: .chatId,
      chatType: .chatType,
      displayName: (.displayName // .topic // .channelName // "(No title)"),
      teamName: .teamName,
      channelName: .channelName,
      unreadCount: .unreadCount,
      lastMessageAt: .lastMessageAt,
      lastMessagePreview: .lastMessagePreview
    }]
  }'
}

get_chat() {
  local chat_id="${1:-}"
  if [[ -z "$chat_id" ]]; then
    echo "Error: chatId is required" >&2
    exit 1
  fi

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Getting Teams chat ${chat_id} from ${BASE_URL}" >&2
  synatra_curl "${CURL_BASE[@]}" "${BASE_URL}/api/v1/synatra/teams/chats/$(uri "$chat_id")" | jq .
}

list_messages() {
  local chat_id="${1:-}"
  shift || true
  local limit="50" cursor=""

  if [[ -z "$chat_id" ]]; then
    echo "Error: chatId is required" >&2
    exit 1
  fi

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --limit) limit="$2"; shift 2 ;;
      --cursor) cursor="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  local query="?limit=$(uri "$limit")"
  if [[ -n "$cursor" ]]; then
    query+="&cursor=$(uri "$cursor")"
  fi

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Listing Teams messages for ${chat_id} from ${BASE_URL}" >&2
  request_json GET "/api/v1/synatra/teams/chats/$(uri "$chat_id")/messages${query}"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi
  echo "$BODY" | jq '{
    success: .success,
    chat: (.data.chat | {
      chatId: .chatId,
      chatType: .chatType,
      displayName: (.displayName // .topic // .channelName // "(No title)")
    }),
    isDone: .data.isDone,
    continueCursor: .data.continueCursor,
    count: (.data.page | length),
    messages: [(.data.page // [])[] | {
      messageId: .messageId,
      direction: .direction,
      from: (.fromDisplayName // .fromEmail // .fromUserId),
      bodyPreview: .bodyPreview,
      importance: .importance,
      status: .status,
      createdAt: .createdAt,
      replyToMessageId: .replyToMessageId
    }]
  }'
}

reply() {
  local chat_id="${1:-}"
  shift || true
  local body="" reply_to="" body_content_type="" importance="" operation_id=""

  if [[ -z "$chat_id" ]]; then
    echo "Error: chatId is required" >&2
    exit 1
  fi

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --body) body="$2"; shift 2 ;;
      --reply-to|--reply-to-message-id) reply_to="$2"; shift 2 ;;
      --body-content-type) body_content_type="$2"; shift 2 ;;
      --html) body_content_type="html"; shift ;;
      --importance) importance="$2"; shift 2 ;;
      --operation-id) operation_id="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  if [[ -z "$body" ]]; then
    echo "Error: --body is required" >&2
    exit 1
  fi

  local payload
  payload=$(jq -n \
    --arg body "$body" \
    --arg replyToMessageId "$reply_to" \
    --arg bodyContentType "$body_content_type" \
    --arg importance "$importance" \
    --arg clientOperationId "$operation_id" \
    '{
      body: $body
    }
    + (if ($replyToMessageId | length) > 0 then {replyToMessageId: $replyToMessageId} else {} end)
    + (if ($bodyContentType | length) > 0 then {bodyContentType: $bodyContentType} else {} end)
    + (if ($importance | length) > 0 then {importance: $importance} else {} end)
    + (if ($clientOperationId | length) > 0 then {clientOperationId: $clientOperationId} else {} end)')

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Replying in Teams chat ${chat_id} via ${BASE_URL}" >&2
  request_json POST "/api/v1/synatra/teams/chats/$(uri "$chat_id")/messages" "$payload" "true"
  print_or_fail "teams.reply"
}

post() {
  local chat_id="${1:-}"
  shift || true
  local body="" subject="" body_content_type="" importance="" operation_id=""

  if [[ -z "$chat_id" ]]; then
    echo "Error: chatId is required" >&2
    exit 1
  fi

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --body) body="$2"; shift 2 ;;
      --subject) subject="$2"; shift 2 ;;
      --body-content-type) body_content_type="$2"; shift 2 ;;
      --html) body_content_type="html"; shift ;;
      --importance) importance="$2"; shift 2 ;;
      --operation-id) operation_id="$2"; shift 2 ;;
      # A reply flag here would otherwise start a new thread by mistake.
      --reply-to*) echo "Error: post starts a new thread; use reply to answer a message" >&2; exit 1 ;;
      *) shift ;;
    esac
  done

  if [[ -z "$body" ]]; then
    echo "Error: --body is required" >&2
    exit 1
  fi

  local payload
  payload=$(jq -n \
    --arg body "$body" \
    --arg subject "$subject" \
    --arg bodyContentType "$body_content_type" \
    --arg importance "$importance" \
    --arg clientOperationId "$operation_id" \
    '{body: $body, subject: $subject, bodyContentType: $bodyContentType, importance: $importance, clientOperationId: $clientOperationId}
    | with_entries(select(.value != ""))')

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Posting in Teams channel ${chat_id} via ${BASE_URL}" >&2
  request_json POST "/api/v1/synatra/teams/channels/$(uri "$chat_id")/posts" "$payload" "true"
  print_or_fail "teams.channels.post"
}

# Reuse the signed-URL download flow used by synatra-email. Never send the
# Synatra/Microsoft bearer header to storage, or treat an HTTP error as a file.
attachment_read() {
  local action="$1" chat_id="${2:-}" message_id="${3:-}" attachment_id="${4:-}"
  [[ -n "$chat_id" && -n "$message_id" ]] || { echo "Error: chatId and local messageId are required" >&2; exit 1; }
  local path="/api/v1/synatra/teams/chats/$(uri "$chat_id")/messages/$(uri "$message_id")/attachments"
  if [[ "$action" != attachments ]]; then
    [[ -n "$attachment_id" ]] || { echo "Error: attachmentId is required" >&2; exit 1; }
    path+="/$(uri "$attachment_id")/download-url"
  fi
  request_json GET "$path"
  [[ "$action" == attachment-download ]] || { print_or_fail; return; }
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then print_or_fail; fi
  shift 4
  [[ "${1:-}" == --out && -n "${2:-}" && $# -eq 2 ]] || { echo "Error: --out <path> is required" >&2; exit 1; }
  local out="$2" expected temporary download_status
  [[ ! -e "$out" && ! -L "$out" ]] || { echo "Error: output already exists" >&2; exit 1; }
  expected=$(printf '%s' "$BODY" | jq -er '.data | select(.state == "download_ready") | .sizeBytes | select(type == "number" and . >= 0 and . <= 26214400)')
  temporary=$(mktemp "${out}.part.XXXXXX")
  # The URL is a short-lived bearer secret. Pass it via stdin, not argv or logs.
  if ! download_status=$(printf '%s' "$BODY" | jq -er '"url = " + (.data.downloadUrl | @json)' | \
    curl --config - --fail --silent --show-error --proto '=https' --max-redirs 0 \
      --max-time 120 --max-filesize "$((expected > 0 ? expected : 1))" --output "$temporary" --write-out '%{http_code}'); then
    rm -f -- "$temporary"
    echo "Error: download failed; resolve a fresh URL if the reference expired" >&2
    exit 1
  fi
  if [[ "$download_status" != 200 || $(wc -c < "$temporary" | tr -d '[:space:]') != "$expected" ]]; then
    rm -f -- "$temporary"
    echo "Error: incomplete download; no file saved" >&2
    exit 1
  fi
  # Atomic no-clobber publication; mktemp created the bytes privately.
  if ! ln -- "$temporary" "$out"; then rm -f -- "$temporary"; exit 1; fi
  rm -f -- "$temporary"
  jq -n --arg out "$out" --argjson sizeBytes "$expected" '{ok:true,state:"downloaded",out:$out,sizeBytes:$sizeBytes}'
}

case "${1:-}" in
  status)
    shift
    status "$@"
    ;;
  chats)
    shift
    list_chats "$@"
    ;;
  get)
    shift
    get_chat "$@"
    ;;
  messages)
    shift
    list_messages "$@"
    ;;
  attachments|attachment-url|attachment-download)
    attachment_read "$@"
    ;;
  reply)
    shift
    reply "$@"
    ;;
  post)
    shift
    post "$@"
    ;;
  *)
    echo "Error: Unknown command '${1:-}'" >&2
    usage >&2
    exit 1
    ;;
esac
