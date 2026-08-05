#!/bin/bash
#
# Shared workspace resolver for Synatra assistant skill scripts.
#
# Resolves workspace-specific API keys and base URLs from environment
# variables, the native OS credential store, neutral CirceAura assistant config, or legacy
# OpenClaw config.
#
# Usage:
#   source "$(dirname "$0")/../../shared/resolve-env.sh"
#   resolve_synatra_env "$ENV_ARG"
#   # Now BASE_URL, API_KEY, and SYNATRA_ENV are set
#

SYNATRA_ASSISTANT_CONFIG_FILE="${SYNATRA_ASSISTANT_CONFIG_FILE:-${HOME}/.config/circeaura/assistant-workspaces.json}"
SYNATRA_OPENCLAW_CONFIG_FILE="${SYNATRA_OPENCLAW_CONFIG_FILE:-${HOME}/.openclaw/openclaw.json}"
SYNATRA_CREDENTIAL_PROFILE="${SYNATRA_CREDENTIAL_PROFILE:-${SYNATRA_KEYCHAIN_PROFILE:-${SYNATRA_KEYCHAIN_ACCOUNT:-}}}"
SYNATRA_CREDENTIAL_SERVICE_PREFIX="${SYNATRA_CREDENTIAL_SERVICE_PREFIX:-${SYNATRA_KEYCHAIN_SERVICE_PREFIX:-synatra}}"
SYNATRA_WORKSPACE_ID="${SYNATRA_WORKSPACE_ID:-}"
SYNATRA_PRODUCT_SLUG="${SYNATRA_PRODUCT_SLUG:-synatra}"
SYNATRA_RESOLVED_CREDENTIAL_PROFILE="${SYNATRA_CREDENTIAL_PROFILE:-}"
SYNATRA_CLI_COMMAND=()
SYNATRA_CLI_TRANSPORT_READY=0

# Native credential-store convention:
# macOS Keychain generic password:
#   account: <credential-profile>, e.g. spider-production or spider-staging
#   service: synatra:<baseUrl>, e.g. synatra:https://convex-actions.circeaura.com
# Store once with:
#   security add-generic-password -U -a spider-production \
#     -s "synatra:https://convex-actions.circeaura.com" -w "$SYNATRA_API_KEY"
# Windows Credential Manager generic credential:
#   target: synatra:<credential-profile>:<baseUrl>
# Store once with:
#   cmdkey /generic:"synatra:spider-production:https://convex-actions.circeaura.com" /user:spider-production /pass:<api-key>
# A SYNATRA_CREDENTIAL_PROFILE override is available for unusual local setups.

# ── synatra-skills update notifier ─────────────────────────────────────────
# Prints "update available" on stderr when the local synatra-skills clone is
# behind origin/HEAD. Follows the npm / gh / pip pattern: the network probe
# runs detached in the background and the cached result is shown on the NEXT
# invocation, so the current command is never blocked.
#
# Knobs (all optional):
#   SYNATRA_SKILLS_NO_UPDATE_CHECK=1      hard-disable.
#   SYNATRA_SKILLS_DIR=<path>             local clone to compare against; default
#                                          is auto-detected from this script's
#                                          location.
#   SYNATRA_SKILLS_UPDATE_REMOTE=<url>    remote to probe (default: public repo).
#   SYNATRA_SKILLS_UPDATE_CACHE_TTL=<sec> recheck interval (default: 86400 = 24h).
#
# Auto-skipped: CI environments ($CI / $GITHUB_ACTIONS / $GITLAB_CI), or when
# `git` isn't on PATH. Portable across macOS, Linux, Git Bash, and WSL —
# uses both BSD (`stat -f %m`) and GNU (`stat -c %Y`) stat syntax.
SYNATRA_SKILLS_UPDATE_REMOTE="${SYNATRA_SKILLS_UPDATE_REMOTE:-https://git.circeaura.com/synatra/synatra-skills.git}"
SYNATRA_SKILLS_UPDATE_CACHE_TTL="${SYNATRA_SKILLS_UPDATE_CACHE_TTL:-86400}"

_synatra_skills_cache_file() {
  printf '%s' "${XDG_CACHE_HOME:-$HOME/.cache}/synatra-skills/last-check"
}

_synatra_skills_mtime() {
  stat -c %Y "$1" 2>/dev/null || stat -f %m "$1" 2>/dev/null || printf 0
}

# Locate the synatra-skills clone this script lives inside. Honours the
# SYNATRA_SKILLS_DIR override; otherwise asks git for the toplevel containing
# this file AND verifies it's actually a synatra-skills checkout (not the
# canonical CirceAura repo where this file is co-developed). Without that
# verification, the canonical author would see a permanent "update available"
# nag comparing CirceAura's HEAD against synatra-skills.git's HEAD.
_synatra_skills_local_clone() {
  if [[ -n "${SYNATRA_SKILLS_DIR:-}" && -d "${SYNATRA_SKILLS_DIR}/.git" ]]; then
    printf '%s' "$SYNATRA_SKILLS_DIR"
    return 0
  fi
  local here top origin
  here=$(cd "$(dirname "${BASH_SOURCE[0]}")" 2>/dev/null && pwd -P) || return 1
  top=$(git -C "$here" rev-parse --show-toplevel 2>/dev/null) || return 1
  # Only treat the toplevel as a synatra-skills clone when its origin actually
  # points at a synatra-skills remote — protects authors editing this file in
  # CirceAura from a meaningless self-comparison.
  origin=$(git -C "$top" config --get remote.origin.url 2>/dev/null) || return 1
  case "$origin" in
    *synatra-skills*) ;;  # matches https://…/synatra-skills.git and SSH form
    *) return 1 ;;
  esac
  printf '%s' "$top"
}

check_synatra_skills_update() {
  # Hard opt-outs first — never spend cycles on a "no".
  [[ -n "${SYNATRA_SKILLS_NO_UPDATE_CHECK:-}" ]] && return 0
  [[ -n "${CI:-}" || -n "${GITHUB_ACTIONS:-}" || -n "${GITLAB_CI:-}" ]] && return 0
  command -v git >/dev/null 2>&1 || return 0

  local cache_file
  cache_file=$(_synatra_skills_cache_file)
  mkdir -p "$(dirname "$cache_file")" 2>/dev/null || return 0

  # Print the previous probe's result at most ONCE per process so a script
  # that calls resolve_synatra_env in a loop doesn't repeat the nudge each
  # iteration. Empty cache file = "no update"; absent file = "never checked".
  # The guard is intentionally non-`local` so it persists across calls.
  if [[ -z "${_SYNATRA_SKILLS_UPDATE_PRINTED:-}" ]]; then
    [[ -s "$cache_file" ]] && cat "$cache_file" >&2
    _SYNATRA_SKILLS_UPDATE_PRINTED=1
  fi

  # Skip the network probe if we re-checked within the TTL.
  if [[ -f "$cache_file" ]]; then
    local now mtime
    now=$(date +%s)
    mtime=$(_synatra_skills_mtime "$cache_file")
    (( now - mtime < SYNATRA_SKILLS_UPDATE_CACHE_TTL )) && return 0
  fi

  # Detached background probe — never blocks the foreground command. Its
  # result is what the NEXT invocation will read above.
  local local_clone
  if ! local_clone=$(_synatra_skills_local_clone); then
    _synatra_skills_cache_write "$cache_file" ""
    return 0
  fi

  (
    # No `local` here: `()` is a subshell, not a function, so `local` is
    # undefined per POSIX and rejected by some bash variants. Plain assignment
    # is portable and the subshell's variables don't leak anyway.
    remote_sha=$(git ls-remote --quiet "$SYNATRA_SKILLS_UPDATE_REMOTE" HEAD 2>/dev/null \
      | awk 'NR==1 {print $1}')

    # Only nag when the user is on the remote's DEFAULT branch. On any other
    # branch (feature/release/detached) `git pull` may not even fast-forward,
    # so a "run git pull" nudge would be both annoying and wrong.
    cur_branch=$(git -C "$local_clone" symbolic-ref --short HEAD 2>/dev/null)
    default_branch=$(git -C "$local_clone" symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null | sed 's|^origin/||')

    should_nag=0
    if [[ -n "$remote_sha" && -n "$cur_branch" && -n "$default_branch" \
          && "$cur_branch" == "$default_branch" ]]; then
      # Two-stage check (avoids both the "have-the-object-but-HEAD-doesn't" and
      # the "ahead/diverged" false positives):
      #   1. We don't have remote_sha at all → strictly behind → nag.
      #   2. We have it but HEAD is missing some of its commits (e.g. user
      #      fetched without pulling) → behind → nag.
      #   Otherwise (HEAD has all of remote_sha's commits, i.e. at-tip or
      #   strictly ahead) → no nag.
      if ! git -C "$local_clone" cat-file -e "$remote_sha" 2>/dev/null; then
        should_nag=1
      else
        behind_count=$(git -C "$local_clone" rev-list --count "HEAD..$remote_sha" 2>/dev/null)
        [[ "$behind_count" =~ ^[0-9]+$ && "$behind_count" -gt 0 ]] && should_nag=1
      fi
    fi

    msg=""
    if (( should_nag )); then
      # Plain ASCII (`-` instead of em-dash) so the message renders cleanly
      # under legacy Windows cmd.exe codepages and in agent harnesses that
      # capture stderr.
      msg=$(printf '[synatra-skills] update available - run: git -C %s pull\n  (silence with: export SYNATRA_SKILLS_NO_UPDATE_CHECK=1)\n' "$local_clone")
    fi
    _synatra_skills_cache_write "$cache_file" "$msg"
  ) >/dev/null 2>&1 &
  disown 2>/dev/null || true

  return 0
}

# Atomic cache write — tmp + mv so concurrent probes can't interleave a torn
# read. $1 = cache path; $2 = contents (empty string = "no update" marker).
_synatra_skills_cache_write() {
  local target="$1" body="$2" tmp="$1.tmp.$$"
  if [[ -n "$body" ]]; then
    printf '%s' "$body" > "$tmp" 2>/dev/null || { rm -f "$tmp" 2>/dev/null; return 1; }
  else
    : > "$tmp" 2>/dev/null || { rm -f "$tmp" 2>/dev/null; return 1; }
  fi
  mv "$tmp" "$target" 2>/dev/null || { rm -f "$tmp" 2>/dev/null; return 1; }
  return 0
}

read_neutral_workspace_entry() {
  local env="$1"
  local config_file="$2"

  if [[ ! -f "$config_file" ]] || ! command -v jq &>/dev/null; then
    return 1
  fi

  if [[ -z "$env" ]]; then
    env=$(jq -r '.defaultWorkspace // .defaultEnvironment // empty' "$config_file" 2>/dev/null || true)
  fi

  if [[ -z "$env" ]]; then
    return 1
  fi

  local ws_entry=""
  ws_entry=$(jq -r ".workspaces[\"${env}\"] // .environments[\"${env}\"] // empty" "$config_file" 2>/dev/null || true)
  if [[ -z "$ws_entry" ]]; then
    return 1
  fi

  local cfg_base_url cfg_api_key cfg_workspace_id cfg_product_slug cfg_credential_profile
  cfg_base_url=$(echo "$ws_entry" | jq -r '.baseUrl // empty' 2>/dev/null || true)
  cfg_api_key=$(echo "$ws_entry" | jq -r '.apiKey // empty' 2>/dev/null || true)
  cfg_workspace_id=$(echo "$ws_entry" | jq -r '.workspaceId // .tenantId // empty' 2>/dev/null || true)
  cfg_product_slug=$(echo "$ws_entry" | jq -r '.productSlug // empty' 2>/dev/null || true)
  cfg_credential_profile=$(echo "$ws_entry" | jq -r '.credentialProfile // empty' 2>/dev/null || true)

  if [[ -z "$cfg_base_url" && -z "$cfg_api_key" ]]; then
    return 1
  fi

  BASE_URL="${cfg_base_url:-}"
  API_KEY="${cfg_api_key:-}"
  SYNATRA_WORKSPACE_ID="${cfg_workspace_id:-}"
  SYNATRA_PRODUCT_SLUG="${cfg_product_slug:-synatra}"
  SYNATRA_RESOLVED_CREDENTIAL_PROFILE="${cfg_credential_profile:-$env}"
  SYNATRA_ENV="$env"
  return 0
}

read_openclaw_workspace_entry() {
  local env="$1"
  local config_file="$2"

  if [[ ! -f "$config_file" ]] || ! command -v jq &>/dev/null; then
    return 1
  fi

  local plugin_config_expr='.plugins.entries["synatra-webhook"].config // empty'

  if [[ -z "$env" ]]; then
    env=$(jq -r '
      (.plugins.entries["synatra-webhook"].config // {}).defaultWorkspace
      // (.plugins.entries["synatra-webhook"].config // {}).defaultEnvironment
      // empty
    ' "$config_file" 2>/dev/null || true)
  fi

  if [[ -z "$env" ]]; then
    return 1
  fi

  local ws_entry=""
  ws_entry=$(jq -r "(${plugin_config_expr}).workspaces[\"${env}\"] // (${plugin_config_expr}).environments[\"${env}\"] // empty" "$config_file" 2>/dev/null || true)
  if [[ -z "$ws_entry" ]]; then
    return 1
  fi

  local cfg_base_url cfg_api_key cfg_workspace_id cfg_product_slug cfg_credential_profile
  cfg_base_url=$(echo "$ws_entry" | jq -r '.baseUrl // empty' 2>/dev/null || true)
  cfg_api_key=$(echo "$ws_entry" | jq -r '.apiKey // empty' 2>/dev/null || true)
  cfg_workspace_id=$(echo "$ws_entry" | jq -r '.workspaceId // .tenantId // empty' 2>/dev/null || true)
  cfg_product_slug=$(echo "$ws_entry" | jq -r '.productSlug // empty' 2>/dev/null || true)
  cfg_credential_profile=$(echo "$ws_entry" | jq -r '.credentialProfile // empty' 2>/dev/null || true)

  if [[ -z "$cfg_base_url" && -z "$cfg_api_key" ]]; then
    return 1
  fi

  BASE_URL="${cfg_base_url:-}"
  API_KEY="${cfg_api_key:-}"
  SYNATRA_WORKSPACE_ID="${cfg_workspace_id:-}"
  SYNATRA_PRODUCT_SLUG="${cfg_product_slug:-synatra}"
  SYNATRA_RESOLVED_CREDENTIAL_PROFILE="${cfg_credential_profile:-$env}"
  SYNATRA_ENV="$env"
  return 0
}

read_synatra_macos_keychain_secret() {
  local base_url="$1"
  local credential_profile="${2:-production}"
  local account="${SYNATRA_CREDENTIAL_PROFILE:-$credential_profile}"

  if [[ -z "$base_url" ]]; then
    return 1
  fi

  case "$(uname -s 2>/dev/null || true)" in
    Darwin) ;;
    *) return 1 ;;
  esac

  if ! command -v security >/dev/null 2>&1; then
    return 1
  fi

  local service api_key
  service="${SYNATRA_CREDENTIAL_SERVICE_PREFIX}:${base_url%/}"
  api_key=$(security find-generic-password -a "$account" -s "$service" -w 2>/dev/null || true)

  if [[ -z "$api_key" ]]; then
    return 1
  fi

  API_KEY="$api_key"
  return 0
}

read_synatra_windows_credential_secret() {
  local base_url="$1"
  local credential_profile="${2:-production}"
  local resolved_profile="${SYNATRA_CREDENTIAL_PROFILE:-$credential_profile}"

  if [[ -z "$base_url" ]]; then
    return 1
  fi

  local ps_bin=""
  ps_bin=$(command -v powershell.exe 2>/dev/null || command -v pwsh 2>/dev/null || command -v powershell 2>/dev/null || true)
  if [[ -z "$ps_bin" ]]; then
    return 1
  fi

  local target api_key
  target="${SYNATRA_WINDOWS_CREDENTIAL_TARGET:-${SYNATRA_CREDENTIAL_SERVICE_PREFIX}:${resolved_profile}:${base_url%/}}"
  api_key=$("$ps_bin" -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command '
param([string]$Target)
$ErrorActionPreference = "Stop"
$source = @"
using System;
using System.Runtime.InteropServices;
public static class SynatraCredMan {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct CREDENTIAL {
    public UInt32 Flags;
    public UInt32 Type;
    public string TargetName;
    public string Comment;
    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
    public UInt32 CredentialBlobSize;
    public IntPtr CredentialBlob;
    public UInt32 Persist;
    public UInt32 AttributeCount;
    public IntPtr Attributes;
    public string TargetAlias;
    public string UserName;
  }
  [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool CredRead(string target, UInt32 type, UInt32 reservedFlag, out IntPtr credentialPtr);
  [DllImport("advapi32.dll", SetLastError = true)]
  public static extern void CredFree(IntPtr buffer);
}
"@
Add-Type -TypeDefinition $source -ErrorAction SilentlyContinue | Out-Null
$ptr = [IntPtr]::Zero
if (-not [SynatraCredMan]::CredRead($Target, 1, 0, [ref]$ptr)) { exit 1 }
try {
  $credential = [Runtime.InteropServices.Marshal]::PtrToStructure($ptr, [type][SynatraCredMan+CREDENTIAL])
  if ($credential.CredentialBlobSize -le 0) { exit 1 }
  [Runtime.InteropServices.Marshal]::PtrToStringUni($credential.CredentialBlob, [int]($credential.CredentialBlobSize / 2))
} finally {
  [SynatraCredMan]::CredFree($ptr)
}
' "$target" 2>/dev/null | tr -d '\r' || true)

  if [[ -z "$api_key" ]]; then
    return 1
  fi

  API_KEY="$api_key"
  return 0
}

read_synatra_native_credential_secret() {
  local base_url="$1"
  local credential_profile="${2:-production}"
  local os_name
  os_name="$(uname -s 2>/dev/null || true)"

  case "$os_name" in
    Darwin)
      read_synatra_macos_keychain_secret "$base_url" "$credential_profile"
      return
      ;;
    MINGW*|MSYS*|CYGWIN*|Windows_NT)
      read_synatra_windows_credential_secret "$base_url" "$credential_profile"
      return
      ;;
  esac

  if command -v powershell.exe >/dev/null 2>&1; then
    read_synatra_windows_credential_secret "$base_url" "$credential_profile"
    return
  fi

  return 1
}

_synatra_sha256() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum | awk '{print $1}'
  else
    shasum -a 256 | awk '{print $1}'
  fi
}

_synatra_epoch_from_iso() {
  local value="$1" bsd_value
  bsd_value=$(printf '%s' "$value" | sed -E 's/\.[0-9]+Z$/Z/')
  date -d "$value" +%s 2>/dev/null \
    || date -j -u -f '%Y-%m-%dT%H:%M:%SZ' "$bsd_value" +%s 2>/dev/null \
    || printf 0
}

_synatra_lock_is_stale() {
  local lock_dir="$1" now mtime
  [[ -d "$lock_dir" ]] || return 1
  now=$(date +%s)
  mtime=$(_synatra_skills_mtime "$lock_dir")
  (( mtime > 0 && now - mtime > ${SYNATRA_TOKEN_LOCK_STALE_SECONDS:-30} ))
}

_synatra_acquire_token_lock() {
  local lock_dir="$1" attempt
  if _synatra_lock_is_stale "$lock_dir"; then rmdir "$lock_dir" 2>/dev/null || true; fi
  if mkdir "$lock_dir" 2>/dev/null; then return 0; fi
  # The exchange itself may take up to 15 seconds. Wait slightly longer so a
  # follower never gives up while the process holding the lock is still live.
  for attempt in {1..200}; do
    sleep 0.1
    if _synatra_lock_is_stale "$lock_dir"; then rmdir "$lock_dir" 2>/dev/null || true; fi
    if mkdir "$lock_dir" 2>/dev/null; then return 0; fi
  done
  return 1
}

_synatra_cached_workspace_token() {
  local cache_file="$1" now threshold token expires_at expires_epoch jitter
  [[ -f "$cache_file" ]] || return 1
  token=$(jq -r '.accessToken // empty' "$cache_file" 2>/dev/null || true)
  expires_at=$(jq -r '.expiresAt // empty' "$cache_file" 2>/dev/null || true)
  [[ -n "$token" && -n "$expires_at" ]] || return 1
  expires_epoch=$(_synatra_epoch_from_iso "$expires_at")
  now=$(date +%s)
  if [[ -n "${SYNATRA_RENEWAL_JITTER_SECONDS:-}" ]]; then
    jitter="$SYNATRA_RENEWAL_JITTER_SECONDS"
  else
    _SYNATRA_PROCESS_RENEWAL_JITTER_SECONDS="${_SYNATRA_PROCESS_RENEWAL_JITTER_SECONDS:-$(( RANDOM % 60 ))}"
    jitter="$_SYNATRA_PROCESS_RENEWAL_JITTER_SECONDS"
  fi
  threshold=$(( now + 300 + jitter ))
  (( expires_epoch > threshold )) || return 1
  API_KEY="$token"
  SYNATRA_ACCESS_TOKEN_EXPIRES_AT="$expires_at"
  return 0
}

_synatra_exchange_workspace_token() {
  local long_lived_credential="$1" cache_file="$2" response code token expires_at
  response=$(curl -sS --max-time 15 \
    -H "Authorization: Bearer ${long_lived_credential}" \
    -H 'Content-Type: application/json' \
    -X POST "${BASE_URL%/}/api/v1/workspace-tokens" \
    --data "$(jq -cn --arg workspaceId "$SYNATRA_WORKSPACE_ID" --arg productSlug "$SYNATRA_PRODUCT_SLUG" '{workspaceId:$workspaceId,productSlug:$productSlug}')") || return 1
  code=$(printf '%s' "$response" | jq -r '.error.code // empty' 2>/dev/null || true)
  token=$(printf '%s' "$response" | jq -r '.data.accessToken // empty' 2>/dev/null || true)
  expires_at=$(printf '%s' "$response" | jq -r '.data.expiresAt // empty' 2>/dev/null || true)
  if [[ -z "$token" || -z "$expires_at" ]]; then
    echo "Error: workspace token exchange failed${code:+ ($code)}" >&2
    return 1
  fi
  umask 077
  mkdir -p "$(dirname "$cache_file")"
  jq -cn --arg accessToken "$token" --arg expiresAt "$expires_at" '{accessToken:$accessToken,expiresAt:$expiresAt}' > "${cache_file}.tmp.$$"
  chmod 600 "${cache_file}.tmp.$$"
  mv "${cache_file}.tmp.$$" "$cache_file"
  API_KEY="$token"
  SYNATRA_ACCESS_TOKEN_EXPIRES_AT="$expires_at"
}

_synatra_finalize_auth() {
  # Legacy workspace entries keep their direct API key behavior. A workspaceId
  # opts the entry into personal/scoped credential exchange.
  [[ -n "${API_KEY:-}" ]] || return 1
  [[ -n "${SYNATRA_WORKSPACE_ID:-}" ]] || return 0
  command -v jq >/dev/null 2>&1 || { echo 'Error: jq is required for workspace token exchange' >&2; return 1; }

  local long_lived_credential="$API_KEY" cache_root cache_key cache_file lock_dir result
  SYNATRA_LONG_LIVED_CREDENTIAL="$long_lived_credential"
  cache_root="${SYNATRA_TOKEN_CACHE_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/circeaura/workspace-tokens}"
  cache_key=$(printf '%s' "${BASE_URL%/}|${SYNATRA_WORKSPACE_ID}|${SYNATRA_PRODUCT_SLUG}|${long_lived_credential}" | _synatra_sha256)
  cache_file="${cache_root}/${cache_key}.json"
  SYNATRA_WORKSPACE_TOKEN_CACHE_FILE="$cache_file"
  if _synatra_cached_workspace_token "$cache_file"; then return 0; fi

  lock_dir="${cache_file}.lock"
  mkdir -p "$cache_root"
  _synatra_acquire_token_lock "$lock_dir" || return 1
  # Recheck after acquiring: a process that held the lock before us may have
  # completed the exchange while we waited.
  if _synatra_cached_workspace_token "$cache_file"; then
    rmdir "$lock_dir" 2>/dev/null || true
    return 0
  fi
  _synatra_exchange_workspace_token "$long_lived_credential" "$cache_file"
  result=$?
  rmdir "$lock_dir" 2>/dev/null || true
  return $result
}

# Force a fresh exchange after a server returns WORKSPACE_TOKEN_EXPIRED. Callers
# may retry the original request once after this succeeds; they must not loop.
refresh_synatra_workspace_token() {
  [[ -n "${SYNATRA_LONG_LIVED_CREDENTIAL:-}" && -n "${SYNATRA_WORKSPACE_TOKEN_CACHE_FILE:-}" ]] || return 1
  local expired_token="${1:-${API_KEY:-}}" cache_file="$SYNATRA_WORKSPACE_TOKEN_CACHE_FILE"
  local lock_dir="${cache_file}.lock" result
  if _synatra_cached_workspace_token "$cache_file" && [[ "$API_KEY" != "$expired_token" ]]; then return 0; fi
  _synatra_acquire_token_lock "$lock_dir" || return 1
  if _synatra_cached_workspace_token "$cache_file" && [[ "$API_KEY" != "$expired_token" ]]; then
    rmdir "$lock_dir" 2>/dev/null || true
    return 0
  fi
  rm -f "$cache_file"
  _synatra_exchange_workspace_token "$SYNATRA_LONG_LIVED_CREDENTIAL" "$cache_file"
  result=$?
  rmdir "$lock_dir" 2>/dev/null || true
  return $result
}

_synatra_cli_overrides_present() {
  local env="${1:-}"
  [[ -n "${SYNATRA_CREDENTIAL_PROFILE:-}" || -n "${SYNATRA_WORKSPACE_ID:-}" ]] && return 0
  case "$env" in
    dev|development)
      [[ -n "${SYNATRA_DEV_API_KEY:-}" || -n "${SYNATRA_DEV_BASE_URL:-}" ]]
      ;;
    staging)
      [[ -n "${SYNATRA_STAGING_API_KEY:-}" || -n "${SYNATRA_STAGING_BASE_URL:-}" ]]
      ;;
    production|prod)
      [[ -n "${SYNATRA_API_KEY:-}" || -n "${SYNATRA_BASE_URL:-}" ]]
      ;;
    *) return 1 ;;
  esac
}

_synatra_find_cli() {
  SYNATRA_CLI_COMMAND=()
  if [[ -n "${SYNATRA_CLI:-}" && -x "${SYNATRA_CLI}" ]]; then
    SYNATRA_CLI_COMMAND=("${SYNATRA_CLI}")
    return 0
  fi
  if [[ -n "${SYNATRA_CLI_BIN:-}" && -x "${SYNATRA_CLI_BIN}" ]]; then
    SYNATRA_CLI_COMMAND=("${SYNATRA_CLI_BIN}")
    return 0
  fi
  local shared_dir repo_root source_cli
  shared_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" 2>/dev/null && pwd -P) || return 1
  repo_root=$(cd "${shared_dir}/../.." 2>/dev/null && pwd -P) || return 1
  local bundled_cli="${repo_root}/bin/synatra"
  if [[ -x "$bundled_cli" ]]; then
    SYNATRA_CLI_COMMAND=("$bundled_cli")
    return 0
  fi
  source_cli="${repo_root}/packages/synatra-cli/src/cli.ts"
  if [[ -f "$source_cli" ]] && command -v bun >/dev/null 2>&1; then
    SYNATRA_CLI_COMMAND=(bun "$source_cli")
    return 0
  fi
  if command -v synatra >/dev/null 2>&1; then
    SYNATRA_CLI_COMMAND=(synatra)
    return 0
  fi
  return 1
}

_synatra_cli_exec() {
  [[ ${#SYNATRA_CLI_COMMAND[@]} -gt 0 ]] || _synatra_find_cli || return 127
  command "${SYNATRA_CLI_COMMAND[@]}" "$@"
}

_synatra_cli_supports_skill_transport() {
  [[ "${SYNATRA_CLI_TRANSPORT_READY:-0}" -eq 1 ]] && return 0
  local probe
  probe=$(_synatra_cli_exec operation resolve \
    --method GET --path /api/v1/synatra/tasks --json 2>/dev/null) || return 1
  printf '%s' "$probe" | jq -e '
    .version == 1
      and .command == "operation.resolve"
      and .ok == true
      and .data.resolved.operation.key == "tasks.list"
  ' >/dev/null 2>&1 || return 1
  SYNATRA_CLI_TRANSPORT_READY=1
}

# Select the dedicated CLI without reading a long-lived credential into this
# shell process. The compatibility resolver remains available for legacy
# entries, explicit environment overrides, and routes absent from the catalog.
_synatra_configure_cli_transport() {
  local selected="${1:-}" entry
  [[ -z "${SYNATRA_DISABLE_DEDICATED_CLI:-}" ]] || return 1
  _synatra_cli_overrides_present "$selected" && return 1
  _synatra_find_cli || return 1
  command -v jq >/dev/null 2>&1 || return 1
  [[ -f "$SYNATRA_ASSISTANT_CONFIG_FILE" ]] || return 1
  [[ -n "$selected" ]] || return 1
  entry=$(jq -c --arg env "$selected" --arg allowUnselected "${SYNATRA_ALLOW_UNSELECTED_CLI_TRANSPORT:-0}" '
    (.workspaces[$env] // .environments[$env] // null)
    | select(type == "object")
    | select($allowUnselected == "1" or ((.workspaceId // "") | length) > 0)
    | select(((.baseUrl // "") | length) > 0)
    | select(((.credentialProfile // "") | length) > 0)
    | select((.productSlug // "synatra") == "synatra")
    | select(((.apiKey // "") | length) == 0)
    | select(((.accessToken // "") | length) == 0)
    | select(((.secret // "") | length) == 0)
    | select(((.password // "") | length) == 0)
  ' "$SYNATRA_ASSISTANT_CONFIG_FILE" 2>/dev/null || true)
  [[ -n "$entry" ]] || return 1
  _synatra_cli_supports_skill_transport || return 1
  BASE_URL=$(printf '%s' "$entry" | jq -r '.baseUrl')
  SYNATRA_WORKSPACE_ID=$(printf '%s' "$entry" | jq -r '.workspaceId // ""')
  SYNATRA_PRODUCT_SLUG=$(printf '%s' "$entry" | jq -r '.productSlug // "synatra"')
  SYNATRA_RESOLVED_CREDENTIAL_PROFILE=$(printf '%s' "$entry" | jq -r '.credentialProfile')
  SYNATRA_ENV="$selected"
  SYNATRA_USE_DEDICATED_CLI=1
  # Compatibility scripts commonly gate on a non-empty API_KEY. This marker is
  # never sent: synatra_curl intercepts every API request while CLI mode is set.
  API_KEY="managed-by-synatra-cli"
  return 0
}

_synatra_cli_emit_curl_response() {
  local response="$1" write_out="$2" body status rendered
  status=$(printf '%s' "$response" | jq -r '.data.status // empty' 2>/dev/null || true)
  [[ "$status" =~ ^[0-9]+$ ]] || return 1
  body=$(printf '%s' "$response" | jq -cj '.data.body' 2>/dev/null) || return 1
  printf '%s' "$body"
  if [[ -n "$write_out" ]]; then
    rendered="${write_out//\%\{http_code\}/$status}"
    printf '%b' "$rendered"
  fi
}

_synatra_resolve_action_type() {
  local method="$1" path="$2" operation_key="${3:-}" discovery action_type
  if [[ -n "$operation_key" ]]; then
    discovery=$(_synatra_cli_exec capabilities explain "$operation_key" --json 2>/dev/null) || return 1
    action_type=$(printf '%s' "$discovery" | jq -r '.data.actionType // empty' 2>/dev/null || true)
  else
    discovery=$(_synatra_cli_exec operation resolve \
      --method "$method" --path "$path" --json 2>/dev/null) || return 1
    action_type=$(printf '%s' "$discovery" | jq -r '.data.resolved.operation.actionType // empty' 2>/dev/null || true)
  fi
  case "$action_type" in
    read|write|delete) printf '%s' "$action_type" ;;
    *) return 1 ;;
  esac
}

# Dedicated CLI transport is fail-closed: an unresolved method/path must never
# fall back to raw curl because the local client may be older than the server's
# transport-maturity registry.
_synatra_cli_curl() {
  local stdin_file="$1"
  shift
  local method="GET" method_upper="GET" url="" body="" write_out="" operation_key="" run_id="" arg data_file="" response="" cli_status=0 action_type="" i
  local args=("$@")
  for (( i=0; i<${#args[@]}; i++ )); do
    arg="${args[$i]}"
    case "$arg" in
      -X|--request) i=$((i + 1)); method="${args[$i]:-GET}" ;;
      -X*) method="${arg#-X}" ;;
      -d|--data|--data-raw|--data-binary) i=$((i + 1)); body="${args[$i]:-}" ;;
      --data=*|--data-raw=*|--data-binary=*) body="${arg#*=}" ;;
      -w|--write-out) i=$((i + 1)); write_out="${args[$i]:-}" ;;
      -w*) write_out="${arg#-w}" ;;
      -H|--header)
        i=$((i + 1))
        [[ "${args[$i]:-}" == "X-Synatra-Operation-Key: "* ]] && operation_key="${args[$i]#X-Synatra-Operation-Key: }"
        [[ "${args[$i]:-}" == "X-Run-Id: "* ]] && run_id="${args[$i]#X-Run-Id: }"
        ;;
      http://*|https://*) url="$arg" ;;
    esac
  done
  [[ -n "$url" ]] || { echo "Error: Synatra CLI transport requires a request URL" >&2; return 1; }
  method_upper=$(printf '%s' "$method" | tr '[:lower:]' '[:upper:]')
  local path="${url#*://}"
  path="/${path#*/}"
  action_type=$(_synatra_resolve_action_type "$method" "$path" "$operation_key" || true)
  if [[ -z "$action_type" ]]; then
    echo "Error: Synatra CLI catalog cannot resolve the action type for ${method_upper} ${path}; refusing transport" >&2
    return 1
  fi
  if [[ "$body" == "@-" ]]; then
    data_file="$stdin_file"
  elif [[ "$body" == @* ]]; then
    data_file="${body#@}"
  fi
  local cli_args=(request-path --env "$SYNATRA_ENV" --method "$method" --path "$path" --json)
  [[ -n "$operation_key" ]] && cli_args+=(--operation "$operation_key")
  [[ -n "$run_id" ]] && cli_args+=(--run-id "$run_id")
  if [[ "$action_type" != "read" ]]; then
    if [[ "${SYNATRA_CLI_WRITE_CONFIRMED:-0}" != "1" ]]; then
      echo "Error: legacy helper did not propagate explicit user confirmation; use the owning skill's canonical synatra request command with --confirm yes after approval" >&2
      return 1
    fi
    cli_args+=(--confirm yes)
  fi
  if [[ -n "$data_file" ]]; then
    cli_args+=(--body-stdin)
    response=$(_synatra_cli_exec "${cli_args[@]}" < "$data_file" 2>"${stdin_file}.stderr") || cli_status=$?
  elif [[ -n "$body" ]]; then
    cli_args+=(--body-stdin)
    response=$(printf '%s' "$body" | _synatra_cli_exec "${cli_args[@]}" 2>"${stdin_file}.stderr") || cli_status=$?
  else
    response=$(_synatra_cli_exec "${cli_args[@]}" 2>"${stdin_file}.stderr") || cli_status=$?
  fi
  if _synatra_cli_emit_curl_response "$response" "$write_out"; then
    # Match curl: HTTP 4xx/5xx still return transport status 0 unless --fail was
    # requested. Skill helpers inspect the appended status/body themselves.
    return 0
  fi
  cat "${stdin_file}.stderr" >&2 2>/dev/null || true
  return "${cli_status:-1}"
}

# Execute a JSON API request and retry it exactly once when the platform says
# the short-lived workspace token expired. Request bodies supplied as @- are
# buffered so the retry sends the identical payload. Do not use this helper for
# binary downloads/uploads that write through curl's --output option.
synatra_curl() {
  local old_token="${API_KEY:-}" sent_token tmp_dir response_file stdin_file status=0 arg needs_stdin=0
  local request_args=("$@") retry_args=()
  tmp_dir=$(mktemp -d "${TMPDIR:-/tmp}/synatra-curl.XXXXXX") || return 1
  response_file="${tmp_dir}/response"
  stdin_file="${tmp_dir}/stdin"
  if [[ -n "${SYNATRA_WORKSPACE_TOKEN_CACHE_FILE:-}" ]]; then
    if ! _synatra_cached_workspace_token "$SYNATRA_WORKSPACE_TOKEN_CACHE_FILE"; then
      API_KEY="$old_token"
      if [[ -n "${SYNATRA_LONG_LIVED_CREDENTIAL:-}" ]]; then
        refresh_synatra_workspace_token "$old_token" || API_KEY="$old_token"
      fi
    fi
  fi
  sent_token="${API_KEY:-$old_token}"
  for arg in "${request_args[@]}"; do [[ "$arg" == "@-" ]] && needs_stdin=1; done
  if (( needs_stdin )); then cat > "$stdin_file"; fi
  for arg in "${request_args[@]}"; do
    [[ "$arg" == "@-" && -s "$stdin_file" ]] && arg="@${stdin_file}"
    [[ "$arg" == "Authorization: Bearer "* ]] && arg="Authorization: Bearer ${sent_token}"
    retry_args+=("$arg")
  done
  if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -eq 1 ]]; then
    status=0
    _synatra_cli_curl "$stdin_file" "${request_args[@]}" || status=$?
    rm -rf "$tmp_dir"
    return $status
  fi

  # The raw compatibility branch must enforce the same canonical action-type
  # confirmation rule as the dedicated transport. HTTP method is insufficient:
  # several read operations intentionally use POST for complex search input.
  local legacy_method="GET" legacy_url="" legacy_operation_key="" legacy_path="" legacy_action_type="" i
  for (( i=0; i<${#request_args[@]}; i++ )); do
    arg="${request_args[$i]}"
    case "$arg" in
      -X|--request) i=$((i + 1)); legacy_method="${request_args[$i]:-GET}" ;;
      -X*) legacy_method="${arg#-X}" ;;
      -H|--header)
        i=$((i + 1))
        [[ "${request_args[$i]:-}" == "X-Synatra-Operation-Key: "* ]] \
          && legacy_operation_key="${request_args[$i]#X-Synatra-Operation-Key: }"
        ;;
      http://*|https://*) legacy_url="$arg" ;;
    esac
  done
  [[ -n "$legacy_url" ]] || { echo "Error: Synatra compatibility transport requires a request URL" >&2; rm -rf "$tmp_dir"; return 1; }
  legacy_path="${legacy_url#*://}"
  legacy_path="/${legacy_path#*/}"
  legacy_action_type=$(_synatra_resolve_action_type "$legacy_method" "$legacy_path" "$legacy_operation_key" || true)
  if [[ -z "$legacy_action_type" ]]; then
    echo "Error: Synatra CLI catalog cannot resolve the action type for ${legacy_method} ${legacy_path}; refusing raw transport" >&2
    rm -rf "$tmp_dir"
    return 1
  fi
  if [[ "$legacy_action_type" != "read" && "${SYNATRA_CLI_WRITE_CONFIRMED:-0}" != "1" ]]; then
    echo "Error: legacy helper did not propagate explicit user confirmation; use the owning skill's canonical synatra request command with --confirm yes after approval" >&2
    rm -rf "$tmp_dir"
    return 1
  fi
  command curl "${retry_args[@]}" > "$response_file" || status=$?
  local error_code
  error_code=$(jq -r '.error.code // empty' "$response_file" 2>/dev/null \
    || sed '$d' "$response_file" | jq -r '.error.code // empty' 2>/dev/null \
    || true)
  if (( status == 0 )) && [[ "$error_code" == "WORKSPACE_TOKEN_EXPIRED" ]] \
      && [[ -n "${SYNATRA_LONG_LIVED_CREDENTIAL:-}" ]]; then
    if refresh_synatra_workspace_token "$sent_token"; then
      retry_args=()
      for arg in "${request_args[@]}"; do
        [[ "$arg" == "@-" && -s "$stdin_file" ]] && arg="@${stdin_file}"
        if [[ "$arg" == "Authorization: Bearer "* ]]; then
          arg="Authorization: Bearer ${API_KEY}"
        fi
        retry_args+=("$arg")
      done
      status=0
      command curl "${retry_args[@]}" > "$response_file" || status=$?
    fi
  fi
  cat "$response_file"
  rm -rf "$tmp_dir"
  return $status
}

resolve_synatra_env() {
  local env="${1:-}"

  # Help must remain available without credentials or a selected workspace.
  # extract_env_flag emits this private sentinel only for help invocations.
  if [[ "$env" == "__synatra_help__" ]]; then
    BASE_URL=""
    API_KEY=""
    SYNATRA_ENV=""
    SYNATRA_USE_DEDICATED_CLI=0
    return 0
  fi

  # A configured default is convenient for humans but unsafe for an agent: a
  # missing flag can otherwise turn into a production request. Every helper
  # invocation must carry the workspace chosen for this operation explicitly.
  if [[ -z "$env" ]]; then
    echo "Error: select the intended workspace explicitly with --env <workspace>; configured defaults are not used by Synatra skill helpers" >&2
    return 1
  fi

  # Non-blocking: print any cached update nudge from the previous probe and
  # kick off a fresh background probe at most once per cache-TTL.
  check_synatra_skills_update

  SYNATRA_USE_DEDICATED_CLI=0
  if _synatra_configure_cli_transport "$env"; then
    return 0
  fi

  # Environment variables are first so CI/session overrides are explicit.
  case "$env" in
    dev|development)
      BASE_URL="${SYNATRA_DEV_BASE_URL:-}"
      API_KEY="${SYNATRA_DEV_API_KEY:-}"
      SYNATRA_ENV="dev"
      [[ -n "$API_KEY" && -n "$BASE_URL" ]] && _synatra_finalize_auth && return
      if read_synatra_native_credential_secret "$BASE_URL" "$SYNATRA_ENV"; then
        _synatra_finalize_auth && return
      fi
      ;;
    staging)
      BASE_URL="${SYNATRA_STAGING_BASE_URL:-https://staging.synatra.app}"
      API_KEY="${SYNATRA_STAGING_API_KEY:-}"
      SYNATRA_ENV="staging"
      [[ -n "$API_KEY" ]] && _synatra_finalize_auth && return
      if read_synatra_native_credential_secret "$BASE_URL" "$SYNATRA_ENV"; then
        _synatra_finalize_auth && return
      fi
      ;;
    production|prod)
      BASE_URL="${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}"
      API_KEY="${SYNATRA_API_KEY:-}"
      SYNATRA_ENV="production"
      [[ -n "$API_KEY" ]] && _synatra_finalize_auth && return
      if read_synatra_native_credential_secret "$BASE_URL" "$SYNATRA_ENV"; then
        _synatra_finalize_auth && return
      fi
      ;;
    *)
      # Exact named workspaces continue through the config resolvers below.
      # Never map an unknown or misspelled name onto generic production env
      # credentials.
      ;;
  esac

  if read_neutral_workspace_entry "$env" "$SYNATRA_ASSISTANT_CONFIG_FILE"; then
    [[ -n "$API_KEY" ]] && _synatra_finalize_auth && return
    if read_synatra_native_credential_secret "$BASE_URL" "${SYNATRA_RESOLVED_CREDENTIAL_PROFILE:-$SYNATRA_ENV}"; then
      _synatra_finalize_auth && return
    fi
  fi

  if read_openclaw_workspace_entry "$env" "$SYNATRA_OPENCLAW_CONFIG_FILE"; then
    [[ -n "$API_KEY" ]] && _synatra_finalize_auth && return
    if read_synatra_native_credential_secret "$BASE_URL" "${SYNATRA_RESOLVED_CREDENTIAL_PROFILE:-$SYNATRA_ENV}"; then
      _synatra_finalize_auth && return
    fi
  fi

  echo "Error: workspace '$env' is not configured or has no usable Synatra credentials" >&2
  return 1
}

# Extract --env flag from args and return remaining args.
# Sets ENV_ARG and prints the cleaned argument list (null-delimited).
# Usage:
#   eval "$(extract_env_flag "$@")"
#   # Now ENV_ARG is set and positional params are cleaned
extract_env_flag() {
  local env_arg=""
  local env_seen="0"
  local write_confirmed="0"
  local cleaned=()

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --env)
        if [[ "$env_seen" == "1" ]]; then
          echo "echo 'Error: --env may be passed only once' >&2; exit 1"
          return
        elif [[ $# -ge 2 && -n "${2:-}" ]]; then
          env_arg="$2"
          env_seen="1"
          shift 2
        else
          echo "echo 'Error: --env requires a value (workspace/credential profile, e.g. spider-production, spider-staging, dev)' >&2; exit 1"
          return
        fi
        ;;
      --env=*)
        if [[ "$env_seen" == "1" ]]; then
          echo "echo 'Error: --env may be passed only once' >&2; exit 1"
          return
        fi
        env_arg="${1#--env=}"
        if [[ -z "$env_arg" ]]; then
          echo "echo 'Error: --env requires a non-empty workspace name' >&2; exit 1"
          return
        fi
        env_seen="1"
        shift
        ;;
      --confirm)
        if [[ "${2:-}" == "yes" ]]; then
          write_confirmed="1"
          shift 2
        else
          cleaned+=("$1")
          shift
        fi
        ;;
      --confirm=yes)
        write_confirmed="1"
        shift
        ;;
      *)
        cleaned+=("$1")
        shift
        ;;
    esac
  done

  if [[ -z "$env_arg" && "${cleaned[0]:-}" =~ ^(-h|--help|help)$ ]]; then
    env_arg="__synatra_help__"
  fi

  # Output commands to eval: set ENV_ARG and reset positional params
  printf 'ENV_ARG=%q\n' "$env_arg"
  printf 'SYNATRA_CLI_WRITE_CONFIRMED=%q\n' "$write_confirmed"
  printf 'export SYNATRA_CLI_WRITE_CONFIRMED\n'
  printf 'set --'
  for arg in "${cleaned[@]}"; do
    printf ' %q' "$arg"
  done
  printf '\n'
}

# Print workspace prefix for non-production workspaces
print_env_prefix() {
  if [[ "${SYNATRA_ENV:-production}" != "production" ]]; then
    echo "[${SYNATRA_ENV}] "
  fi
}
