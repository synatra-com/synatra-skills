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
  site-create --name <name> [--slug <slug>] [--default-template-key <key>] [--json <json> | --file <path>]
  site-update <siteId> [site fields...] [--json <json> | --file <path>]
  site-delete <siteId>
  site-publish <siteId> --channel <preview|production> [--confirm production]
  site-apply-content <siteId> (--manifest-file <path> | --json <json> | --file <path>) [--wipe-existing]
  site-set-homepage <siteId> --page-id <pageId>

Route areas:
  route-areas-list <siteId> [--include-archived]
  route-area-create <siteId> --name <name> [--slug <slug>] [--description <text>] [--show-in-navigation true|false] [--json <json> | --file <path>]
  route-area-update <siteId> <routeAreaId> [route-area fields...] [--json <json> | --file <path>]
  route-area-delete <siteId> <routeAreaId>

Pages:
  pages-list <siteId>
  page-get <siteId> <pageId>
  page-create <siteId> [page fields...] [--json <json> | --file <path>]
  page-update <siteId> <pageId> [page fields...] [--clear-route-area] [--json <json> | --file <path>]
  page-delete <siteId> <pageId>

Blocks:
  blocks-list <siteId> <pageId>
  block-create <siteId> <pageId> (--type <type> [--data-json <json>] | --json <json> | --file <path>)
  block-update <siteId> <pageId> <blockId> [--type <type>] [--data-json <json>] [--json <json> | --file <path>]
  block-delete <siteId> <pageId> <blockId>
  blocks-reorder <siteId> <pageId> (--orderings-json <json> | --file <path>)
  block-move <siteId> <pageId> <blockId> [--section-id <sectionId> | --detach-section] [--display-order <n>] [--json <json> | --file <path>]

Sections:
  sections-list <siteId> <pageId>
  section-create <siteId> <pageId> [--layout-json <json>] [--insert-at-order <n>] [--json <json> | --file <path>]
  section-update <siteId> <pageId> <sectionId> (--layout-json <json> | --json <json> | --file <path>)
  section-delete <siteId> <pageId> <sectionId>
  sections-reorder <siteId> <pageId> (--orderings-json <json> | --file <path>)

Templates:
  templates-list
  template-get <templateId>
  template-create (--json <json> | --file <path>)
  template-update <templateId> (--json <json> | --file <path>)
  template-delete <templateId>
  template-apply <templateId> (--json <json> | --file <path>)

Themes:
  themes-list
  theme-get <themeId>
  theme-create (--json <json> | --file <path>)
  theme-update <themeId> (--json <json> | --file <path>)
  theme-delete <themeId>
  theme-package-upload-url <themeId> [--content-type <type>]
  theme-package-confirm <themeId> --blob-path <path>

Assets:
  assets-list
  asset-create [--title <title>] [--json <json> | --file <path>]
  asset-upload-url <assetId> [--content-type <type>]
  asset-confirm-upload <assetId> [--content-type <type>] [--size <bytes>]

Blog:
  blog-import <siteId> (--json <json> | --file <path>)
  blog-settings-update <siteId> (--json <json> | --file <path>)

Common page fields:
  --title <text> --slug <slug> --parent-page-id <id> --route-area-id <id>
  --template-key <key> --is-landing-page true|false --description <text>
  --seo-title <text> --seo-description <text> --seo-image <value>
  --hide-from-nav true|false --nav-label-override <text> --status <value>

Examples:
  synatra-cms.sh --env dev sites-list
  synatra-cms.sh route-area-create SITE-ID --name "Landing pages" --slug landing-pages
  synatra-cms.sh page-create SITE-ID --title "Iron Maiden" --slug iron-maiden --route-area-id ROUTE-AREA-ID --is-landing-page true --status published
  synatra-cms.sh page-update SITE-ID PAGE-ID --clear-route-area
  synatra-cms.sh site-publish SITE-ID --channel preview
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

if ! command -v curl >/dev/null 2>&1; then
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
    response=$(curl "${CURL_BASE[@]}" -w "\n%{http_code}" -X "$method" -d "$body" "$url")
  else
    response=$(curl "${CURL_BASE[@]}" -w "\n%{http_code}" -X "$method" "$url")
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

site_create_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local name="" slug="" default_template_key=""
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --slug) slug="$2"; shift 2 ;;
      --default-template-key) default_template_key="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  require_arg "$name" "--name"
  local body="{}"
  body=$(add_string_field "$body" "name" "$name")
  body=$(add_string_field "$body" "slug" "$slug")
  body=$(add_string_field "$body" "defaultTemplateKey" "$default_template_key")
  echo "$body"
}

site_update_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local name="" slug="" status="" default_template_key="" seo_title="" seo_description="" seo_image="" theme_id=""
  local brand_settings_json="" theme_settings_json=""
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --slug) slug="$2"; shift 2 ;;
      --status) status="$2"; shift 2 ;;
      --default-template-key) default_template_key="$2"; shift 2 ;;
      --seo-title) seo_title="$2"; shift 2 ;;
      --seo-description) seo_description="$2"; shift 2 ;;
      --seo-image) seo_image="$2"; shift 2 ;;
      --theme-id) theme_id="$2"; shift 2 ;;
      --brand-settings-json) brand_settings_json="$2"; shift 2 ;;
      --theme-settings-json) theme_settings_json="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local body="{}"
  body=$(add_string_field "$body" "name" "$name")
  body=$(add_string_field "$body" "slug" "$slug")
  body=$(add_string_field "$body" "status" "$status")
  body=$(add_string_field "$body" "defaultTemplateKey" "$default_template_key")
  body=$(add_string_field "$body" "seoTitle" "$seo_title")
  body=$(add_string_field "$body" "seoDescription" "$seo_description")
  body=$(add_string_field "$body" "seoImage" "$seo_image")
  body=$(add_string_field "$body" "themeId" "$theme_id")
  body=$(add_json_field "$body" "brandSettings" "$brand_settings_json")
  body=$(add_json_field "$body" "themeSettings" "$theme_settings_json")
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

page_body() {
  local mode="$1"
  shift
  extract_json_override "$@"
  if json_override_body; then return; fi
  local title="" slug="" parent_page_id="" route_area_id="" template_key="" is_landing_page=""
  local description="" seo_title="" seo_description="" seo_image="" hide_from_nav="" nav_label_override="" status=""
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
      --status) status="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ "$clear_route_area" == "true" && -n "$route_area_id" ]]; then
    echo "Error: use either --route-area-id or --clear-route-area, not both" >&2
    exit 1
  fi
  if [[ "$mode" == "create" && "$clear_route_area" == "true" ]]; then
    echo "Error: --clear-route-area is only valid for page-update" >&2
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
  body=$(add_string_field "$body" "status" "$status")
  echo "$body"
}

block_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local type="" data_json="" section_id="" display_order=""
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --type) type="$2"; shift 2 ;;
      --data-json) data_json="$2"; shift 2 ;;
      --section-id) section_id="$2"; shift 2 ;;
      --display-order) display_order="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local body="{}"
  body=$(add_string_field "$body" "type" "$type")
  body=$(add_json_field "$body" "data" "$data_json")
  body=$(add_string_field "$body" "sectionId" "$section_id")
  body=$(add_number_field "$body" "displayOrder" "$display_order")
  echo "$body"
}

section_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local layout_json="" insert_at_order=""
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --layout-json) layout_json="$2"; shift 2 ;;
      --insert-at-order) insert_at_order="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local body="{}"
  body=$(add_json_field "$body" "layout" "$layout_json")
  body=$(add_number_field "$body" "insertAtOrder" "$insert_at_order")
  echo "$body"
}

reorder_body() {
  local orderings_json="" file=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --orderings-json) orderings_json="$2"; shift 2 ;;
      --file) file="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -n "$file" ]]; then
    read_json_file "$file"
  elif [[ -n "$orderings_json" ]]; then
    validate_json "$orderings_json" | jq '{orderings: .}'
  else
    echo "Error: --orderings-json or --file is required" >&2
    exit 1
  fi
}

move_body() {
  extract_json_override "$@"
  if json_override_body; then return; fi
  local section_id="" display_order="" detach_section="false"
  eval "$(restore_remaining_args)"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --section-id) section_id="$2"; shift 2 ;;
      --detach-section) detach_section="true"; shift ;;
      --display-order) display_order="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ "$detach_section" == "true" && -n "$section_id" ]]; then
    echo "Error: use either --section-id or --detach-section, not both" >&2
    exit 1
  fi
  local body="{}"
  body=$(add_string_field "$body" "sectionId" "$section_id")
  if [[ "$detach_section" == "true" ]]; then
    body=$(echo "$body" | jq '. + {sectionId: null}')
  fi
  body=$(add_number_field "$body" "displayOrder" "$display_order")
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

apply_content_body() {
  local manifest_file="" wipe_existing="" json="" file=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --manifest-file) manifest_file="$2"; shift 2 ;;
      --wipe-existing) wipe_existing="true"; shift ;;
      --json) json="$2"; shift 2 ;;
      --file) file="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -n "$json" || -n "$file" ]]; then
    if [[ -n "$json" ]]; then
      body_from_json_flags --json "$json"
    else
      body_from_json_flags --file "$file"
    fi
    return
  fi
  require_arg "$manifest_file" "--manifest-file"
  local manifest
  manifest=$(read_json_file "$manifest_file")
  jq -n --argjson manifest "$manifest" --argjson wipeExisting "${wipe_existing:-false}" \
    '{manifest: $manifest, wipeExisting: $wipeExisting}'
}

dispatch() {
  local command="$1"
  shift
  local url body site_id page_id route_area_id block_id section_id template_id theme_id asset_id channel confirm include_archived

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
    site-create)
      body=$(site_create_body "$@")
      request_json POST "$(cms_url sites)" "$body"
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
    site-publish)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      channel=""; confirm=""
      while [[ $# -gt 0 ]]; do
        case "$1" in
          --channel) channel="$2"; shift 2 ;;
          --confirm) confirm="$2"; shift 2 ;;
          *) echo "Unknown option: $1" >&2; exit 1 ;;
        esac
      done
      require_arg "$channel" "--channel"
      if [[ "$channel" != "preview" && "$channel" != "production" ]]; then
        echo "Error: --channel must be preview or production" >&2
        exit 1
      fi
      if [[ "$channel" == "production" && "$confirm" != "production" ]]; then
        echo "Error: production publish requires --confirm production" >&2
        exit 1
      fi
      body=$(jq -n --arg channel "$channel" '{channel: $channel}')
      request_json POST "$(cms_url "sites/$(uri "$site_id")/publish")" "$body"
      print_or_fail
      ;;
    site-apply-content)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      body=$(apply_content_body "$@")
      request_json PUT "$(cms_url "sites/$(uri "$site_id")/content")" "$body"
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
    page-create)
      site_id="${1:-}"; require_arg "$site_id" "siteId"; shift
      body=$(page_body create "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/pages")" "$body"
      print_or_fail
      ;;
    page-update)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; shift 2
      body=$(page_body update "$@")
      request_json PATCH "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")")" "$body"
      print_or_fail
      ;;
    page-delete)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"
      request_json DELETE "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")")"
      print_or_fail
      ;;

    blocks-list)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"
      request_json GET "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/blocks")"
      print_or_fail
      ;;
    block-create)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; shift 2
      body=$(block_body "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/blocks")" "$body"
      print_or_fail
      ;;
    block-update)
      site_id="${1:-}"; page_id="${2:-}"; block_id="${3:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; require_arg "$block_id" "blockId"; shift 3
      body=$(block_body "$@")
      request_json PATCH "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/blocks/$(uri "$block_id")")" "$body"
      print_or_fail
      ;;
    block-delete)
      site_id="${1:-}"; page_id="${2:-}"; block_id="${3:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; require_arg "$block_id" "blockId"
      request_json DELETE "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/blocks/$(uri "$block_id")")"
      print_or_fail
      ;;
    blocks-reorder)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; shift 2
      body=$(reorder_body "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/blocks:reorder")" "$body"
      print_or_fail
      ;;
    block-move)
      site_id="${1:-}"; page_id="${2:-}"; block_id="${3:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; require_arg "$block_id" "blockId"; shift 3
      body=$(move_body "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/blocks/$(uri "$block_id")/move")" "$body"
      print_or_fail
      ;;

    sections-list)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"
      request_json GET "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/sections")"
      print_or_fail
      ;;
    section-create)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; shift 2
      body=$(section_body "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/sections")" "$body"
      print_or_fail
      ;;
    section-update)
      site_id="${1:-}"; page_id="${2:-}"; section_id="${3:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; require_arg "$section_id" "sectionId"; shift 3
      body=$(section_body "$@")
      if [[ "$(echo "$body" | jq -r 'has("layout")')" != "true" ]]; then
        echo "Error: section-update requires --layout-json, --json with layout, or --file with layout" >&2
        exit 1
      fi
      request_json PATCH "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/sections/$(uri "$section_id")")" "$body"
      print_or_fail
      ;;
    section-delete)
      site_id="${1:-}"; page_id="${2:-}"; section_id="${3:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; require_arg "$section_id" "sectionId"
      request_json DELETE "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/sections/$(uri "$section_id")")"
      print_or_fail
      ;;
    sections-reorder)
      site_id="${1:-}"; page_id="${2:-}"
      require_arg "$site_id" "siteId"; require_arg "$page_id" "pageId"; shift 2
      body=$(reorder_body "$@")
      request_json POST "$(cms_url "sites/$(uri "$site_id")/pages/$(uri "$page_id")/sections:reorder")" "$body"
      print_or_fail
      ;;

    templates-list)
      request_json GET "$(cms_url templates)"
      print_or_fail
      ;;
    template-get)
      template_id="${1:-}"; require_arg "$template_id" "templateId"
      request_json GET "$(cms_url "templates/$(uri "$template_id")")"
      print_or_fail
      ;;
    template-create)
      body=$(body_from_json_flags "$@")
      request_json POST "$(cms_url templates)" "$body"
      print_or_fail
      ;;
    template-update)
      template_id="${1:-}"; require_arg "$template_id" "templateId"; shift
      body=$(body_from_json_flags "$@")
      request_json PATCH "$(cms_url "templates/$(uri "$template_id")")" "$body"
      print_or_fail
      ;;
    template-delete)
      template_id="${1:-}"; require_arg "$template_id" "templateId"
      request_json DELETE "$(cms_url "templates/$(uri "$template_id")")"
      print_or_fail
      ;;
    template-apply)
      template_id="${1:-}"; require_arg "$template_id" "templateId"; shift
      body=$(body_from_json_flags "$@")
      request_json POST "$(cms_url "templates/$(uri "$template_id")/apply")" "$body"
      print_or_fail
      ;;

    themes-list)
      request_json GET "$(cms_url themes)"
      print_or_fail
      ;;
    theme-get)
      theme_id="${1:-}"; require_arg "$theme_id" "themeId"
      request_json GET "$(cms_url "themes/$(uri "$theme_id")")"
      print_or_fail
      ;;
    theme-create)
      body=$(body_from_json_flags "$@")
      request_json POST "$(cms_url themes)" "$body"
      print_or_fail
      ;;
    theme-update)
      theme_id="${1:-}"; require_arg "$theme_id" "themeId"; shift
      body=$(body_from_json_flags "$@")
      request_json PATCH "$(cms_url "themes/$(uri "$theme_id")")" "$body"
      print_or_fail
      ;;
    theme-delete)
      theme_id="${1:-}"; require_arg "$theme_id" "themeId"
      request_json DELETE "$(cms_url "themes/$(uri "$theme_id")")"
      print_or_fail
      ;;
    theme-package-upload-url)
      theme_id="${1:-}"; require_arg "$theme_id" "themeId"; shift
      body=$(content_type_body "$@")
      request_json POST "$(cms_url "themes/$(uri "$theme_id")/package/upload-url")" "$body"
      print_or_fail
      ;;
    theme-package-confirm)
      theme_id="${1:-}"; require_arg "$theme_id" "themeId"; shift
      local blob_path=""
      while [[ $# -gt 0 ]]; do
        case "$1" in
          --blob-path) blob_path="$2"; shift 2 ;;
          *) echo "Unknown option: $1" >&2; exit 1 ;;
        esac
      done
      body=$(single_field_body "blobPath" "$blob_path")
      request_json POST "$(cms_url "themes/$(uri "$theme_id")/package/confirm")" "$body"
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
