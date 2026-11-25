#!/bin/bash
#
# Synatra Email CLI — full email surface
#
# Dispatches subcommands to the Synatra Email API endpoints. Provides
# read, write, draft, and mailbox-management operations across all connected
# Exchange and Gmail mailboxes.
#
# Usage: synatra-email.sh <subcommand> [args] [--env <workspace>]
#
# Compatibility: written for Bash 3.2 (the version macOS ships) — does not
# use `mapfile`, `declare -A`, or other Bash 4+ features.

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

# ── Help ────────────────────────────────────────────────────────────────────

show_help() {
  cat << 'USAGE'
Synatra Email CLI

Usage: synatra-email.sh <subcommand> [args] [--env <workspace>]

READ
  search [query] [--from X] [--to X] [--has-attachments] [--after DATE]
                 [--before DATE] [--mailbox X] [--limit N] [--cursor C]
                 # Synced mail in Synatra, newest first. --from/--to take
                 # @domain, an exact address or a name fragment. Pass
                 # data.nextCursor back as --cursor for the next page.
  hydrate       (deprecated: search results carry their canonical id)
  hydrate       --provider exchange --mailbox X --provider-message-id ID [--force-refresh]
  hydrate       --provider gmail --mailbox X --gmail-id ID [--force-refresh]
  list           [--mailbox X] [--folder ID | --well-known-folder KIND]
                 [--contact ID] [--deal ID]
                 [--is-read true|false] [--has-attachments] [--limit N]
                 # KIND is inbox|sent|drafts|archive|trash. Without either
                 # folder flag, `list` returns cross-folder mailbox history
                 # (archived mail included) — pass --well-known-folder inbox
                 # for "what is actually in my Inbox".
  get <emailId>                       (response includes attachments[] when present)
  content <emailId> [--part main|quoted|full] [--offset N] [--html]
                                      Plain text, at most 40,000 characters; the
                                      default part is the message without quoted
                                      history. If truncated, pass --offset nextOffset.
                                      --html adds the (untruncated) HTML copies.
  attachments <emailId>               List attachments on an email (metadata)
  attachment-url <emailId> <attId>    Get a signed download URL for an attachment
  attachment-download <emailId> <attId> --out <path>
                                      Download an attachment straight to a file
  thread <conversationId> [--mailbox X] [--limit N]
  thread handling <threadId> [--mailbox X]
                 # How Aria handled one thread: its line, the feeder that put
                 # it there, where it ends up, and why (threadId is the inbox
                 # thread id, not a provider conversation id).
  unread [--folder ID | --well-known-folder KIND] [--mailbox X]
                 # Without a mailbox this sums every mailbox you can read.

WRITE (queued)
  send       --mailbox X --to "a@x;b@y" [--cc "c@y"] [--bcc "d@y"] --subject S --body B
             [--body-type html|text] [--importance low|normal|high]
  reply <emailId>   --mailbox X --body B [--body-type html|text] [--reply-all]
  forward <emailId> --mailbox X --to "a@x;b@y" [--cc "c@y"] [--body B]

  Recipient flags (--to/--cc/--bcc) accept multiple addresses separated by
  semicolons (NOT commas — display names like "Cook, James" contain commas).

DRAFTS (synced to provider Drafts folder + Synatra deep-link)
  draft create   --mailbox X [--to addr] [--cc addr] [--bcc addr]
                 [--subject S] [--body B] [--body-type html|text]
                 [--contact ID] [--deal ID]
  draft reply    <emailId> --mailbox X [--body B] [--body-type html|text] [--reply-all]
  draft forward  <emailId> --mailbox X [--to addr] [--cc addr] [--body B] [--body-type html|text]
  draft list     [--limit N] [--scope selected|accessible]
                                     # accessible lists the first page of
                                     # drafts in every granted workspace.
  draft get      <draftId>
  draft update   <draftId> [--subject S] [--body B] [--body-type html|text]
                           [--to addr] [--cc addr] [--bcc addr]
  draft send     <draftId>
  draft delete   <draftId>
  draft wait     <draftId>             # poll until syncStatus is synced or failed

MAILBOX
  mailboxes [--scope selected|accessible]
                                     # selected lists one workspace (default).
                                     # accessible fans this safe read out over
                                     # every granted Synatra workspace.
  folders   [--mailbox X] [--include-hidden]
                                     # Folder ids + unread/total counts, with
                                     # `wellKnownFolder` naming the Inbox/Sent/
                                     # Drafts/Archive/Trash folder of each
                                     # mailbox. Use this to resolve a --folder
                                     # id, or skip it with --well-known-folder.
  mark-read   <emailId>
  mark-unread <emailId>
  flag        <emailId> --flag notFlagged|flagged|complete
  delete      <emailId>                         Move to Outlook Deleted Items / Gmail Trash
  delete-thread <conversationId> [--mailbox X]  Move the provider thread to Trash
  archive     <emailId> [--mailbox X]
  trash       <emailId> [--mailbox X]       Move to provider Trash (reversible; not spam)
  archive-thread <conversationId> [--mailbox X]
  trash-thread   <conversationId> [--mailbox X]
  bulk-archive --email-ids "ID1;ID2" [--mailbox X]
  bulk-trash   --email-ids "ID1;ID2" [--mailbox X]
  promote-contact <emailId> [--first-name F] [--last-name L] [--email E]
                            [--company-id C] [--job-title J] [--phone P]

INBOX TRIAGE (PPP)
  triage queue [--mailbox X] [--energy low|medium|high] [--include-snoozed] [--limit N]
  triage inspect (--thread-id ID [--work-item-id ID] | --candidate-id ID [--mailbox X])
  triage decide <threadId> --action do|defer|delegate|done|delete
      [--work-item-id ID] [--mode MODE] [--return-at EPOCH_MS]
      --decision-version VERSION
      [--start-at EPOCH_MS] [--duration-minutes N] [--starter-prompt TEXT]
      [--assignee-user ID | --assignee-team ID] [--due-at EPOCH_MS]
      [--delete-reason one_off|harmful|low_value|legitimate]
      [--scope sender|domain] [--note TEXT] [--archive true|false]
  rule decide <candidateId> --decision accepted|rejected|snoozed

CATEGORIES / MAIL ORGANISATION
  categories list [--mailbox X] [--scope selected|accessible]
  categories settings [--scope selected|accessible]
  categories save --json '{"key":"marketing","label":"Marketing"}'
  categories add-email|remove-email <emailId> --key KEY [--label LABEL]
  categories add-thread|remove-thread <threadId> --key KEY [--label LABEL]
  domain-rules list [--mailbox X] [--scope selected|accessible]
  domain-rules save --json '{"domain":"example.com","categoryKeys":["marketing"]}'
  domain-rules delete <ruleId> [--mailbox X] [--domain DOMAIN]
  routing-policies list [--mailbox X] [--scope selected|accessible]
  routing-policies create --json '{...}'
  routing-policies update <policyId> --json '{...}'
  routing-policies delete <policyId>
  lines get [--mailbox X]            # Your lines: where mail goes, feeders, volume, recent changes
  lines stop add --line KEY --moment now|morning [--when COND] [--as status|highlights]
                 [--resolve-pattern REGEX] [--feeder-rule ID | --feeder-sender ID | --feeder-company ID]
                 [--mailbox X] --confirm yes
                 # When a line's mail reaches you. COND: always (default),
                 # unresolved:5|10|30|60, waiting-on-me, over:AMOUNT:CUR, unsure,
                 # zone:inner|team|clients (from that zone or closer).
                 # "morning" is the person's morning brief (always or waiting-on-me,
                 # --as for always; whole line, own lines only). End of day and
                 # weekend are refused (MOMENT_NOT_SUPPORTED).
  lines stop update <stopId> --when COND [--as status|highlights] [--resolve-pattern REGEX] --confirm yes
  lines stop remove <stopId> --confirm yes
  lines question answer <questionId> --line KEY [--scope domain|sender] [--mailbox X] --confirm yes
                 # Put the sender behind a "Not sure yet" question on a line
                 # (its whole domain by default). Question ids come from
                 # `lines get` (feeders[].question.candidateId on the unsure line).
  lines question dismiss <questionId> [--stop-asking] [--mailbox X] --confirm yes
                 # Not now (ask again in 7 days), or stop asking.
  lines sentence --line KEY --name "Line name" --ends-up inbox|reading|archive|junk|trash
                 [--stop MOMENT[=COND]]...   # Preview the sentence a set of stops reads as
  lines search <text> [--mailbox X]  # Where does a person, address, domain or company go? Matching
                 # feeders with their line, why they matched and the sender's zone;
                 # `unknown: true` means Aria hasn't seen mail from it yet.
  lines feeder add <sender> --to LINE_KEY [--scope domain|sender] [--mailbox X] --confirm yes
                 # Put a sender that is not on your lines yet on a line, by its whole
                 # domain (an address or a domain). From now on; a repeat changes nothing.
  lines mailbox get <address>        # A shared mailbox's own lines (same as lines get --mailbox)
  lines handoff list [--state pending|active|declined|returned|revoked] [--mailbox X]
                 # Lines handed to you (incoming) and handed out (outgoing; a shared mailbox's with --mailbox)
  lines handoff create --line KEY --to USER_ID [--history-days 0-14] --confirm yes
                 # Hand one of your lines to an active member: once they accept, conversations
                 # filed on it from then on are shared with them, one by one. --history-days also
                 # shares recent ones (at most 200) at accept. A shared mailbox's line (and a
                 # condition with --when) can only be handed from the web app.
  lines handoff accept <handoffId> [--stop morning:highlights|morning:status|now[=COND]|none] --confirm yes
                 # Take a line handed to you; keeps the suggested morning brief stop by default.
  lines handoff decline|return|revoke <handoffId> --confirm yes
                 # Turn down; hand back (yours to give back); take back (yours to take back).
  starting-lines get                 # Workspace template new members' lines start from (admin)
  starting-lines set --json '{"lines":[{"lineKey":"money","stops":[{"moment":"now","condition":{"kind":"waitingOnMe"}}]}]}' --confirm yes
                 # Replace the template (admin). Copied once onto a new member's lines; never enforced.
  routing-inspection --mailbox X --email-json '{"id":"EML-...","subject":"...","from":"...","isDraft":false}'
                     [--thread-json '{"id":"thread-..."}']
  organise-domain preview --domain DOMAIN [--mailbox X] [--limit N]
  organise-domain apply --domain DOMAIN --category-key KEY --placement archive|trash
      [--category-label LABEL] [--mailbox X] [--email-ids "ID1;ID2"]

GENERAL
  --env <workspace>  Target workspace (default: spider)
  -h, --help         Show this help

Examples
  synatra-email.sh search "invoice from Acme"
  synatra-email.sh draft reply 9f3e1c7a... --mailbox james@co.uk \
              --body "<p>Thanks for the brief — here are my questions...</p>"
USAGE
}

if [[ "${1:-}" == "" ]] || [[ "${1:-}" == "-h" ]] || [[ "${1:-}" == "--help" ]]; then
  show_help
  exit 0
fi

# ── Strip shared transport flags, resolve workspace ─────────────────────────

eval "$(extract_env_flag "$@")"
ACCESSIBLE_SCOPE_REQUESTED=0
PREVIOUS_ARG=""
for ARG in "$@"; do
  if [[ "$PREVIOUS_ARG" == "--scope" && "$ARG" == "accessible" ]]; then
    ACCESSIBLE_SCOPE_REQUESTED=1
  fi
  PREVIOUS_ARG="$ARG"
done
if [[ "$ACCESSIBLE_SCOPE_REQUESTED" -eq 1 ]]; then
  SYNATRA_ALLOW_UNSELECTED_CLI_TRANSPORT=1
  export SYNATRA_ALLOW_UNSELECTED_CLI_TRANSPORT
fi
resolve_synatra_env "$ENV_ARG"

if [[ -z "${API_KEY:-}" ]]; then
  echo "ERROR: No API key found for workspace '${SYNATRA_ENV:-default}'. Check the native OS credential store or assistant workspace config." >&2
  exit 1
fi
for bin in jq; do
  command -v "$bin" >/dev/null 2>&1 || { echo "ERROR: '$bin' not installed." >&2; exit 1; }
done
if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]] && ! command -v curl >/dev/null 2>&1; then
  echo "ERROR: 'curl' not installed." >&2
  exit 1
fi

SUB="${1:-}"
[[ -z "$SUB" ]] && { show_help; exit 0; }
shift || true

# ── Generic helpers (Bash 3.2 compatible) ───────────────────────────────────

accessible_read() {
  local operation="$1"
  local input_json="${2:-}"
  if [[ -z "$input_json" ]]; then input_json='{}'; fi
  if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]]; then
    echo "ERROR: accessible workspace scope requires the canonical synatra CLI transport" >&2
    exit 1
  fi
  local cli_status=0
  local cli_response
  cli_response=$(_synatra_cli_exec request \
    --env "$SYNATRA_ENV" \
    --scope accessible \
    --operation "$operation" \
    --input "$input_json" \
    --json) || cli_status=$?
  printf '%s\n' "$cli_response" | jq '.data'
  [[ "$cli_status" -eq 0 ]] || exit "$cli_status"
}

selected_read() {
  local operation="$1"
  local input_json="${2:-}"
  if [[ -z "$input_json" ]]; then input_json='{}'; fi
  if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]]; then
    echo "ERROR: this read requires the canonical synatra CLI transport" >&2
    exit 1
  fi
  local cli_status=0
  local cli_response
  cli_response=$(_synatra_cli_exec request \
    --env "$SYNATRA_ENV" \
    --operation "$operation" \
    --input "$input_json" \
    --json) || cli_status=$?
  printf '%s\n' "$cli_response" | jq '.data'
  [[ "$cli_status" -eq 0 ]] || exit "$cli_status"
}

# Parallel arrays describing every recognised --flag and how to map it onto
# the JSON request body. Filled by `declare_flag_map`.
FLAG_NAMES=()
FLAG_KEYS=()
FLAG_TYPES=()  # one of: string | array | bool | number

_add_flag() {
  FLAG_NAMES[${#FLAG_NAMES[@]}]="$1"
  FLAG_KEYS[${#FLAG_KEYS[@]}]="$2"
  FLAG_TYPES[${#FLAG_TYPES[@]}]="$3"
}

declare_flag_map() {
  FLAG_NAMES=()
  FLAG_KEYS=()
  FLAG_TYPES=()
  _add_flag --mailbox        mailboxAddress    string
  _add_flag --search         search            string
  _add_flag --query          query             string
  _add_flag --provider       provider          string
  _add_flag --provider-message-id providerMessageId string
  _add_flag --gmail-id       gmailId           string
  _add_flag --force-refresh  forceRefresh      bool
  _add_flag --from           from              string
  _add_flag --to             to                array
  _add_flag --cc             cc                array
  _add_flag --bcc            bcc               array
  _add_flag --subject        subject           string
  _add_flag --body           body              string
  _add_flag --body-type      bodyType          string
  _add_flag --importance     importance        string
  _add_flag --has-attachments hasAttachments   bool
  _add_flag --after          after             string
  _add_flag --before         before            string
  _add_flag --cursor         cursor            string
  _add_flag --limit          limit             number
  _add_flag --reply-all      replyAll          bool
  _add_flag --flag           flag              string
  _add_flag --folder         folderId          string
  _add_flag --well-known-folder wellKnownFolder string
  _add_flag --include-hidden includeHidden     bool
  _add_flag --contact        contactId         string
  _add_flag --deal           dealId            string
  _add_flag --is-read        isRead            string
  _add_flag --first-name     firstName         string
  _add_flag --last-name      lastName          string
  _add_flag --email          contactEmail      string
  _add_flag --company-id     primaryCompanyId  string
  _add_flag --job-title      jobTitle          string
  _add_flag --phone          phone             string
  _add_flag --domain         domain            string
  _add_flag --category-key   categoryKey       string
  _add_flag --category-label categoryLabel     string
  _add_flag --placement      placement         string
  _add_flag --email-ids      emailIds          array
}

# Looks up a flag by name. On match, sets globals FLAG_KEY and FLAG_TYPE
# and returns 0; otherwise returns 1.
lookup_flag() {
  local needle="$1" i n="${#FLAG_NAMES[@]}"
  i=0
  while [[ $i -lt $n ]]; do
    if [[ "${FLAG_NAMES[$i]}" == "$needle" ]]; then
      FLAG_KEY="${FLAG_KEYS[$i]}"
      FLAG_TYPE="${FLAG_TYPES[$i]}"
      return 0
    fi
    i=$((i+1))
  done
  return 1
}

# Build a JSON object body from `--key value` pairs in the remaining args.
# Sets globals JSON_BODY and POSITIONAL_ARG.
# If a positional (non-flag) arg is supplied with no `query` flag set, it is
# treated as the search query (preserves the historical `synatra-email-search.sh`
# UX).
build_json_body() {
  local positional_key="${1:-query}"
  if [[ $# -gt 0 ]]; then shift; fi
  declare_flag_map
  JSON_BODY="{}"
  POSITIONAL_ARG=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --*)
        if ! lookup_flag "$1"; then
          echo "ERROR: Unknown flag: $1" >&2
          return 1
        fi
        case "$FLAG_TYPE" in
          bool)
            JSON_BODY=$(echo "$JSON_BODY" | jq --arg k "$FLAG_KEY" '. + {($k): true}')
            shift
            ;;
          number)
            if [[ -z "${2:-}" ]] || [[ "$2" == --* ]]; then
              echo "ERROR: $1 requires a value" >&2; return 1
            fi
            if ! [[ "$2" =~ ^[1-9][0-9]*$ ]]; then
              echo "ERROR: $1 must be a positive integer (>= 1)" >&2; return 1
            fi
            JSON_BODY=$(echo "$JSON_BODY" | jq --arg k "$FLAG_KEY" --argjson v "$2" '. + {($k): $v}')
            shift 2
            ;;
          array)
            if [[ -z "${2:-}" ]] || [[ "$2" == --* ]]; then
              echo "ERROR: $1 requires a value" >&2; return 1
            fi
            # Multi-value flags use `;` as the separator. Email display names
            # legitimately contain commas (e.g. "Cook, James <j@x>") so a
            # comma-split would corrupt the address list. Semicolon is not
            # legal anywhere in an RFC 5322 address, making it a safe
            # separator. Single values without `;` work too — split() on a
            # string with no separator returns a single-element array.
            local arr_json
            arr_json=$(printf '%s' "$2" | jq -R 'split(";") | map(ltrimstr(" ") | rtrimstr(" ")) | map(select(length > 0))')
            JSON_BODY=$(echo "$JSON_BODY" | jq --arg k "$FLAG_KEY" --argjson v "$arr_json" '. + {($k): $v}')
            shift 2
            ;;
          string)
            if [[ -z "${2:-}" ]] || [[ "$2" == --* ]]; then
              echo "ERROR: $1 requires a value" >&2; return 1
            fi
            JSON_BODY=$(echo "$JSON_BODY" | jq --arg k "$FLAG_KEY" --arg v "$2" '. + {($k): $v}')
            shift 2
            ;;
        esac
        ;;
      *)
        if [[ -z "$POSITIONAL_ARG" ]]; then
          POSITIONAL_ARG="$1"
        else
          POSITIONAL_ARG="$POSITIONAL_ARG $1"
        fi
        shift
        ;;
    esac
  done
  # Promote positional arg to the command-specific search key if not already set.
  if [[ -n "$POSITIONAL_ARG" ]] && ! echo "$JSON_BODY" | jq -e --arg k "$positional_key" 'has($k)' >/dev/null 2>&1; then
    JSON_BODY=$(echo "$JSON_BODY" | jq --arg k "$positional_key" --arg q "$POSITIONAL_ARG" '. + {($k): $q}')
  fi
}

# Convert a JSON object into a URL-encoded query string.
build_query_string() {
  echo "$1" | jq -r 'to_entries | map("\(.key)=\(.value | tostring | @uri)") | join("&")'
}

# Bodies are delivered as HTML unless --body-type says otherwise, so a plain
# paragraph with newlines collapses into one line on the recipient's screen.
# When the caller gives a body with no --body-type and no HTML tags, escape it
# and turn blank-line-separated blocks into <p> and single newlines into <br>.
# A body that already contains a known HTML element is passed through as
# HTML untouched. Detection is by element name, not "anything in angle
# brackets", so prose placeholders like "<Alice>" are still escaped.
default_body_type_html() {
  if echo "$JSON_BODY" | jq -e 'has("body") and (has("bodyType") | not)' >/dev/null 2>&1; then
    JSON_BODY=$(echo "$JSON_BODY" | jq '
      if (.body | test("</?(p|br|div|span|a|b|i|u|strong|em|ul|ol|li|h[1-6]|table|thead|tbody|tr|td|th|blockquote|pre|code|img|hr|html|body)(\\s[^>]*)?/?>"; "i")) then . + {bodyType: "html"}
      else . + {
        bodyType: "html",
        body: (.body
          | gsub("&"; "&amp;") | gsub("<"; "&lt;") | gsub(">"; "&gt;")
          | gsub("\\r\\n"; "\n")
          | split("\n\n+"; "")
          | map(gsub("^\\s+|\\s+$"; "") | select(length > 0) | "<p>" + gsub("\n"; "<br>") + "</p>")
          | join(""))
      } end')
  fi
}

# HTTP wrapper. Prints the response body (pretty-printed) on success, exits
# non-zero on HTTP >= 400 with the error printed to stderr.
#
# Empty / 204 responses are handled — `jq .` on an empty string errors with
# `parse error: (null)`, so we synthesise `{"status":<code>}` instead.
api_call() {
  local method="$1" path="$2" body="${3:-}"
  local resp http_code body_str
  if [[ -n "$body" ]]; then
    resp=$(synatra_curl -s -w "\n%{http_code}" -X "$method" \
      -H "Authorization: Bearer $API_KEY" \
      -H "Content-Type: application/json" \
      -d "$body" "${BASE_URL}${path}")
  else
    resp=$(synatra_curl -s -w "\n%{http_code}" -X "$method" \
      -H "Authorization: Bearer $API_KEY" \
      "${BASE_URL}${path}")
  fi
  http_code=$(echo "$resp" | tail -1)
  body_str=$(echo "$resp" | sed '$d')
  if [[ "$http_code" -ge 400 ]]; then
    echo "ERROR: $method $path -> HTTP $http_code" >&2
    if [[ -n "$body_str" ]]; then
      echo "$body_str" | jq . 2>/dev/null || echo "$body_str" >&2
    fi
    exit 1
  fi
  if [[ -z "$body_str" ]]; then
    # No body (e.g. HTTP 204 No Content). Synthesize a minimal JSON so
    # downstream `| jq` chains in the user's shell continue to work.
    jq -n --arg status "$http_code" '{ok: true, status: ($status | tonumber)}'
  else
    echo "$body_str" | jq . 2>/dev/null || echo "$body_str"
  fi
}

warn_missing_search_ids() {
  local body="$1" missing total
  missing=$(printf '%s' "$body" | jq '[.data.results[]? | select((.id // "") == "")] | length' 2>/dev/null || echo 0)
  total=$(printf '%s' "$body" | jq '.data.results | length' 2>/dev/null || echo 0)
  if [[ "$missing" =~ ^[0-9]+$ ]] && [[ "$total" =~ ^[0-9]+$ ]] && [[ "$missing" -gt 0 ]]; then
    echo "WARNING: $missing/$total search result(s) have no Synatra canonical id, which the Postgres search always returns: report it. Do not use providerMessageId/gmailId with get/content/reply/forward/draft endpoints." >&2
  fi
}

# Post a draft create / reply / forward and auto-poll the resulting draft
# until provider sync reaches a terminal state (`synced` or `failed`).
# Prints the final draft state as JSON on stdout.
#
# Why poll here instead of in the API: the create endpoint persists the
# local draft and returns immediately with `syncStatus: "pending"`. The
# provider sync runs in the background. Without this loop the assistant
# would only see the optimistic "pending" response and not know when (or
# whether) the provider draft actually landed. Reporting the truth back
# to the assistant is cheap on the client side and avoids forcing every
# server-side caller to pay the synchronous Azure round-trip.
post_draft_and_wait() {
  local method="$1" path="$2" body="$3"
  local resp http_code body_str draft_id status sync_error attempt
  resp=$(synatra_curl -s -w "\n%{http_code}" -X "$method" \
    -H "Authorization: Bearer $API_KEY" \
    -H "Content-Type: application/json" \
    -d "$body" "${BASE_URL}${path}")
  http_code=$(echo "$resp" | tail -1)
  body_str=$(echo "$resp" | sed '$d')
  if [[ "$http_code" -ge 400 ]]; then
    echo "ERROR: $method $path -> HTTP $http_code" >&2
    if [[ -n "$body_str" ]]; then
      echo "$body_str" | jq . 2>/dev/null >&2 || echo "$body_str" >&2
    fi
    exit 1
  fi
  draft_id=$(echo "$body_str" | jq -r '.data.draftId // ""')
  if [[ -z "$draft_id" ]]; then
    # Server didn't return a draftId — print the response verbatim so
    # the caller can decide what to do.
    echo "$body_str" | jq .
    return
  fi
  attempt=1
  while [[ $attempt -le 15 ]]; do
    sleep 1
    local poll_resp poll_code poll_body
    poll_resp=$(synatra_curl -s -w "\n%{http_code}" \
      -H "Authorization: Bearer $API_KEY" \
      "${BASE_URL}/api/v1/synatra/emails/drafts/${draft_id}")
    poll_code=$(echo "$poll_resp" | tail -1)
    poll_body=$(echo "$poll_resp" | sed '$d')
    if [[ "$poll_code" -ge 400 ]]; then
      echo "ERROR: poll attempt $attempt -> HTTP $poll_code" >&2
      echo "$poll_body" | jq . 2>/dev/null >&2 || echo "$poll_body" >&2
      exit 1
    fi
    status=$(echo "$poll_body" | jq -r '.data.syncStatus // "unknown"')
    if [[ "$status" == "synced" ]] || [[ "$status" == "failed" ]]; then
      # Surface the terminal draft state. If failed, the response body
      # carries `syncError` and we exit non-zero so the assistant sees
      # the failure.
      echo "$poll_body" | jq .
      if [[ "$status" == "failed" ]]; then
        sync_error=$(echo "$poll_body" | jq -r '.data.syncError // "unknown error"')
        echo "ERROR: draft $draft_id failed to sync: $sync_error" >&2
        exit 1
      fi
      return
    fi
    attempt=$((attempt + 1))
  done
  # Timeout — surface whatever state we last saw with a warning.
  echo "WARNING: draft $draft_id still pending after 15 polls; provider sync may complete asynchronously" >&2
  echo "$body_str" | jq .
}

require_epoch_ms() {
  local name="$1" value="$2"
  [[ "$value" =~ ^[1-9][0-9]*$ ]] || { echo "ERROR: $name must be a positive epoch-millisecond integer" >&2; exit 1; }
}

require_positive_integer() {
  local name="$1" value="$2"
  [[ "$value" =~ ^[1-9][0-9]*$ ]] || { echo "ERROR: $name must be a positive integer" >&2; exit 1; }
}

require_future_epoch_ms() {
  local name="$1" value="$2" now_ms
  require_epoch_ms "$name" "$value"
  now_ms=$(($(date +%s) * 1000))
  [[ "$value" -gt "$now_ms" ]] || { echo "ERROR: $name must be in the future" >&2; exit 1; }
}

triage_decide() {
  local thread_id="${1:-}"
  [[ -n "$thread_id" ]] || { echo "ERROR: triage decide requires <threadId>" >&2; exit 1; }
  shift
  local action="" mode="" return_at="" start_at="" duration_minutes="" starter_prompt=""
  local assignee_user="" assignee_team="" due_at=""
  local delete_reason="" scope="" note="" archive="" work_item_id="" decision_version=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --action) action="${2:-}"; shift 2 ;;
      --mode) mode="${2:-}"; shift 2 ;;
      --return-at) return_at="${2:-}"; shift 2 ;;
      --start-at) start_at="${2:-}"; shift 2 ;;
      --duration-minutes) duration_minutes="${2:-}"; shift 2 ;;
      --starter-prompt) starter_prompt="${2:-}"; shift 2 ;;
      --assignee-user) assignee_user="${2:-}"; shift 2 ;;
      --assignee-team) assignee_team="${2:-}"; shift 2 ;;
      --due-at) due_at="${2:-}"; shift 2 ;;
      --delete-reason) delete_reason="${2:-}"; shift 2 ;;
      --scope) scope="${2:-}"; shift 2 ;;
      --note) note="${2:-}"; shift 2 ;;
      --archive) archive="${2:-}"; shift 2 ;;
      --work-item-id) work_item_id="${2:-}"; shift 2 ;;
      --decision-version) decision_version="${2:-}"; shift 2 ;;
      *) echo "ERROR: Unknown triage decide option: $1" >&2; exit 1 ;;
    esac
  done
  [[ -n "$action" ]] || { echo "ERROR: triage decide requires --action" >&2; exit 1; }
  [[ -n "$decision_version" ]] || { echo "ERROR: triage decide requires --decision-version from triage queue" >&2; exit 1; }
  local contract propagate=false
  case "$action" in
    do)
      mode="${mode:-reply}"
      [[ "$mode" == "reply" || "$mode" == "ask_luna" || "$mode" == "schedule" ]] || { echo "ERROR: do mode must be reply, ask_luna, or schedule" >&2; exit 1; }
      [[ -z "$start_at" ]] || require_future_epoch_ms --start-at "$start_at"
      [[ -z "$duration_minutes" ]] || require_positive_integer --duration-minutes "$duration_minutes"
      contract=$(jq -n --arg mode "$mode" --arg startAt "$start_at" --arg durationMinutes "$duration_minutes" --arg starterPrompt "$starter_prompt" --arg note "$note" '{kind:"do",mode:$mode} + (if $startAt == "" then {} else {startAt:($startAt|tonumber)} end) + (if $durationMinutes == "" then {} else {durationMinutes:($durationMinutes|tonumber)} end) + (if $starterPrompt == "" then {} else {starterPrompt:$starterPrompt} end) + (if $note == "" then {} else {note:$note} end)')
      ;;
    defer)
      mode="${mode:-snooze_until}"
      [[ "$mode" == "snooze_until" || "$mode" == "snooze_until_reply_or_date" ]] || { echo "ERROR: defer mode is invalid" >&2; exit 1; }
      [[ -n "$return_at" ]] || { echo "ERROR: defer requires --return-at EPOCH_MS" >&2; exit 1; }
      require_future_epoch_ms --return-at "$return_at"
      contract=$(jq -n --arg mode "$mode" --argjson returnAt "$return_at" --arg note "$note" '{kind:"defer",mode:$mode,returnAt:$returnAt} + (if $note == "" then {} else {note:$note} end)')
      ;;
    delegate)
      mode="${mode:-handoff}"
      [[ "$mode" == "handoff" || "$mode" == "handoff_with_deadline" || "$mode" == "handoff_and_watch" ]] || { echo "ERROR: delegate mode is invalid" >&2; exit 1; }
      [[ -z "$assignee_user" || -z "$assignee_team" ]] || { echo "ERROR: choose only one of --assignee-user or --assignee-team" >&2; exit 1; }
      [[ -n "$assignee_user" || -n "$assignee_team" ]] || { echo "ERROR: delegate requires --assignee-user or --assignee-team" >&2; exit 1; }
      if [[ "$mode" == "handoff_with_deadline" ]]; then
        [[ -n "$due_at" ]] || { echo "ERROR: handoff_with_deadline requires --due-at EPOCH_MS" >&2; exit 1; }
        require_future_epoch_ms --due-at "$due_at"
      fi
      if [[ -n "$assignee_user" ]]; then
        contract=$(jq -n --arg mode "$mode" --arg userId "$assignee_user" --arg dueAt "$due_at" --arg note "$note" '{kind:"delegate",mode:$mode,assignee:{kind:"user",userId:$userId}} + (if $dueAt == "" then {} else {dueAt:($dueAt|tonumber)} end) + (if $note == "" then {} else {note:$note} end)')
      else
        contract=$(jq -n --arg mode "$mode" --arg teamId "$assignee_team" --arg dueAt "$due_at" --arg note "$note" '{kind:"delegate",mode:$mode,assignee:{kind:"team",teamId:$teamId}} + (if $dueAt == "" then {} else {dueAt:($dueAt|tonumber)} end) + (if $note == "" then {} else {note:$note} end)')
      fi
      ;;
    done)
      [[ -z "$archive" || "$archive" == "true" || "$archive" == "false" ]] || { echo "ERROR: --archive must be true or false" >&2; exit 1; }
      propagate="${archive:-true}"
      contract=$(jq -n --arg note "$note" '{kind:"done"} + (if $note == "" then {} else {note:$note} end)')
      ;;
    delete)
      [[ "$delete_reason" == "one_off" || "$delete_reason" == "harmful" || "$delete_reason" == "low_value" || "$delete_reason" == "legitimate" ]] || { echo "ERROR: delete requires --delete-reason one_off|harmful|low_value|legitimate" >&2; exit 1; }
      if [[ "$delete_reason" == "harmful" || "$delete_reason" == "low_value" ]]; then
        scope="${scope:-sender}"
        [[ "$scope" == "sender" || "$scope" == "domain" ]] || { echo "ERROR: --scope must be sender or domain" >&2; exit 1; }
      elif [[ -n "$scope" ]]; then
        echo "ERROR: --scope is only valid for harmful or low_value" >&2; exit 1
      fi
      propagate=true
      contract=$(jq -n --arg reason "$delete_reason" --arg scope "$scope" --arg note "$note" '{kind:"delete",protectionClass:$reason} + (if $scope == "" then {} else {scope:$scope} end) + (if $note == "" then {} else {note:$note} end)')
      ;;
    *) echo "ERROR: --action must be do, defer, delegate, done, or delete" >&2; exit 1 ;;
  esac
  local body
  body=$(jq -n --arg threadId "$thread_id" --arg workItemId "$work_item_id" --arg decisionVersion "$decision_version" --argjson contract "$contract" --argjson propagate "$propagate" '{threadId:$threadId,contract:$contract,propagateToMailbox:$propagate} + (if $workItemId == "" then {} else {expectedWorkItemId:$workItemId} end) + (if $decisionVersion == "" then {} else {expectedDecisionVersion:$decisionVersion} end)')
  api_call POST /api/v1/synatra/inbox/triage/decision "$body"
}

category_mutation() {
  local target="$1" entity_id="${2:-}"
  [[ -n "$entity_id" ]] || { echo "ERROR: categories $target requires an entity id" >&2; exit 1; }
  shift 2
  local key="" label=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --key) key="${2:-}"; shift 2 ;;
      --label) label="${2:-}"; shift 2 ;;
      *) echo "ERROR: Unknown categories option: $1" >&2; exit 1 ;;
    esac
  done
  [[ -n "$key" ]] || { echo "ERROR: categories $target requires --key" >&2; exit 1; }
  local body path
  body=$(jq -n --arg key "$key" --arg category_label "$label" '{categoryKeys:[$key]} + (if $category_label == "" then {} else {categoryLabels:[$category_label]} end)')
  case "$target" in
    add-email) path="/api/v1/synatra/emails/${entity_id}/categories/add" ;;
    remove-email) path="/api/v1/synatra/emails/${entity_id}/categories/remove" ;;
    add-thread) path="/api/v1/synatra/emails/thread/${entity_id}/categories/add" ;;
    remove-thread) path="/api/v1/synatra/emails/thread/${entity_id}/categories/remove" ;;
    *) echo "ERROR: Unsupported category mutation: $target" >&2; exit 1 ;;
  esac
  api_call POST "$path" "$body"
}

# Canonical CLI write for Your lines stops: needs the dedicated transport and
# the person's explicit approval (`--confirm yes`).
canonical_write() {
  local operation="$1"
  local input_json="$2"
  if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]]; then
    echo "ERROR: this write requires the canonical synatra CLI transport" >&2
    exit 1
  fi
  if [[ "${SYNATRA_CLI_WRITE_CONFIRMED:-0}" != "1" ]]; then
    echo "ERROR: changing your lines requires --confirm yes after the person approved it" >&2
    exit 1
  fi
  local cli_status=0
  local cli_response
  cli_response=$(_synatra_cli_exec request \
    --env "$SYNATRA_ENV" \
    --operation "$operation" \
    --input "$input_json" \
    --confirm yes \
    --json) || cli_status=$?
  printf '%s\n' "$cli_response" | jq '.data'
  [[ "$cli_status" -eq 0 ]] || exit "$cli_status"
}

# --as word -> wire briefMode (how a morning brief stop shows in the brief).
lines_brief_mode() {
  case "${1:-}" in
    status|highlights) printf '%s' "$1" ;;
    *) echo "ERROR: --as must be status or highlights" >&2; exit 1 ;;
  esac
}

# MOMENT word -> wire moment.
lines_moment() {
  case "$1" in
    now|straight-away) echo "now" ;;
    morning) echo "morning" ;;
    end-of-day|endOfDay) echo "endOfDay" ;;
    weekend) echo "weekend" ;;
    *) echo "ERROR: moment must be now, morning, end-of-day or weekend" >&2; exit 1 ;;
  esac
}

# COND word (+ optional resolve pattern) -> condition JSON.
lines_condition() {
  local cond="${1:-always}" pattern="${2:-}"
  case "$cond" in
    always) jq -nc '{kind:"always"}' ;;
    unresolved:5|unresolved:10|unresolved:30|unresolved:60)
      jq -nc --argjson minutes "${cond#unresolved:}" --arg pattern "$pattern" \
        '{kind:"unresolvedAfter", minutes:$minutes} + (if $pattern == "" then {} else {resolvePattern:$pattern} end)' ;;
    waiting-on-me) jq -nc '{kind:"waitingOnMe"}' ;;
    unsure) jq -nc '{kind:"ariaUnsure"}' ;;
    zone:inner|zone:team|zone:clients) jq -nc --arg zone "${cond#zone:}" '{kind:"fromZone", zone:$zone}' ;;
    over:*:*)
      local rest="${cond#over:}"
      local amount="${rest%%:*}" currency="${rest#*:}"
      [[ "$amount" =~ ^[0-9]+(\.[0-9]+)?$ && "$currency" =~ ^[A-Z]{3}$ ]] || { echo "ERROR: over:AMOUNT:CUR needs a number and a three-letter currency code" >&2; exit 1; }
      jq -nc --argjson amount "$amount" --arg currency "$currency" '{kind:"overAmount", amount:$amount, currency:$currency}' ;;
    *) echo "ERROR: condition must be always, unresolved:5|10|30|60, waiting-on-me, over:AMOUNT:CUR, unsure or zone:inner|team|clients" >&2; exit 1 ;;
  esac
}

# ── Subcommand dispatch ─────────────────────────────────────────────────────

case "$SUB" in
  triage)
    TSUB="${1:-}"; shift || true
    case "$TSUB" in
      queue)
        MAILBOX_ADDRESS="" ENERGY="" LIMIT="10" INCLUDE_SNOOZED="false"
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --mailbox) MAILBOX_ADDRESS="${2:-}"; shift 2 ;;
            --energy) ENERGY="${2:-}"; shift 2 ;;
            --limit) LIMIT="${2:-}"; shift 2 ;;
            --include-snoozed) INCLUDE_SNOOZED="true"; shift ;;
            *) echo "ERROR: Unknown triage queue option: $1" >&2; exit 1 ;;
          esac
        done
        [[ -z "$ENERGY" || "$ENERGY" == "low" || "$ENERGY" == "medium" || "$ENERGY" == "high" ]] || { echo "ERROR: --energy must be low, medium, or high" >&2; exit 1; }
        require_positive_integer --limit "$LIMIT"
        QUERY_JSON=$(jq -n \
          --arg mailboxAddress "$MAILBOX_ADDRESS" \
          --arg energy "$ENERGY" \
          --argjson limit "$LIMIT" \
          --argjson includeSnoozed "$INCLUDE_SNOOZED" \
          '{limit:$limit, includeSnoozed:$includeSnoozed}
            + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)
            + (if $energy == "" then {} else {energy:$energy} end)')
        QS=$(build_query_string "$QUERY_JSON")
        api_call GET "/api/v1/synatra/inbox/triage?${QS}"
        ;;
      inspect)
        THREAD_ID="" WORK_ITEM_ID="" CANDIDATE_ID="" MAILBOX_SCOPE=""
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --thread-id) THREAD_ID="${2:-}"; shift 2 ;;
            --work-item-id) WORK_ITEM_ID="${2:-}"; shift 2 ;;
            --candidate-id) CANDIDATE_ID="${2:-}"; shift 2 ;;
            --mailbox) MAILBOX_SCOPE="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown triage inspect option: $1" >&2; exit 1 ;;
          esac
        done
        [[ -n "$THREAD_ID" || -n "$CANDIDATE_ID" ]] || { echo "ERROR: triage inspect requires --thread-id or --candidate-id" >&2; exit 1; }
        [[ -z "$THREAD_ID" || -z "$CANDIDATE_ID" ]] || { echo "ERROR: choose only one of --thread-id or --candidate-id" >&2; exit 1; }
        [[ -z "$WORK_ITEM_ID" || -n "$THREAD_ID" ]] || { echo "ERROR: --work-item-id requires --thread-id" >&2; exit 1; }
        [[ -z "$MAILBOX_SCOPE" || -n "$CANDIDATE_ID" ]] || { echo "ERROR: --mailbox is only valid with --candidate-id" >&2; exit 1; }
        QUERY_JSON=$(jq -n --arg threadId "$THREAD_ID" --arg workItemId "$WORK_ITEM_ID" --arg candidateId "$CANDIDATE_ID" --arg mailboxScope "$MAILBOX_SCOPE" '(if $threadId == "" then {} else {threadId:$threadId} end) + (if $workItemId == "" then {} else {workItemId:$workItemId} end) + (if $candidateId == "" then {} else {candidateId:$candidateId} end) + (if $mailboxScope == "" then {} else {mailboxScope:$mailboxScope} end)')
        QS=$(build_query_string "$QUERY_JSON")
        api_call GET "/api/v1/synatra/inbox/intelligence?${QS}"
        ;;
      decide) triage_decide "$@" ;;
      *) echo "ERROR: Unknown triage subcommand: $TSUB" >&2; exit 1 ;;
    esac
    ;;
  rule)
    RSUB="${1:-}"; shift || true
    [[ "$RSUB" == "decide" ]] || { echo "ERROR: rule supports only 'decide'" >&2; exit 1; }
    CANDIDATE_ID="${1:-}"; [[ -n "$CANDIDATE_ID" ]] || { echo "ERROR: rule decide requires <candidateId>" >&2; exit 1; }; shift
    [[ "${1:-}" == "--decision" && -n "${2:-}" ]] || { echo "ERROR: rule decide requires --decision" >&2; exit 1; }
    DECISION="$2"
    shift 2
    [[ $# -eq 0 ]] || { echo "ERROR: Unknown rule decide option: $1" >&2; exit 1; }
    case "$DECISION" in accept) DECISION=accepted ;; reject) DECISION=rejected ;; snooze) DECISION=snoozed ;; esac
    [[ "$DECISION" == "accepted" || "$DECISION" == "rejected" || "$DECISION" == "snoozed" ]] || { echo "ERROR: invalid rule decision" >&2; exit 1; }
    api_call POST "/api/v1/synatra/inbox/rule-candidates/${CANDIDATE_ID}/decision" "$(jq -n --arg decision "$DECISION" '{decision:$decision}')"
    ;;
  categories)
    CSUB="${1:-}"; shift || true
    case "$CSUB" in
      list)
        MAILBOX_SCOPE=""
        WORKSPACE_SCOPE="selected"
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --mailbox) MAILBOX_SCOPE="${2:-}"; shift 2 ;;
            --scope) WORKSPACE_SCOPE="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown categories list option: $1" >&2; exit 1 ;;
          esac
        done
        [[ "$WORKSPACE_SCOPE" == "selected" || "$WORKSPACE_SCOPE" == "accessible" ]] || { echo "ERROR: categories list --scope must be selected or accessible" >&2; exit 1; }
        [[ $# -eq 0 ]] || { echo "ERROR: Unknown categories list option: $1" >&2; exit 1; }
        if [[ "$WORKSPACE_SCOPE" == "accessible" ]]; then
          INPUT_JSON=$(jq -n --arg mailboxScope "$MAILBOX_SCOPE" 'if $mailboxScope == "" then {} else {mailboxScope:$mailboxScope} end')
          accessible_read emails.mailOrganisation.categories.list "$INPUT_JSON"
        elif [[ -n "$MAILBOX_SCOPE" ]]; then
          api_call GET "/api/v1/synatra/mail-organisation/categories?mailboxScope=$(printf '%s' "$MAILBOX_SCOPE" | jq -sRr @uri)"
        else
          api_call GET /api/v1/synatra/mail-organisation/categories
        fi
        ;;
      settings)
        WORKSPACE_SCOPE="selected"
        if [[ "${1:-}" == "--scope" ]]; then WORKSPACE_SCOPE="${2:-}"; shift 2; fi
        [[ $# -eq 0 ]] || { echo "ERROR: Unknown categories settings option: $1" >&2; exit 1; }
        [[ "$WORKSPACE_SCOPE" == "selected" || "$WORKSPACE_SCOPE" == "accessible" ]] || { echo "ERROR: categories settings --scope must be selected or accessible" >&2; exit 1; }
        if [[ "$WORKSPACE_SCOPE" == "accessible" ]]; then
          accessible_read emails.mailOrganisation.settings.get '{}'
        else
          api_call GET /api/v1/synatra/mail-organisation/settings
        fi
        ;;
      save)
        [[ "${1:-}" == "--json" && -n "${2:-}" ]] || { echo "ERROR: categories save requires --json <object>" >&2; exit 1; }
        [[ $# -eq 2 ]] || { echo "ERROR: categories save accepts only --json <object>" >&2; exit 1; }
        echo "$2" | jq -e 'type == "object"' >/dev/null || { echo "ERROR: --json must be a JSON object" >&2; exit 1; }
        api_call POST /api/v1/synatra/mail-organisation/categories "$2"
        ;;
      add-email|remove-email|add-thread|remove-thread) category_mutation "$CSUB" "$@" ;;
      *) echo "ERROR: Unknown categories subcommand: $CSUB" >&2; exit 1 ;;
    esac
    ;;
  domain-rules)
    DRSUB="${1:-}"; shift || true
    case "$DRSUB" in
      list)
        MAILBOX_SCOPE=""
        WORKSPACE_SCOPE="selected"
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --mailbox) MAILBOX_SCOPE="${2:-}"; shift 2 ;;
            --scope) WORKSPACE_SCOPE="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown domain-rules list option: $1" >&2; exit 1 ;;
          esac
        done
        [[ "$WORKSPACE_SCOPE" == "selected" || "$WORKSPACE_SCOPE" == "accessible" ]] || { echo "ERROR: domain-rules list --scope must be selected or accessible" >&2; exit 1; }
        [[ $# -eq 0 ]] || { echo "ERROR: Unknown domain-rules list option: $1" >&2; exit 1; }
        if [[ "$WORKSPACE_SCOPE" == "accessible" ]]; then
          INPUT_JSON=$(jq -n --arg mailboxScope "$MAILBOX_SCOPE" 'if $mailboxScope == "" then {} else {mailboxScope:$mailboxScope} end')
          accessible_read emails.mailOrganisation.domainRules.list "$INPUT_JSON"
        elif [[ -n "$MAILBOX_SCOPE" ]]; then
          api_call GET "/api/v1/synatra/mail-organisation/domain-rules?mailboxScope=$(printf '%s' "$MAILBOX_SCOPE" | jq -sRr @uri)"
        else
          api_call GET /api/v1/synatra/mail-organisation/domain-rules
        fi
        ;;
      save)
        [[ "${1:-}" == "--json" && -n "${2:-}" && $# -eq 2 ]] || { echo "ERROR: domain-rules save requires --json <object>" >&2; exit 1; }
        echo "$2" | jq -e 'type == "object"' >/dev/null || { echo "ERROR: --json must be a JSON object" >&2; exit 1; }
        api_call POST /api/v1/synatra/mail-organisation/domain-rules "$2"
        ;;
      delete)
        RULE_ID="${1:-}"; [[ -n "$RULE_ID" ]] || { echo "ERROR: domain-rules delete requires <ruleId>" >&2; exit 1; }; shift
        MAILBOX_SCOPE=""; DOMAIN=""
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --mailbox) MAILBOX_SCOPE="${2:-}"; shift 2 ;;
            --domain) DOMAIN="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown domain-rules delete option: $1" >&2; exit 1 ;;
          esac
        done
        QUERY_JSON=$(jq -n --arg mailboxScope "$MAILBOX_SCOPE" --arg domain "$DOMAIN" '(if $mailboxScope == "" then {} else {mailboxScope:$mailboxScope} end) + (if $domain == "" then {} else {domain:$domain} end)')
        QS=$(build_query_string "$QUERY_JSON")
        if [[ -n "$QS" ]]; then
          api_call DELETE "/api/v1/synatra/mail-organisation/domain-rules/${RULE_ID}?$QS"
        else
          api_call DELETE "/api/v1/synatra/mail-organisation/domain-rules/${RULE_ID}"
        fi
        ;;
      *) echo "ERROR: Unknown domain-rules subcommand: $DRSUB" >&2; exit 1 ;;
    esac
    ;;
  routing-policies)
    RPSUB="${1:-}"; shift || true
    case "$RPSUB" in
      list)
        MAILBOX_SCOPE=""
        WORKSPACE_SCOPE="selected"
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --mailbox) MAILBOX_SCOPE="${2:-}"; shift 2 ;;
            --scope) WORKSPACE_SCOPE="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown routing-policies list option: $1" >&2; exit 1 ;;
          esac
        done
        [[ "$WORKSPACE_SCOPE" == "selected" || "$WORKSPACE_SCOPE" == "accessible" ]] || { echo "ERROR: routing-policies list --scope must be selected or accessible" >&2; exit 1; }
        [[ $# -eq 0 ]] || { echo "ERROR: Unknown routing-policies list option: $1" >&2; exit 1; }
        if [[ "$WORKSPACE_SCOPE" == "accessible" ]]; then
          INPUT_JSON=$(jq -n --arg mailboxId "$MAILBOX_SCOPE" 'if $mailboxId == "" then {} else {mailboxId:$mailboxId} end')
          accessible_read emails.routingPolicies.list "$INPUT_JSON"
        elif [[ -n "$MAILBOX_SCOPE" ]]; then
          api_call GET "/api/v1/synatra/email-routing/policies?mailboxId=$(printf '%s' "$MAILBOX_SCOPE" | jq -sRr @uri)"
        else
          api_call GET /api/v1/synatra/email-routing/policies
        fi
        ;;
      create)
        [[ "${1:-}" == "--json" && -n "${2:-}" && $# -eq 2 ]] || { echo "ERROR: routing-policies create requires --json <object>" >&2; exit 1; }
        echo "$2" | jq -e 'type == "object"' >/dev/null || { echo "ERROR: --json must be a JSON object" >&2; exit 1; }
        api_call POST /api/v1/synatra/email-routing/policies "$2"
        ;;
      update)
        POLICY_ID="${1:-}"; [[ -n "$POLICY_ID" ]] || { echo "ERROR: routing-policies update requires <policyId>" >&2; exit 1; }; shift
        [[ "${1:-}" == "--json" && -n "${2:-}" && $# -eq 2 ]] || { echo "ERROR: routing-policies update requires --json <object>" >&2; exit 1; }
        echo "$2" | jq -e 'type == "object"' >/dev/null || { echo "ERROR: --json must be a JSON object" >&2; exit 1; }
        api_call PATCH "/api/v1/synatra/email-routing/policies/${POLICY_ID}" "$2"
        ;;
      delete)
        POLICY_ID="${1:-}"; [[ -n "$POLICY_ID" && $# -eq 1 ]] || { echo "ERROR: routing-policies delete requires <policyId>" >&2; exit 1; }
        api_call DELETE "/api/v1/synatra/email-routing/policies/${POLICY_ID}"
        ;;
      *) echo "ERROR: Unknown routing-policies subcommand: $RPSUB" >&2; exit 1 ;;
    esac
    ;;
  lines)
    LSUB="${1:-}"; shift || true
    case "$LSUB" in
      get)
        LINES_MAILBOX=""
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --mailbox) LINES_MAILBOX="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown lines get option: $1" >&2; exit 1 ;;
          esac
        done
        selected_read emails.lines.get "$(jq -n --arg mailboxAddress "$LINES_MAILBOX" \
          'if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end')"
        ;;
      stop)
        STOP_ACTION="${1:-}"; shift || true
        case "$STOP_ACTION" in
          add)
            LINE_KEY="" MOMENT="" WHEN="always" PATTERN="" FEEDER_JSON="" LINES_MAILBOX="" BRIEF_MODE=""
            while [[ $# -gt 0 ]]; do
              case "$1" in
                --line) LINE_KEY="${2:-}"; shift 2 ;;
                --moment) MOMENT="$(lines_moment "${2:-}")"; shift 2 ;;
                --as) BRIEF_MODE="$(lines_brief_mode "${2:-}")"; shift 2 ;;
                --when) WHEN="${2:-}"; shift 2 ;;
                --resolve-pattern) PATTERN="${2:-}"; shift 2 ;;
                --feeder-rule) FEEDER_JSON="$(jq -nc --arg id "${2:-}" '{kind:"domainRule", ruleId:$id}')"; shift 2 ;;
                --feeder-sender) FEEDER_JSON="$(jq -nc --arg id "${2:-}" '{kind:"senderPolicy", policyId:$id}')"; shift 2 ;;
                --feeder-company) FEEDER_JSON="$(jq -nc --arg id "${2:-}" '{kind:"companyRule", companyId:$id}')"; shift 2 ;;
                --mailbox) LINES_MAILBOX="${2:-}"; shift 2 ;;
                *) echo "ERROR: Unknown lines stop add option: $1" >&2; exit 1 ;;
              esac
            done
            [[ -n "$LINE_KEY" && -n "$MOMENT" ]] || { echo "ERROR: lines stop add requires --line and --moment" >&2; exit 1; }
            CONDITION_JSON="$(lines_condition "$WHEN" "$PATTERN")"
            canonical_write emails.lines.stop.add "$(jq -nc \
              --arg lineKey "$LINE_KEY" --arg moment "$MOMENT" --argjson condition "$CONDITION_JSON" \
              --arg feeder "$FEEDER_JSON" --arg mailboxAddress "$LINES_MAILBOX" --arg briefMode "$BRIEF_MODE" \
              '{lineKey:$lineKey, moment:$moment, condition:$condition,
                scope:(if $feeder == "" then "line" else {feeder:($feeder | fromjson)} end)}
               + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)
               + (if $briefMode == "" then {} else {briefMode:$briefMode} end)')"
            ;;
          update)
            STOP_ID="${1:-}"
            [[ -n "$STOP_ID" && "$STOP_ID" != --* ]] || { echo "ERROR: lines stop update requires <stopId>" >&2; exit 1; }
            shift
            WHEN="" PATTERN="" BRIEF_MODE=""
            while [[ $# -gt 0 ]]; do
              case "$1" in
                --when) WHEN="${2:-}"; shift 2 ;;
                --as) BRIEF_MODE="$(lines_brief_mode "${2:-}")"; shift 2 ;;
                --resolve-pattern) PATTERN="${2:-}"; shift 2 ;;
                *) echo "ERROR: Unknown lines stop update option: $1" >&2; exit 1 ;;
              esac
            done
            [[ -n "$WHEN" ]] || { echo "ERROR: lines stop update requires --when" >&2; exit 1; }
            CONDITION_JSON="$(lines_condition "$WHEN" "$PATTERN")"
            canonical_write emails.lines.stop.update "$(jq -nc --arg stopId "$STOP_ID" \
              --argjson condition "$CONDITION_JSON" --arg briefMode "$BRIEF_MODE" \
              '{stopId:$stopId, condition:$condition} + (if $briefMode == "" then {} else {briefMode:$briefMode} end)')"
            ;;
          remove)
            STOP_ID="${1:-}"
            [[ -n "$STOP_ID" && "$STOP_ID" != --* ]] || { echo "ERROR: lines stop remove requires <stopId>" >&2; exit 1; }
            shift
            [[ $# -eq 0 ]] || { echo "ERROR: Unknown lines stop remove option: $1" >&2; exit 1; }
            canonical_write emails.lines.stop.remove "$(jq -nc --arg stopId "$STOP_ID" '{stopId:$stopId}')"
            ;;
          *) echo "ERROR: lines stop supports: add | update <stopId> | remove <stopId>" >&2; exit 1 ;;
        esac
        ;;
      search)
        SEARCH_TEXT="${1:-}"
        [[ -n "$SEARCH_TEXT" && "$SEARCH_TEXT" != --* ]] || { echo "ERROR: lines search requires <text>" >&2; exit 1; }
        shift
        LINES_MAILBOX=""
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --mailbox) LINES_MAILBOX="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown lines search option: $1" >&2; exit 1 ;;
          esac
        done
        selected_read emails.lines.search "$(jq -nc --arg q "$SEARCH_TEXT" --arg mailboxAddress "$LINES_MAILBOX" \
          '{q:$q} + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)')"
        ;;
      feeder)
        [[ "${1:-}" == "add" ]] || { echo "ERROR: lines feeder supports: add <sender>" >&2; exit 1; }
        SENDER="${2:-}"
        [[ -n "$SENDER" && "$SENDER" != --* ]] || { echo "ERROR: lines feeder add requires <sender>" >&2; exit 1; }
        shift 2
        LINE_KEY="" SCOPE="domain" LINES_MAILBOX=""
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --to) LINE_KEY="${2:-}"; shift 2 ;;
            --scope) SCOPE="${2:-}"; shift 2 ;;
            --mailbox) LINES_MAILBOX="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown lines feeder add option: $1" >&2; exit 1 ;;
          esac
        done
        [[ -n "$LINE_KEY" ]] || { echo "ERROR: lines feeder add requires --to" >&2; exit 1; }
        [[ "$SCOPE" == "domain" || "$SCOPE" == "sender" ]] || { echo "ERROR: --scope must be domain or sender" >&2; exit 1; }
        canonical_write emails.lines.feeder.add "$(jq -nc --arg sender "$SENDER" --arg toLineKey "$LINE_KEY" \
          --arg scope "$SCOPE" --arg mailboxAddress "$LINES_MAILBOX" \
          '{sender:$sender, toLineKey:$toLineKey, scope:$scope}
           + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)')"
        ;;
      question)
        QUESTION_ACTION="${1:-}"
        QUESTION_ID="${2:-}"
        [[ -n "$QUESTION_ID" && "$QUESTION_ID" != --* ]] || { echo "ERROR: lines question $QUESTION_ACTION requires <questionId>" >&2; exit 1; }
        shift 2
        LINE_KEY="" SCOPE="domain" LINES_MAILBOX="" SNOOZE_DAYS="7"
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --line) LINE_KEY="${2:-}"; shift 2 ;;
            --scope) SCOPE="${2:-}"; shift 2 ;;
            --mailbox) LINES_MAILBOX="${2:-}"; shift 2 ;;
            --stop-asking) SNOOZE_DAYS="0"; shift ;;
            *) echo "ERROR: Unknown lines question option: $1" >&2; exit 1 ;;
          esac
        done
        case "$QUESTION_ACTION" in
          answer)
            [[ -n "$LINE_KEY" ]] || { echo "ERROR: lines question answer requires --line" >&2; exit 1; }
            [[ "$SCOPE" == "domain" || "$SCOPE" == "sender" ]] || { echo "ERROR: --scope must be domain or sender" >&2; exit 1; }
            canonical_write emails.lines.question.answer "$(jq -nc --arg candidateId "$QUESTION_ID" \
              --arg toLineKey "$LINE_KEY" --arg scope "$SCOPE" --arg mailboxAddress "$LINES_MAILBOX" \
              '{candidateId:$candidateId, toLineKey:$toLineKey, scope:$scope}
               + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)')"
            ;;
          dismiss)
            canonical_write emails.lines.question.dismiss "$(jq -nc --arg candidateId "$QUESTION_ID" \
              --argjson snoozeDays "$SNOOZE_DAYS" --arg mailboxAddress "$LINES_MAILBOX" \
              '{candidateId:$candidateId, snoozeDays:$snoozeDays}
               + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)')"
            ;;
          *) echo "ERROR: lines question supports: answer <questionId> | dismiss <questionId>" >&2; exit 1 ;;
        esac
        ;;
      sentence)
        LINE_KEY="" LINE_NAME="" ENDS_UP="" STOPS_JSON="[]"
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --line) LINE_KEY="${2:-}"; shift 2 ;;
            --name) LINE_NAME="${2:-}"; shift 2 ;;
            --ends-up) ENDS_UP="${2:-}"; shift 2 ;;
            --stop)
              STOP_SPEC="${2:-}"
              STOP_MOMENT="$(lines_moment "${STOP_SPEC%%=*}")"
              if [[ "$STOP_SPEC" == *=* ]]; then STOP_COND="${STOP_SPEC#*=}"; else STOP_COND="always"; fi
              STOP_CONDITION_JSON="$(lines_condition "$STOP_COND")"
              STOPS_JSON="$(jq -nc --argjson stops "$STOPS_JSON" --arg moment "$STOP_MOMENT" \
                --argjson condition "$STOP_CONDITION_JSON" '$stops + [{moment:$moment, condition:$condition}]')"
              shift 2 ;;
            *) echo "ERROR: Unknown lines sentence option: $1" >&2; exit 1 ;;
          esac
        done
        [[ -n "$LINE_KEY" && -n "$LINE_NAME" ]] || { echo "ERROR: lines sentence requires --line and --name" >&2; exit 1; }
        case "$ENDS_UP" in
          inbox|reading|archive|junk|trash) ;;
          *) echo "ERROR: --ends-up must be inbox, reading, archive, junk or trash" >&2; exit 1 ;;
        esac
        selected_read emails.lines.sentence.preview "$(jq -nc --arg lineKey "$LINE_KEY" --arg lineName "$LINE_NAME" \
          --arg place "$ENDS_UP" --argjson stops "$STOPS_JSON" \
          '{lineKey:$lineKey, lineName:$lineName, stops:$stops, endsUp:{kind:"place", place:$place}}')"
        ;;
      mailbox)
        [[ "${1:-}" == "get" && -n "${2:-}" && "${2:-}" != --* ]] || { echo "ERROR: lines mailbox supports: get <address>" >&2; exit 1; }
        selected_read emails.lines.get "$(jq -nc --arg mailboxAddress "$2" '{mailboxAddress:$mailboxAddress}')"
        ;;
      handoff)
        HANDOFF_ACTION="${1:-}"; shift || true
        case "$HANDOFF_ACTION" in
          list)
            HANDOFF_STATE="" LINES_MAILBOX=""
            while [[ $# -gt 0 ]]; do
              case "$1" in
                --state) HANDOFF_STATE="${2:-}"; shift 2 ;;
                --mailbox) LINES_MAILBOX="${2:-}"; shift 2 ;;
                *) echo "ERROR: Unknown lines handoff list option: $1" >&2; exit 1 ;;
              esac
            done
            case "$HANDOFF_STATE" in
              ""|pending|active|declined|returned|revoked) ;;
              *) echo "ERROR: --state must be pending, active, declined, returned or revoked" >&2; exit 1 ;;
            esac
            selected_read emails.lines.handoff.list "$(jq -nc --arg state "$HANDOFF_STATE" --arg mailboxAddress "$LINES_MAILBOX" \
              '(if $state == "" then {} else {state:$state} end) + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)')"
            ;;
          create)
            LINE_KEY="" TO_USER="" HISTORY_DAYS=""
            while [[ $# -gt 0 ]]; do
              case "$1" in
                --line) LINE_KEY="${2:-}"; shift 2 ;;
                --to) TO_USER="${2:-}"; shift 2 ;;
                --history-days) HISTORY_DAYS="${2:-}"; shift 2 ;;
                *) echo "ERROR: Unknown lines handoff create option: $1" >&2; exit 1 ;;
              esac
            done
            [[ -n "$LINE_KEY" && -n "$TO_USER" ]] || { echo "ERROR: lines handoff create requires --line and --to" >&2; exit 1; }
            [[ -z "$HISTORY_DAYS" || "$HISTORY_DAYS" =~ ^([0-9]|1[0-4])$ ]] || { echo "ERROR: --history-days must be 0 to 14" >&2; exit 1; }
            canonical_write emails.lines.handoff.create "$(jq -nc --arg lineKey "$LINE_KEY" --arg toUserId "$TO_USER" --arg days "$HISTORY_DAYS" \
              '{lineKey:$lineKey, toUserId:$toUserId} + (if $days == "" then {} else {includeHistoryDays:($days|tonumber)} end)')"
            ;;
          accept|decline|return|revoke)
            HANDOFF_ID="${1:-}"
            [[ -n "$HANDOFF_ID" && "$HANDOFF_ID" != --* ]] || { echo "ERROR: lines handoff $HANDOFF_ACTION requires <handoffId>" >&2; exit 1; }
            shift
            STOP_SPEC=""
            while [[ $# -gt 0 ]]; do
              case "$1" in
                --stop) [[ "$HANDOFF_ACTION" == "accept" ]] || { echo "ERROR: --stop applies to accept only" >&2; exit 1; }; STOP_SPEC="${2:-}"; shift 2 ;;
                *) echo "ERROR: Unknown lines handoff $HANDOFF_ACTION option: $1" >&2; exit 1 ;;
              esac
            done
            if [[ "$HANDOFF_ACTION" != "accept" ]]; then
              canonical_write "emails.lines.handoff.$HANDOFF_ACTION" "$(jq -nc --arg handoffId "$HANDOFF_ID" '{handoffId:$handoffId}')"
            else
              case "$STOP_SPEC" in
                "") STOP_JSON="" ;;
                none) STOP_JSON="null" ;;
                morning:status|morning:highlights) STOP_JSON="$(jq -nc --arg briefMode "${STOP_SPEC#morning:}" '{moment:"morning", briefMode:$briefMode}')" ;;
                now|now=*)
                  if [[ "$STOP_SPEC" == now=* ]]; then STOP_COND="${STOP_SPEC#now=}"; else STOP_COND="always"; fi
                  STOP_JSON="$(jq -nc --argjson condition "$(lines_condition "$STOP_COND")" '{moment:"now", condition:$condition}')" ;;
                *) echo "ERROR: --stop must be morning:highlights, morning:status, now[=COND] or none" >&2; exit 1 ;;
              esac
              canonical_write emails.lines.handoff.accept "$(jq -nc --arg handoffId "$HANDOFF_ID" --arg stop "$STOP_JSON" \
                '{handoffId:$handoffId} + (if $stop == "" then {} else {stop:($stop|fromjson)} end)')"
            fi
            ;;
          *) echo "ERROR: lines handoff supports: list | create | accept|decline|return|revoke <handoffId>" >&2; exit 1 ;;
        esac
        ;;
      *) echo "ERROR: lines supports: get | search | feeder add | stop add|update|remove | question answer|dismiss | sentence | mailbox get | handoff" >&2; exit 1 ;;
    esac
    ;;
  starting-lines)
    SLSUB="${1:-}"; shift || true
    case "$SLSUB" in
      get)
        [[ $# -eq 0 ]] || { echo "ERROR: Unknown starting-lines get option: $1" >&2; exit 1; }
        selected_read emails.lines.startingLines.get '{}'
        ;;
      set)
        TEMPLATE_JSON=""
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --json) TEMPLATE_JSON="${2:-}"; shift 2 ;;
            *) echo "ERROR: Unknown starting-lines set option: $1" >&2; exit 1 ;;
          esac
        done
        printf '%s' "$TEMPLATE_JSON" | jq -e '.lines | type == "array"' >/dev/null 2>&1 \
          || { echo "ERROR: starting-lines set requires --json '{\"lines\":[...]}'" >&2; exit 1; }
        canonical_write emails.lines.startingLines.set "$(printf '%s' "$TEMPLATE_JSON" | jq -c '{lines:.lines}')"
        ;;
      *) echo "ERROR: starting-lines supports: get | set" >&2; exit 1 ;;
    esac
    ;;
  routing-inspection)
    MAILBOX_ADDRESS=""
    EMAIL_JSON=""
    THREAD_JSON=""
    while [[ $# -gt 0 ]]; do
      case "$1" in
        --mailbox) MAILBOX_ADDRESS="${2:-}"; shift 2 ;;
        --email-json) EMAIL_JSON="${2:-}"; shift 2 ;;
        --thread-json) THREAD_JSON="${2:-}"; shift 2 ;;
        *) echo "ERROR: Unknown routing-inspection option: $1" >&2; exit 1 ;;
      esac
    done
    [[ -n "$MAILBOX_ADDRESS" ]] || { echo "ERROR: routing-inspection requires --mailbox" >&2; exit 1; }
    [[ -n "$EMAIL_JSON" ]] || { echo "ERROR: routing-inspection requires --email-json" >&2; exit 1; }
    printf '%s' "$EMAIL_JSON" | jq -e '
      type == "object" and
      ((.id // "") | type == "string" and length > 0) and
      ((.subject // "") | type == "string") and
      ((.from // "") | type == "string" and length > 0) and
      (.isDraft | type == "boolean")
    ' >/dev/null || {
      echo "ERROR: --email-json must contain id, subject, from, and boolean isDraft" >&2
      exit 1
    }
    if [[ -n "$THREAD_JSON" ]]; then
      printf '%s' "$THREAD_JSON" | jq -e 'type == "object" and ((.id // "") | type == "string" and length > 0)' >/dev/null || {
        echo "ERROR: --thread-json must be an object containing id" >&2
        exit 1
      }
      JSON_BODY=$(jq -n \
        --arg mailboxAddress "$MAILBOX_ADDRESS" \
        --argjson email "$EMAIL_JSON" \
        --argjson threadSummary "$THREAD_JSON" \
        '{mailboxAddress:$mailboxAddress, emails:[$email], threadSummary:$threadSummary}')
    else
      JSON_BODY=$(jq -n \
        --arg mailboxAddress "$MAILBOX_ADDRESS" \
        --argjson email "$EMAIL_JSON" \
        '{mailboxAddress:$mailboxAddress, emails:[$email]}')
    fi
    selected_read emails.routingInspection.get "$JSON_BODY"
    ;;
  organise-domain)
    ODSUB="${1:-}"; shift || true
    [[ "$ODSUB" == "preview" || "$ODSUB" == "apply" ]] || { echo "ERROR: organise-domain supports preview or apply" >&2; exit 1; }
    build_json_body query "$@"
    [[ "$(echo "$JSON_BODY" | jq -r '.domain // empty')" != "" ]] || { echo "ERROR: organise-domain $ODSUB requires --domain" >&2; exit 1; }
    if [[ "$ODSUB" == "apply" ]]; then
      [[ "$(echo "$JSON_BODY" | jq -r '.categoryKey // empty')" != "" ]] || { echo "ERROR: organise-domain apply requires --category-key" >&2; exit 1; }
      PLACEMENT=$(echo "$JSON_BODY" | jq -r '.placement // empty')
      [[ "$PLACEMENT" == "archive" || "$PLACEMENT" == "trash" ]] || { echo "ERROR: --placement must be archive or trash" >&2; exit 1; }
    fi
    api_call POST "/api/v1/synatra/mail-organisation/domain-plan/${ODSUB}" "$JSON_BODY"
    ;;
  # ── MAILBOX DISCOVERY ────────────────────────────────────────────────────
  # List the connected mailbox addresses the API key can act on. The
  # `mailboxAddress` value passed to `send`, `reply`, `forward`, `draft *`
  # MUST be one of the `address` values returned here. If a write call
  # returns MAILBOX_NOT_CONNECTED, run this and retry with a valid address.
  mailboxes)
    MAILBOX_SCOPE="selected"
    if [[ "${1:-}" == "--scope" ]]; then
      MAILBOX_SCOPE="${2:-}"
      shift 2
    fi
    [[ $# -eq 0 ]] || { echo "ERROR: Unknown mailboxes option: $1" >&2; exit 1; }
    [[ "$MAILBOX_SCOPE" == "selected" || "$MAILBOX_SCOPE" == "accessible" ]] || {
      echo "ERROR: mailboxes --scope must be selected or accessible" >&2
      exit 1
    }
    if [[ "$MAILBOX_SCOPE" == "accessible" ]]; then
      accessible_read emails.mailboxes.list '{}'
    else
      api_call GET /api/v1/synatra/mailboxes
    fi
    ;;
  # Folder discovery returns stable Synatra folder ids. They are opaque; the
  # API resolves them to provider folder identities internally. "inbox" is not
  # an id. Read one here, or use `list --well-known-folder inbox`.
  folders)
    build_json_body mailboxAddress "$@"
    # Only the two query fields this operation accepts; the contract rejects
    # unknown fields, so drop anything the shared flag map picked up.
    JSON_BODY=$(echo "$JSON_BODY" | jq '{mailboxAddress, includeHidden} | with_entries(select(.value != null))')
    QS=$(build_query_string "$JSON_BODY")
    if [[ -n "$QS" ]]; then
      api_call GET "/api/v1/synatra/mailbox-folders?$QS"
    else
      api_call GET "/api/v1/synatra/mailbox-folders"
    fi
    ;;

  # ── READ ─────────────────────────────────────────────────────────────────
  search)
    build_json_body query "$@"
    RESPONSE=$(api_call POST /api/v1/synatra/emails/search "$JSON_BODY")
    warn_missing_search_ids "$RESPONSE"
    printf '%s\n' "$RESPONSE"
    ;;
  hydrate)
    build_json_body query "$@"
    api_call POST /api/v1/synatra/emails/hydrate "$JSON_BODY"
    ;;
  list)
    build_json_body search "$@"
    QS=$(build_query_string "$JSON_BODY")
    if [[ -n "$QS" ]]; then
      api_call GET "/api/v1/synatra/emails?$QS"
    else
      api_call GET "/api/v1/synatra/emails"
    fi
    ;;
  get)
    [[ -z "${1:-}" ]] && { echo "ERROR: get requires <emailId>" >&2; exit 1; }
    api_call GET "/api/v1/synatra/emails/$1"
    ;;
  content)
    [[ -z "${1:-}" ]] && { echo "ERROR: content requires <emailId>" >&2; exit 1; }
    CONTENT_EMAIL_ID="$1"; shift
    CONTENT_QUERY="view=standard"
    while [[ $# -gt 0 ]]; do
      case "$1" in
        --part) CONTENT_QUERY+="&part=${2:-}"; shift 2 ;;
        --offset) CONTENT_QUERY+="&offset=${2:-}"; shift 2 ;;
        --html) CONTENT_QUERY="${CONTENT_QUERY/view=standard/view=expanded}"; shift ;;
        *) echo "ERROR: Unknown content option: $1" >&2; exit 1 ;;
      esac
    done
    api_call GET "/api/v1/synatra/emails/$CONTENT_EMAIL_ID/content?$CONTENT_QUERY"
    ;;
  attachments)
    [[ -z "${1:-}" ]] && { echo "ERROR: attachments requires <emailId>" >&2; exit 1; }
    api_call GET "/api/v1/synatra/emails/$1/attachments"
    ;;
  attachment-url)
    [[ -z "${1:-}" || -z "${2:-}" ]] && { echo "ERROR: attachment-url requires <emailId> <attachmentId>" >&2; exit 1; }
    api_call POST "/api/v1/synatra/emails/$1/attachments/$2/download-url" '{"disposition":"attachment"}'
    ;;
  attachment-download)
    # attachment-download <emailId> <attachmentId> --out <path>
    [[ -z "${1:-}" || -z "${2:-}" ]] && { echo "ERROR: attachment-download requires <emailId> <attachmentId> --out <path>" >&2; exit 1; }
    ADL_EID="$1"; ADL_AID="$2"; shift 2
    OUT_PATH=""
    while [[ $# -gt 0 ]]; do
      case "$1" in
        --out) OUT_PATH="${2:-}"; shift 2 ;;
        *) echo "ERROR: unknown option for attachment-download: $1" >&2; exit 1 ;;
      esac
    done
    [[ -z "$OUT_PATH" ]] && { echo "ERROR: attachment-download requires --out <path>" >&2; exit 1; }
    DL_JSON=$(api_call POST "/api/v1/synatra/emails/$ADL_EID/attachments/$ADL_AID/download-url" '{"disposition":"attachment"}')
    DL_URL=$(printf '%s' "$DL_JSON" | jq -r '.data.url // empty')
    [[ -z "$DL_URL" ]] && { echo "ERROR: no download URL returned" >&2; printf '%s\n' "$DL_JSON" >&2; exit 1; }
    # -f: fail on HTTP >=400 (an expired/!found SAS otherwise writes the Azure
    # error XML into the output file and curl still exits 0). Clean up the
    # partial/error file on failure so we never report success with a bad file.
    command -v curl >/dev/null 2>&1 || { echo "ERROR: 'curl' is required for attachment downloads." >&2; exit 1; }
    if ! curl -fsSL -o "$OUT_PATH" "$DL_URL"; then
      echo "ERROR: download to $OUT_PATH failed (HTTP error or expired URL)" >&2
      rm -f "$OUT_PATH" 2>/dev/null
      exit 1
    fi
    jq -n --arg out "$OUT_PATH" '{ok: true, out: $out}'
    ;;
  thread)
    [[ -z "${1:-}" ]] && { echo "ERROR: thread requires <conversationId>" >&2; exit 1; }
    # `thread handling <threadId>` explains one thread in line terms. A
    # provider conversation id is never the literal word "handling".
    if [[ "$1" == "handling" ]]; then
      shift
      HANDLING_THREAD_ID="${1:-}"
      [[ -n "$HANDLING_THREAD_ID" && "$HANDLING_THREAD_ID" != --* ]] || { echo "ERROR: thread handling requires <threadId>" >&2; exit 1; }
      shift
      HANDLING_MAILBOX=""
      while [[ $# -gt 0 ]]; do
        case "$1" in
          --mailbox) HANDLING_MAILBOX="${2:-}"; shift 2 ;;
          *) echo "ERROR: Unknown thread handling option: $1" >&2; exit 1 ;;
        esac
      done
      selected_read emails.thread.handling.get "$(jq -n \
        --arg threadId "$HANDLING_THREAD_ID" \
        --arg mailboxAddress "$HANDLING_MAILBOX" \
        '{threadId:$threadId} + (if $mailboxAddress == "" then {} else {mailboxAddress:$mailboxAddress} end)')"
      exit 0
    fi
    CONV_ID="$1"; shift
    build_json_body query "$@"
    QS=$(build_query_string "$JSON_BODY")
    if [[ -n "$QS" ]]; then
      api_call GET "/api/v1/synatra/emails/thread/$CONV_ID?$QS"
    else
      api_call GET "/api/v1/synatra/emails/thread/$CONV_ID"
    fi
    ;;
  unread)
    build_json_body query "$@"
    QS=$(build_query_string "$JSON_BODY")
    if [[ -n "$QS" ]]; then
      api_call GET "/api/v1/synatra/emails/unread?$QS"
    else
      api_call GET "/api/v1/synatra/emails/unread"
    fi
    ;;

  # ── WRITE ────────────────────────────────────────────────────────────────
  send)
    build_json_body query "$@"
    default_body_type_html
    api_call POST /api/v1/synatra/emails/send "$JSON_BODY"
    ;;
  reply)
    [[ -z "${1:-}" ]] && { echo "ERROR: reply requires <emailId>" >&2; exit 1; }
    EID="$1"; shift
    build_json_body query "$@"
    default_body_type_html
    api_call POST "/api/v1/synatra/emails/$EID/reply" "$JSON_BODY"
    ;;
  forward)
    [[ -z "${1:-}" ]] && { echo "ERROR: forward requires <emailId>" >&2; exit 1; }
    EID="$1"; shift
    build_json_body query "$@"
    default_body_type_html
    api_call POST "/api/v1/synatra/emails/$EID/forward" "$JSON_BODY"
    ;;
  mark-read)
    [[ -z "${1:-}" ]] && { echo "ERROR: mark-read requires <emailId>" >&2; exit 1; }
    api_call POST "/api/v1/synatra/emails/$1/read" '{"isRead":true}'
    ;;
  mark-unread)
    [[ -z "${1:-}" ]] && { echo "ERROR: mark-unread requires <emailId>" >&2; exit 1; }
    api_call POST "/api/v1/synatra/emails/$1/read" '{"isRead":false}'
    ;;
  flag)
    [[ -z "${1:-}" ]] && { echo "ERROR: flag requires <emailId>" >&2; exit 1; }
    EID="$1"; shift
    build_json_body query "$@"
    api_call POST "/api/v1/synatra/emails/$EID/flag" "$JSON_BODY"
    ;;
  delete)
    [[ -z "${1:-}" ]] && { echo "ERROR: delete requires <emailId>" >&2; exit 1; }
    api_call DELETE "/api/v1/synatra/emails/$1"
    ;;
  delete-thread)
    [[ -z "${1:-}" ]] && { echo "ERROR: delete-thread requires <conversationId>" >&2; exit 1; }
    CONV_ID="$1"; shift
    build_json_body query "$@"
    QS=$(build_query_string "$JSON_BODY")
    if [[ -n "$QS" ]]; then
      api_call DELETE "/api/v1/synatra/emails/thread/$CONV_ID?$QS"
    else
      api_call DELETE "/api/v1/synatra/emails/thread/$CONV_ID"
    fi
    ;;
  archive|trash)
    [[ -n "${1:-}" ]] || { echo "ERROR: $SUB requires <emailId>" >&2; exit 1; }
    EID="$1"; shift
    build_json_body query "$@"
    api_call POST "/api/v1/synatra/emails/${EID}/${SUB}" "$JSON_BODY"
    ;;
  archive-thread|trash-thread)
    [[ -n "${1:-}" ]] || { echo "ERROR: $SUB requires <conversationId>" >&2; exit 1; }
    CONV_ID="$1"; shift
    PLACEMENT="${SUB%-thread}"
    build_json_body query "$@"
    api_call POST "/api/v1/synatra/emails/thread/${CONV_ID}/${PLACEMENT}" "$JSON_BODY"
    ;;
  bulk-archive|bulk-trash)
    PLACEMENT="${SUB#bulk-}"
    build_json_body query "$@"
    [[ "$(echo "$JSON_BODY" | jq '.emailIds | length // 0')" -gt 0 ]] || { echo "ERROR: $SUB requires --email-ids \"ID1;ID2\"" >&2; exit 1; }
    api_call POST "/api/v1/synatra/emails/bulk/${PLACEMENT}" "$JSON_BODY"
    ;;
  promote-contact)
    [[ -z "${1:-}" ]] && { echo "ERROR: promote-contact requires <emailId>" >&2; exit 1; }
    EID="$1"; shift
    build_json_body query "$@"
    api_call POST "/api/v1/synatra/emails/$EID/promote-contact" "$JSON_BODY"
    ;;

  # ── DRAFTS ───────────────────────────────────────────────────────────────
  draft)
    DSUB="${1:-}"
    [[ -z "$DSUB" ]] && { show_help; exit 0; }
    shift
    case "$DSUB" in
      create)
        build_json_body query "$@"
        default_body_type_html
        post_draft_and_wait POST /api/v1/synatra/emails/draft "$JSON_BODY"
        ;;
      reply)
        [[ -z "${1:-}" ]] && { echo "ERROR: draft reply requires <emailId>" >&2; exit 1; }
        EID="$1"; shift
        build_json_body query "$@"
        default_body_type_html
        post_draft_and_wait POST "/api/v1/synatra/emails/$EID/draft-reply" "$JSON_BODY"
        ;;
      forward)
        [[ -z "${1:-}" ]] && { echo "ERROR: draft forward requires <emailId>" >&2; exit 1; }
        EID="$1"; shift
        build_json_body query "$@"
        default_body_type_html
        post_draft_and_wait POST "/api/v1/synatra/emails/$EID/draft-forward" "$JSON_BODY"
        ;;
      list)
        # --scope accessible fans the first page out over every granted
        # workspace. A nextCursor belongs to its source workspace, so page
        # further with the canonical CLI and --workspace-id.
        DRAFT_SCOPE="selected"
        DRAFT_ARGS=()
        while [[ $# -gt 0 ]]; do
          case "$1" in
            --scope) DRAFT_SCOPE="${2:-}"; shift 2 ;;
            *) DRAFT_ARGS[${#DRAFT_ARGS[@]}]="$1"; shift ;;
          esac
        done
        [[ "$DRAFT_SCOPE" == "selected" || "$DRAFT_SCOPE" == "accessible" ]] || { echo "ERROR: draft list --scope must be selected or accessible" >&2; exit 1; }
        build_json_body query ${DRAFT_ARGS[@]+"${DRAFT_ARGS[@]}"}
        if [[ "$DRAFT_SCOPE" == "accessible" ]]; then
          accessible_read emails.draft.list "$(printf '%s' "$JSON_BODY" | jq -c 'with_entries(.value |= tostring)')"
        else
          QS=$(build_query_string "$JSON_BODY")
          if [[ -n "$QS" ]]; then
            api_call GET "/api/v1/synatra/emails/drafts?$QS"
          else
            api_call GET "/api/v1/synatra/emails/drafts"
          fi
        fi
        ;;
      get)
        [[ -z "${1:-}" ]] && { echo "ERROR: draft get requires <draftId>" >&2; exit 1; }
        api_call GET "/api/v1/synatra/emails/drafts/$1"
        ;;
      update)
        [[ -z "${1:-}" ]] && { echo "ERROR: draft update requires <draftId>" >&2; exit 1; }
        DID="$1"; shift
        build_json_body query "$@"
        default_body_type_html
        api_call PATCH "/api/v1/synatra/emails/drafts/$DID" "$JSON_BODY"
        ;;
      delete)
        [[ -z "${1:-}" ]] && { echo "ERROR: draft delete requires <draftId>" >&2; exit 1; }
        api_call DELETE "/api/v1/synatra/emails/drafts/$1"
        ;;
      send)
        [[ -z "${1:-}" ]] && { echo "ERROR: draft send requires <draftId>" >&2; exit 1; }
        api_call POST "/api/v1/synatra/emails/drafts/$1/send" ""
        ;;
      wait)
        [[ -z "${1:-}" ]] && { echo "ERROR: draft wait requires <draftId>" >&2; exit 1; }
        DID="$1"
        ATTEMPT=1
        while [[ $ATTEMPT -le 10 ]]; do
          # Capture HTTP code separately so we can break early on auth /
          # not-found rather than silently looping all 10 attempts.
          POLL_RESP=$(synatra_curl -s -w "\n%{http_code}" -H "Authorization: Bearer $API_KEY" \
            "${BASE_URL}/api/v1/synatra/emails/drafts/$DID")
          POLL_CODE=$(echo "$POLL_RESP" | tail -1)
          POLL_BODY=$(echo "$POLL_RESP" | sed '$d')
          if [[ "$POLL_CODE" -ge 400 ]]; then
            echo "[attempt $ATTEMPT] poll failed: HTTP $POLL_CODE" >&2
            echo "$POLL_BODY" | jq . 2>/dev/null >&2 || echo "$POLL_BODY" >&2
            exit 1
          fi
          STATUS=$(echo "$POLL_BODY" | jq -r '.data.syncStatus // "unknown"')
          echo "[attempt $ATTEMPT] syncStatus=$STATUS"
          if [[ "$STATUS" == "synced" ]] || [[ "$STATUS" == "failed" ]]; then break; fi
          sleep 1
          ATTEMPT=$((ATTEMPT+1))
        done
        api_call GET "/api/v1/synatra/emails/drafts/$DID"
        ;;
      ""|--help|-h)
        show_help
        exit 0
        ;;
      *)
        echo "ERROR: Unknown draft subcommand: $DSUB" >&2
        echo "Run 'synatra-email.sh --help' for usage." >&2
        exit 1
        ;;
    esac
    ;;

  *)
    echo "ERROR: Unknown subcommand: $SUB" >&2
    echo "Run 'synatra-email.sh --help' for usage." >&2
    exit 1
    ;;
esac
