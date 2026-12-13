#!/bin/bash
#
# Synatra Calendar CLI Helper
#
# A convenience script for querying Synatra meetings, events, and availability.
# Supports multi-workspace targeting via --env flag.
#

set -euo pipefail

# Source shared env resolver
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

# Extract --env flag before any other arg parsing
eval "$(extract_env_flag "$@")"

# Preserve an explicitly supplied correlation token instead of silently
# replacing it with the helper-generated UUID. The canonical CLI validates the
# token against the operation's generated header schema before network I/O.
EXPLICIT_RUN_ID=""
RUN_ID_ARGS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --run-id)
      if [[ -n "$EXPLICIT_RUN_ID" ]]; then
        echo "Error: --run-id may be passed only once" >&2
        exit 1
      fi
      if [[ $# -lt 2 || -z "${2:-}" ]]; then
        echo "Error: --run-id requires a non-empty value" >&2
        exit 1
      fi
      EXPLICIT_RUN_ID="$2"
      shift 2
      ;;
    --run-id=*)
      if [[ -n "$EXPLICIT_RUN_ID" ]]; then
        echo "Error: --run-id may be passed only once" >&2
        exit 1
      fi
      EXPLICIT_RUN_ID="${1#--run-id=}"
      if [[ -z "$EXPLICIT_RUN_ID" ]]; then
        echo "Error: --run-id requires a non-empty value" >&2
        exit 1
      fi
      shift
      ;;
    *) RUN_ID_ARGS+=("$1"); shift ;;
  esac
done
set -- "${RUN_ID_ARGS[@]}"
if [[ -n "$EXPLICIT_RUN_ID" ]]; then
  RUN_ID="$EXPLICIT_RUN_ID"
  export RUN_ID
fi

# Resolve workspace (sets BASE_URL, API_KEY, SYNATRA_ENV)
resolve_synatra_env "$ENV_ARG"

init_write_session

# Handle help early before requiring API key
if [[ "${1:-}" == "-h" ]] || [[ "${1:-}" == "--help" ]] || [[ "${1:-}" == "help" ]]; then
  cat << 'USAGE'
Synatra Calendar CLI

Usage: synatra-calendar.sh [--env <workspace>] <command> [options]

Commands:
  list              List CRM meetings with optional filters
  events            List calendar events from provider (Exchange/Google)
  targets           List accessible calendar mailboxes and calendars
  create            Create a provider-backed calendar event
  update <eventId>  Update a provider-backed calendar event
  respond <eventId> Respond (RSVP) to a calendar invitation (accept | tentative | decline)
  delete <eventId>  Delete a provider-backed calendar event
  today             Shortcut for `events --today`
  upcoming          Get upcoming events (calendar + CRM meetings combined)
  get <meetingId>   Get full CRM meeting details
  availability      Find free time slots for a date

Global Options:
  --env <env>           Target workspace/credential profile (e.g., spider-production, spider-staging, dev)
  --run-id <token>      Preserve an existing 1-128 character ASCII HTTP-safe correlation token
  --confirm yes         Confirm a write when using the canonical synatra-cli transport

List Options:
  --status <value>      Filter by status (scheduled, completed, cancelled)
  --outcome <value>     Filter by outcome
  --contact <id>        Filter by contact ID
  --company <id>        Filter by company ID
  --deal <id>           Filter by deal ID
  --project <id>        Filter by project ID
  --lead <id>           Filter by lead ID
  --owner <id>          Filter by owner ID
  --start-after <date>  Meetings starting after this date (ISO format)
  --start-before <date> Meetings starting before this date (ISO format)
  --search <term>       Search in title/description
  --today               Shortcut for today's date range
  --week                Shortcut for this week's date range
  --limit <n>           Max results (default: 50)
  --cursor <token>      nextCursor from the previous response

Events Options:
  --today               Today's events
  --date <date>         Specific date (YYYY-MM-DD)
  --start <datetime>    Start of range (ISO format)
  --end <datetime>      End of range (ISO format)
  --resource-ids <ids>  Comma-separated resource IDs to scope event listing
  --include-cancelled   Include cancelled events

Create/Update Options:
  --resource-id <id>    Calendar resource/mailbox ID
  --calendar-id <id>    Provider calendar ID
  --subject <text>      Event subject
  --start <datetime>    Start datetime (ISO format)
  --end <datetime>      End datetime (ISO format)
  --timezone <tz>       IANA timezone for provider write
  --body <text>         Body/description
  --location <text>     Location display name
  --attendee <email>    Required attendee (repeatable)
  --optional-attendee <email>
                        Optional attendee (repeatable)
  --all-day             Mark event as all-day (exclusive --end; defaults --show-as to free on create)
  --show-as <status>    Free/busy status: free | tentative | busy | oof | workingElsewhere
  --online              Request an online meeting when supported
  --send-updates        Send provider updates/cancellations using mode "all"
  --send-updates-mode   all | none | externalOnly

Respond Options:
  --response <choice>   RSVP choice: accept | tentative | decline (required)
  --comment <text>      Optional response note sent to the organiser
  --no-send-response    Update RSVP without notifying the organiser (default sends response)

Availability Options:
  --date <date>         Find availability for this date (required)
  --duration <minutes>  Minimum free-slot duration (default: 30)
  --resource-ids <ids>  Comma-separated resource IDs to scope availability

Workspace Config:
  API keys resolve from env vars, the native OS credential store, assistant-workspaces.json, or legacy OpenClaw config. macOS uses Keychain; Windows uses Credential Manager.
  Fallback env vars:
    SYNATRA_API_KEY / SYNATRA_BASE_URL (production)
    SYNATRA_DEV_API_KEY / SYNATRA_DEV_BASE_URL (dev)

Examples:
  # Get upcoming events (calendar + CRM)
  synatra-calendar.sh upcoming

  # Today's calendar events from Exchange/Google
  synatra-calendar.sh events --today

  # List writable mailboxes/calendars
  synatra-calendar.sh targets

  # Create a calendar event using saved default target
  synatra-calendar.sh create --subject "Planning" --start 2026-04-22T09:00:00Z --end 2026-04-22T09:30:00Z

  # Update a calendar event
  synatra-calendar.sh update CAL-123 --location "Teams" --online

  # Respond (RSVP) to a calendar invitation
  synatra-calendar.sh --confirm yes respond CAL-123 --response decline --comment "Conflict, let's reschedule"

  # Delete a calendar event while preserving a retry/correlation ID
  synatra-calendar.sh --run-id calendar-delete-42 --confirm yes delete CAL-123 --send-updates

  # Shortcut for today's calendar events
  synatra-calendar.sh today

  # List CRM meetings on dev
  synatra-calendar.sh --env dev list --today

  # List meetings for a specific date range
  synatra-calendar.sh list --start-after 2026-02-20 --start-before 2026-02-27

  # Find free time slots today
  synatra-calendar.sh availability --date $(date +%Y-%m-%d)

  # Get meeting details
  synatra-calendar.sh get MEET-0042
USAGE
  exit 0
fi

if [[ -z "$API_KEY" ]]; then
  echo "Error: No API key found for workspace '${SYNATRA_ENV}'. Check the native OS credential store, assistant workspace config, or run skills/shared/synatra-env-list.sh" >&2
  exit 1
fi

# Check for required tools
if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]] && ! command -v curl &> /dev/null; then
  echo "Error: synatra_curl is required" >&2
  exit 1
fi

if ! command -v jq &> /dev/null; then
  echo "Error: jq is required" >&2
  exit 1
fi

# Common curl options
CURL_OPTS=(-s -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json")

# Show active workspace for non-default
ENV_PREFIX=$(print_env_prefix)

api_request() {
  local method="$1"
  local path="$2"
  local body="${3:-}"

  if [[ -n "$body" ]]; then
    synatra_curl "${CURL_OPTS[@]}" -X "$method" -d "$body" "${BASE_URL}${path}"
  else
    synatra_curl "${CURL_OPTS[@]}" -X "$method" "${BASE_URL}${path}"
  fi
}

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
  local -a headers=("${CURL_OPTS[@]}")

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

request_canonical_operation() {
  local operation="$1"
  local input="$2"
  local response cli_status=0

  if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]]; then
    return 1
  fi
  if [[ "${SYNATRA_CLI_WRITE_CONFIRMED:-0}" != "1" ]]; then
    echo "Error: canonical Synatra writes require --confirm yes after approval" >&2
    exit 1
  fi

  response=$(_synatra_cli_exec request \
    --operation "$operation" \
    --env "$SYNATRA_ENV" \
    --input "$input" \
    --run-id "$RUN_ID" \
    --confirm yes \
    --json) || cli_status=$?
  HTTP_CODE=$(printf '%s' "$response" | jq -r '.data.status // empty' 2>/dev/null || true)
  BODY=$(printf '%s' "$response" | jq -cj '.data.body' 2>/dev/null || true)
  if [[ ! "$HTTP_CODE" =~ ^[0-9]+$ ]]; then
    printf '%s\n' "$response" >&2
    exit "${cli_status:-1}"
  fi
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

json_string_array_from_args() {
  if [[ $# -eq 0 ]]; then
    printf '[]'
    return
  fi
  printf '%s\n' "$@" | jq -R . | jq -s 'map(select(length > 0))'
}

build_query_string() {
  local query=""
  local first=1
  local today=""
  local week=""

  add_param() {
    local key="$1"
    local value="$2"
    if [[ -n "$value" ]]; then
      if [[ $first -eq 1 ]]; then
        query="?${key}=$(printf '%s' "$value" | jq -sRr @uri)"
        first=0
      else
        query+="&${key}=$(printf '%s' "$value" | jq -sRr @uri)"
      fi
    fi
  }

  # Parse options
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --status) add_param "status" "$2"; shift 2 ;;
      --outcome) echo 'UNSUPPORTED_MEETING_FILTER: CRM meetings.list does not support this filter. Use one indexed status/entity/owner filter, or get/transcript with an exact meeting ID. No broader request was sent.' >&2; return 2 ;;
      --contact) add_param "contactId" "$2"; shift 2 ;;
      --company) add_param "companyId" "$2"; shift 2 ;;
      --deal) add_param "dealId" "$2"; shift 2 ;;
      --project) add_param "projectId" "$2"; shift 2 ;;
      --lead) add_param "leadId" "$2"; shift 2 ;;
      --owner) add_param "ownerId" "$2"; shift 2 ;;
      --start-after) echo 'UNSUPPORTED_MEETING_FILTER: CRM meetings.list does not support this filter. Use one indexed status/entity/owner filter, or get/transcript with an exact meeting ID. No broader request was sent.' >&2; return 2 ;;
      --start-before) echo 'UNSUPPORTED_MEETING_FILTER: CRM meetings.list does not support this filter. Use one indexed status/entity/owner filter, or get/transcript with an exact meeting ID. No broader request was sent.' >&2; return 2 ;;
      --search) echo 'UNSUPPORTED_MEETING_FILTER: CRM meetings.list does not support this filter. Use one indexed status/entity/owner filter, or get/transcript with an exact meeting ID. No broader request was sent.' >&2; return 2 ;;
      --limit) add_param "limit" "$2"; shift 2 ;;
      --cursor) add_param "cursor" "$2"; shift 2 ;;
      --today|--week) echo 'UNSUPPORTED_MEETING_FILTER: list reads CRM meetings. For calendar dates use events --today or events --start <ISO-datetime> --end <ISO-datetime>; these are separate records.' >&2; return 2 ;;
      *) echo "Unknown meeting list option: $1" >&2; return 2 ;;
    esac
  done

  echo "$query"
}

list_meetings() {
  local query
  query=$(build_query_string "$@") || return $?
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Listing meetings from ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/meetings${query}" | jq .
}

list_events() {
  local start_dt="" end_dt="" include_cancelled="" resource_ids=""
  local use_today="" use_date="" timezone="${SYNATRA_TIMEZONE:-}"

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --timezone) timezone="$2"; shift 2 ;;
      --today) use_today="1"; shift ;;
      --date) use_date="$2"; shift 2 ;;
      --start) start_dt="$2"; shift 2 ;;
      --end) end_dt="$2"; shift 2 ;;
      --include-cancelled) include_cancelled="true"; shift ;;
      --resource-ids) resource_ids="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  if [[ -n "$use_today$use_date" || -z "$start_dt" ]]; then
    if [[ -z "$timezone" ]]; then
      echo 'TIMEZONE_REQUIRED: pass --timezone <workspace/user IANA zone> or SYNATRA_TIMEZONE. Do not assume the host timezone.' >&2
      return 2
    fi
    local range
    range=$(_synatra_cli_exec date-range --date "${use_date:-today}" --timezone "$timezone" --json) || return $?
    start_dt=$(printf '%s' "$range" | jq -er '.data.start')
    end_dt=$(printf '%s' "$range" | jq -er '.data.endExclusive')
  fi

  local query="?startDateTime=$(printf '%s' "$start_dt" | jq -sRr @uri)"
  if [[ -n "$end_dt" ]]; then
    query+="&endDateTime=$(printf '%s' "$end_dt" | jq -sRr @uri)"
  fi
  if [[ -n "$include_cancelled" ]]; then
    query+="&includeCancelled=true"
  fi
  if [[ -n "$resource_ids" ]]; then
    query+="&resourceIds=$(printf '%s' "$resource_ids" | jq -sRr @uri)"
  fi

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Calendar events from ${BASE_URL}" >&2
  # The API pages events (nextCursor); collect every page for the range.
  # Pages go through a temp file: a busy range is too large for jq arguments.
  local response cursor="" pages
  pages=$(mktemp) || return 1
  trap 'rm -f "$pages"; trap - RETURN' RETURN
  query+="&limit=200"
  while :; do
    response=$(synatra_curl "${CURL_OPTS[@]}" -w "\n%{http_code}" "${BASE_URL}/api/v1/synatra/calendar/events${query}${cursor:+&cursor=$cursor}")
    split_response "$response"
    if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
      echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
      return 1
    fi
    if ! echo "$BODY" | jq -e '.success == true and (.data.items | type == "array")' >/dev/null; then
      echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
      return 1
    fi
    echo "$BODY" | jq -c '.data.items' >> "$pages"
    cursor=$(echo "$BODY" | jq -r '.data.nextCursor // empty')
    [[ -z "$cursor" ]] && break
  done
  jq -s 'add // []' "$pages" | jq '{
    success: true,
    count: length,
    events: [.[] | {
      id: .id,
      subject: (.subject // "(No subject)"),
      resourceId: .resourceId,
      calendarId: .calendarId,
      startDateTime: .startDateTime,
      endDateTime: .endDateTime,
      allDay: .isAllDay,
      cancelled: .isCancelled,
      online: .isOnlineMeeting,
      joinUrl: .onlineMeetingJoinUrl,
      attendees: [(.attendees // [])[] | "\(.name) <\(.email)>"],
      provider: .provider
    }]
  }'
}

list_targets() {
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Listing calendar targets from ${BASE_URL}" >&2
  api_request GET "/api/v1/synatra/calendar/targets" | jq .
}

build_calendar_write_payload() {
  local subject="${1:-}"
  local start_dt="${2:-}"
  local end_dt="${3:-}"
  shift 3 || true

  local resource_id=""
  local calendar_id=""
  local timezone=""
  local body=""
  local location=""
  local is_all_day="false"
  local show_as=""
  local create_online_meeting="false"
  local send_updates=""
  local -a required_attendees=()
  local -a optional_attendees=()

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --resource-id) resource_id="$2"; shift 2 ;;
      --calendar-id) calendar_id="$2"; shift 2 ;;
      --subject) subject="$2"; shift 2 ;;
      --start) start_dt="$2"; shift 2 ;;
      --end) end_dt="$2"; shift 2 ;;
      --timezone) timezone="$2"; shift 2 ;;
      --body) body="$2"; shift 2 ;;
      --location) location="$2"; shift 2 ;;
      --attendee) required_attendees+=("$2"); shift 2 ;;
      --optional-attendee) optional_attendees+=("$2"); shift 2 ;;
      --all-day) is_all_day="true"; shift ;;
      --show-as) show_as="$2"; shift 2 ;;
      --online) create_online_meeting="true"; shift ;;
      --send-updates) send_updates="all"; shift ;;
      --send-updates-mode) send_updates="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  if [[ -n "$show_as" ]] && [[ "$show_as" != "free" && "$show_as" != "tentative" && "$show_as" != "busy" && "$show_as" != "oof" && "$show_as" != "workingElsewhere" ]]; then
    echo "Error: --show-as must be one of: free, tentative, busy, oof, workingElsewhere" >&2
    exit 1
  fi

  if [[ -n "$send_updates" ]] && [[ "$send_updates" != "all" && "$send_updates" != "none" && "$send_updates" != "externalOnly" ]]; then
    echo "Error: --send-updates-mode must be one of: all, none, externalOnly" >&2
    exit 1
  fi

  local required_attendees_json optional_attendees_json
  required_attendees_json=$(json_string_array_from_args "${required_attendees[@]-}")
  optional_attendees_json=$(json_string_array_from_args "${optional_attendees[@]-}")

  jq -n \
    --arg resourceId "$resource_id" \
    --arg calendarId "$calendar_id" \
    --arg subject "$subject" \
    --arg startDateTime "$start_dt" \
    --arg endDateTime "$end_dt" \
    --arg timeZone "$timezone" \
    --arg body "$body" \
    --arg location "$location" \
    --argjson isAllDay "$is_all_day" \
    --arg showAs "$show_as" \
    --argjson createOnlineMeeting "$create_online_meeting" \
    --arg sendUpdates "$send_updates" \
    --argjson requiredAttendees "$required_attendees_json" \
    --argjson optionalAttendees "$optional_attendees_json" \
    '{
      subject: $subject,
      startDateTime: $startDateTime,
      endDateTime: $endDateTime
    }
    + (if ($resourceId | length) > 0 then {resourceId: $resourceId} else {} end)
    + (if ($calendarId | length) > 0 then {calendarId: $calendarId} else {} end)
    + (if ($timeZone | length) > 0 then {timeZone: $timeZone} else {} end)
    + (if ($body | length) > 0 then {body: $body} else {} end)
    + (if ($location | length) > 0 then {location: $location} else {} end)
    + (if $isAllDay then {isAllDay: true} else {} end)
    + (if ($showAs | length) > 0 then {showAs: $showAs} else {} end)
    + (if $createOnlineMeeting then {createOnlineMeeting: true} else {} end)
    + (if ($sendUpdates | length) > 0 then {sendUpdates: $sendUpdates} else {} end)
    + (if (($requiredAttendees | length) + ($optionalAttendees | length)) > 0
        then {attendees: (($requiredAttendees | map({email: .})) + ($optionalAttendees | map({email: ., optional: true})))}
        else {}
      end)'
}

create_event() {
  local payload
  payload=$(build_calendar_write_payload "" "" "" "$@")

  if [[ "$(printf '%s' "$payload" | jq -r '.subject // ""')" == "" ]]; then
    echo "Error: --subject is required" >&2
    exit 1
  fi
  if [[ "$(printf '%s' "$payload" | jq -r '.startDateTime // ""')" == "" ]]; then
    echo "Error: --start is required" >&2
    exit 1
  fi
  if [[ "$(printf '%s' "$payload" | jq -r '.endDateTime // ""')" == "" ]]; then
    echo "Error: --end is required" >&2
    exit 1
  fi

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Creating calendar event via ${BASE_URL}" >&2
  request_json POST "/api/v1/synatra/calendar/events" "$payload" "true"
  print_or_fail "calendar.create"
}

update_event() {
  local event_id="${1:-}"
  shift || true

  if [[ -z "$event_id" ]]; then
    echo "Error: eventId is required" >&2
    exit 1
  fi

  local payload
  payload=$(build_calendar_write_payload "" "" "" "$@")

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Updating calendar event ${event_id} via ${BASE_URL}" >&2
  request_json PATCH "/api/v1/synatra/calendar/events/${event_id}" "$payload" "true"
  print_or_fail "calendar.update"
}

respond_event() {
  local event_id="${1:-}"
  shift || true
  local rsvp_response=""
  local comment=""
  local has_comment=0
  local send_response="true"

  if [[ -z "$event_id" ]]; then
    echo "Error: eventId is required" >&2
    exit 1
  fi

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --response) rsvp_response="$2"; shift 2 ;;
      --comment) comment="$2"; has_comment=1; shift 2 ;;
      --send-response) send_response="true"; shift ;;
      --no-send-response) send_response="false"; shift ;;
      *) echo "Error: Unknown respond option '$1'" >&2; exit 1 ;;
    esac
  done

  if [[ "$rsvp_response" != "accept" && "$rsvp_response" != "tentative" && "$rsvp_response" != "decline" ]]; then
    echo "Error: --response must be one of: accept, tentative, decline" >&2
    exit 1
  fi

  local payload
  payload=$(jq -n \
    --arg response "$rsvp_response" \
    --arg comment "$comment" \
    --argjson hasComment "$has_comment" \
    --argjson sendResponse "$send_response" \
    '{response: $response, sendResponse: $sendResponse}
     + (if $hasComment == 1 then {comment: $comment} else {} end)')

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Responding (${rsvp_response}) to calendar event ${event_id} via ${BASE_URL}" >&2
  if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -eq 1 ]]; then
    local operation_input
    operation_input=$(jq -n \
      --arg eventId "$event_id" \
      --argjson body "$payload" \
      '{eventId: $eventId, "$body": $body}')
    request_canonical_operation "calendar.events.respond" "$operation_input"
  else
    request_json POST "/api/v1/synatra/calendar/events/${event_id}/respond" "$payload" "true"
  fi
  print_or_fail "calendar.respond"
}

delete_event() {
  local event_id="${1:-}"
  shift || true
  local send_updates=""

  if [[ -z "$event_id" ]]; then
    echo "Error: eventId is required" >&2
    exit 1
  fi

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --send-updates) send_updates="all"; shift ;;
      --send-updates-mode) send_updates="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  local payload
  if [[ -n "$send_updates" ]] && [[ "$send_updates" != "all" && "$send_updates" != "none" && "$send_updates" != "externalOnly" ]]; then
    echo "Error: --send-updates-mode must be one of: all, none, externalOnly" >&2
    exit 1
  fi

  payload=$(jq -n --arg sendUpdates "$send_updates" 'if ($sendUpdates | length) > 0 then {sendUpdates: $sendUpdates} else {} end')

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Deleting calendar event ${event_id} via ${BASE_URL}" >&2
  if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -eq 1 ]]; then
    local operation_input
    operation_input=$(jq -n \
      --arg eventId "$event_id" \
      --argjson body "$payload" \
      '{eventId: $eventId, "$body": $body}')
    request_canonical_operation "calendar.events.delete" "$operation_input"
  else
    request_json DELETE "/api/v1/synatra/calendar/events/${event_id}" "$payload" "true"
  fi
  print_or_fail "calendar.delete"
}

get_upcoming() {
  local limit="10"
  local owner=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --limit) limit="$2"; shift 2 ;;
      --owner) owner="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  # Get calendar events from now until end of day
  local now_iso end_iso
  now_iso=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  end_iso=$(date -u +%Y-%m-%dT23:59:59Z)

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Getting upcoming events from ${BASE_URL}" >&2

  local events_json
  events_json=$(synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/calendar/events?startDateTime=$(printf '%s' "$now_iso" | jq -sRr @uri)&endDateTime=$(printf '%s' "$end_iso" | jq -sRr @uri)&limit=200" 2>/dev/null || echo '{"data":{"items":[]}}')

  local meetings_query="?limit=${limit}"
  if [[ -n "$owner" ]]; then
    meetings_query+="&ownerId=$(printf '%s' "$owner" | jq -sRr @uri)"
  fi
  local meetings_json
  meetings_json=$(synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/meetings/upcoming${meetings_query}" 2>/dev/null || echo '{"data":[]}')

  # Merge calendar events and CRM meetings into a unified view
  jq -n \
    --argjson events "$events_json" \
    --argjson meetings "$meetings_json" \
    '{
      calendarEvents: [($events.data.items // [])[] | select(.isCancelled != true) | {
        type: "calendar",
        id: .id,
        subject: (.subject // "(No subject)"),
        startDateTime: .startDateTime,
        endDateTime: .endDateTime,
        online: .isOnlineMeeting,
        joinUrl: .onlineMeetingJoinUrl,
        provider: .provider
      }],
      crmMeetings: [($meetings.data // [])[] | {
        type: "crm",
        subject: .subject,
        startTime: .startTime,
        status: .status,
        meetingUrl: .meetingUrl
      }]
    }'
}

get_meeting() {
  local meeting_id="${1:-}"
  if [[ -z "$meeting_id" ]]; then
    echo "Error: meetingId is required" >&2
    exit 1
  fi
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Getting meeting ${meeting_id} from ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/meetings/${meeting_id}" | jq .
}

calculate_availability() {
  local date=""
  local duration="30"
  local resource_ids=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --date) date="$2"; shift 2 ;;
      --duration) duration="$2"; shift 2 ;;
      --resource-ids) resource_ids="$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  if [[ -z "$date" ]]; then
    echo "Error: --date is required for availability" >&2
    exit 1
  fi

  local query="?date=${date}&durationMinutes=${duration}"
  if [[ -n "$resource_ids" ]]; then
    query+="&resourceIds=$(printf '%s' "$resource_ids" | jq -sRr @uri)"
  fi

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Checking availability from ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/calendar/availability${query}" | jq .
}

# Main command parser
case "${1:-}" in
  list)
    shift
    list_meetings "$@"
    ;;
  events)
    shift
    list_events "$@"
    ;;
  targets)
    shift
    list_targets "$@"
    ;;
  create)
    shift
    create_event "$@"
    ;;
  update)
    shift
    update_event "$@"
    ;;
  respond)
    shift
    respond_event "$@"
    ;;
  delete)
    shift
    delete_event "$@"
    ;;
  today)
    shift
    list_events --today "$@"
    ;;
  upcoming)
    shift
    get_upcoming "$@"
    ;;
  get)
    shift
    get_meeting "$@"
    ;;
  availability)
    shift
    calculate_availability "$@"
    ;;
  "")
    echo "Error: No command specified" >&2
    exit 1
    ;;
  *)
    echo "Error: Unknown command '$1'" >&2
    exit 1
    ;;
esac
