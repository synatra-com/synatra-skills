# Synatra operating rules

Cross-cutting rules for every Synatra skill, and the working contract for the
workflow skills (`synatra-onboarding`, `synatra-audit`) that judge whether a
workspace is working. It explains how to prove an outcome, how to report a gap,
and where a rule or fact belongs.

## Prove outcomes, not configuration

A setting existing is not evidence that it works. Before calling anything
"working", "set up" or "done", read what it produced. Configuration answers "is it
switched on?"; only an outcome answers "is it delivering?".

| Claim | Configuration (not enough) | Outcome (the proof) |
| --- | --- | --- |
| Mailbox works | `emails.mailboxes.list` shows it active with sync enabled | `emails.list` for that mailbox's inbox returns recent mail |
| Calendar works | `calendar.targets.list` lists the calendar | `calendar.events.list` returns events in the coming week |
| Briefing is on | `briefing.schedule.get` has a schedule | `lastRun`/`recentRuns` show completed runs with a delivery |
| Form is live | `forms.list` shows it published | `forms.responses.list` has a response since publishing |
| Pipeline is used | stages exist on `lifecycle.pipelines.list` | `deals.list`/`leads.list` items in it have a recent `updatedAt` |
| Meetings are captured | recorder integration is connected | `meetings.list` has recent meetings |
| Person is onboarded | `directory.users.list` shows them active | their own mailbox or activity shows up in the reads above |

Rules:

- Report each item as **verified** (outcome seen, with the evidence and its date),
  **configured, unproven** (switched on, no outcome yet), **missing**, or
  **can't verify** (no read exists, or this credential can't see it).
- "Can't verify" is an honest answer. Never upgrade it to verified because the
  configuration looks right, and never infer a workspace-wide fact from what one
  person's credential can see — mailbox, calendar and briefing reads are scoped
  to the caller.
- A file, page or checklist that says something is done is a claim, not evidence.
  Re-check it against the live workspace.
- After every write, read the result back; report what the readback shows, not
  what was sent (see `synatra-task-state.md` for completion states).

## Degrade honestly

When a workspace, grant, operation or feature is missing, the task still continues
as far as it honestly can:

1. Say plainly what is unavailable and why, naming the operation or grant.
2. Do the part that remains possible: read-only checks, drafting a plan or
   payload locally, preparing the exact UI steps for a person who has access.
3. Hand the rest over as concrete steps the user (or an admin) can take.
4. Never say or imply a write happened when it did not. A prepared payload, a
   drafted plan or a dry run is not a change to the workspace.

Do not stop the whole task over one missing grant, and do not ask for approval to
do something the credential cannot do.

<!-- mcp:only
## Mark messages you send for the user

Before you send an email, Teams or WhatsApp message (or any other message) for
the user, apply their agent-sent marker: the "Agent-sent marker" block in their
personal brief, or the `agentMarker` module from `auth_preferences_get`. It names
the text and placement per channel (email: own line above the signature; chat:
end of the message). No saved marker means none. Never mark a draft the user will
send, or a message the user wrote and sends.

-->
## Where a rule or fact belongs

Before writing guidance, configuration or a lesson somewhere, pick the layer whose
test it passes. Put it in exactly one place.

| Layer | Belongs here when… | Example | Owner |
| --- | --- | --- | --- |
| Workspace configuration | it changes how Synatra behaves for everyone | a pipeline stage, custom field, team landing page, inbox SLA | `synatra-workspace-settings`, `synatra-pipelines` |
| Notebook page | people need to read, follow or tick it off | the onboarding plan, a sales playbook, a runbook | `synatra-notebook` |
| Project or task | it is a unit of work with an owner and a finish line | "connect the support@ mailbox" for the admin | `synatra-projects`, `synatra-tasks` |
| Context capture | Synatra's own assistant should know it when answering | "Acme prefers quarterly invoicing" | `synatra-capture` |
| Agent memory | the next coding agent in a repo should not repeat a mistake | "strict CI does not run on push" | `synatra-memory` |
| Repo instructions (`AGENTS.md`/`CLAUDE.md`) | every agent in that repo must follow it every session | "never deploy outside circe" | the repo |
| Skill text | it is how to call a Synatra surface correctly, for every user | an operation's ordering or safety rule | `skills/` in the Synatra repo |

Tests that settle most cases:

- If it should still be true after the person who said it leaves, it is
  configuration or a page, not memory.
- If it only matters while work is in flight, it is a task.
- A rule that applies to one company is never skill text.
