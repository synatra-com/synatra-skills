---
name: synatra-attention
description: "Query the Synatra Attention Hub to understand priorities, focus queue, and what needs attention. Use when a user asks 'what should I focus on?', 'what's most important right now?', or wants to see their prioritized inbox. Supports filtering by energy level, bucket (now/next/later), and channel. Use --env <workspace> to target a specific workspace (e.g., --env dev)."
metadata:
  {
    "openclaw":
      {
        "emoji": "🎯",
        "requires": { "bins": ["jq"] },
        "install":
          [
            {
              "id": "brew-jq",
              "kind": "brew",
              "formula": "jq",
              "bins": ["jq"],
              "label": "Install jq (brew)",
            },
          ],
      },
  }
---

# Synatra Attention Hub Skill

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-attention --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Query and explore the Attention Hub to understand what's most important right now. This skill provides access to the focus queue, which uses a 7-factor scoring algorithm to prioritize threads.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

After the shared preflight, use `--env <workspace>` to target the selected routing alias. `skills/shared/synatra-env-list.sh` only inspects cached aliases and cannot determine remote access.

## Workspace Targeting

Every command requires `--env <workspace>`. Select the workspace from the
user's request or ask before proceeding; never infer it from configured
defaults. After authoritative discovery, set `SYNATRA_WORKSPACE` to the selected local routing alias for
the examples below.

Each workspace has its own API key in the shared assistant workspace config.

### When to Use Which Workspace

- Use the explicitly selected production workspace only for approved real-data operations.
- Use the explicitly selected development workspace for testing and verification.

## Focus Scoring Algorithm

The focus queue uses a deterministic 7-factor scoring system:

1. **Pinned** (+50 points) — User explicitly pinned the thread
2. **Sprint** (+25 points) — Thread is in the active sprint
3. **SLA** (0-45 points) — Time-sensitive response needed
4. **Priority** (5-35 points) — Thread priority (urgent/high/medium/low)
5. **Importance** (0-30 points) — Per-user importance setting
6. **Energy** (-3 to +12 points) — Match with current energy level
7. **Staleness** (0-10 points) — How long since last review

### Buckets

Items are sorted into buckets based on score:
- **Now** (score >= 80) — Action immediately
- **Next** (score >= 55) — Plan for today
- **Later** (score < 55) — Backlog

## Helper Script

Use the bundled script for common operations:

```bash
# Get a summary of what's important (production)
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" summary

# Get a summary on dev
skills/synatra-attention/scripts/synatra-attention.sh --env dev summary

# Get a summary for low energy
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" summary --energy low

# List items in the "now" bucket
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" focus --bucket now

# List items needing response
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" focus --needs-response

# Search for specific items
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" focus --search "invoice"
```

## Operations

### Get Focus Summary

Quick overview of priorities:


Returns:
- Counts by bucket (now, next, later)
- Count of items needing response
- Top 5 priority items
- Active sprint info

### Get Focus Queue

Full focus queue with optional filters:


#### Filter Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `energy` | string | Current energy level: low, medium, high |
| `bucket` | string | Filter by bucket: now, next, later |
| `includeSnoozed` | boolean | Include snoozed items (default: false) |
| `maxItems` | number | Max results (default: 50, max: 250) |
| `channel` | string | Filter by channel (email, sms, etc.) |
| `status` | string | Filter by status |
| `priority` | string | Filter by priority |
| `needsResponse` | boolean | Filter items needing response |
| `search` | string | Search in title/preview |

### Example: What should I focus on right now?


### Example: Show me "now" items with high energy


### Example: Email threads needing response


## Response Structure

Each focus item includes:

```json
{
  "threadId": "thread_abc123",
  "title": "Subject line or title",
  "channel": "email",
  "sourceKey": "exchange_sync_123",
  "externalThreadId": "external_id",
  "status": "open",
  "priority": "high",
  "needsResponse": true,
  "slaDueAt": 1738080000000,
  "slaStatus": "at_risk",
  "lastMessageAt": 1737993600000,
  "unreadCount": 2,
  "isPinned": false,
  "importance": "high",
  "energy": "high",
  "snoozedUntil": null,
  "inActiveSprint": true,
  "sprintRank": 3,
  "score": 87,
  "bucket": "now",
  "scoreBreakdown": {
    "pinned": 0,
    "sprint": 25,
    "sla": 22,
    "priority": 22,
    "importance": 30,
    "energy": 12,
    "staleness": 6
  }
}
```

## Error Handling

All endpoints return standard HTTP status codes:

- `200` — Success
- `400` — Bad Request (invalid parameters)
- `401` — Unauthorized (missing or invalid API key)
- `403` — Forbidden (API key lacks required permission)
- `500` — Internal Server Error

Error responses have format:

```json
{
  "error": {
    "code": "AUTHORIZATION_DENIED",
    "message": "API key does not have permission: <generated-permission>"
  }
}
```

## Read-Only

This skill only performs read operations. It cannot create, update, or delete focus items or attention state.
