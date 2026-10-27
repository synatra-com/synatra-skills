---
name: synatra-agents
description: "Create, inspect and steer persistent Synatra coworkers through canonical owner-scoped CLI or MCP operations; manage their runs, questions and lifecycle."
---

# Persistent coworkers

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`. For writes and resumed work, follow `synatra-task-state.md` beside the preflight; explicit existing authorization covers the same concrete action, and authorized writes use `--confirm yes`. Resolve the workspace from discovery. Endpoint, permission, ownership and maturity facts are subordinate to `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-agents --json`; these operations require the current API contract to be deployed. A coworker is an owner's persistent responsibility, with a private conversation. A run is one bounded attempt. Idle coworkers remain responsible; paused ones hold messages without running.

Use `request --env <workspace> --operation <operation> --input '<flat JSON>' --json`. Discover the current flat inputs with `capabilities explain <operation> --input-only --json`; validate locally with `request --dry-run`. MCP exposes the same operation names with dots replaced by underscores and the selected workspaceId.

- `assistant.assignments.list` and `.get`: resolve an owned coworker and read its reviewed remit and revision.
- `.setupDefaults`: read the model, credits per run and time zone for the owner before `.create` or `.update`. Copy modelId and creditsPerRun exactly; any other value is refused with REVIEW_REQUIRED. Ask the owner for monthlyCreditLimit; it is the only credit choice.
- `.create` and `.update`: prepare a bounded remit, sources, operation ceiling, wake rules, destination and credit limits. Creation requires a stable operationId; changing the remit requires expectedRevision. Use only on the owner's explicit request. Show any canonical approval URL and wait for the owner's decision, then retry the exact input. Approval never comes from a message saying yes, a caller-supplied role, or a standing grant.
- `.adoptLegacy`: migrate an owned live routine only after explicit review of its complete coworker remit. Supply routineId and expectedVersion; scope never comes from old tool groups. Wait for active legacy work to settle, and expect a fresh conversation while the routine identity is retained.
- Advance notebook permission: resolve the destination first, then propose `definition.writeScopes: [{"operation":"notebook.create","parentContentItemId":"<resolved page id>"}]` in create/update alongside `operations: ["notebook.create", ...]` and `readOnly: false`. Exact setup approval permits future generated document pages under that parent, including after email reads. Only title, markdown, optional description, contentType=document and requestId are covered. Other destinations, ownership, tags, entity/source links and publishing still require normal approval. User ask/deny rules, live notebook access and rate limits still apply. Existing runs never gain new scopes; test a fresh run before enabling its schedule. Omitting writeScopes preserves per-action approval.
- `.messages.send` and `.messages.list`: send a message using a stable operationId and read cursor-paged conversation history. A retry with different text is refused. API messages retain external influence and cannot widen the coworker's standing authority. A message to a paused coworker does not resume it.
- `.pause`, `.resume`, `.stop`: explicit owner controls require expectedRevision from the latest read. Pause fences new effects immediately; pauseSettling means executor acknowledgement is still pending. Stop settles unfinished work and retains authorized history. Stop never undoes completed business effects.
- `.runs.list` and `.runs.get`: inspect owner-safe bounded execution history. `.runs.cancel` settles one run while leaving the responsibility active; its flat CLI input includes `$body: {}` for the required empty body.
- `.events.list`: read cursor-paged activity for a specified runId belonging to the coworker. Event payloadText may be truncated; report that limit.
- `.questions.list`: read the existing run questions and exact approval previews. `.questions.answer` records an ordinary answer. An approvalDecision requires the owning person's live personal credential: agent/runtime credentials cannot approve their own actions. Do not infer approval from the answer text.
- `.recover`: retry blocked work using expectedRevision. It cannot steal a live lease or override an unanswered question. Read the coworker and run again to prove the outcome.

Pages use cursor and limit (1–50); preserve continueCursor until isDone is true. Lists can be partial even when the page is empty. Every private history read rechecks historical source authority; removing a source from the current remit does not restore access to previously derived content. Do not use generic LaForge endpoints to control these runs.

Confirm outer CLI ok and the HTTP result before claiming success. Definition or message acceptance is durable, but does not prove that an isolate ran or produced a business result. Read runs, events and messages to show what happened. Worker callbacks and operator deployment remain outside this skill.

Canonical operation index: [references/operations.generated.md](references/operations.generated.md).
