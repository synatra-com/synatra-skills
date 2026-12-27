---
name: synatra-calendar
description: "Check my calendar, find meetings in my diary, check teammate availability, or look up a teammate’s shared calendar details in Synatra. Use for synced events and live calendar history; use synatra-meetings for recorder transcripts and CRM meeting open loops."
metadata:
  {
    "openclaw":
      {
        "emoji": "📅",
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

# Synatra Calendar Skill

## Read availability honestly

Calendar resource discovery is limited to the selected workspace and current actor's
calendar sharing and mailbox grants. Preserve the source scope and returned event-window
coverage, including truncation and per-source failures. No listed resources or events
does not establish no connection anywhere, or no meetings in Outlook.

Sign-in ownership, resource home, provider-shared identity and read authority are
separate. Never expose another person's hidden sign-ins, inventory counts or failure
reasons. Where a public read omits connection cause, verification or sync timestamps,
those facts are **unknown**. Neither an empty window nor stored scopes prove live
consent, licensing, policy, freshness or a successfully synced empty calendar.

Use the existing doctor for route/credential/grant readiness, then only the requested
existing resource/event read with an explicit time window to check the capability.
Preserve successful sources alongside partial failures. Do not start broad provider
scans, reconnects, test writes or schedules; local Outlook access grants no Synatra
read authority.

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-calendar --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Query and manage meetings, calendar events, and availability in Synatra through the HTTP API.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

For CLI commands, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.

## Workspace Targeting

Every CLI command requires `--env <workspace>`. Select the workspace from the
user's request or ask before proceeding; never infer it from configured
defaults. For CLI examples, set `SYNATRA_WORKSPACE` to the verified local routing alias.

### When to Use Which Workspace

- Use the explicitly selected production workspace only for approved real-data operations.
- Use the explicitly selected development workspace for testing and verification.

## Synatra calendars (`provider: "hosted"`)

A private Synatra Mail mailbox has its own calendar. It works with the same
list, search, availability, create, update, respond and delete operations. The
differences are:

- Synatra holds the only copy, so there is no provider sync and no sync window to
  wait for. A deleted event can be restored for 30 days in the calendar settings.
- `calendar.provider.search` and `calendar.provider.events.get` read Google and
  Microsoft only. Use `calendar.events.search` and `calendar.events.list`.
- `createOnlineMeeting: true` is refused. Put a link in `location`.
- A create, update or delete with attendees emails them from the mailbox, unless
  `sendUpdates` is `none`.
- An invitation from an unknown organiser stays in the inbox. It is not in the
  calendar until the person adds or answers it.

## Find an event by keyword or date

Use `calendar.events.search` when looking for a known subject, location,
organiser, attendee or term in the synced diary. The default resource selection
follows My day. Passing one of the user's own personal mailboxes in `resourceIds`
without `calendarIds` still searches only its My day calendars, so `show_only`
and `hidden` reference sub-calendars are never included by accident. Pass
`resourceIds` for a colleague's or shared calendar when the user asks for it
(returns `my_day` and `show_only` calendars, excluding `hidden`). To search a
specific `show_only` or `hidden` sub-calendar deliberately, pass both
`resourceIds` and `calendarIds` from `calendar.targets.list`. Optional date
bounds match overlapping events. The synced search excludes cancelled events,
series masters and other people's private appointments. A false `complete` means
the bounded search or source selection limited coverage. Narrow the query, dates
or resources before concluding that an event is missing.

Use `calendar.provider.search` for older events, dates further ahead than the
sync window, or cancelled events still available at the provider. Pass keywords,
both date bounds, or both. Use `calendar.targets.list` to find the resource and
calendar IDs. The provider search uses the default calendar unless you select a
calendar. If more than one resource is viewable, select one explicitly. Set
`includeCancelled` for cancelled events. Deleted entries without event details
are skipped. Follow `nextCursor` with the same inputs even when a page is empty.
If the cursor expires, restart from the first page.

Use `calendar.provider.events.get` with the `resourceId`, `calendarId` and
`providerEventId` from a live search result to read the invite body, attendees
and meeting link. The provider operations read live without importing events.
They withhold private appointments from non-owners. View-as sessions can use
calendar availability for free/busy.

```bash
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --operation calendar.events.search \
  --input '{"query":"quarterly budget"}' --json

"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --operation calendar.provider.search \
  --input '{"resourceId":"<resource>","query":"quarterly budget","startDateTime":"2025-01-01T00:00:00Z","endDateTime":"2025-04-01T00:00:00Z"}' --json

"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --operation calendar.provider.events.get \
  --input '{"resourceId":"<resource>","calendarId":"<calendar>","providerEventId":"<event>"}' --json
```

## Helper Script

Use the bundled script for common operations:

```bash
# Today's calendar events from Exchange/Google (PREFERRED for "what's on my calendar")
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" events --today

# List writable calendar targets for explicit mailbox/calendar selection
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" targets

# Upcoming events from now until end of day (calendar + CRM combined)
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" upcoming

# List CRM meetings (manually created, NOT Exchange/Google calendar)
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" list --today

# List CRM meetings for a date range
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" list --start-after 2026-02-20 --start-before 2026-02-27

# Calendar events for a specific date
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" events --date 2026-03-10

# Get CRM meeting details
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" get MEET-0042

# Find availability windows
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" availability --date 2026-02-20

# Create a provider-backed calendar appointment
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --subject "1:1" --start 2026-04-22T10:00:00Z --end 2026-04-22T10:30:00Z

# Update a provider-backed calendar appointment
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes update CAL-123 --location "Conference room"

# Respond (RSVP) to an invitation (accept | tentative | decline)
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes respond CAL-123 --response decline --comment "Cannot attend"

# Delete a provider-backed calendar appointment
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete CAL-123 --send-updates
```

**IMPORTANT**: For "what's on my calendar today?" use `events --today` or `upcoming`, NOT `list --today`. The `list` command only shows CRM-created meetings, NOT synced Exchange/Google calendar events. The user's actual calendar is in `events`.

**Whose calendar an event is on**: with no calendar named, `events` and `availability` return only the calendars that count toward the user's own day (`viewerMode: "my_day"`). Naming one of the user's own personal mailboxes (`resourceId`/`resourceIds`) without `calendarId`/`calendarIds` still reads only its `my_day` calendars, so `show_only` and `hidden` reference sub-calendars (such as choir, club or family schedules) are never mixed into the user's diary or availability. Naming a colleague's or shared mailbox reads its visible (`my_day` and `show_only`) calendars while excluding `hidden`. To check a specific `show_only` or `hidden` sub-calendar when the user explicitly asks about it, inspect `calendar.targets.list` (which exposes each calendar's `viewerMode` and each mailbox's `countsTowardMyDay`) and pass both `resourceId` and `calendarId`. An event with `calendarOwnerName` is on someone else's calendar: never present it as the user's own commitment, and name the owner ("Owner's 10:00 board prep"). Read a colleague's calendar only when the user asks about that person.

**For full CRM meeting management** (transcripts, action items, open loops, promote-to-task) use the **`synatra-meetings` skill** — that surface owns the CRM meeting lifecycle. This skill is for the calendar diary and provider-backed appointments only.

## Operations

### Calendar Events (Provider — Exchange/Google)

**Use this for "what's on my calendar" questions.** Returns events synced from Microsoft Exchange or Google Calendar.

```bash
# Today's events
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" events --today

# Events for a specific date
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" events --date 2026-03-10

# Custom date range
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" events --start 2026-03-06T09:00:00Z --end 2026-03-06T18:00:00Z
```

The `/api/v1/synatra/calendar/events` endpoint returns:
- Subject, start/end times, attendees, Teams join URLs
- Provider info (microsoft/google/hosted)
- All-day and cancellation flags

### Calendar Targets

Use this before creating appointments on behalf of a specific mailbox or secondary calendar:

```bash
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" targets
```

This calls `/api/v1/synatra/calendar/targets` and returns:
- Accessible mailbox resources, including `countsTowardMyDay`
- Calendars under each mailbox, including `viewerMode` (`my_day`, `show_only`, `hidden`) and write access
- Saved default target validity

### Create / Update / Delete Calendar Events

Use the new calendar write routes for provider-backed appointments:

```bash
# Create using saved default target
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes create \
  --subject "Project sync" \
  --start 2026-04-22T14:00:00Z \
  --end 2026-04-22T14:30:00Z \
  --attendee alice@example.com \
  --online

# Create on a specific mailbox/calendar
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes create \
  --resource-id mailbox_resource_id \
  --calendar-id provider_calendar_id \
  --subject "Quarterly review" \
  --start 2026-04-23T09:00:00Z \
  --end 2026-04-23T10:00:00Z

# Update a canonical Synatra calendar event
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes update CAL-123 --location "Board room" --send-updates

# Respond (RSVP) to a calendar invitation without deleting the organiser's event
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes respond CAL-123 --response tentative --comment "Might be 5 minutes late"

# Delete a canonical Synatra calendar event
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete CAL-123 --send-updates
```

If the API returns `CALENDAR_TARGET_REQUIRED`, call `targets` or set a default in Calendar Settings instead of guessing.

#### All-day events and free/busy status (`showAs`)

- **Exclusive end bounds**: All-day events (`isAllDay: true` or `--all-day`) use an **exclusive** `endDateTime` — midnight on the day **after** the last day — matching `calendar.events.list`, `synatra-cli date-range` (`start` / `endExclusive`), Microsoft Graph, and Google Calendar:
  - Single day (Mon 30 Nov 2026): `startDateTime: "2026-11-30T00:00:00Z"`, `endDateTime: "2026-12-01T00:00:00Z"` (or pass `start` and `endExclusive` from `date-range --date 2026-11-30 --timezone <zone> --json`).
  - Two days (Mon 30 Nov – Tue 1 Dec 2026): `startDateTime: "2026-11-30T00:00:00Z"`, `endDateTime: "2026-12-02T00:00:00Z"`.
- **Free/busy status (`showAs`)**: `calendar.events.create` and `calendar.events.update` accept optional `showAs` (`free`, `tentative`, `busy`, `oof`, `workingElsewhere`; helper flag `--show-as <status>`).
  - **All-day default**: Creating an all-day event (`isAllDay: true`) without `showAs` defaults to `showAs: "free"` (Microsoft `showAs: "free"`, Google `transparency: "transparent"`), so informational all-day banners such as "Work from home" or birthdays do not block the calendar. Pass `showAs: "oof"` or `showAs: "busy"` when an all-day event should block availability, or `showAs: "workingElsewhere"` on Exchange when explicitly requested.
  - **Timed default**: Creating a timed event without `showAs` keeps the provider default (`busy`). Updates only change `showAs` when explicitly supplied.
  - **Provider mapping**: Microsoft Exchange and Synatra calendars store all five values (`free`, `tentative`, `busy`, `oof`, `workingElsewhere`). Google Calendar maps `free` to `transparent` and all other values to `opaque`.
  - **Availability impact**: `free` (and Google `transparent`) events do not block free slots in `calendar.availability.get`; `busy`, `tentative`, `oof`, and `workingElsewhere` do.

```bash
# Single-day all-day banner (defaults to showAs: "free" when omitted)
"$SYNATRA_CLI" request \
  --operation calendar.events.create \
  --env "$SYNATRA_WORKSPACE" \
  --input '{"resourceId":"<resource-id>","calendarId":"<calendar-id>","subject":"Work from home","startDateTime":"2026-11-30T00:00:00Z","endDateTime":"2026-12-01T00:00:00Z","isAllDay":true,"showAs":"free","timeZone":"Europe/London"}' \
  --confirm yes
```

### List CRM Meetings

Query manually-created CRM meetings (NOT provider calendar events):


#### Filter Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status (scheduled, completed, cancelled) |
| `outcome` | string | Filter by meeting outcome |
| `contactId` | string | Filter by contact |
| `companyId` | string | Filter by company |
| `dealId` | string | Filter by deal |
| `projectId` | string | Filter by project |
| `leadId` | string | Filter by lead |
| `ownerId` | string | Filter by owner |
| `startAfter` | string | ISO date string - meetings starting after this time |
| `startBefore` | string | ISO date string - meetings starting before this time |
| `searchTerm` | string | Search in title/description |
| `limit` | number | Max results (default: 50) |
| `cursor` | string | `nextCursor` from the previous response |

#### Example: Meetings this week


### Get Upcoming (Combined Calendar + CRM)

Returns both calendar events from Exchange/Google AND CRM meetings from now until end of day:

```bash
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" upcoming
```

### Get Meeting Details

Retrieve a single meeting by ID with full details:


The response includes: title, description, location, attendees, startsAt, endsAt, status, outcome, contact, company, deal info, and more.

## Pagination

For large result sets, use `limit` and `cursor`:


The response includes `nextCursor` and `hasMore` for sequential pagination.

## Common Use Cases

### "What meetings do I have today?" / "What's on my calendar?"

```bash
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" events --today
```

This returns all Exchange/Google calendar events for today with times, attendees, and join URLs. The API itself returns events in pages (25 by default, `limit` up to 200, then `nextCursor`) and leaves out the full invite body unless `includeBody=true`; the helper follows every page for you.

### "When am I free today?"

Query canonical calendar availability windows for today:

```bash
skills/synatra-calendar/scripts/synatra-calendar.sh --env "$SYNATRA_WORKSPACE" availability --date $(date +%Y-%m-%d)
```

The availability command uses `/api/v1/synatra/calendar/availability` and returns free slots computed from canonical calendar events.

### "Show me my upcoming client meetings"


### "Get the meeting details with attendees"


## Error Handling

All endpoints return standard HTTP status codes:

- `200` — Success
- `400` — Bad Request (invalid parameters)
- `401` — Unauthorized (missing or invalid API key)
- `403` — Forbidden (API key lacks required permission)
- `404` — Not Found (meeting doesn't exist)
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

## Write Behaviour

This skill can create, update, respond (RSVP) to, and delete provider-backed calendar events through the assistant calendar API. Use `calendar.events.respond` (`accept`, `tentative`, or `decline`) to RSVP to invitations organised by someone else — never use `calendar.events.delete` to decline an organiser's meeting. CRM meetings remain a separate surface under `/meetings`.

For the canonical CLI path, call the operation directly and preserve the same run ID on every retry:

```bash
"$SYNATRA_CLI" request \
  --operation calendar.events.respond \
  --env "$SYNATRA_WORKSPACE" \
  --input '{"eventId":"CAL-123","$body":{"response":"decline","comment":"Conflict on my calendar","sendResponse":true}}' \
  --run-id calendar-respond-42 \
  --confirm yes

"$SYNATRA_CLI" request \
  --operation calendar.events.delete \
  --env "$SYNATRA_WORKSPACE" \
  --input '{"eventId":"CAL-123","$body":{"sendUpdates":"all"}}' \
  --run-id calendar-delete-42 \
  --confirm yes
```

`--run-id` must be one ASCII HTTP-safe token of 1–128 characters. Reuse it only for the exact same actor, event ID, and body. The calendar helper preserves an explicit `--run-id`; otherwise it generates one. In dedicated synatra-cli mode its delete command uses canonical `"$SYNATRA_CLI" request --operation calendar.events.delete`, while legacy credential setups retain the compatibility transport. The helper also records approval challenges for OpenClaw webhook correlation.

## Find time with teammates

Resolve each person to an active workspace user ID with the Synatra directory skill.
Pass every intended attendee, including the caller when they are attending, and use an
explicit time window in the requested timezone. The API returns each person’s busy
intervals and lookup status. Offer the returned common free slots only when
`complete` is true. If anyone is hidden, disconnected, outside the sync window, or
truncated, say whose availability is unconfirmed.

```bash
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --operation calendar.availability.get \
  --input '{"userId":["<my-user-id>","<teammate-user-id>"],"startDateTime":"2026-12-03T09:00:00Z","endDateTime":"2026-12-03T17:00:00Z","durationMinutes":30}' --json
```

For a named teammate’s appointment details, pass a single `userId` to
`calendar.events.list` with a start and end. Eligible primary work calendars
share ordinary appointments by default. The owner’s calendar settings can limit
sharing. Private appointments and appointments awaiting privacy information
contribute to `busySlots` when they block time. Their details are withheld.
`busySlots` also includes busy time from ordinary appointments and is the source
for scheduling. Follow `nextCursor` for more event details. Add `includeBody: true` when the user asks for the invite body.

```bash
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --operation calendar.events.list \
  --input '{"userId":"<teammate-user-id>","startDateTime":"2026-12-03T09:00:00Z","endDateTime":"2026-12-03T17:00:00Z","view":"expanded"}' --json
```

## Relative dates

Resolve the workspace/user IANA timezone first. On MCP, use the live schema and
compute both UTC bounds from local dates in that zone. On CLI, use
`date-range --date today --timezone <zone> --json` for today, tomorrow, week,
next-week or YYYY-MM-DD. It returns start and endExclusive UTC instants and
accounts for daylight saving. Calendar helper events --today accepts --timezone
(or SYNATRA_TIMEZONE); it never assumes the machine timezone. Quote each event's
`when` (day and time in the user's saved timezone) and `timing` (finished, now or
upcoming). Never convert `startDateTime` or `endDateTime` by hand, and never offer a
finished event as coming up. CRM list --today is unsupported;
calendar events and recorder meeting records are different data.
