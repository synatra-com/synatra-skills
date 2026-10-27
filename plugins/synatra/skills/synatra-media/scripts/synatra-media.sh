#!/bin/bash
#
# Synatra Media CLI Helper (Studio → Media)
#
# Commands: upload, list, get, update, delete.
# `upload` runs the whole lifecycle: media.create → media.uploadUrl → PUT the
# bytes → media.confirmUpload, and prints the public link.
#
# Write calls send X-Run-Id and log approval challenges for webhook correlation.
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
Synatra Media CLI (Studio → Media)

Usage: synatra-media.sh [--env <workspace>] [--confirm yes] <command> [options]

Commands:
  upload --file <path>            Upload a file and print its public link
  list                            List media library files, newest first
  get <assetId>                   Show one file and its public link
  update <assetId>                Change title, alt text, description or tags
  delete <assetId>                Delete a file (its public link stops working)

upload Options:
  --file <path>                   Local file (PNG, JPEG, GIF, WebP, PDF: 25 MB max; MP4, WebM: 200 MB max)
  --content-type <mime>           Override the detected MIME type
  --title <text>                  Display title (default: file name)
  --alt <text>                    Alt text for emails and web pages
  --description <text>            Optional description

list Options:
  --type <image|video|document>   Only this kind of file
  --search <text>                 Match title, file name, alt text or tags
  --limit <1-100>                 Items per page (default 50)
  --cursor <cursor>               nextCursor from the previous page

update Options:
  --title <text>  --alt <text>  --description <text>

Examples:
  synatra-media.sh --confirm yes upload --file ./fly-icon.png --alt "Cluster fly icon"
  synatra-media.sh list --type image --search fly
  synatra-media.sh get media_0b1c...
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
if ! command -v curl >/dev/null 2>&1; then
  echo "Error: curl is required" >&2
  exit 1
fi

MEDIA_URL="${BASE_URL}/api/v1/synatra/media"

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
  printf '{"timestamp":"%s","runId":"%s","challengeId":"%s","action":"%s","environment":"%s","pid":%d,"ppid":%d}\n' \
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

record_approval() {
  local action="$1"
  local body="$2"
  local challenge_id
  challenge_id=$(echo "$body" | jq -r '.challengeId // .error.details.challengeId // empty' 2>/dev/null || true)
  mkdir -p "$(dirname "$WRITE_RUNS_LOG")"
  printf '{"timestamp":"%s","runId":"%s","challengeId":"%s","action":"%s","environment":"%s","pid":%d,"ppid":%d}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$RUN_ID" "${challenge_id:-}" "$action" "$SYNATRA_ENV" "$$" "${PPID:-0}" \
    >> "$WRITE_RUNS_LOG"
  echo "Approval required."
  echo "Run ID: $RUN_ID"
  [[ -n "${challenge_id:-}" ]] && echo "Challenge ID: $challenge_id"
  echo "$body" | jq . 2>/dev/null || echo "$body"
}

is_approval_response() {
  local code="$1"
  local body="$2"
  [[ ("$code" == "402" || "$code" == "403") ]] && echo "$body" | grep -q '"APPROVAL_REQUIRED"' 2>/dev/null
}

# Prints the body and exits on a non-2xx response; returns 1 on an approval challenge.
require_success() {
  local action="$1"
  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "$action" "$BODY"
    return 1
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi
}

request_json() {
  local method="$1"
  local url="$2"
  local body="${3:-}"
  local operation_key="${4:-}"
  local -a operation_header=()
  [[ -n "$operation_key" ]] && operation_header=(-H "X-Synatra-Operation-Key: $operation_key")

  local response
  if [[ -n "$body" ]]; then
    response=$(synatra_curl "${CURL_BASE[@]}" "${operation_header[@]}" -H "X-Run-Id: $RUN_ID" -w "\n%{http_code}" -X "$method" -d "$body" "$url")
  else
    response=$(synatra_curl "${CURL_BASE[@]}" "${operation_header[@]}" -H "X-Run-Id: $RUN_ID" -w "\n%{http_code}" -X "$method" "$url")
  fi

  split_response "$response"
}

detect_mime() {
  local file_path="$1"
  # Portable lowercase: macOS ships Bash 3.2, which has no ${var,,}.
  local lower_path
  lower_path=$(printf '%s' "$file_path" | tr '[:upper:]' '[:lower:]')
  case "$lower_path" in
    *.png) echo "image/png" ;;
    *.jpg|*.jpeg) echo "image/jpeg" ;;
    *.gif) echo "image/gif" ;;
    *.webp) echo "image/webp" ;;
    *.pdf) echo "application/pdf" ;;
    *.mp4) echo "video/mp4" ;;
    *.webm) echo "video/webm" ;;
    *)
      if command -v file >/dev/null 2>&1; then file --mime-type -b "$file_path"; else echo "application/octet-stream"; fi
      ;;
  esac
}

command_upload() {
  local file_path="" content_type="" title="" alt="" description=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --file) file_path="$2"; shift 2 ;;
      --content-type) content_type="$2"; shift 2 ;;
      --title) title="$2"; shift 2 ;;
      --alt) alt="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -z "$file_path" || ! -f "$file_path" ]]; then
    echo "Error: --file must name an existing file" >&2
    exit 1
  fi

  local file_name size_bytes
  file_name=$(basename "$file_path")
  size_bytes=$(wc -c < "$file_path" | tr -d ' ')
  [[ -z "$content_type" ]] && content_type=$(detect_mime "$file_path")

  local payload
  payload=$(jq -n \
    --arg fileName "$file_name" --arg mimeType "$content_type" --argjson size "$size_bytes" \
    --arg title "$title" --arg altText "$alt" --arg description "$description" \
    '{fileName:$fileName, mimeType:$mimeType, size:$size}
      + (if $title != "" then {title:$title} else {} end)
      + (if $altText != "" then {altText:$altText} else {} end)
      + (if $description != "" then {description:$description} else {} end)')

  echo "${ENV_PREFIX}Creating media item for ${file_name} (${size_bytes} bytes, ${content_type})..." >&2
  request_json "POST" "$MEDIA_URL" "$payload" "media.create"
  require_success "media-create" || return 0
  local asset_id
  asset_id=$(echo "$BODY" | jq -r '.data.item.id // empty')
  if [[ -z "$asset_id" ]]; then
    echo "Error: media.create returned no item id" >&2
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  request_json "POST" "${MEDIA_URL}/upload-url" "$(jq -n --arg assetId "$asset_id" '{assetId:$assetId}')" "media.uploadUrl"
  require_success "media-upload-url" || return 0
  local upload_url
  upload_url=$(echo "$BODY" | jq -r '.data.uploadUrl // empty')
  local -a upload_headers=()
  while IFS=$'\t' read -r key value; do
    [[ -z "$key" ]] && continue
    upload_headers+=("-H" "$key: $value")
  done < <(echo "$BODY" | jq -r '.data.uploadHeaders | to_entries[] | "\(.key)\t\(.value)"')

  echo "Uploading file bytes..." >&2
  local upload_status
  upload_status=$(curl -s -o /dev/null -w "%{http_code}" -X PUT "${upload_headers[@]}" --data-binary "@$file_path" "$upload_url")
  if [[ "$upload_status" -lt 200 || "$upload_status" -ge 300 ]]; then
    echo "Error: file upload failed with status $upload_status. Media item ${asset_id} is still uploading; retry with a new upload." >&2
    exit 1
  fi

  echo "Confirming upload..." >&2
  request_json "POST" "${MEDIA_URL}/confirm" "$(jq -n --arg assetId "$asset_id" '{assetId:$assetId}')" "media.confirmUpload"
  require_success "media-confirm" || return 0
  echo "$BODY" | jq '.data.item'
}

command_list() {
  local query=()
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --type) query+=("type=$(jq -rn --arg v "$2" '$v|@uri')"); shift 2 ;;
      --search) query+=("search=$(jq -rn --arg v "$2" '$v|@uri')"); shift 2 ;;
      --limit) query+=("limit=$2"); shift 2 ;;
      --cursor) query+=("cursor=$(jq -rn --arg v "$2" '$v|@uri')"); shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local url="$MEDIA_URL"
  if [[ ${#query[@]} -gt 0 ]]; then
    url+="?$(IFS='&'; echo "${query[*]}")"
  fi
  request_json "GET" "$url" "" "media.list"
  require_success "media-list" || return 0
  echo "$BODY" | jq '.data'
}

require_asset_id() {
  if [[ -z "${1:-}" || "${1:-}" == --* ]]; then
    echo "Error: an assetId is required" >&2
    exit 1
  fi
}

command_get() {
  require_asset_id "${1:-}"
  request_json "GET" "${MEDIA_URL}/$(jq -rn --arg v "$1" '$v|@uri')" "" "media.get"
  require_success "media-get" || return 0
  echo "$BODY" | jq '.data'
}

command_update() {
  require_asset_id "${1:-}"
  local asset_id="$1"; shift
  local payload='{}'
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title) payload=$(echo "$payload" | jq --arg v "$2" '. + {title:$v}'); shift 2 ;;
      --alt) payload=$(echo "$payload" | jq --arg v "$2" '. + {altText:$v}'); shift 2 ;;
      --description) payload=$(echo "$payload" | jq --arg v "$2" '. + {description:$v}'); shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  request_json "PATCH" "${MEDIA_URL}/$(jq -rn --arg v "$asset_id" '$v|@uri')" "$payload" "media.update"
  require_success "media-update" || return 0
  echo "$BODY" | jq '.data'
}

command_delete() {
  require_asset_id "${1:-}"
  request_json "DELETE" "${MEDIA_URL}/$(jq -rn --arg v "$1" '$v|@uri')" "" "media.delete"
  require_success "media-delete" || return 0
  echo "Deleted media item $1. Its public link no longer works."
}

COMMAND="${1:-}"
shift || true
case "$COMMAND" in
  upload) command_upload "$@" ;;
  list) command_list "$@" ;;
  get) command_get "$@" ;;
  update) command_update "$@" ;;
  delete) command_delete "$@" ;;
  *) echo "Unknown command: $COMMAND" >&2; usage; exit 1 ;;
esac
