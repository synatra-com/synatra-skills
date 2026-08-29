---
name: synatra-laforge
description: "Dispatch, monitor, and control LaForge coding-agent runs for Synatra tasks through synatra-cli. Use when a user wants to send development work to a LaForge worker, check or watch a run in progress, answer a question that has blocked a run so it resumes, or explicitly retry, park, or cancel one. Compose with synatra-projects and synatra-tasks to resolve the destination workspace, project, and task."
---

# Synatra LaForge

Synatra owns work intent; LaForge owns execution truth. A Synatra task is the durable work order, and the LaForge run is the execution ledger for it. This skill queues and observes runs. It never claims a run, edits a worktree, merges a pull request, deploys, or reaches a worker host directly.

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-laforge --json` before treating operation support, required permissions, ownership, approval policy, or transport maturity as factual. Do not maintain a parallel endpoint or permission inventory here.

Read [references/operations.generated.md](references/operations.generated.md) for exact operation keys and request shapes.

Every dispatch, answer, and control operation is permission-gated on the server. Possession of a run identifier is never authority to act on that run. Take each operation's required permission from the live listing above rather than from prose, and if an operation is absent for the active credential, report the missing grant instead of routing around it.

## Modes

- **dispatch** — resolve the destination, present the receipt, create or update the Synatra task, then queue the run.
- **status** — read one run's current phase, recent events, open questions, artifacts, and receipt.
- **watch** — bounded polling that yields as soon as the run completes, fails, or raises a question.
- **answer** — record an answer to an open question and report the outcome the server actually returned.
- **control** — retry, park, or cancel, only when the user explicitly asks for that action.

Do not treat control as a recovery reflex. A failed or parked run the user has not asked you to touch stays visible and untouched.

## What you choose, and what the server owns

Dispatch transmits a task and, optionally, the stage to dispatch through. Nothing else reaches the server on this surface.

Execution configuration — repository, base branch, worktree location, test and verification commands, model, and runner — is resolved server-side from the task's stored brief, the job template behind the dispatch stage, and the worker's own configuration. You cannot set any of it, and you must never invent, assume, or report a value for it. If the user asks to dispatch with a particular model, runner, repository, or branch, say plainly that this surface does not accept those and point them at the job template and the task brief, which are where those decisions live.

Anything you want the agent to know goes into the task brief through `synatra-tasks` before dispatch, not into a dispatch parameter. When a brief links a plan, write it as a repository-relative Markdown link such as `[Implementation plan](docs/products/laforge/example-plan.md)`; an absolute path or a parent-directory traversal is wrong in task content regardless of what dispatch does with it.

## Destination contract

Dispatch fails closed unless each field below resolves to exactly one value. When any of them is ambiguous, present the smallest distinguishing set and ask the user to choose. Never guess, and never widen or relax a search until a guess fits.

- **Workspace** — confirmed in the authoritative discovery response from the preflight, never inferred from a cached routing alias on its own. Two workspaces that both plausibly match the user's words is an ambiguity, not a ranking problem.
- **Project** — a canonical project ID inside that workspace, resolved through `synatra-projects`. Duplicate or near-duplicate project names require the user to pick.
- **Task** — an existing task, or one created through `synatra-tasks` in that project.
- **Dispatch stage** — the stage the run dispatches through. Left unset, the server resolves it from the task. A stage may also be supplied explicitly, but it must be a dispatch stage in the task's own pipeline; a stage from an unrelated pipeline is refused. It may differ from the stage the task currently sits in, so when you supply one, name it in the receipt and confirm it rather than inferring the user's intent from where the task happens to sit.

## Worker health

`laforge.workers.list` reports worker capability strings, heartbeat and health, and the derived grant health of the tenant's agents. It does not advertise models or runners; do not read a model catalogue out of it or offer the user a choice it does not contain.

Use it to answer two questions before or around a dispatch: is anything healthy able to pick this work up, and is the acting agent's grant usable. Treat a stale heartbeat as offline. If nothing healthy is available, say so — an offline worker never silently becomes a different one, and a run that stays unclaimed is better than a run that quietly went somewhere else.

## Dispatch receipt

Before queueing anything, present a compact receipt and stop for confirmation, unless the user's instruction already authorised this specific dispatch:

- workspace and project;
- task identifier and title;
- dispatch stage;
- an explicit note that execution configuration is server-owned, resolved from the job template, the task brief, and the worker configuration.

Do not put a repository, branch, model, or runner in the receipt. You do not control those and stating them would be a guess dressed as a confirmation. If any receipt field would read as "unknown", "probably", or a list of candidates, the receipt is not ready. Ask first.

## Dispatch aftermath

A successful HTTP response is not a queued run. Read `dispatched`, `parked`, and `reason` from the response before saying anything about the outcome.

- `dispatched: false` is a no-op. Report the `reason` the server gave and never describe the run as queued.
- `parked: true` means the run is parked rather than running; say so.
- Otherwise report the run as queued.

Report the stable identifiers the response carries — `runId` and `stageId` — alongside the Synatra task identifier, and use those for any follow-up. Do not construct or promise a run link or a blocked-inbox link; report IDs and let the surface that owns the links render them.

## Status and watch

Use `laforge.runs.list` to find recent, active, or blocked runs, and `laforge.runs.get` for one run's detail. Lead with the run's current phase, then what changed recently, then anything waiting on a human. Keep raw event payloads out of the answer unless they explain a failure or the user asks.

The listing scans a bounded recency window and returns `truncated` and `scanned`. When `truncated` is true, say the listing window is bounded and older runs may not appear — then narrow the query or work from a known run identifier. Never conclude from a truncated listing that a run does not exist.

Artifacts on a run carry a stable identity and type plus a `url` that is populated only for genuinely external artifacts. A null `url` means the artifact is not externally fetchable: report its identifier and type and stop there. Artifacts are not filesystem paths — never present one as a local path, and never offer to open, read, or download one from disk.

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

Retry accepts a run that has failed, is parked, or was cancelled. There is no attempt cap on a genuinely retryable run, so nothing bounds a loop except you: never loop retries, and treat a run that has failed repeatedly as a question for the user rather than a call to make again.

Park accepts a run that is pending, queued, or currently owned by a worker; it refuses a finished run and one that is already parked. Cancel accepts everything park accepts, plus an already-parked run. Parking or cancelling a run a worker is currently executing interrupts work in flight — say so before asking for approval.

Cancel requests safe worker cleanup, and the worker performs the cleanup through its own fenced, ownership-checked path — never propose deleting a worktree or run directory yourself.

## Completion

A finished coding run reports a Forgejo pull request plus its verification evidence. That pull request is the terminal receipt for this skill. Summarise the change, the validation result, and the review link.

Never merge, approve, tag, or deploy anything, and never present a green run as shipped work. Human review and merge sit outside the worker's authority and outside this skill's.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Take the exact input shape from the generated reference. Add `--confirm yes` only after approval for a write.

```bash
"$SYNATRA_CLI" request --operation laforge.workers.list --env "$SYNATRA_WORKSPACE" --json
"$SYNATRA_CLI" request --operation laforge.runs.list --env "$SYNATRA_WORKSPACE" --input '{"limit":20}' --json
"$SYNATRA_CLI" request --operation laforge.runs.get --env "$SYNATRA_WORKSPACE" --input '{"runId":"RUN-ID"}' --json
"$SYNATRA_CLI" request --operation laforge.runs.dispatch --env "$SYNATRA_WORKSPACE" --input '{"taskId":"TASK-UUID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation laforge.questions.answer --env "$SYNATRA_WORKSPACE" --input '{"questionId":"QUESTION-ID","answer":"..."}' --confirm yes --json
"$SYNATRA_CLI" request --operation laforge.runs.cancel --env "$SYNATRA_WORKSPACE" --input '{"runId":"RUN-ID"}' --confirm yes --json
```

The dispatch input is a closed shape: the task, plus an optional dispatch stage. Do not attempt to smuggle a repository, branch, plan path, model, or runner into it — the server will reject the request rather than honour the extra field.

Use the same verified workspace for every step of a dispatch, including the `synatra-projects` and `synatra-tasks` calls that resolve the destination. Let those skills own project, phase, and task writes rather than duplicating their logic here.

Never put credentials, customer data, or production secrets into a task brief, a plan link, or an answer to a question. Everything you send becomes durable run context.

If the generated operation reference does not expose a required field or operation, report the capability gap. Do not fall back to raw transport, a worker-ingress route, direct database access, or a host shell.
