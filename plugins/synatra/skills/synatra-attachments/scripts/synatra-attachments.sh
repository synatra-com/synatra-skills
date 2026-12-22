#!/bin/bash
#
# Synatra Attachments CLI Helper
#
# Supports generic attachment & native public file-share operations:
#   upload, list, download-url, link, unlink, delete (My uploads -> Bin)
#   shares, attachment-shares, share-create, share-update, share-revoke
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
Synatra Attachments CLI

Usage: synatra-attachments.sh [--env <workspace>] <command> [options]

Commands:
  list                            List attachments for My uploads (default) or a named entity
  upload                          Upload and confirm a file to My uploads (default) or a named entity
  download-url <attachmentId>     Get a signed download URL for an attachment
  link <attachmentId>             Link an existing attachment to an entity
  unlink <attachmentId>           Unlink attachment from an entity
  delete <attachmentId>           Move a My uploads file to your Bin (restorable in the web app for 30 days)
  shares                          List public file share links (sntr.uk)
  attachment-shares <attachmentId> List active public share links & eligibility for one file
  share-create <attachmentId>     Create a public share link (defaults to My uploads if no entity given)
  share-update <shareId>          Update a share's slug/expiry/HTML render or replace its target file
  share-revoke <shareId>          Revoke an active public share link immediately

Global Options:
  --env <env>                     Target workspace/credential profile (e.g., personal, spider-production, spider-staging, dev)

Common Entity Options:
  --entity-type <type>            Entity type (task, contact, company, deal, content_item, etc.). Omit with --entity-id on list/upload/share-create to use My uploads.
  --entity-id <id>                Entity ID (required when --entity-type is a workspace record)

list Options:
  --include-pending               Include pending uploads
  --limit <1-50>                  Page size when listing My uploads (default: 30)
  --cursor <cursor>               nextCursor from previous My uploads page
  --view <standard|expanded>      Optional view projection when listing My uploads

upload Options:
  --file <path>                   Local file path (required)
  --content-type <mime>           Override MIME type (default: inferred)
  --checksum <sha256>             Optional checksum

 download-url Options:
  --disposition <mode>            attachment|inline (default: attachment)

link Options:
  --relationship <mode>           primary|reference (default: reference)
  --order <number>                Optional display order

unlink Options:
  --hard-delete-if-orphan <bool>  true|false (default: false; true may permanently delete the stored file)

delete Options:
  --revoke-shares                 Also revoke the file's active public share links (without it a shared file is refused)

shares Options:
  --scope <scope>                 workspace|mine (default: workspace)
  --status <status>               active|revoked (default: active)
  --limit <1-50>                  Page size (default: 30)
  --cursor <cursor>               nextCursor from previous page
  --view <standard|expanded>      Optional view projection

share-create Options:
  --entity-type <type>            Optional entity type holding this attachment (omit with --entity-id to default to My uploads)
  --entity-id <id>                Optional entity ID (required when --entity-type is a workspace record)
  --slug <slug>                   Optional workspace-scoped slug (1-64 chars)
  --overwrite-existing-slug       Repoint an existing active slug in place, keeping its opaque URL
  --expires-at <epochMs>          Optional future expiry timestamp in Unix epoch ms
  --engagement <json>             Complete HTML feedback, response and consent settings
  --allow-html-render <bool>      true|false (opt in to sandboxed inline HTML rendering)

share-update Options:
  --slug <slug>                   Set slug (or pass --clear-slug to remove)
  --clear-slug                    Remove the workspace slug
  --expires-at <epochMs>          Set a new future expiry timestamp in Unix epoch ms
  --clear-expiry                  Remove expiry
  --engagement <json>             Complete HTML feedback, response and consent settings
  --allow-html-render <bool>      true|false
  --replace-attachment-id <id>    Repoint share to a new attachment (omit --replace-entity-* to default to My uploads)
  --replace-entity-type <type>    Optional entity type of replacement attachment
  --replace-entity-id <id>        Optional entity ID of replacement attachment
  --keep-replaced                 With --replace-attachment-id: keep the replaced file. By default it moves to your Bin when it is only in your My uploads

Examples:
  synatra-attachments.sh list
  synatra-attachments.sh list --entity-type task --entity-id TASK_UUID
  synatra-attachments.sh upload --file ./spec.pdf
  synatra-attachments.sh upload --entity-type task --entity-id TASK_UUID --file ./spec.pdf
  synatra-attachments.sh download-url att-123 --entity-type task --entity-id TASK_UUID
  synatra-attachments.sh link att-123 --entity-type deal --entity-id DEAL-42 --relationship reference
  synatra-attachments.sh unlink att-123 --entity-type task --entity-id TASK_UUID
  synatra-attachments.sh delete att-123
  synatra-attachments.sh shares --scope workspace --status active
  synatra-attachments.sh attachment-shares att-123
  synatra-attachments.sh share-create att-123 --slug launch-brief
  synatra-attachments.sh share-create att-123 --entity-type task --entity-id TASK_UUID --slug launch-brief
  synatra-attachments.sh share-update share-456 --replace-attachment-id att-789
  synatra-attachments.sh share-update share-456 --replace-attachment-id att-789 --replace-entity-type task --replace-entity-id TASK_UUID
  synatra-attachments.sh share-revoke share-456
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
  echo "Error: curl is required" >&2
  exit 1
fi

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

require_entity() {
  local entity_type="$1"
  local entity_id="$2"
  if [[ -z "$entity_type" ]]; then
    echo "Error: --entity-type is required" >&2
    exit 1
  fi
  if [[ -z "$entity_id" ]]; then
    echo "Error: --entity-id is required" >&2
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

command_list() {
  local entity_type=""
  local entity_id=""
  local include_pending="false"
  local limit=""
  local cursor=""
  local view=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --include-pending) include_pending="true"; shift ;;
      --limit) limit="$2"; shift 2 ;;
      --cursor) cursor="$2"; shift 2 ;;
      --view) view="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ -z "$entity_type" && -z "$entity_id" ]]; then
    local qs=""
    local sep="?"
    if [[ "$include_pending" == "true" ]]; then qs+="${sep}includePending=true"; sep="&"; fi
    if [[ -n "$limit" ]]; then qs+="${sep}limit=$(jq -rn --arg v "$limit" '$v|@uri')"; sep="&"; fi
    if [[ -n "$cursor" ]]; then qs+="${sep}cursor=$(jq -rn --arg v "$cursor" '$v|@uri')"; sep="&"; fi
    if [[ -n "$view" ]]; then qs+="${sep}view=$(jq -rn --arg v "$view" '$v|@uri')"; sep="&"; fi

    request_json "GET" "${BASE_URL}/api/v1/synatra/attachments/my-uploads${qs}" "" "attachments.my_uploads.list"
    if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
      echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
      exit 1
    fi

    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    return
  fi

  require_entity "$entity_type" "$entity_id"

  local url="${BASE_URL}/api/v1/synatra/attachments?entityType=${entity_type}&entityId=${entity_id}"
  if [[ "$include_pending" == "true" ]]; then
    url+="&includePending=true"
  fi

  request_json "GET" "$url" "" "attachments.${entity_type}.list"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_upload() {
  local entity_type=""
  local entity_id=""
  local file_path=""
  local content_type=""
  local checksum=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --file) file_path="$2"; shift 2 ;;
      --content-type) content_type="$2"; shift 2 ;;
      --checksum) checksum="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  local use_my_uploads="false"
  if [[ -z "$entity_type" && -z "$entity_id" ]]; then
    use_my_uploads="true"
  elif [[ "$entity_type" == "desktop_drop" && -z "$entity_id" ]]; then
    use_my_uploads="true"
  else
    require_entity "$entity_type" "$entity_id"
  fi
  if [[ -z "$file_path" ]]; then
    echo "Error: --file is required" >&2
    exit 1
  fi
  if [[ ! -f "$file_path" ]]; then
    echo "Error: file not found: $file_path" >&2
    exit 1
  fi

  local file_name
  file_name=$(basename "$file_path")
  local size_bytes
  size_bytes=$(wc -c < "$file_path" | tr -d ' ')

  if [[ -z "$content_type" ]]; then
    if command -v file >/dev/null 2>&1; then
      content_type=$(file --mime-type -b "$file_path")
    else
      content_type="application/octet-stream"
    fi
  fi

  # Check managed pages before creating any pending attachment. A generic
  # HTML attachment may be an existing site or code sample, so leave it alone.
  if [[ "$content_type" == text/html* || "$file_name" =~ \.[hH][tT][mM][lL]?$ ]] &&
      LC_ALL=C grep -Eiq 'synatra-config|data-synatra-submit|Synatra\.(submit|feedback)' "$file_path"; then
    bash "$(dirname "$RESOLVE_ENV_SH")/synatra-cli.sh" share validate "$file_path" --json >&2
  fi

  local payload
  if [[ "$use_my_uploads" == "true" ]]; then
    payload=$(jq -n \
      --arg fileName "$file_name" \
      --arg contentType "$content_type" \
      --argjson sizeBytes "$size_bytes" \
      --arg checksum "$checksum" \
      '{fileName:$fileName, contentType:$contentType, sizeBytes:$sizeBytes} + (if $checksum != "" then {checksumSha256:$checksum} else {} end)')

    echo "${ENV_PREFIX}Requesting My uploads upload URL..."
    request_json "POST" "${BASE_URL}/api/v1/synatra/attachments/my-uploads/upload-url" "$payload" \
      "attachments.my_uploads.create"
  else
    payload=$(jq -n \
      --arg entityType "$entity_type" \
      --arg entityId "$entity_id" \
      --arg fileName "$file_name" \
      --arg contentType "$content_type" \
      --argjson sizeBytes "$size_bytes" \
      --arg checksum "$checksum" \
      '{entityType:$entityType, entityId:$entityId, fileName:$fileName, contentType:$contentType, sizeBytes:$sizeBytes} + (if $checksum != "" then {checksumSha256:$checksum} else {} end)')

    echo "${ENV_PREFIX}Requesting upload URL..."
    request_json "POST" "${BASE_URL}/api/v1/synatra/attachments/upload-url" "$payload" \
      "attachments.${entity_type}.upload_url.create"
  fi

  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "upload" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  local attachment_id
  attachment_id=$(echo "$BODY" | jq -r '.data.attachmentId')
  local confirm_token
  confirm_token=$(echo "$BODY" | jq -r '.data.confirmToken')
  local upload_url
  upload_url=$(echo "$BODY" | jq -r '.data.upload.sasUrl')

  if [[ -z "$attachment_id" || "$attachment_id" == "null" || -z "$upload_url" || "$upload_url" == "null" ]]; then
    echo "Error: upload-url response missing required fields" >&2
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  local -a upload_headers
  upload_headers=()
  while IFS=$'\t' read -r key value; do
    [[ -z "$key" ]] && continue
    upload_headers+=("-H" "$key: $value")
  done < <(echo "$BODY" | jq -r '.data.upload.headers | to_entries[] | "\(.key)\t\(.value)"')

  echo "Uploading file bytes to SAS URL..."
  command -v curl >/dev/null 2>&1 || { echo "Error: curl is required for attachment uploads" >&2; exit 1; }
  local upload_status
  upload_status=$(curl -s -o /tmp/synatra-attachment-upload-response.$$ -w "%{http_code}" -X PUT "${upload_headers[@]}" --data-binary "@$file_path" "$upload_url")
  rm -f /tmp/synatra-attachment-upload-response.$$ || true

  if [[ "$upload_status" -lt 200 || "$upload_status" -ge 300 ]]; then
    echo "Error: blob upload failed with status $upload_status" >&2
    exit 1
  fi

  local confirm_payload
  if [[ "$use_my_uploads" == "true" ]]; then
    confirm_payload=$(jq -n \
      --arg attachmentId "$attachment_id" \
      --arg confirmToken "$confirm_token" \
      '{attachmentId:$attachmentId, confirmToken:$confirmToken}')

    echo "Confirming My uploads upload..."
    request_json "POST" "${BASE_URL}/api/v1/synatra/attachments/my-uploads/confirm" "$confirm_payload" \
      "attachments.my_uploads.confirm"
  else
    confirm_payload=$(jq -n \
      --arg entityType "$entity_type" \
      --arg entityId "$entity_id" \
      --arg confirmToken "$confirm_token" \
      '{entityType:$entityType, entityId:$entityId, confirmToken:$confirmToken}')

    echo "Confirming upload..."
    request_json "POST" "${BASE_URL}/api/v1/synatra/attachments/${attachment_id}/confirm" "$confirm_payload" \
      "attachments.${entity_type}.confirm"
  fi

  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "upload-confirm" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_download_url() {
  local attachment_id="$1"
  shift

  local entity_type=""
  local entity_id=""
  local disposition="attachment"

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --disposition) disposition="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  require_entity "$entity_type" "$entity_id"
  local payload
  payload=$(jq -n \
    --arg entityType "$entity_type" \
    --arg entityId "$entity_id" \
    --arg disposition "$disposition" \
    '{entityType:$entityType, entityId:$entityId, disposition:$disposition}')

  request_json "POST" "${BASE_URL}/api/v1/synatra/attachments/${attachment_id}/download-url" "$payload" \
    "attachments.${entity_type}.download_url.get"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_link() {
  local attachment_id="$1"
  shift

  local entity_type=""
  local entity_id=""
  local relationship=""
  local order=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --relationship) relationship="$2"; shift 2 ;;
      --order) order="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  require_entity "$entity_type" "$entity_id"
  local payload
  payload=$(jq -n \
    --arg entityType "$entity_type" \
    --arg entityId "$entity_id" \
    --arg relationship "$relationship" \
    --arg order "$order" \
    '{entityType:$entityType, entityId:$entityId} + (if $relationship != "" then {relationship:$relationship} else {} end) + (if $order != "" then {displayOrder:($order|tonumber)} else {} end)')

  request_json "POST" "${BASE_URL}/api/v1/synatra/attachments/${attachment_id}/link" "$payload" \
    "attachments.${entity_type}.link"
  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "link" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_unlink() {
  local attachment_id="$1"
  shift

  local entity_type=""
  local entity_id=""
  local hard_delete_if_orphan="false"

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --hard-delete-if-orphan) hard_delete_if_orphan="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  require_entity "$entity_type" "$entity_id"
  if [[ "$hard_delete_if_orphan" != "true" && "$hard_delete_if_orphan" != "false" ]]; then
    echo "Error: --hard-delete-if-orphan must be true or false" >&2
    exit 1
  fi
  local payload
  payload=$(jq -n \
    --arg entityType "$entity_type" \
    --arg entityId "$entity_id" \
    --arg hardDelete "$hard_delete_if_orphan" \
    '{entityType:$entityType, entityId:$entityId, hardDeleteIfOrphan: ($hardDelete == "true")}')

  request_json "DELETE" "${BASE_URL}/api/v1/synatra/attachments/${attachment_id}/link" "$payload" \
    "attachments.${entity_type}.unlink"
  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "unlink" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_shares() {
  local scope=""
  local status=""
  local limit=""
  local cursor=""
  local view=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --scope) scope="$2"; shift 2 ;;
      --status) status="$2"; shift 2 ;;
      --limit) limit="$2"; shift 2 ;;
      --cursor) cursor="$2"; shift 2 ;;
      --view) view="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  local qs=""
  local sep="?"
  if [[ -n "$scope" ]]; then qs+="${sep}scope=$(jq -rn --arg v "$scope" '$v|@uri')"; sep="&"; fi
  if [[ -n "$status" ]]; then qs+="${sep}status=$(jq -rn --arg v "$status" '$v|@uri')"; sep="&"; fi
  if [[ -n "$limit" ]]; then qs+="${sep}limit=$(jq -rn --arg v "$limit" '$v|@uri')"; sep="&"; fi
  if [[ -n "$cursor" ]]; then qs+="${sep}cursor=$(jq -rn --arg v "$cursor" '$v|@uri')"; sep="&"; fi
  if [[ -n "$view" ]]; then qs+="${sep}view=$(jq -rn --arg v "$view" '$v|@uri')"; sep="&"; fi

  request_json "GET" "${BASE_URL}/api/v1/synatra/file-shares${qs}" "" "file_shares.list"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_attachment_shares() {
  local attachment_id="$1"
  shift

  if [[ $# -gt 0 ]]; then
    echo "Unknown option: $1" >&2
    exit 1
  fi

  local encoded_id
  encoded_id=$(jq -rn --arg v "$attachment_id" '$v|@uri')
  request_json "GET" "${BASE_URL}/api/v1/synatra/file-shares/attachments/${encoded_id}" "" "file_shares.attachment.list"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_share_create() {
  local attachment_id="$1"
  shift

  local entity_type=""
  local entity_id=""
  local slug=""
  local overwrite_existing_slug="false"
  local expires_at=""
  local allow_html_render=""
  local engagement=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --slug) slug="$2"; shift 2 ;;
      --overwrite-existing-slug) overwrite_existing_slug="true"; shift ;;
      --expires-at) expires_at="$2"; shift 2 ;;
      --engagement) engagement="$2"; shift 2 ;;
      --allow-html-render) allow_html_render="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ -n "$entity_id" && -z "$entity_type" ]]; then
    echo "Error: --entity-type is required when --entity-id is provided" >&2
    exit 1
  fi
  if [[ -n "$entity_type" && "$entity_type" != "desktop_drop" && -z "$entity_id" ]]; then
    echo "Error: --entity-id is required for entity type '$entity_type'" >&2
    exit 1
  fi
  if [[ -n "$allow_html_render" && "$allow_html_render" != "true" && "$allow_html_render" != "false" ]]; then
    echo "Error: --allow-html-render must be true or false" >&2
    exit 1
  fi

  local payload
  payload=$(jq -n \
    --arg attachmentId "$attachment_id" \
    --arg entityType "$entity_type" \
    --arg entityId "$entity_id" \
    --arg slug "$slug" \
    --arg overwrite "$overwrite_existing_slug" \
    --arg expiresAt "$expires_at" \
    --arg engagement "$engagement" \
    --arg allowHtml "$allow_html_render" \
    '{attachmentId:$attachmentId}
      + (if $entityType != "" then {entityType:$entityType} else {} end)
      + (if $entityId != "" then {entityId:$entityId} else {} end)
      + (if $slug != "" then {slug:$slug} else {} end)
      + (if $overwrite == "true" then {overwriteExistingSlug:true} else {} end)
      + (if $expiresAt != "" then {expiresAt:($expiresAt|tonumber)} else {} end)
      + (if $engagement != "" then {engagement:($engagement|fromjson)} else {} end)
      + (if $allowHtml != "" then {allowHtmlRender:($allowHtml == "true")} else {} end)')

  request_json "POST" "${BASE_URL}/api/v1/synatra/file-shares" "$payload" "file_shares.create"
  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "share-create" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_delete() {
  local attachment_id="$1"
  shift

  local revoke_shares="false"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --revoke-shares) revoke_shares="true"; shift ;;
      --entity-type|--entity-id)
        echo "Error: delete removes a file from My uploads only. Use unlink for a file on a record." >&2
        exit 1
        ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  local payload
  payload=$(jq -n \
    --arg attachmentId "$attachment_id" \
    --arg revokeShares "$revoke_shares" \
    '{attachmentId:$attachmentId} + (if $revokeShares == "true" then {revokeShares:true} else {} end)')

  request_json "POST" "${BASE_URL}/api/v1/synatra/attachments/my-uploads/delete" "$payload" \
    "attachments.my_uploads.delete"
  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "delete" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_share_update() {
  local share_id="$1"
  shift

  local slug=""
  local clear_slug="false"
  local expires_at=""
  local clear_expiry="false"
  local allow_html_render=""
  local engagement=""
  local replace_attachment_id=""
  local replace_entity_type=""
  local replace_entity_id=""
  local keep_replaced="false"

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --slug) slug="$2"; shift 2 ;;
      --keep-replaced) keep_replaced="true"; shift ;;
      --clear-slug) clear_slug="true"; shift ;;
      --expires-at) expires_at="$2"; shift 2 ;;
      --clear-expiry) clear_expiry="true"; shift ;;
      --engagement) engagement="$2"; shift 2 ;;
      --allow-html-render) allow_html_render="$2"; shift 2 ;;
      --replace-attachment-id) replace_attachment_id="$2"; shift 2 ;;
      --replace-entity-type) replace_entity_type="$2"; shift 2 ;;
      --replace-entity-id) replace_entity_id="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ -n "$allow_html_render" && "$allow_html_render" != "true" && "$allow_html_render" != "false" ]]; then
    echo "Error: --allow-html-render must be true or false" >&2
    exit 1
  fi
  if [[ -n "$replace_entity_type" || -n "$replace_entity_id" ]]; then
    if [[ -z "$replace_attachment_id" ]]; then
      echo "Error: --replace-attachment-id is required when --replace-entity-type or --replace-entity-id is provided" >&2
      exit 1
    fi
    if [[ -n "$replace_entity_id" && -z "$replace_entity_type" ]]; then
      echo "Error: --replace-entity-type is required when --replace-entity-id is provided" >&2
      exit 1
    fi
    if [[ -n "$replace_entity_type" && "$replace_entity_type" != "desktop_drop" && -z "$replace_entity_id" ]]; then
      echo "Error: --replace-entity-id is required for entity type '$replace_entity_type'" >&2
      exit 1
    fi
  fi

  if [[ "$keep_replaced" == "true" && -z "$replace_attachment_id" ]]; then
    echo "Error: --keep-replaced needs --replace-attachment-id" >&2
    exit 1
  fi

  local payload
  payload=$(jq -n \
    --arg keepReplaced "$keep_replaced" \
    --arg slug "$slug" \
    --arg clearSlug "$clear_slug" \
    --arg expiresAt "$expires_at" \
    --arg clearExpiry "$clear_expiry" \
    --arg engagement "$engagement" \
    --arg allowHtml "$allow_html_render" \
    --arg replaceAttachmentId "$replace_attachment_id" \
    --arg replaceEntityType "$replace_entity_type" \
    --arg replaceEntityId "$replace_entity_id" \
    '{}
      + (if $clearSlug == "true" then {slug:null} elif $slug != "" then {slug:$slug} else {} end)
      + (if $clearExpiry == "true" then {expiresAt:null} elif $expiresAt != "" then {expiresAt:($expiresAt|tonumber)} else {} end)
      + (if $engagement != "" then {engagement:($engagement|fromjson)} else {} end)
      + (if $allowHtml != "" then {allowHtmlRender:($allowHtml == "true")} else {} end)
      + (if $replaceAttachmentId != "" then {
          replaceTarget: ({attachmentId:$replaceAttachmentId}
            + (if $replaceEntityType != "" then {entityType:$replaceEntityType} else {} end)
            + (if $replaceEntityId != "" then {entityId:$replaceEntityId} else {} end))
        } else {} end)
      + (if $keepReplaced == "true" then {removeReplaced:false} else {} end)')

  if [[ "$payload" == "{}" ]]; then
    echo "Error: provide at least one update flag (--slug, --clear-slug, --expires-at, --clear-expiry, --allow-html-render, --engagement, or --replace-*)" >&2
    exit 1
  fi

  local encoded_id
  encoded_id=$(jq -rn --arg v "$share_id" '$v|@uri')
  request_json "PATCH" "${BASE_URL}/api/v1/synatra/file-shares/${encoded_id}" "$payload" "file_shares.update"
  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "share-update" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

command_share_revoke() {
  local share_id="$1"
  shift

  if [[ $# -gt 0 ]]; then
    echo "Unknown option: $1" >&2
    exit 1
  fi

  local encoded_id
  encoded_id=$(jq -rn --arg v "$share_id" '$v|@uri')
  request_json "DELETE" "${BASE_URL}/api/v1/synatra/file-shares/${encoded_id}" "" "file_shares.revoke"
  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "share-revoke" "$BODY"
    return
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
    exit 1
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
}

CMD="$1"
shift || true

case "$CMD" in
  list)
    command_list "$@"
    ;;
  upload)
    command_upload "$@"
    ;;
  download-url)
    if [[ $# -lt 1 ]]; then
      echo "Error: attachmentId is required" >&2
      exit 1
    fi
    command_download_url "$@"
    ;;
  link)
    if [[ $# -lt 1 ]]; then
      echo "Error: attachmentId is required" >&2
      exit 1
    fi
    command_link "$@"
    ;;
  unlink)
    if [[ $# -lt 1 ]]; then
      echo "Error: attachmentId is required" >&2
      exit 1
    fi
    command_unlink "$@"
    ;;
  delete)
    if [[ $# -lt 1 ]]; then
      echo "Error: attachmentId is required" >&2
      exit 1
    fi
    command_delete "$@"
    ;;
  shares)
    command_shares "$@"
    ;;
  attachment-shares)
    if [[ $# -lt 1 ]]; then
      echo "Error: attachmentId is required" >&2
      exit 1
    fi
    command_attachment_shares "$@"
    ;;
  share-create)
    if [[ $# -lt 1 ]]; then
      echo "Error: attachmentId is required" >&2
      exit 1
    fi
    command_share_create "$@"
    ;;
  share-update)
    if [[ $# -lt 1 ]]; then
      echo "Error: shareId is required" >&2
      exit 1
    fi
    command_share_update "$@"
    ;;
  share-revoke)
    if [[ $# -lt 1 ]]; then
      echo "Error: shareId is required" >&2
      exit 1
    fi
    command_share_revoke "$@"
    ;;
  *)
    echo "Error: unknown command '$CMD'" >&2
    usage
    exit 1
    ;;
esac
