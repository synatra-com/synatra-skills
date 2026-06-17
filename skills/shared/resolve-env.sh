#!/bin/bash
#
# Shared workspace resolver for Synatra assistant skill scripts.
#
# Resolves workspace-specific API keys and base URLs from environment
# variables, neutral CirceAura assistant config, or legacy OpenClaw config.
#
# Usage:
#   source "$(dirname "$0")/../../shared/resolve-env.sh"
#   resolve_synatra_env "$ENV_ARG"
#   # Now BASE_URL, API_KEY, and SYNATRA_ENV are set
#

SYNATRA_ASSISTANT_CONFIG_FILE="${SYNATRA_ASSISTANT_CONFIG_FILE:-${HOME}/.config/circeaura/assistant-workspaces.json}"
SYNATRA_OPENCLAW_CONFIG_FILE="${SYNATRA_OPENCLAW_CONFIG_FILE:-${HOME}/.openclaw/openclaw.json}"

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
  stat -f %m "$1" 2>/dev/null || stat -c %Y "$1" 2>/dev/null || printf 0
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

  local cfg_base_url cfg_api_key
  cfg_base_url=$(echo "$ws_entry" | jq -r '.baseUrl // empty' 2>/dev/null || true)
  cfg_api_key=$(echo "$ws_entry" | jq -r '.apiKey // empty' 2>/dev/null || true)

  if [[ -z "$cfg_base_url" && -z "$cfg_api_key" ]]; then
    return 1
  fi

  BASE_URL="${cfg_base_url:-}"
  API_KEY="${cfg_api_key:-}"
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

  local cfg_base_url cfg_api_key
  cfg_base_url=$(echo "$ws_entry" | jq -r '.baseUrl // empty' 2>/dev/null || true)
  cfg_api_key=$(echo "$ws_entry" | jq -r '.apiKey // empty' 2>/dev/null || true)

  if [[ -z "$cfg_base_url" && -z "$cfg_api_key" ]]; then
    return 1
  fi

  BASE_URL="${cfg_base_url:-}"
  API_KEY="${cfg_api_key:-}"
  SYNATRA_ENV="$env"
  return 0
}

resolve_synatra_env() {
  local env="${1:-}"

  # Non-blocking: print any cached update nudge from the previous probe and
  # kick off a fresh background probe at most once per cache-TTL.
  check_synatra_skills_update

  # Environment variables are first so CI/session overrides are explicit.
  case "$env" in
    dev|development)
      BASE_URL="${SYNATRA_DEV_BASE_URL:-}"
      API_KEY="${SYNATRA_DEV_API_KEY:-}"
      SYNATRA_ENV="dev"
      [[ -n "$API_KEY" && -n "$BASE_URL" ]] && return
      ;;
    staging)
      BASE_URL="${SYNATRA_STAGING_BASE_URL:-https://staging.synatra.app}"
      API_KEY="${SYNATRA_STAGING_API_KEY:-}"
      SYNATRA_ENV="staging"
      [[ -n "$API_KEY" ]] && return
      ;;
    *)
      BASE_URL="${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}"
      API_KEY="${SYNATRA_API_KEY:-}"
      SYNATRA_ENV="${env:-production}"
      [[ -n "$API_KEY" ]] && return
      ;;
  esac

  if read_neutral_workspace_entry "$env" "$SYNATRA_ASSISTANT_CONFIG_FILE"; then
    return
  fi

  if read_openclaw_workspace_entry "$env" "$SYNATRA_OPENCLAW_CONFIG_FILE"; then
    return
  fi
}

# Extract --env flag from args and return remaining args.
# Sets ENV_ARG and prints the cleaned argument list (null-delimited).
# Usage:
#   eval "$(extract_env_flag "$@")"
#   # Now ENV_ARG is set and positional params are cleaned
extract_env_flag() {
  local env_arg=""
  local cleaned=()

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --env)
        if [[ $# -ge 2 ]]; then
          env_arg="$2"
          shift 2
        else
          echo "echo 'Error: --env requires a value (workspace slug or: dev, staging, production)' >&2; exit 1"
          return
        fi
        ;;
      --env=*)
        env_arg="${1#--env=}"
        shift
        ;;
      *)
        cleaned+=("$1")
        shift
        ;;
    esac
  done

  # Output commands to eval: set ENV_ARG and reset positional params
  printf 'ENV_ARG=%q\n' "$env_arg"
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
