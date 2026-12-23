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
| “What needs my attention?”, “triage my inbox”, or mailbox-wide intelligence | Read the triage queue (`inbox.triage.list`), then inspect a bounded selection of returned focus items. |
| “Why is this email in Focus?” or an exact thread outside the queue | Inspect its exact `threadId` directly; `workItemId` is optional. The first queue page is not an existence check. |
| Review an Inbox Coach or rule proposal | Inspect with `candidateId`; add mailbox scope only when the proposal supplies or requires it. |
| Apply Defer or Done (mail) | Inspect the exact item and check enabled action flags first. Preserve available work-item/version tokens, reuse authorization for the same concrete action, then commit. |
| “Is Inbox Intelligence enabled?” or an explicit integration diagnostic | A technical entitlement/capability result is appropriate; do not mutate the mailbox. |

`inbox.intelligence.get` is an entity-detail operation, not a mailbox overview. Never call it with only `mailboxScope` or only `workItemId`. Never combine `threadId` and `candidateId`. (CLI: use the bundled `triage inspect` helper, which refuses invalid combinations before a request.)

## Read and inspect

1. For an exact supplied thread, call `inbox.intelligence.get` with its `threadId` directly. For mailbox-wide discovery, call `inbox.triage.list` with a bounded limit.
2. Select only the items needed to answer the request. Do not inspect every row merely because it is available.
3. Inspect a focus item with both its `threadId` and `workItemId` when the queue supplies both.
4. Inspect a proposal with its `candidateId`; pass `mailboxScope` only as proposal scope.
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

> The Acme renewal is the strongest Now item because it needs a reply and is linked to an active deal. I can draft a reply, defer it until Friday, or mark it done.

Avoid:

> Inbox Intelligence is enabled. Variant: focus. Decision: focus_visible. PPP actions enabled.

## Offer and apply actions

Returned action flags describe relevant choices; they never authorise a write. Offer only enabled actions. A disabled feature or empty panel is not permission to defer. Follow the authorization policy in `synatra-task-state.md` beside the shared preflight; do not ask again when the same concrete target, payload and consequence are already authorized. If expected work-item/version tokens are unavailable, do not invent them or assume a queue page was exhaustive.

On a mail thread only two actions can be committed (`inbox.triage.commit`). The decision acts as the key's user, with that user's rights.

| Action | Meaning |
|---|---|
| `defer` | Set deferred. Requires `returnAt`; `snooze_until_reply_or_date` is also supported. |
| `done` | Set completed. Done does not archive the mail: it stays where it is. Asking it to archive is refused. |

`do`, `delegate` and `delete` are not available for mail: the call answers `INBOX_TRIAGE_UNAVAILABLE_FOR_MAIL`. Do not offer them as something you will do; tell the user to use the web app. Pass `expectedDecisionVersion` exactly as the queue shows it (the mail work item version). If it shows `none`, or the call answers `INBOX_TRIAGE_STALE`, read the queue again. If the call answers `INBOX_TRIAGE_UNCONFIRMED`, send the same call again: it applies once. A coworker must not retry its own decision, because the thread then reads as decided.

Never describe Done as permanent deletion, or a `canReply` flag as permission to send.

## Handle learning and mail classification

- Treat marketing as categorisation, not spam feedback. Apply the workspace marketing category.
- A marketing routing policy may place mail in Trash; that remains recoverable provider placement and does not create spam feedback.
- Use Junk only for harmful-mail semantics.
- Present rule evidence, recent examples, estimated impact, and reversibility before asking the user to accept, reject, or snooze a proposal.
- Never apply learning decisions in bulk without showing the user a bounded reviewed batch.

## Handle diagnostics

When the user explicitly asks whether the feature is enabled or requests contract diagnostics, report entitlement or feature status, operation key, HTTP status, validation part/reason, and correlation/run ID when available.

For ordinary inbox requests, keep diagnostics subordinate to the user outcome. On `400 VALIDATION_ERROR`, follow the shared recovery policy: correct the named field once from returned issues/live decoded constraints, without changing mailbox or inventing selectors. If queue → inspect succeeds, do not probe `mailboxScope`-only behavior as an extra health check.
