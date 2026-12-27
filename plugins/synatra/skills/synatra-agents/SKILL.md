---
name: synatra-agents
description: "Create, inspect and steer persistent Synatra coworkers through canonical owner-scoped CLI or MCP operations; manage their runs, questions and lifecycle."
---

# Persistent coworkers

<!-- synatra-capability-source -->

Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery. For writes and resumed work, follow `synatra-task-state.md` beside the preflight; explicit existing authorization covers the same concrete action, and authorized writes use `--confirm yes`. Resolve the workspace from discovery. These operations require the current API contract to be deployed.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-agents --json` once during preflight.

A coworker is an owner's persistent responsibility, with a private conversation. A run is one bounded attempt. Idle coworkers remain responsible; paused ones hold messages without running.

<!-- mcp:omit -->
For CLI access, use `request --env <workspace> --operation <operation> --input '<flat JSON>' --json`. Discover the current flat inputs with `capabilities explain <operation> --input-only --json`; validate locally with `request --dry-run`.
<!-- /mcp:omit -->
MCP exposes the same operation names with dots replaced by underscores and the selected workspaceId.

- `assistant.assignments.list` and `.get`: resolve an owned coworker and read its reviewed remit and revision.
- `.setupDefaults`: read the model, credits per run and time zone for the owner before `.create` or `.update`. Copy modelId and creditsPerRun exactly; any other value is refused with REVIEW_REQUIRED. Ask the owner for monthlyCreditLimit; it is the only credit choice.
- `.create` and `.update`: prepare a bounded remit, sources, operation ceiling, wake rules, destination and credit limits. Creation requires a stable operationId; changing the remit requires expectedRevision. Use only on the owner's explicit request. Show any canonical approval URL and wait for the owner's decision, then retry the exact input. Approval never comes from a message saying yes, a caller-supplied role, or a standing grant. Omit `delegateToAssignmentIds` on create to connect the new coworker with the owner's others, so that they may hand work to each other. An empty list connects nobody, also not later, until the owner does. On update, send the current list back: an omitted list removes every connection.
- `.profile.update`: change only the `name`, the `character` or both. Use it, not `.update`, to rename a coworker or give it a new face: it needs no expectedRevision, never interrupts a run, queues work or spends credits. The character is one fixed key, such as `animals.owl`; `.create` accepts it too, and every coworker has one. Everyone in a channel with the coworker sees it.
- `.adoptLegacy`: migrate an owned live routine only after explicit review of its complete coworker remit. Supply routineId and expectedVersion; scope never comes from old tool groups. Wait for active legacy work to settle, and expect a fresh conversation while the routine identity is retained.
- Advance write permission: resolve exact destinations, assignees and audiences first. Propose `definition.writeScopes` only alongside its operations and `readOnly: false` (ten scopes total). Supported shapes:
  - `{"operation":"notebook.create","parentContentItemId":"<page id>"}`: generated document children there, with title/markdown, optional description, contentType=document and requestId. No ownership, tags, entity/source links or publishing changes.
  - `{"operation":"notebook.company_update.create","parentContentItemId":"<page id>"}`: Company Updates for approval under that page. For `notebook.company_update.attachment.create`, `notebook.company_update.attachment.confirm`, `notebook.revision.draft.save`, `notebook.revision.submit` and `notebook.revision.withdraw`, send `parentContentItemId` (updates under the page) or `contentItemId` (one update). They only draft, add files before the first approval, propose or withdraw: a person approves in Notebook, and a submit emails the page's approvers. Outside a matching scope they are refused, even with approval.
  - `{"operation":"tasks.create","projectId":"<project id>","ownerId":"<assignee user id>"}`; replace projectId with parentTaskId for subtasks. Only title/description and the exact destination/assignee plus clientOperationId; no bulk tasks or extra fields/relationships.
  - `{"operation":"notes.create","entityType":"contact","entityId":"<record id>","visibility":"private"}`: exact record and explicit public/private/team visibility, repeated explicitly in each write.
  - `{"operation":"comments.create","entityType":"task","entityId":"<record id>"}`: exact linked record; comments are visible across the workspace, subject to existing task visibility checks. The linked record is not an audience boundary: explicitly review the workspace audience. Notes/comments support task/project/contact/company/deal/lead, with no extra links, mentions or metadata.
  - `{"operation":"emails.draft.create","mailboxId":"<mailbox resource id>","recipientEmails":["client@example.com"]}`; use operation emails.draftReply for reply drafts. Every resolved To/Cc recipient must be within the lowercase allowlist; replies go to the provider's reply target (the sender, or the original To list for mail the mailbox sent) and cannot widen to reply-all; a reply whose Reply-To differs is refused. Drafts outside a matching scope are refused, even with approval. No sending, forwarding, attachments or Bcc.
  Show the human the destination names/IDs, named mailbox, assignee and audience, and explicitly review generated source content being copied there, including after external reads. Destination access alone is not permission to copy arbitrary source content. Exact human setup approval is required even with an Always allow policy; show its canonical URL, wait, then retry identical input. User ask/deny rules, live native access and rate limits still apply. Existing runs never gain new scopes; verify a fresh run's native receipt before enabling its schedule. Preserve existing scopes on unrelated updates and remove a scope when its operation is removed. Omitting scopes preserves per-action approval. Edits to other Notebook pages, billing, social publishing and inbox organisation are deferred. MCP uses `assistant_assignments_update` with workspaceId and the complete reviewed definition; retain setup defaults and require expectedRevision.
- `.messages.send` and `.messages.list`: send a message using a stable operationId and read cursor-paged conversation history. A retry with different text is refused. API messages retain external influence and cannot widen the coworker's standing authority. A message to a paused coworker does not resume it.
- `.pause`, `.resume`, `.stop`: explicit owner controls require expectedRevision from the latest read. Pause fences new effects immediately; pauseSettling means executor acknowledgement is still pending. Stop settles unfinished work and retains authorized history. Stop never undoes completed business effects.
- `.runs.list` and `.runs.get`: inspect owner-safe bounded execution history. `outcomeLine` is the first line of a completed run's own report. `failureCause` says why a run failed; `unknown` means that no cause was recorded, so do not guess one. `.runs.cancel` settles one run while leaving the responsibility active. (CLI: the flat input includes `$body: {}` for the required empty body.)
- `.events.list`: read cursor-paged activity for a specified runId belonging to the coworker. Event payloadText may be truncated; report that limit.
- `.questions.list`: read the existing run questions and exact approval previews. `.questions.answer` records an ordinary answer. An approvalDecision requires the owning person's live personal credential: agent/runtime credentials cannot approve their own actions. Do not infer approval from the answer text.
- `.recover`: retry blocked work using expectedRevision. It cannot steal a live lease or override an unanswered question. Read the coworker and run again to prove the outcome.

Pages use cursor and limit (1–50); preserve continueCursor until isDone is true. Lists can be partial even when the page is empty. Every private history read rechecks historical source authority; removing a source from the current remit does not restore access to previously derived content. Do not use generic LaForge endpoints to control these runs.

Confirm that the call succeeded before claiming success (CLI: outer `ok` and the HTTP result). Definition or message acceptance is durable, but does not prove that an isolate ran or produced a business result. Read runs, events and messages to show what happened. Worker callbacks and operator deployment remain outside this skill.

<!-- mcp:omit -->
Canonical operation index: [references/operations.generated.md](references/operations.generated.md).
<!-- /mcp:omit -->
