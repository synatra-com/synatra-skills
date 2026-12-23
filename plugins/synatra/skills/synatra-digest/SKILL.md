---
name: synatra-digest
description: "Get a comprehensive daily briefing and context overview for Synatra. Use when a user asks 'what's my day look like?', 'give me a briefing', 'what's due today?', or wants a summary of completed work, pending attention items, upcoming events, and strategic context. Supports today, briefing, due, upcoming, and notified modes."
metadata:
  {
    "openclaw":
      {
        "emoji": "📰",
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

# Synatra Digest Skill

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-digest --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Get a comprehensive, layered workspace digest for AI assistants. This skill provides four views: Completed (what happened), Pending (what needs attention), Upcoming (what's coming), and Strategic (project context).

## Timezone Handling

Digest endpoints resolve an effective timezone in this order:

1. An explicit `timezone` input (CLI: `--timezone <iana>`)
2. The authenticated user's saved Synatra preference
3. Workspace timezone
4. `UTC`

When presenting digest output, use `data.meta.timezone`, `data.meta.localTime`, and `data.meta.temporalContext` as the source of truth. Date buckets such as today, upcoming horizon days, meeting membership, and briefing local times are computed for that timezone. Raw timestamp fields remain UTC epoch milliseconds.

<!-- mcp:omit -->
## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

For CLI commands, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.
<!-- /mcp:omit -->


<!-- mcp:omit -->
## Workspace Targeting

Every CLI command requires `--env <workspace>`. Select the workspace from the
user's request or ask before proceeding; never infer it from configured
defaults. For CLI examples, set `SYNATRA_WORKSPACE` to the verified local routing alias.

### When to Use Which Workspace

- Use an explicitly selected production workspace only for approved real-data operations.
- Use an explicitly selected development workspace for testing and verification.

## Helper Script

Use the bundled script for common operations:

```bash
# Get a daily digest from the explicitly selected workspace
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" today

# Get briefing on dev
skills/synatra-digest/scripts/synatra-digest.sh --env dev briefing

# Get briefing for an explicit IANA timezone override
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" briefing --timezone Europe/London

# Get due items within 30 minutes
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" due --within 30

# Get upcoming horizon for next 7 days
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" upcoming --days 7

# Mark reminder keys as notified (dedupe)
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" notified --keys "task:abc,meeting:def" --channel openclaw
```

## Commands

### today

Get the full daily digest with all four layers:

```bash
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" today
```

Returns:
- **Completed**: Tasks completed, meetings held, messages received
- **Pending**: Attention queue items by urgency
- **Upcoming**: Horizon view of tasks, meetings, and deadlines
- **Strategic**: Active projects and week overview

Options:
- `--date <YYYY-MM-DD>` — Target date (default: today)
- `--timezone <iana>` — Override the resolved user/workspace timezone
- `--channels <list>` — Filter channels (e.g., "email,sms" or "all")
- `--details` — Include full item lists instead of counts

### briefing

Get a concise briefing summary:

```bash
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" briefing
```

Returns a condensed view with:
- Top 5 attention items
- Today's meetings and tasks due
- Critical/overdue items
- Resolved timezone, local time, and timezone context for interpreting date buckets

Options:
- `--timezone <iana>` — Override the resolved user/workspace timezone

### due

Get items due within a time window:

```bash
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" due --within 30
```

Returns items (tasks, meetings, SLAs) due within the specified minutes.

Options:
- `--within <minutes>` — Time window (default: 15, max: 120)
- `--types <list>` — Item types: task, meeting, sla, reminder, or all (default: all)
- `--min-urgency <level>` — Minimum urgency: now, soon, upcoming (default: soon)

### upcoming

Get the upcoming horizon view:

```bash
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" upcoming --days 7
```

Returns a day-by-day view of upcoming tasks, meetings, and flagged days. A day is flagged for high-priority tasks, more than three meetings, or a guest who declined a meeting you organised (needs calendar read permission).

Options:
- `--days <n>` — Days to include (default: 5, max: 14)
- `--timezone <iana>` — Override the resolved user/workspace timezone

### notified

Mark reminder notification keys as delivered so future `due` calls can exclude already-sent items.

```bash
skills/synatra-digest/scripts/synatra-digest.sh --env "$SYNATRA_WORKSPACE" notified --keys "task:abc,meeting:def" --channel openclaw
```

Options:
- `--keys <csv>` — Comma-separated notification keys (required)
- `--channel <value>` — Channel label (default: `openclaw`)
- `--expires-after <ms>` — TTL for dedupe entry (default handled by API: 24h)
- `--notified-at <ms>` — Epoch milliseconds for delivery time (default: now)
<!-- /mcp:omit -->
<!-- mcp:only
## Calls

- `digest_get`: the full day in four layers: completed, pending by urgency, upcoming, and strategic (active projects and week overview).
- `digest_briefing_get`: a short summary with the top 5 attention items, today's meetings and tasks, and critical or overdue items.
- `reminders_due_get`: tasks, meetings and SLAs due within a time window.
- `reminders_notified_mark`: record reminder keys as delivered, so later due reads can leave them out.

`digest_get` with `daysAhead` gives the day-by-day horizon. A day is flagged for high-priority tasks, more than three meetings, or a guest who declined a meeting you organised (needs calendar read permission).

```text
digest_get({"includeDetails":true,"daysAhead":7})
digest_briefing_get({"timezone":"Europe/London"})
reminders_due_get({"withinMinutes":30,"excludeNotified":true})
reminders_notified_mark({"notificationKeys":["task:abc","meeting:def"],"channel":"email"})
```
-->

## Operations

### Get Full Digest


#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `date` | string | ISO date for digest (YYYY-MM-DD), defaults to today |
| `timezone` | string | Optional IANA timezone override. Defaults to user preference, then workspace timezone, then UTC |
| `daysAhead` | number | Days to include in upcoming horizon (default: 5, max: 14) |
| `channels` | string | Comma-separated channel types or "all" (default: "all") |
| `includeDetails` | boolean | Include full item lists vs counts only (default: false) |
| `includeMarketing` | boolean | Include the actor-authorized weekly publishing summary (requires content-read; default false). Preserve partial/unavailable status and an unknown gap. |
| `layers` | string | Add `onMe`, `toCheck`, `owedToMe` or `doneToday` as a comma-separated list, or use `all` for all four. Each uses the digest date and time zone. |

Report a requested Attention list as unavailable when its `unavailableSources`
is nonempty. Its `totalCount` is unknown in that case.

The marketing section counts original assets, not variants. Its source is the
same weekly planner read used by the app. Purpose is explicit (`deposit`/`cta`),
never inferred from link presence. (CLI: use the canonical request for optional fields that the convenience script does not support.)

### Get Due Items


#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `withinMinutes` | number | Time window in minutes (default: 15, max: 120) |
| `includeTypes` | string | Comma-separated types: task, meeting, sla, reminder, or all |
| `minUrgency` | string | Minimum urgency: now, soon, upcoming (default: soon) |
| `excludeNotified` | boolean | Exclude notification keys already marked via `/reminders/notified` |

### Mark Notification Keys as Notified


#### Request Fields

| Field | Type | Description |
|-------|------|-------------|
| `notificationKeys` | string[] | Required dedupe keys to record as delivered |
| `channel` | string | Delivery channel label (`openclaw`, `email`, `sms`, etc.) |
| `notifiedAt` | number | Epoch milliseconds for delivery timestamp |
| `expiresAfter` | number | TTL in milliseconds before key expires |

### Example: What's my day look like?


### Example: What's due in the next hour?


## Response Structure

All responses follow the standard API wrapper format with `success`, `data`, and `meta` top-level fields:

```json
{
  "success": true,
  "data": { /* response payload */ },
  "meta": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "requestId": "req_abc123"
  }
}
```

### Digest Response

```json
{
  "success": true,
  "data": {
    "meta": {
      "date": "2024-01-15",
      "localDate": "2024-01-15",
      "localTime": "08:30",
      "timezone": "Europe/London",
      "timezoneSource": "userPreference",
      "temporalContext": "Date buckets and formatted local times are computed for Europe/London; raw timestamps remain UTC epoch milliseconds.",
      "requestedChannels": ["all"],
      "generatedAt": 1705312800000
    },
    "completed": {
      "summary": {
        "tasksCompleted": 5,
        "meetingsHeld": 3,
        "messagesReceived": 12
      },
      "byChannel": { "email": { "received": 8, "pending": 3 } }
    },
    "pending": {
      "attention": { "items": [...] },
      "byUrgency": {
        "critical": [...],
        "high": [...],
        "medium": [...],
        "low": [...]
      }
    },
    "upcoming": {
      "horizon": [...],
      "byProject": [...]
    },
    "strategic": {
      "activeProjects": [...],
      "weekOverview": { ... }
    }
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

### Due Items Response

```json
{
  "success": true,
  "data": {
    "query": {
      "withinMinutes": 30,
      "checkedAt": 1705312800000
    },
    "items": [
      {
        "type": "meeting",
        "id": "mtg_123",
        "title": "Team standup",
        "dueAt": 1705313100000,
        "minutesUntil": 5,
        "urgency": "now",
        "notificationText": "Meeting in 5 min: Team standup",
        "deepLink": "https://go.synatra.app/workspace/.../meetings/mtg_123"
      }
    ],
    "summary": {
      "total": 3,
      "now": 1,
      "soon": 2,
      "upcoming": 0,
      "overdue": 0
    }
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## Error Handling

All endpoints return standard HTTP status codes:

- `200` — Success
- `201` — Created (used by `/reminders/notified`)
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

## Safety Scope

This skill is mostly read-only. Marking reminder keys as notified performs a bounded write to reminder-dedupe state only (no task, meeting, or project mutations).
