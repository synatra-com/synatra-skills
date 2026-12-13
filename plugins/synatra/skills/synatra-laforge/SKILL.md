---
name: synatra-laforge
description: "Dispatch, monitor, and control LaForge agent runs for Synatra tasks through synatra-cli. Use when a user wants to send coding, research, document, or social-drafting work through LaForge, check or watch a run, retrieve its native Synatra outputs or PR, answer a blocking question, or explicitly retry, park, or cancel it. Compose with synatra-projects and synatra-tasks to resolve the destination workspace, project, task, and typed job brief."
---

# Synatra LaForge

Synatra owns work intent; LaForge owns execution truth. A Synatra task is the durable work order, and the LaForge run is the execution ledger for it. This skill queues and observes runs. It never claims a run, edits a worktree, merges a pull request, deploys, or reaches a worker host directly.

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-laforge --json` before treating operation support, required permissions, ownership, approval policy, or transport maturity as factual. Do not maintain a parallel endpoint or permission inventory here.

Read [references/operations.generated.md](references/operations.generated.md) for exact operation keys and request shapes.

LaForge permissions can only be granted to a named credential, so a personal sign-in never carries them. The `laforge_*` MCP tools are therefore hidden on the personal `/mcp` and compact connections. This is a deliberate security rule. To use LaForge, connect a workspace MCP endpoint (`/mcp/workspaces/<workspaceId>`) backed by a scoped assistant credential that an operator has granted the LaForge permissions, or use the CLI with such a credential. If neither is available, say so and stop.

Every dispatch, answer, and control operation is permission-gated on the server. Possession of a run identifier is never authority to act on that run. Take each operation's required permission from the live listing above rather than from prose, and if an operation is absent for the active credential, report the missing grant instead of routing around it.

## Modes

- **dispatch** — resolve the destination, present the receipt, create or update the Synatra task, then queue the run.
- **status** — read one run's current phase, recent events, open questions, artifacts, and receipt.
- **watch** — bounded polling that yields as soon as the run completes, fails, or raises a question.
- **answer** — record an answer to an open question and report the outcome the server actually returned.
- **control** — retry, park, or cancel, only when the user explicitly asks for that action.

Do not treat control as a recovery reflex. A failed or parked run the user has not asked you to touch stays visible and untouched.

## What you choose, and what the server owns

Dispatch transmits the task, an optional dispatch stage, and optional worker and model selections. The server resolves the task's registered job type and typed brief, the friendly model name to a canonical model/native-runner pair, and refuses anything the selected worker does not advertise. When the worker is selected and the model is omitted, the server uses the worker's single advertised `default-model:*` value.

For coding only, repository and base branch remain server-owned: the repository comes from the task's canonical Synatra project and the branch from the project/task configuration. Never accept a host path or repository override in prompt text. General jobs have no repository or worktree destination. The response returns the actual model, runner, and worker plus coding repository/plan values when applicable; report those values rather than inferring them.

Anything else the agent needs goes into the task's closed typed LaForge brief through `synatra-tasks` before dispatch. For coding work, store the repository-relative plan path in `laforge.brief.planPath` and also link it normally in the task text, for example `[Implementation plan](docs/products/laforge/example-plan.md)`. When this assistant has a resolved checkout of the selected repository, check that the file exists there before asking for confirmation. A client without that checkout may still dispatch the repository-relative path; the selected coding worker checks it and refuses a missing or escaping file after preparing the correct worktree. Absolute paths, URLs, and traversal are always refused.

## Destination contract

Dispatch fails closed unless each field below resolves to exactly one value. When any of them is ambiguous, present the smallest distinguishing set and ask the user to choose. Never guess, and never widen or relax a search until a guess fits.

- **Workspace** — confirmed in the authoritative discovery response from the preflight, never inferred from a cached routing alias on its own. Two workspaces that both plausibly match the user's words is an ambiguity, not a ranking problem.
- **Project** — a canonical project ID inside that workspace, resolved through `synatra-projects`. Duplicate or near-duplicate project names require the user to pick.
- **Task** — an existing task, or one created through `synatra-tasks` in that project.
- **Dispatch stage** — the stage the run dispatches through. Left unset, the server resolves it from the task. A stage may also be supplied explicitly, but it must be a dispatch stage in the task's own pipeline; a stage from an unrelated pipeline is refused. It may differ from the stage the task currently sits in, so when you supply one, name it in the receipt and confirm it rather than inferring the user's intent from where the task happens to sit.
- **Job type and brief** — the stage/task resolves to one registered job type and its brief passes that template's closed validator. Research, document, and social briefs never carry credentials or user identity. Goal orchestration is not dispatchable yet: its atomic task-graph materialisation foundation exists, but lifecycle reconciliation is intentionally unadvertised until complete.
- **Repository** — coding only. The canonical repository on the selected Synatra project must match a repository identity advertised by the worker; there is no fallback to the worker's default checkout. General jobs do not require a repository-backed project.
- **Plan** — coding only. An optional repository-relative Markdown path is stored in the task brief and validated locally when the selected repository checkout is available. The coding worker refuses a missing or escaping path before agent launch.
- **Worker** — an exact healthy `nodeId` returned by `laforge.workers.list`. Never turn an offline or ambiguous destination into a pool dispatch.
- **Model** — either a user-selected friendly alias/canonical model from the worker's `supportedModels`, or the worker's single advertised default. The server resolves its native runner and refuses unsupported or ambiguous values. Do not silently substitute Sonnet when Opus was selected or defaulted.

## Worker health

`laforge.workers.list` reports runtime class, worker capability strings, `supportedRepositories`, `supportedModels`, `supportedRunners`, the advertised default model, heartbeat and health, and the derived grant health of the tenant's agents. Offer only the exact models the selected healthy worker reports. Coding workers are `daemon` workers with `coding`; general workers are `bot_host` workers carrying the relevant research/document/social capabilities. Never route between those lanes by guesswork.

Use it to answer two questions before or around a dispatch: is anything healthy able to pick this work up, and is the acting agent's grant usable. Treat a stale heartbeat as offline. If nothing healthy is available, say so — an offline worker never silently becomes a different one, and a run that stays unclaimed is better than a run that quietly went somewhere else.

## Dispatch receipt

Before queueing anything, present a compact receipt and stop for confirmation, unless the user's instruction already authorised this specific dispatch:

- workspace and project;
- task identifier and title;
- dispatch stage;
- registered job type and a concise brief summary;
- canonical project repository and relative plan path for coding, when present;
- selected worker node and requested model, or the worker's advertised default;
- the native runner resolved for that model.

Do not invent any receipt field. Repository comes from the project, worker/models from live worker health, and runner from the server-validated model mapping. If any field would read as "unknown", "probably", or a list of candidates, the receipt is not ready. Ask first.

## Dispatch aftermath

A successful HTTP response is not a queued run. Read `dispatched`, `parked`, and `reason` from the response before saying anything about the outcome.

- `dispatched: false` is a no-op. Report the `reason` the server gave and never describe the run as queued.
- `parked: true` means the run is parked rather than running; say so.
- Otherwise report the run as queued.

Report the stable identifiers the response carries — `runId` and `stageId` — alongside the Synatra task identifier, and use those for any follow-up. Do not construct or promise a run link or a blocked-inbox link; report IDs and let the surface that owns the links render them.

## Status and watch

Use `laforge.runs.list` to find recent, active, or blocked runs, and `laforge.runs.get` for one run's detail. Lead with the run's current phase, then what changed recently, then anything waiting on a human. Keep raw event payloads out of the answer unless they explain a failure or the user asks.

The listing scans a bounded recency window and returns `truncated` and `scanned`. When `truncated` is true, say the listing window is bounded and older runs may not appear — then narrow the query or work from a known run identifier. Never conclude from a truncated listing that a run does not exist.

Artifacts on a run carry a stable identity and type. Native Notebook/attachment artifacts are resolved through their canonical Synatra entity and permission checks; any downloadable URL is short-lived and minted on read. A null `url` means the artifact has no downloadable URL in the receipt. Report the native identifier/type and use the owning Notebook or attachment capability to open/download it. Do not treat a stored URL or SAS token as durable identity.

Watch is bounded polling, not a background job:

1. Agree an explicit budget with the user, or use a short default, and say what it is.
2. Re-read the run on a calm interval, not in a tight loop.
3. Yield immediately when the run completes, fails, is cancelled or parked, or raises a question.
4. When the budget runs out and the run is still in progress, stop and report the last observed phase and how to resume watching. Never poll indefinitely, and never convert a timeout into a retry.

## Questions and resume

A run that needs human input becomes `awaiting_human` and records a durable question. The worker does not sit idle holding the run.

Present the question faithfully enough to answer it correctly: the run and task it belongs to, the question text itself, and any options or context the server returned. Do not paraphrase away a distinction the agent asked about, and do not answer on the user's behalf when the question turns on intent, scope, or a trade-off only they can settle.

Submit the answer with `laforge.questions.answer` after approval, then read `runStatus` and `remainingOpen` from the response and report the branch that actually happened:

- **Requeued** — only when `runStatus` became `queued`. The run's lease was released and it has been requeued; a fresh worker claim then resumes from the stored resume context.
- **Still blocked** — when `remainingOpen` is greater than zero the run stays `awaiting_human` and keeps its lease. Say how many questions remain and offer to answer them; answering the last open question is what releases the run.
- **Still parked** — a parked run stays parked. The answer is recorded, but answering never un-parks a run; un-parking is a separate explicit action the user has to ask for.

Never report a requeue you did not observe in `runStatus`, and do not describe the run as immediately running again — a requeued run is awaiting a fresh claim, and the same live process does not pick up where it left off.

If the answer is refused with `LAFORGE_ACTOR_REQUIRED`, the active credential has no acting user that resolves to a workspace user. Report that rather than retrying: repeating the call cannot supply an actor, and the answer needs a credential whose acting user is a member of the workspace.

## Control

Use `laforge.runs.retry`, `laforge.runs.park`, and `laforge.runs.cancel` only on an explicit request for that action. Show the run, its current phase, and what the action will do before asking for approval.

The server enforces which run states each action accepts and refuses anything else with a typed `LAFORGE_RUN_STATE_REFUSED` error naming the states it would have allowed. Report that reason and those allowed states to the user. Never repeat the refused call, never cycle through the other control operations hoping one is accepted, and never park or cancel a run just to make it retryable unless the user asked for exactly that.

Read the run with `laforge.runs.get` before a control action anyway. The refusal protects the run; it does not tell the user what they are about to act on, and even a control action the server will accept deserves a sentence about what is being re-run or interrupted.

Retry accepts a run that has failed, is parked, or was cancelled. Never loop retries or invent a retry budget the server did not return; treat repeated failure as a question for the user.

Park accepts a run that is pending, queued, or currently owned by a worker; it refuses a finished run and one that is already parked. Cancel accepts everything park accepts, plus an already-parked run. Parking or cancelling a run a worker is currently executing interrupts work in flight — say so before asking for approval.

Cancel requests safe worker cleanup, and the worker performs the cleanup through its own fenced, ownership-checked path — never propose deleting a worktree or run directory yourself.

## Completion

Completion is job-specific and must come from the validated top-level receipt returned by `laforge.runs.get`, not from an inferred event:

- **coding** — report the Forgejo pull request and verification evidence;
- **research.brief** — report the Notebook item and research summary;
- **document.create** — report the editable Notebook item and any attached DOCX/PDF identifiers/download links;
- **social.post_draft** — report the native social draft IDs and make clear they still require the normal approval/publish flow;

`orchestration.goal` is deliberately not an available completion type yet. Do not dispatch or describe it as operational until the worker advertises it after child reconciliation, question forwarding, cancellation propagation, and closure handling are implemented and reviewed.

Never merge, approve, tag, deploy, or publish social content, and never present a green run as shipped work. Human review/approval remains outside the worker's authority and outside this skill's.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Take the exact input shape from the generated reference. Add `--confirm yes` only after approval for a write.

```bash
"$SYNATRA_CLI" request --operation laforge.workers.list --env "$SYNATRA_WORKSPACE" --json
"$SYNATRA_CLI" request --operation laforge.runs.list --env "$SYNATRA_WORKSPACE" --input '{"limit":20}' --json
"$SYNATRA_CLI" request --operation laforge.runs.get --env "$SYNATRA_WORKSPACE" --input '{"runId":"RUN-ID"}' --json
"$SYNATRA_CLI" request --operation laforge.runs.dispatch --env "$SYNATRA_WORKSPACE" --input '{"taskId":"TASK-UUID","workerNodeId":"polaris-laforge-general","model":"Opus 4.8"}' --confirm yes --json
"$SYNATRA_CLI" request --operation laforge.questions.answer --env "$SYNATRA_WORKSPACE" --input '{"questionId":"QUESTION-ID","answer":"..."}' --confirm yes --json
"$SYNATRA_CLI" request --operation laforge.runs.cancel --env "$SYNATRA_WORKSPACE" --input '{"runId":"RUN-ID"}' --confirm yes --json
```

The dispatch input is a closed shape: task plus optional dispatch stage, worker node, and model choice. Job type and brief come from the task/stage; coding repository, base branch, worktree path, and plan come from canonical project/task state; runner is always server-derived. Extra fields are rejected.

Use the same verified workspace for every step of a dispatch, including the `synatra-projects` and `synatra-tasks` calls that resolve the destination. Let those skills own project, phase, and task writes rather than duplicating their logic here.

Never put credentials, customer data, or production secrets into a task brief, a plan link, or an answer to a question. Everything you send becomes durable run context.

If the generated operation reference does not expose a required field or operation, report the capability gap. Do not fall back to raw transport, a worker-ingress route, direct database access, or a host shell.
