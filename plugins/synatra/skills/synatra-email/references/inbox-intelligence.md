# Inbox Intelligence workflow

Use this reference for focus-queue requests, intelligence explanations, PPP decisions, and rule proposals.

## Contents

- [Route the request](#route-the-request)
- [Read and inspect](#read-and-inspect)
- [Present useful results](#present-useful-results)
- [Offer and apply actions](#offer-and-apply-actions)
- [Handle learning and mail classification](#handle-learning-and-mail-classification)
- [Handle diagnostics](#handle-diagnostics)

## Route the request

| User intent | Required route |
|---|---|
| “What needs my attention?”, “triage my inbox”, or mailbox-wide intelligence | Run `triage queue`, then inspect a bounded selection of returned focus items. |
| “Why is this email in Focus?” | Resolve the queue item and inspect with `threadId` plus its `workItemId`. |
| Review an Inbox Coach or rule proposal | Inspect with `candidateId`; add mailbox scope only when the proposal supplies or requires it. |
| Apply Do, Defer, Delegate, Done, or Delete | Queue, inspect, show the exact decision and consequences, obtain approval, then commit with the returned version. |
| “Is Inbox Intelligence enabled?” or an explicit integration diagnostic | A technical entitlement/capability result is appropriate; do not mutate the mailbox. |

`inbox.intelligence.get` is an entity-detail operation, not a mailbox overview. Never call it with only `mailboxScope` or only `workItemId`. Never combine `threadId` and `candidateId`. Use the bundled `triage inspect` helper so invalid combinations fail before an API request.

## Read and inspect

1. Run `triage queue` with a bounded limit. Use the default limit unless the user requests a smaller bounded result.
2. Select only the items needed to answer the request. Do not inspect every row merely because it is available.
3. Inspect a focus item with both its `threadId` and `workItemId` when the queue supplies both.
4. Inspect a proposal with its `candidateId`; pass `--mailbox` only as proposal scope.
5. Preserve `threadId`, `workItemId`, and `decisionVersion` exactly as returned. The decision version prevents stale writes after another client has triaged the item.
6. Treat `variant: empty` as “no item-level explanation is currently available”, not proof that Inbox Intelligence is broken.

Reads and inspections do not change the mailbox.

## Present useful results

Unless the user asks for diagnostics:

- Lead with the actual findings, not feature health or entitlement status.
- Summarise a small, useful set of priority items.
- For each item, give the sender or subject when available, its Now/Next/Later placement, a plain-language “why now”, and the most relevant next choices.
- Use linked company, deal, project, or task context when it materially explains priority.
- Translate internal states such as `focus_visible` and reason codes into natural language.
- Do not expose `decisionVersion`, operation keys, HTTP status codes, entitlement modes, or raw score components unless the user asks for technical detail.
- Mention “No mailbox changes were made” once at the end when reassurance is useful; do not make it the headline.

Good:

> The Acme renewal is the strongest Now item because it needs a reply and is linked to an active deal. I can draft a reply, defer it until Friday, delegate it, or mark it done.

Avoid:

> Inbox Intelligence is enabled. Variant: focus. Decision: focus_visible. PPP actions enabled.

## Offer and apply actions

Returned action flags describe relevant choices; they never authorise a write. Offer only actions enabled for the inspected item. Before committing, show the exact workspace, target, action, important options, and mailbox or learning consequence, then obtain explicit approval.

| Action | Meaning |
|---|---|
| `do` | Set active. Default mode is `reply`; `ask_luna` and `schedule` are also accepted. |
| `defer` | Set deferred. Requires `returnAt`; `snooze_until_reply_or_date` is also supported. |
| `delegate` | Assign the work item to exactly one internal user or team. This does not forward the email. Resolve named users with `synatra-directory`. |
| `done` | Set completed. Archives by default; use `--archive false` only when the user wants the mail left in place. |
| `delete` with `one_off` | Move this message to provider Trash and learn nothing. |
| `delete` with `harmful` | Move to Junk and learn at sender or domain scope. |
| `delete` with `low_value` | Retain the mail while suppressing or down-ranking similar mail. |
| `delete` with `legitimate` | Restore a suppressed thread to the inbox. |

Never describe Delegate as forwarding, Done as permanent deletion, or a `canReply` flag as permission to send.

## Handle learning and mail classification

- Treat marketing as categorisation, not spam feedback. Apply the workspace marketing category.
- A marketing routing policy may place mail in Trash; that remains recoverable provider placement and does not create spam feedback.
- Use Junk only for harmful-mail semantics.
- Present rule evidence, recent examples, estimated impact, and reversibility before asking the user to accept, reject, or snooze a proposal.
- Never apply learning decisions in bulk without showing the user a bounded reviewed batch.

## Handle diagnostics

When the user explicitly asks whether the feature is enabled or requests contract diagnostics, report entitlement or feature status, operation key, HTTP status, validation part/reason, and correlation/run ID when available.

For ordinary inbox requests, keep diagnostics subordinate to the user outcome. On a route-level `400 VALIDATION_ERROR`, stop rather than retrying other mailboxes or inventing selector combinations. If queue → inspect succeeds, do not probe `mailboxScope`-only behavior as an extra health check.
