#!/bin/bash
#
# Synatra CMS CLI Helper
#
# Thin convenience wrapper around the canonical Convex CMS assistant HTTP API.
# Supports multi-workspace targeting via --env and keeps a raw request escape
# hatch for endpoints or fields that do not need first-class shell parsing.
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

eval "$(extract_env_flag "$@")"
resolve_synatra_env "$ENV_ARG"

usage() {
  cat << 'USAGE'
Synatra CMS CLI

Usage: synatra-cms.sh [--env <workspace>] <command> [options]

Raw request:
  request <METHOD> <cms-path> [--json <json> | --file <path>]
    cms-path may be "sites", "/sites", or "/api/v1/synatra/cms/sites".

Sites:
  sites-list
  site-get <siteId>
  site-update <siteId> [site fields...] [--json <json> | --file <path>]
  site-delete <siteId>
  site-set-homepage <siteId> --page-id <pageId>

Route areas:
  route-areas-list <siteId> [--include-archived]
  route-area-create <siteId> --name <name> [--slug <slug>] [--description <text>] [--show-in-navigation true|false] [--json <json> | --file <path>]
  route-area-update <siteId> <routeAreaId> [route-area fields...] [--json <json> | --file <path>]
  route-area-delete <siteId> <routeAreaId>

Pages:
  pages-list <siteId>
  page-get <siteId> <pageId>
  page-update <siteId> <pageId> [page fields...] [--clear-route-area] [--json <json> | --file <path>]

Assets:
  assets-list
  asset-create [--title <title>] [--json <json> | --file <path>]
  asset-upload-url <assetId> [--content-type <type>]
  asset-confirm-upload <assetId> [--content-type <type>] [--size <bytes>]

Blog:
  blog-import <siteId> (--json <json> | --file <path>)
  blog-settings-update <siteId> (--json <json> | --file <path>)

Page update fields:
  --title <text> --slug <slug> --parent-page-id <id> --route-area-id <id>
  --template-key <key> --is-landing-page true|false --description <text>
  --seo-title <text> --seo-description <text> --seo-image <value>
  --hide-from-nav true|false --nav-label-override <text>

V2 pages, documents and releases use the canonical CLI directly:
  "$SYNATRA_CLI" request --operation cms.pages.createV2 ...
  "$SYNATRA_CLI" workflow cms-release --site-id <siteId> --channel preview --confirm yes

Examples:
  synatra-cms.sh --env dev sites-list
  synatra-cms.sh route-area-create SITE-ID --name "Landing pages" --slug landing-pages
  synatra-cms.sh page-update SITE-ID PAGE-ID --route-area-id ROUTE-AREA-ID
  synatra-cms.sh page-update SITE-ID PAGE-ID --clear-route-area
  synatra-cms.sh request GET /sites/SITE-ID/route-areas
USAGE
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || "${1:-}" == "help" || -z "${1:-}" ]]; then
  usage
  exit 0
fi

if [[ -z "${API_KEY:-}" ]]; then
  echo "Error: No API key found for workspace '${SYNATRA_ENV}'." >&2
  echo "Set SYNATRA_API_KEY or configure ${SYNATRA_ASSISTANT_CONFIG_FILE}." >&2
  exit 1
fi

if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]] && ! command -v curl >/dev/null 2>&1; then
  echo "Error: curl is required" >&2
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "Error: jq is required" >&2
  exit 1
fi

CMS_URL="${BASE_URL%/}/api/v1/synatra/cms"
CURL_BASE=(-s -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json")
ENV_PREFIX=$(print_env_prefix)
HTTP_CODE=""
BODY=""

uri() {
  printf '%s' "$1" | jq -sRr @uri
}

cms_url() {
  local path="$1"
  if [[ "$path" == http://* || "$path" == https://* ]]; then
    printf '%s' "$path"
    return
  fi
  path="${path#/api/v1/synatra/cms}"
  path="${path#/}"
  printf '%s/%s' "$CMS_URL" "$path"
}

split_response() {
  local full_response="$1"
  HTTP_CODE=$(echo "$full_response" | tail -1)
  BODY=$(echo "$full_response" | sed '$d')
}

request_json() {
  local method="$1"
  local url="$2"
  local body="${3:-}"

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}${method} ${url}" >&2

  local response
  if [[ -n "$body" ]]; then
    response=$(synatra_curl "${CURL_BASE[@]}" -w "\n%{http_code}" -X "$method" -d "$body" "$url")
  else
    response=$(synatra_curl "${CURL_BASE[@]}" -w "\n%{http_code}" -X "$method" "$url")
  fi
  split_response "$response"
}

print_or_fail() {
  if [[ -n "$BODY" ]]; then
    echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
  fi
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    exit 1
  fi
}

ensure_http_success() {
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    print_or_fail
    exit 1
  fi
}

response_data() {
  echo "$BODY" | jq '.data // .'
}

require_arg() {
  local value="$1"
  local label="$2"
  if [[ -z "$value" ]]; then
    echo "Error: ${label} is required" >&2
    exit 1
  fi
}

read_json_file() {
  local path="$1"
  if [[ ! -f "$path" ]]; then
    echo "Error: JSON file not found: $path" >&2
    exit 1
  fi
  jq . "$path"
}

validate_json() {
  local value="$1"
  if ! printf '%s' "$value" | jq empty >/dev/null 2>&1; then
    echo "Error: invalid JSON" >&2
    exit 1
  fi
  printf '%s' "$value" | jq .
}

add_string_field() {
  local json="$1" key="$2" value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  else
    echo "$json" | jq --arg k "$key" --arg v "$value" '. + {($k): $v}'
  fi
}

add_bool_field() {
  local json="$1" key="$2" value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  elif [[ "$value" == "true" || "$value" == "false" ]]; then
    echo "$json" | jq --arg k "$key" --argjson v "$value" '. + {($k): $v}'
  else
    echo "Error: ${key} must be true or false" >&2
    exit 1
  fi
}

add_number_field() {
  local json="$1" key="$2" value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  elif [[ "$value" =~ ^-?[0-9]+([.][0-9]+)?$ ]]; then
    echo "$json" | jq --arg k "$key" --argjson v "$value" '. + {($k): $v}'
  else
    echo "Error: ${key} must be numeric" >&2
    exit 1
  fi
}

add_json_field() {
  local json="$1" key="$2" value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  else
    validate_json "$value" >/dev/null
    echo "$json" | jq --arg k "$key" --argjson v "$value" '. + {($k): $v}'
  fi
}

body_from_json_flags() {
  local json="" file=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --json) json="$2"; shift 2 ;;
      --file) file="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -n "$json" && -n "$file" ]]; then
    echo "Error: use either --json or --file, not both" >&2
    exit 1
  fi
  if [[ -n "$file" ]]; then
    read_json_file "$file"
  elif [[ -n "$json" ]]; then
    validate_json "$json"
  else
    echo "Error: --json or --file is required" >&2
    exit 1
  fi
}

extract_json_override() {
  JSON_OVERRIDE=""
  JSON_FILE_OVERRIDE=""
  REMAINING_ARGS=()
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --json) JSON_OVERRIDE="$2"; shift 2 ;;
      --file) JSON_FILE_OVERRIDE="$2"; shift 2 ;;
      *) REMAINING_ARGS+=("$1"); shift ;;
    esac
  done
  if [[ -n "$JSON_OVERRIDE" && -n "$JSON_FILE_OVERRIDE" ]]; then
    echo "Error: use either --json or --file, not both" >&2
    exit 1
  fi
}

restore_remaining_args() {
  if ((${#REMAINING_ARGS[@]} > 0)); then
    set -- "${REMAINING_ARGS[@]}"
  else
    set --
  fi
  printf 'set --'
  for arg in "$@"; do
    printf ' %q' "$arg"
  done
  printf '\n'
}

json_override_body() {
  if [[ -n "${JSON_FILE_OVERRIDE:-}" ]]; then
    read_json_file "$JSON_FILE_OVERRIDE"
    return 0
  fi
  if [[ -n "${JSON_OVERRIDE:-}" ]]; then
    validate_json "$JSON_OVERRIDE"
    return 0
  fi
  return 1
}

request_command() {
  local method="${1:-}" path="${2:-}"
  require_arg "$method" "method"
  require_arg "$path" "cms path"
  shift 2
  local body=""
  if [[ $# -gt 0 ]]; then
    body=$(body_from_json_flags "$@")
  fi
  request_json "$method" "$(cms_url "$path")" "$body"
  print_or_fail
}

site_update_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local name="" slug="" status="" seo_title="" seo_description="" seo_image="" brand_settings_json=""
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --slug) slug="$2"; shift 2 ;;
      --status) status="$2"; shift 2 ;;
      --seo-title) seo_title="$2"; shift 2 ;;
      --seo-description) seo_description="$2"; shift 2 ;;
      --seo-image) seo_image="$2"; shift 2 ;;
      --brand-settings-json) brand_settings_json="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local body="{}"
  body=$(add_string_field "$body" "name" "$name")
  body=$(add_string_field "$body" "slug" "$slug")
  body=$(add_string_field "$body" "status" "$status")
  body=$(add_string_field "$body" "seoTitle" "$seo_title")
  body=$(add_string_field "$body" "seoDescription" "$seo_description")
  body=$(add_string_field "$body" "seoImage" "$seo_image")
  body=$(add_json_field "$body" "brandSettings" "$brand_settings_json")
  echo "$body"
}

route_area_body() {
  local require_name="$1"
  shift
  extract_json_override "$@"
  if json_override_body; then return; fi
  local name="" slug="" description="" show_in_navigation="" nav_label_override="" display_order=""
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --slug) slug="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --show-in-navigation) show_in_navigation="$2"; shift 2 ;;
      --nav-label-override) nav_label_override="$2"; shift 2 ;;
      --display-order) display_order="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ "$require_name" == "true" ]]; then
    require_arg "$name" "--name"
  fi
  local body="{}"
  body=$(add_string_field "$body" "name" "$name")
  body=$(add_string_field "$body" "slug" "$slug")
  body=$(add_string_field "$body" "description" "$description")
  body=$(add_bool_field "$body" "showInNavigation" "$show_in_navigation")
  body=$(add_string_field "$body" "navLabelOverride" "$nav_label_override")
  body=$(add_number_field "$body" "displayOrder" "$display_order")
  echo "$body"
}

page_update_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local title="" slug="" parent_page_id="" route_area_id="" template_key="" is_landing_page=""
  local description="" seo_title="" seo_description="" seo_image="" hide_from_nav="" nav_label_override=""
  local clear_route_area="false"
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title) title="$2"; shift 2 ;;
      --slug) slug="$2"; shift 2 ;;
      --parent-page-id) parent_page_id="$2"; shift 2 ;;
      --route-area-id) route_area_id="$2"; shift 2 ;;
      --clear-route-area) clear_route_area="true"; shift ;;
      --template-key) template_key="$2"; shift 2 ;;
      --is-landing-page) is_landing_page="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --seo-title) seo_title="$2"; shift 2 ;;
      --seo-description) seo_description="$2"; shift 2 ;;
      --seo-image) seo_image="$2"; shift 2 ;;
      --hide-from-nav) hide_from_nav="$2"; shift 2 ;;
      --nav-label-override) nav_label_override="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ "$clear_route_area" == "true" && -n "$route_area_id" ]]; then
    echo "Error: use either --route-area-id or --clear-route-area, not both" >&2
    exit 1
  fi
  local body="{}"
  body=$(add_string_field "$body" "title" "$title")
  body=$(add_string_field "$body" "slug" "$slug")
  body=$(add_string_field "$body" "parentPageId" "$parent_page_id")
  body=$(add_string_field "$body" "routeAreaId" "$route_area_id")
  if [[ "$clear_route_area" == "true" ]]; then
    body=$(echo "$body" | jq '. + {routeAreaId: null}')
  fi
  body=$(add_string_field "$body" "templateKey" "$template_key")
  body=$(add_bool_field "$body" "isLandingPage" "$is_landing_page")
  body=$(add_string_field "$body" "description" "$description")
  body=$(add_string_field "$body" "seoTitle" "$seo_title")
  body=$(add_string_field "$body" "seoDescription" "$seo_description")
  body=$(add_string_field "$body" "seoImage" "$seo_image")
  body=$(add_bool_field "$body" "hideFromNav" "$hide_from_nav")
  body=$(add_string_field "$body" "navLabelOverride" "$nav_label_override")
  echo "$body"
}

asset_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local title="" alt_text="" filename="" content_type="" size=""
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title) title="$2"; shift 2 ;;
      --alt-text) alt_text="$2"; shift 2 ;;
      --filename) filename="$2"; shift 2 ;;
      --content-type) content_type="$2"; shift 2 ;;
      --size) size="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local body="{}"
  body=$(add_string_field "$body" "title" "$title")
  body=$(add_string_field "$body" "altText" "$alt_text")
  body=$(add_string_field "$body" "filename" "$filename")
  body=$(add_string_field "$body" "contentType" "$content_type")
  body=$(add_number_field "$body" "size" "$size")
  echo "$body"
}

single_field_body() {
  local key="$1" value="$2"
  require_arg "$value" "--${key}"
  jq -n --arg k "$key" --arg v "$value" '{($k): $v}'
}

content_type_body() {
  local content_type=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --content-type) content_type="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local body="{}"
  body=$(add_string_field "$body" "contentType" "$content_type")
  echo "$body"
}

confirm_upload_body() {
  local content_type="" size=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --content-type) content_type="$2"; shift 2 ;;
      --size) size="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local body="{}"
  body=$(add_string_field "$body" "contentType" "$content_type")
  body=$(add_number_field "$body" "size" "$size")
  echo "$body"
}

dispatch() {
  local command="$1"
  shift
  local url body site_id page_id route_area_id asset_id include_archived

  case "$command" in
    request) request_command "$@" ;;

    sites-list)
      request_json GET "$(cms_url sites)"
      print_or_fail
      ;;
    site-get)
      site_id="${1:-}"; require_arg "$site_id" "siteId"
      request_json GET "$(cms_url "sites/$(uri "$site_id")")"
      print_or_fail
      ;;
    site-update)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      body=$(site_update_body "$@")
      request_json PATCH "$(cms_url "sites/$(uri "$site_id")")" "$body"
      print_or_fail
      ;;
    site-delete)
      site_id="${1:-}"; require_arg "$site_id" "siteId"
      request_json DELETE "$(cms_url "sites/$(uri "$site_id")")"
      print_or_fail
      ;;
    site-set-homepage)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      page_id=""
      while [[ $# -gt 0 ]]; do
        case "$1" in
          --page-id) page_id="$2"; shift 2 ;;
          *) echo "Unknown option: $1" >&2; exit 1 ;;
        esac
      done
      body=$(single_field_body "pageId" "$page_id")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/homepage")" "$body"
      print_or_fail
      ;;

    route-areas-list)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      include_archived="false"
      while [[ $# -gt 0 ]]; do
        case "$1" in
          --include-archived) include_archived="true"; shift ;;
          *) echo "Unknown option: $1" >&2; exit 1 ;;
        esac
      done
      url="$(cms_url "sites/$(uri "$site_id")/route-areas")"
      [[ "$include_archived" == "true" ]] && url="${url}?includeArchived=true"
      request_json GET "$url"
      print_or_fail
      ;;
    route-area-create)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      body=$(route_area_body true "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/route-areas")" "$body"
      print_or_fail
      ;;
    route-area-update)
      site_id="${1:-}"; route_area_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$route_area_id" "routeAreaId"; shift 2
      body=$(route_area_body false "$@")
      request_json PATCH "$(cms_url "sites/$(uri "$site_id")/route-areas/$(uri "$route_area_id")")" "$body"
      print_or_fail
      ;;
    route-area-delete)
      site_id="${1:-}"; route_area_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$route_area_id" "routeAreaId"
      request_json DELETE "$(cms_url "sites/$(uri "$site_id")/route-areas/$(uri "$route_area_id")")"
      print_or_fail
      ;;

    pages-list)
      site_id="${1:-}"; require_arg "$site_id" "siteId"
      request_json GET "$(cms_url "sites/$(uri "$site_id")/pages")"
      print_or_fail
      ;;
    page-get)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"
      request_json GET "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")")"
      print_or_fail
      ;;
    page-update)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; shift 2
      body=$(page_update_body "$@")
      request_json PATCH "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")")" "$body"
      print_or_fail
      ;;
    assets-list)
      request_json GET "$(cms_url assets)"
      print_or_fail
      ;;
    asset-create)
      body=$(asset_body "$@")
      request_json POST "$(cms_url assets)" "$body"
      print_or_fail
      ;;
    asset-upload-url)
      asset_id="${1:-}"; require_arg "$asset_id" "assetId"; shift
      body=$(content_type_body "$@")
      request_json POST "$(cms_url "assets/$(uri "$asset_id")/upload-url")" "$body"
      print_or_fail
      ;;
    asset-confirm-upload)
      asset_id="${1:-}"; require_arg "$asset_id" "assetId"; shift
      body=$(confirm_upload_body "$@")
      request_json POST "$(cms_url "assets/$(uri "$asset_id")/confirm-upload")" "$body"
      print_or_fail
      ;;

    blog-import)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      body=$(body_from_json_flags "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/blog/import")" "$body"
      print_or_fail
      ;;
    blog-settings-update)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      body=$(body_from_json_flags "$@")
      request_json PATCH "$(cms_url "sites/$(uri "$site_id")/blog/settings")" "$body"
      print_or_fail
      ;;

    *)
      echo "Unknown command: $command" >&2
      echo "" >&2
      usage >&2
      exit 1
      ;;
  esac
}

dispatch "$@"
