---
name: synatra-meetings
description: "Read and manage Synatra CRM meetings, including AI-recorder transcripts, and act on the open loops they produce. Use when a user wants to record a meeting, attach a transcript, list CRM meetings, or promote, resolve, snooze, or dismiss loops derived from a meeting."
metadata:
  {
    "openclaw":
      {
        "emoji": "🤝",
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

# CRM Meetings

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-meetings --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

This skill manages **CRM meetings** CRM meeting records — the records that capture the business significance of a conversation: subject, transcript, action items emitted by AI recorders, CRM links to contacts/companies/deals/projects, outcome, and the open loops detected from the transcript.

## CRM meetings vs calendar events

These are two different things and Luna must keep them straight:

- **Calendar events** calendar event records — the user's diary, synced from Exchange/Google. Read-only. **Use the `synatra-calendar` skill.** Answers *"what's on my calendar?"*.
- **CRM meetings** CRM meeting records — a record that a meeting had business significance, often produced from an AI recorder webhook (Read.ai today; future: Otter, Plaud, Wave, Granola, Fireflies). Has the transcript, action items, links to contacts/deals/etc. Can exist with or without a calendar event. **This skill.**

The two are linked when both exist:
- CRM meeting records link to their source calendar event when one exists.
- Calendar event records can carry a CRM-enabled flag and a back-pointer to the CRM meeting.

A CRM meeting can exist:
- **Linked to a calendar event** (typical when promoting a diary entry to CRM).
- **Standalone** (Read.ai webhook for an ad-hoc Zoom call, a phone call, or a meeting Luna recorded post-hoc).

## Action items vs tasks (terminology)

This is the most important distinction in this skill. Get it wrong and the data model gets corrupted.

- **Action items / suggestions / next steps** — what AI recorders (Read.ai, Otter, Plaud, Wave, Granola, Fireflies, etc.) emit. Each vendor uses different wording. They are **evidence — proposals — never commitments.** They live in `meeting.metadata.<vendor>.actionItems` (e.g. `metadata.readai.actionItems`).
- **Open loops** — Synatra's normalized representation of "something that might need to happen." Action items get auto-promoted into open loops by the meeting-processing pipeline. This is where the actionable lifecycle lives: `open | snoozed | promoted | dismissed | resolved`. **The "checkbox tick that makes a row disappear" in the meeting triage UI is operating on the open loop, not the action item.**
- **Tasks** — canonical Synatra tasks. A task means "someone has agreed to do this." Tasks are the only commitments.

**Luna must never write to action items.** Vendor-emitted action items are immutable evidence. If Luna decides something needs doing, she:

1. Calls `meetings loops <meetingId>` to see what's been suggested and whether each is open / promoted / resolved / dismissed / snoozed.
2. Acts on the loops via `loops promote|resolve|snooze|dismiss`.
3. `promote` creates a real task linked to the meeting + loop. The other verbs change the loop status without creating a task.

Use `synatra-tasks` if Luna needs to author a task that isn't derived from an existing open loop.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

Use `--env <workspace>` to target a configured workspace.

## Resolve Owners and Follow-up Assignees

Use `synatra-directory` in the same workspace when a meeting owner or promoted open-loop assignee is supplied by name/email. Pass the unique active result's `userId` as `ownerId` or `assigneeUserId`; ask for clarification when matches are ambiguous and verify the assignment after the write.

## Helper Script

Run from the repository root:

```bash
# Read CRM meetings
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" list
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" list --pipeline-id PIPELINE-ID --stage-id STAGE-ID
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" upcoming
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" get <meetingId>
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" transcript <meetingId>
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" loops list <meetingId>

# Write CRM meetings (--confirm yes required)
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" --confirm yes create \
  --subject "Acme intro call" --start 2026-05-09T14:00:00Z --end 2026-05-09T14:30:00Z \
  --transcript "James: ...\nAcme: ..." --company-id <id> --confirm yes
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" attach-transcript <meetingId> --transcript-file ./call.txt --confirm yes
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" update <meetingId> --outcome "held" --confirm yes
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" cancel <meetingId> --confirm yes
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" delete <meetingId> --confirm yes

# Open loop verbs (--confirm yes required)
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" loops promote <loopId> --confirm yes
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" loops resolve <loopId> --confirm yes
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" loops snooze <loopId> --until 2026-05-15T09:00:00Z --confirm yes
skills/synatra-meetings/scripts/synatra-meetings.sh --env "$SYNATRA_WORKSPACE" loops dismiss <loopId> --confirm yes
```


## Meeting IDs

Use the `id` UUID returned in list/get responses for the path `<meetingId>`. The human-readable `meetingId` (e.g. `MTG-1715000000000`) is for display. Don't pass vendor-side IDs (Read.ai sessionId, Outlook event GUID) into the Synatra URL.

Use `get` for the bounded meeting record and `transcript` for the complete normalized transcript. The transcript response contains ordered `{speaker, text}` blocks and a source label, but deliberately excludes raw recorder metadata and vendor action items. A successful response with `available: false` means the meeting exists and is visible but has no retrievable transcript.
