---
name: synatra-email
description: "Check my inbox, find an email, draft a reply, or organize mail in Synatra. Use for connected Exchange/Gmail mailboxes and Inbox Intelligence; sending requires authorization."
metadata:
  {
    "openclaw":
      {
        "emoji": "📧",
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

# Synatra Email Skill

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-email --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.
Read [references/inbox-intelligence.md](references/inbox-intelligence.md) before using the focus queue, inspecting intelligence, presenting recommendations, or applying a PPP decision. Prefer the bundled helper whenever it exposes the required operation; it enforces cross-field constraints that a generated field list may not make obvious.

Full email feature parity with the Synatra web UI. Use this skill to:

- **Read**: list / search / get-content / threads / unread counts across all mailboxes
- **Write**: send, reply, forward, mark-read, flag, and move deleted mail to Outlook Deleted Items or Gmail Trash
- **Drafts**: create drafts that appear in **both** the user's Outlook/Gmail Drafts folder **and** in Synatra, with a deep-link the user can open from desktop or mobile to review and send
- **Triage**: read the email focus queue and Inbox Intelligence, then commit PPP decisions through the canonical engagement contract
- **Learning**: mark harmful or low-value mail with sender/domain scope and decide approval-gated rule candidates
- **Organisation**: manage categories, domain rules, category-aware routing policies, and Archive/Trash placement
- **Routing diagnostics**: explain why a visible email was classified or archived, including matched policy, evidence, model score, destination, timestamp, and correlation ID

This replaces the old `synatra-email-search` skill (read-only). All previous search functionality is still available — see [Search](#how-search-works) below.

## Inbox Intelligence routing

For mailbox-wide requests such as “what needs my attention?”, “triage my inbox”, or “show my focus queue”, run `triage queue`. Do not call `inbox.intelligence.get` with `mailboxScope` alone.

After reading the queue:

- Inspect an exact thread directly with `--thread-id`; include `--work-item-id` when already returned. A thread outside the first queue page can still be inspected.
- Inspect a rule proposal with `--candidate-id`; `--mailbox` is optional supporting scope only for this form.
- Never use `--work-item-id` alone or combine `--thread-id` with `--candidate-id`.
- Keep the returned `workItemId` and `decisionVersion` for a later decision; never invent or substitute identifiers.

Unless the user explicitly asks for diagnostics, lead with actual inbox findings: a bounded set of priority items, why each matters now, and the next useful choices. Translate internal states into natural language. Do not present entitlement modes, HTTP details, operation keys, decision-state codes, or “PPP actions enabled” as the result. A returned action flag is a suggestion the assistant may offer, not authority to execute it.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

After the shared preflight, use `--env <workspace>` to target the selected
routing alias. `<workspace>` is a placeholder for a real configured workspace
name discovered during preflight — never pass the literal string `WORKSPACE`
as a routing alias; it does not exist and fails with `CREDENTIAL_NOT_FOUND`.
Do not inspect local configuration to infer remote access.

### Workspace scope

An environment alias, a Personal credential, and an inbox scope are distinct:

- Normal HTTP email operations always read or write one authenticated workspace.
- A Personal credential authorizes discovery of workspace grants; it does not make
  the Personal workspace a super-workspace and an empty result is not evidence that
  no other accessible workspace has mailboxes.
- “Personal Inbox”, “all my inboxes”, or an otherwise unqualified personal mailbox
  request means accessible-workspace read scope. Discover mailboxes with:

  ```bash
  skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" mailboxes --scope accessible
  ```

The accessible result preserves each source `workspaceId` and reports partial
failures in `unavailableSources`; never flatten away that provenance. Only operations
whose capability metadata declares accessible fanout may use `--scope accessible`.
One accessible read supports up to 50 workspace grants. If discovery reports more,
select the relevant discovered `workspaceId` and use the canonical CLI (the email
helper does not accept `--workspace-id`) for an exact read instead of treating the
Personal workspace as an aggregate:

```bash
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --workspace-id <workspaceId> \
  --operation emails.mailboxes.list --input '{}' --json
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --workspace-id <workspaceId> \
  --operation emails.mailOrganisation.categories.list --input '{}' --json
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --workspace-id <workspaceId> \
  --operation emails.mailOrganisation.settings.get --input '{}' --json
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --workspace-id <workspaceId> \
  --operation emails.mailOrganisation.domainRules.list --input '{}' --json
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --workspace-id <workspaceId> \
  --operation emails.routingPolicies.list --input '{}' --json
```

Mailbox organisation reads expose the same scope explicitly:

```bash
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" categories list --scope accessible
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" categories settings --scope accessible
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" domain-rules list --scope accessible
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" routing-policies list --scope accessible
```

Writes never fan out. After the user approves a write, target the exact discovered
workspace with the canonical CLI:

```bash
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --workspace-id <workspaceId> \
  --operation <write-operation> --input '<json>' --confirm yes --json
```

## Platform Validation Errors

Follow `synatra-recovery.md` beside the resolved shared preflight. A
`400 VALIDATION_ERROR` usually identifies an invalid field; it does not prove a
platform-wide outage. Correct from `details.issues` or the selected live decoded
contract once. Do not cycle workspaces, guess mailbox addresses, or repeat an
unchanged failure. Preserve the operation and request/correlation ID if blocked.

## Resolve Delegates

Before a PPP `delegate` decision, use `synatra-directory` in the same workspace when the assignee is given by name or email. Pass the unique active result's `userId` as `--assignee-user`. Do not guess between duplicate names. This lookup is for internal delegation only; normal `--to`, `--cc`, and `--bcc` recipients continue to use email addresses directly.

Select the workspace explicitly for every command and set `SYNATRA_WORKSPACE` to that configured name.


## Quick Start

```bash
# ── DISCOVERY ──────────────────────────────────────────────────────────────
# Always run this first if you don't already know the mailbox address. The
# `address` value returned here is what you pass as --mailbox / mailboxAddress
# everywhere else.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" mailboxes
# Use accessible scope for Personal Inbox / all-inbox discovery.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" mailboxes --scope accessible
# Folder discovery returns stable Synatra folder ids. They are opaque; the API
# resolves them to provider folder identities internally. "inbox" is NOT an id.
# List them (with unread/total counts and the wellKnownFolder each one maps to):
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" folders --mailbox james@company.com

# ── READ ───────────────────────────────────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" search "invoice from Acme"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" search --from "billing@acme.com" --has-attachments
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" hydrate --provider exchange --mailbox james@company.com --provider-message-id AQMk...
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" hydrate --provider gmail --mailbox james@gmail.com --gmail-id 18f...
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" list --mailbox james@company.com --limit 25
# `list` without a folder is cross-folder mailbox history — archived and
# deleted mail included. For "what is actually sitting in my Inbox", name the
# well-known folder and the API resolves its Synatra/provider identity internally:
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" list --mailbox james@company.com --well-known-folder inbox --limit 25
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" get <emailId>            # response includes attachments[] when present
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" content <emailId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" attachments <emailId>   # list attachments (id, fileName, contentType, sizeBytes)
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" attachment-url <emailId> <attachmentId>           # signed download URL
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" attachment-download <emailId> <attachmentId> --out ./brief.docx
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" thread <conversationId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" unread   # sums every readable mailbox
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" unread --mailbox james@company.com --well-known-folder inbox

# ── SEND / REPLY / FORWARD ─────────────────────────────────────────────────
# Bodies are delivered as HTML. Write plain text with blank lines between
# paragraphs and the helper wraps each paragraph in <p> (single newlines
# become <br>). A body containing common HTML elements (<p>, <br>, <a>,
# <ul>, <table>, ...) is sent as-is. Pass --body-type html explicitly for
# any other markup, and --body-type text for literal plain text.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes send --mailbox you@co.com --to alice@co.com --subject "Hi" --body "Hello"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes reply <emailId> --mailbox you@co.com --body "Thanks!"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes forward <emailId> --mailbox you@co.com --to bob@co.com --body "FYI"

# Multiple recipients use ';' (semicolon) as separator — comma is unsafe
# because email display names like "Cook, James" legitimately contain commas.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes send --mailbox you@co.com \
  --to "alice@co.com;bob@co.com" --cc "manager@co.com" \
  --subject "Heads up" --body "Hello"

# ── DRAFTS (synced to provider + Synatra deep-link) ─────────────────────────────
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft create --mailbox you@co.com --to alice@co.com --subject "Proposal" --body "<p>Hi Alice…</p>" --body-type html
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft reply <emailId> --mailbox you@co.com --body "Thanks for the update — here's my response…"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft forward <emailId> --mailbox you@co.com --to bob@co.com --body "FYI"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" draft list
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" draft get <draftId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft update <draftId> --subject "Updated subject"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft send <draftId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft delete <draftId>

# ── MAILBOX OPERATIONS ─────────────────────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes mark-read <emailId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes mark-unread <emailId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes flag <emailId> --flag flagged   # or notFlagged | complete
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete <emailId>               # recoverable provider delete
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete-thread <conversationId> # recoverable provider delete
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes archive <emailId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes trash <emailId> # reversible provider Trash; does not mark spam
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes bulk-archive --email-ids "<emailId1>;<emailId2>"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes promote-contact <emailId> --first-name "Jane" --last-name "Doe"

# ── PPP TRIAGE / INBOX INTELLIGENCE ───────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" triage queue --mailbox james@company.com --limit 10
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" triage inspect --thread-id <threadId> --work-item-id <workItemId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" triage inspect --candidate-id <candidateId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes triage decide <threadId> --action defer \
  --work-item-id <workItemId> --decision-version <decisionVersion> --return-at 1900000000000
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes triage decide <threadId> --action delete \
  --work-item-id <workItemId> --decision-version <decisionVersion> \
  --delete-reason harmful --scope sender --note "Repeated phishing"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes rule decide <candidateId> --decision accepted

# Marketing is categorisation, not spam feedback.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes categories add-thread <threadId> \
  --key marketing --label "Marketing"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" categories list
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" categories settings
# Use accessible scope when the mailbox workspace has not yet been identified.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" categories list --scope accessible
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" domain-rules list --scope accessible
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" routing-policies list --scope accessible
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" routing-inspection \
  --mailbox you@co.com \
  --email-json '{"id":"EML-...","subject":"Message subject","from":"sender@example.com","isDraft":false}'
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" organise-domain preview \
  --domain ipv4.global --mailbox you@co.com
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes organise-domain apply \
  --domain ipv4.global --category-key marketing --category-label "Marketing" \
  --placement trash --mailbox you@co.com --email-ids "<emailId1>;<emailId2>"
```

## Inbox triage and intelligence

Follow the mandatory routing and presentation rules above, then use [references/inbox-intelligence.md](references/inbox-intelligence.md) for the complete queue → inspect → decide workflow, action semantics, learning guardrails, and response examples. All writes follow the shared task-state authorization policy, including already-authorized concrete actions.

## Routing diagnostics

When asked why a message was classified, moved, or archived, first read the canonical email so the diagnostic input uses its `id`, `subject`, `from`, and `isDraft` values. Then run `routing-inspection` with that email JSON and the exact mailbox address. Do not substitute a provider message ID for the canonical `EML-…` ID. The operation is read-only, but mailbox visibility is still enforced; do not retry against another mailbox after an access denial.

## Provider deletion

Treat `delete` and `delete-thread` as normal, recoverable provider deletion. After approval, Synatra moves the message to Outlook Deleted Items or Gmail Trash first, then records the local tombstone so it disappears from Synatra's active mailbox views. Return an error instead of hiding the message locally when the provider move fails.

Use archive when the user wants to remove mail from the inbox without placing it in Trash. Do not describe `delete` as permanent or irreversible, and do not claim that it expunges provider data.

## Drafts

When the user asks to “draft a reply,” use `draft reply`, not `reply`; drafting is a write but does not send. The helper waits for provider sync and returns the Synatra and provider links. Read [references/drafts-and-delivery.md](references/drafts-and-delivery.md) before creating, updating, or sending a draft, or when confirming queued delivery.

## Email IDs (`<emailId>`)

> **Use the `id` field from search/list/get responses for every endpoint that takes `<emailId>`. Do not pass `providerMessageId`, `gmailId`, or `internetMessageId` as URL ids.**

If a provider-visible search result lacks `id`, hydrate it before any follow-up. Read [references/email-identifiers.md](references/email-identifiers.md) when choosing or recovering an identifier.


## Assistant approval gate

All writes require the skill-level explicit approval described above. The API may additionally return `403 APPROVAL_REQUIRED`; present its `approvalUrl` verbatim, wait for the user to approve it, then retry the identical call. Read operations are not gated.

## Send semantics

Send, reply, forward, and draft-send are asynchronous. Report a successful `202` as queued, not delivered; confirm delivery separately when required. See [references/drafts-and-delivery.md](references/drafts-and-delivery.md).

## Error responses

Use the structured error code and details rather than guessing. For `MAILBOX_NOT_CONNECTED`, list mailboxes and retry only with an exact returned `address`. Read [references/error-recovery.md](references/error-recovery.md) for common codes and recovery flows.

## How search works

Search is provider-native across connected Exchange and Gmail mailboxes. Read [references/search.md](references/search.md) for filters, partial-failure behavior, result limits, and the hydrate workflow.

## Limitations

- Search results capped at 50 across all mailboxes
- Send and draft-send are queued (not synchronous) — confirm via UI/polling
- IMAP drafts not implemented
- Attachments must already exist in Synatra attachment storage; pass `attachmentIds`
- The `appLink` route requires the Synatra web app — the desktop Tauri build loads the same URL

## Implementation pointers

For engineers extending this skill:
- HTTP routes: `convex/platform/api/http/emails.routes.ts` + `emails.operations.ts`
- Convex draft sync: `convex/products/synatra/email/mailbox/draftSync.ts`
- Convex outbound queue (send/reply/forward): `convex/products/synatra/email/mailbox/outboundQueue.ts`
- Provider-aware message/thread deletion: `convex/products/synatra/email/mailbox/actions.ts`
- Microsoft Graph draft client: `api/src/integrations/microsoft/graph-client-email.ts` (search for `createDraft`, `createReplyDraft`, `createForwardDraft`)
- Microsoft Graph S2S handlers: `api/src/s2s/v1/email/email.handlers.ts` + `email.http.ts`
- Gmail draft service: `api/src/integrations/email/providers/gmail/gmail-drafts.service.ts`
- Gmail draft S2S handlers: `api/src/s2s/v1/integrations/gmail-drafts.handlers.ts` + `integrations.http.ts`
- Schema: `convex/schema/email.ts` — Synatra email draft storage
- Frontend draft route: `apps/web/src/experiences/synatra/routes/app/workspace/email/drafts/[draftId]/`

## Exact-item action readiness

```bash
"$SYNATRA_CLI" workflow email-readiness --env "$SYNATRA_WORKSPACE" --thread-id <threadId> --json
```

This reads the exact intelligence panel independently of queue ranking. Offer
only the returned eligible actions. Empty/disabled results cannot support a
promise to defer. The result grants no authorization and does not invent missing
decision-version tokens. Preserve existing queue tokens when they are available.
