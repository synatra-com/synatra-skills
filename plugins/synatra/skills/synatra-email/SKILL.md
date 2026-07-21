---
name: synatra-email
description: "Read, search, send, reply, forward, draft, and delete emails across connected Exchange and Gmail mailboxes. Provider deletes move mail to Outlook Deleted Items or Gmail Trash so they disappear from the active mailbox while remaining recoverable. Also inspect Inbox Intelligence, apply approval-gated PPP triage decisions (Do, Defer, Delegate, Done, Delete), decide rule candidates, and manage mail categories. Use for email composition, inbox cleanup, provider-side deletion, learning triage, spam or low-value feedback, delegation, deferral, and mailbox organisation. Use --env <workspace> to target a specific workspace."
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

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-email --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Full email feature parity with the Synatra web UI. Use this skill to:

- **Read**: list / search / get-content / threads / unread counts across all mailboxes
- **Write**: send, reply, forward, mark-read, flag, and move deleted mail to Outlook Deleted Items or Gmail Trash
- **Drafts**: create drafts that appear in **both** the user's Outlook/Gmail Drafts folder **and** in Synatra, with a deep-link the user can open from desktop or mobile to review and send
- **Triage**: read the email focus queue and Inbox Intelligence, then commit PPP decisions through the canonical engagement contract
- **Learning**: mark harmful or low-value mail with sender/domain scope and decide approval-gated rule candidates
- **Organisation**: manage categories, domain rules, category-aware routing policies, and Archive/Trash placement

This replaces the old `synatra-email-search` skill (read-only). All previous search functionality is still available — see [Search](#how-search-works) below.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

After the shared preflight, use `--env <workspace>` to target the selected
routing alias. `<workspace>` is a placeholder for a real configured workspace
name discovered during preflight — never pass the literal string `WORKSPACE`
as a routing alias; it does not exist and fails with `CREDENTIAL_NOT_FOUND`.
Do not inspect local configuration to infer remote access.

## Platform Validation Errors

A route-level `400 VALIDATION_ERROR` from the platform API is a shared
transport/contract failure, not a mailbox, provider, or workspace problem.
When one occurs:

- Stop. Do not retry the same request, guess mailbox addresses, or cycle
  through other workspaces — the same failure will reproduce everywhere and
  retries only amplify the incident.
- Report the operation key, HTTP status, `details.part` and `details.reason`
  from the error response, and the correlation/run ID when available.
- Prefer the canonical CLI transport for catalog-live email operations and
  fail closed if it is unavailable; do not fall back to hand-built raw
  requests for these operations.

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

# ── READ ───────────────────────────────────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" search "invoice from Acme"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" search --from "billing@acme.com" --has-attachments
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" hydrate --provider exchange --mailbox james@company.com --provider-message-id AQMk...
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" hydrate --provider gmail --mailbox james@gmail.com --gmail-id 18f...
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" list --mailbox james@company.com --limit 25
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" get <emailId>            # response includes attachments[] when present
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" content <emailId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" attachments <emailId>   # list attachments (id, fileName, contentType, sizeBytes)
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" attachment-url <emailId> <attachmentId>           # signed download URL
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" attachment-download <emailId> <attachmentId> --out ./brief.docx
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" thread <conversationId>
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" unread

# ── SEND / REPLY / FORWARD ─────────────────────────────────────────────────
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
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" triage queue --limit 10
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
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" organise-domain preview \
  --domain ipv4.global --mailbox you@co.com
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes organise-domain apply \
  --domain ipv4.global --category-key marketing --category-label "Marketing" \
  --placement trash --mailbox you@co.com --email-ids "<emailId1>;<emailId2>"
```

## Inbox triage and intelligence

Run `triage queue`, then `triage inspect` before committing a decision. Pass the returned `workItemId` and `decisionVersion` back as `--work-item-id` and `--decision-version`; the version rejects a decision if another client has triaged the thread since it was reviewed.

PPP actions use the canonical engagement contract:

| Action | Result |
|---|---|
| `do` | Set active. Default mode is `reply`; `ask_luna` and `schedule` are also accepted. |
| `defer` | Set deferred. Requires `--return-at`; optional mode is `snooze_until_reply_or_date`. |
| `delegate` | Set delegated. Requires exactly one assignee and optionally a deadline/watch mode. |
| `done` | Set completed. Archives by default; pass `--archive false` to leave mail in place. |
| `delete --delete-reason one_off` | Move only this message to Trash and learn nothing. |
| `delete --delete-reason harmful` | Move to Junk and learn at sender/domain scope. |
| `delete --delete-reason low_value` | Retain the mail but suppress/down-rank similar mail. |
| `delete --delete-reason legitimate` | Restore a suppressed thread to the inbox. |

Do not treat marketing as spam. Apply the workspace's marketing category instead. Marketing can still have a routing policy whose canonical placement is `trash`; that moves messages to Outlook Deleted Items or Gmail Trash and does not create spam feedback. Use `junk` only for spam/harmful-mail semantics.

All decisions, learning changes, category writes, and rule-candidate decisions use the normal approval challenge. Never apply learning decisions in bulk without showing the user a bounded reviewed batch first.

## Provider deletion

Treat `delete` and `delete-thread` as normal, recoverable provider deletion. After approval, Synatra moves the message to Outlook Deleted Items or Gmail Trash first, then records the local tombstone so it disappears from Synatra's active mailbox views. Return an error instead of hiding the message locally when the provider move fails.

Use archive when the user wants to remove mail from the inbox without placing it in Trash. Do not describe `delete` as permanent or irreversible, and do not claim that it expunges provider data.

## Drafts

Drafts are the headline addition. When you create a draft via this skill:

1. Synatra persists the draft locally (table Synatra email draft storage) and schedules an async sync to the user's Outlook (Microsoft Graph) or Gmail Drafts folder.
2. **The skill script auto-polls** the draft after the create call until `syncStatus` reaches `synced` or `failed`, so the JSON the assistant sees on stdout reflects the real provider outcome — not an optimistic "pending". On `failed` the script exits non-zero and prints `syncError` to stderr.
3. If the supplied `mailboxAddress` is not connected, run the `mailboxes.list` operation from the generated reference, choose a returned address, and retry.
4. On success, the response includes:
   - `draftId` — Synatra's local identifier.
   - `appLink` — deep-link the user can open on **desktop or mobile** (`https://go.synatra.app/workspace/{tenantId}/email/drafts/{draftId}`). The web app is responsive and the desktop Tauri build loads the same URL.
   - `syncStatus` — `synced` once the provider confirms. The skill script blocks until this is reached.
   - `providerDraftId` and `providerWebLink` — populated once synced.
   - `syncError` — populated when the provider rejects the draft for a non-discovery reason (the local draft is preserved so the user can fix and retry).

### Draft as reply

When a user asks an assistant to "draft a reply for me," call `draft reply <originalEmailId>` rather than `reply`. This produces a draft in the user's Drafts folder and a clickable Synatra link, but does **not** send. The user clicks the link, reviews, and sends.

```bash
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft reply 9f3e1c7a... \
  --mailbox james@company.com \
  --body "<p>Hi Sarah,</p><p>Thanks for the brief. A few questions:</p><ul><li>…</li></ul>"
# Script auto-polls until syncStatus is terminal. Returns (typical success):
# {
#   "data": {
#     "id": "...",
#     "syncStatus": "synced",
#     "appLink": "https://go.synatra.app/workspace/{tenantId}/email/drafts/{draftId}",
#     "providerDraftId": "AAMkAD...",
#     "providerWebLink": "https://outlook.office.com/mail/drafts/id/..."
#   }
# }
```

The user then receives both the Synatra deep-link (where they can edit and send from Synatra) **and** sees the draft in their Outlook/Gmail Drafts folder (where they can also edit and send).

### Provider support

| Provider | Status |
|---|---|
| Microsoft Exchange / Outlook (via Microsoft Graph) | ✅ Fully implemented |
| Gmail | ✅ Fully implemented (drafts appear in Gmail's Drafts folder; `providerWebLink` opens the draft directly in the Gmail web UI) |
| IMAP | ❌ Not yet supported. |

## Email IDs (`<emailId>`)

> **Use the `id` field from search/list/get responses for every endpoint that takes `<emailId>`. Do not pass `providerMessageId`, `gmailId`, or `internetMessageId` as URL ids.**

Every email object the API returns exposes several identifiers. Only `id` is canonical for Synatra endpoints — the others are provider-side identifiers exposed for cross-system reference, not as routing keys for Synatra.

| Field | Format | Use it for |
|---|---|---|
| `id` | Opaque canonical ID, normally `EML-…` (legacy rows may be UUIDs) | ✅ **All Synatra endpoints.** This is what `<emailId>` means in every URL path. |
| `providerMessageId` | Provider message ID — Graph immutable ID for Exchange, Gmail message ID for Gmail | Use only with `/emails/hydrate` for provider-visible search results that do not yet have a canonical `id`. |
| `gmailId` | Gmail message ID — short hex string (≈16 chars) | Direct Gmail API queries only. Do **not** pass to Synatra. |
| `internetMessageId` | RFC 2822 — `<abc@example.com>` | Threading / references. Not routable. |

List and get responses include `id`. A provider search result may omit it when it has not been ingested yet; use `emails.hydrate` with its provider identity. Hydrate returns only after re-resolving and verifying the canonical `id`. Treat the value as opaque.

### What you'll see if you get this wrong

If a draft-reply operation receives a provider ID instead of the canonical ID, the response is HTTP 404 with this shape — **read the `details.hint` and re-fetch via search/list to obtain the correct `id`**:

```json
{
  "success": false,
  "error": {
    "code": "EMAIL_ID_FORMAT_MISMATCH",
    "message": "Email 'AQMkAD…' was not found for this tenant. This looks like a Microsoft Graph immutable ID (`providerMessageId`). Synatra write endpoints expect the canonical `id` field …",
    "details": {
      "providedId": "AQMkAD…",
      "providedIdLikelyType": "graph_immutable",
      "expectedField": "id",
      "operation": "draft reply",
      "hint": "Search/list responses include `id` (canonical, Synatra UUID) and may include provider IDs (`providerMessageId`, `gmailId`). Use `id` for every endpoint where the URL contains `<emailId>`.",
      "recoveryEndpoints": [
        { "method": "GET", "path": "/api/v1/synatra/emails", "description": "List emails (returns `id`)" },
        { "method": "POST", "path": "/api/v1/synatra/emails/search", "description": "Provider-native search (returns `id` once ingested)" }
      ]
    }
  }
}
```

A genuine miss (the `id` is correctly formatted but the email no longer exists or was never ingested) returns the same shape with `code: "EMAIL_NOT_FOUND"` and `providedIdLikelyType: "synatra_uuid"` — in that case, re-fetching usually won't help.


## Assistant approval gate

All **write** operations (`emails:write` permission) are gated by Synatra's
assistant-approval system. The first time an API-keyed assistant calls a write
endpoint (send, reply, forward, mark-read, flag, delete, draft-create, etc.),
the response is **HTTP 403** with code `APPROVAL_REQUIRED` and an
`approvalUrl` the user must click to authorise.

Sample response:

```json
{
  "success": false,
  "error": {
    "code": "APPROVAL_REQUIRED",
    "message": "Human approval is required for this assistant action",
    "details": {
      "challengeId": "<uuid>",
      "actionType": "write",
      "operationKey": "emails.draftReply",
      "requiredPermission": "<generated-permission>",
      "approvalUrl": "https://go.synatra.app/a/<challengeId>"
    }
  }
}
```

After the user clicks the approval URL and confirms, the assistant retries the
same call and the action proceeds. Read operations (`emails:read`) are not
gated.

The `approvalUrl` host varies per environment and is resolved server-side from
the Synatra product domain table. Always present the URL verbatim; do not
rewrite the host.

## Send semantics

`emails.send`, `emails.reply`, and `emails.forward` are **queued** (HTTP 202). They return:

```json
{
  "queued": true,
  "queueId": "<uuid>",
  "status": "pending",
  "resolvedSenderIdentityAddress": "james@company.com",
  "resolvedSenderIdentitySource": "user_default",
  "fallbackReason": null
}
```

The Convex outbound queue dispatches the email asynchronously with retry/backoff. If you need to confirm it actually went out, query the email by `mailboxAddress` and look for the new sent item, or watch the Synatra inbox UI.

`emails.draft.send` is also async — the provider draft is dispatched server-side.

Draft bodies default to HTML when `bodyType` is omitted. Pass `--body-type text` only when the body should be treated as literal plain text.

## Error responses

```json
{ "error": { "code": "AUTHORIZATION_DENIED", "message": "API key does not have permission: <generated-permission>" } }
```

Common codes:
- `400` — bad request, missing field
- `400 MAILBOX_NOT_CONNECTED` — the supplied `mailboxAddress` is not connected. Run `mailboxes.list`, choose a returned `address`, and retry. The error echoes the attempted address for log correlation.
- `401` — missing/invalid API key
- `403` — wrong permission scope
- `404` — email or draft not found
- `409 DRAFT_NOT_SYNCED` — tried to send a draft before provider sync completed (poll `emails.draft.get` first)
- `409 DUPLICATE_EMAIL` — promote-contact found existing contact with same email
- `429` — rate limited (mailbox-level; back off)
- `500` — internal error

### `MAILBOX_NOT_CONNECTED` example

A draft / send / reply / forward call where `mailboxAddress` does not match a mailbox Synatra currently syncs for the user returns:

```json
{
  "success": false,
  "error": {
    "code": "MAILBOX_NOT_CONNECTED",
    "message": "Mailbox 'james.cook@spidergroup.com' is not connected to Synatra. Call GET /api/v1/synatra/mailboxes to discover the addresses you can use, then retry with one of the returned 'address' values as 'mailboxAddress'.",
    "details": {
      "triedAddress": "james.cook@spidergroup.com",
      "discoveryEndpoint": {
        "method": "GET",
        "path": "/api/v1/synatra/mailboxes"
      }
    }
  }
}
```

Recovery flow for an assistant: use `"$SYNATRA_CLI" capabilities explain mailboxes.list`, then call the owning helper as `skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" mailboxes`; pick a row whose `address` matches what the user asked for (or whose `isPrimary` is `true` if the user did not specify), and retry the original call with that `address` as `mailboxAddress`.

## How search works

`emails.search` proxies to provider-native full-text search:
- **Exchange**: `$search` (KQL) across subject/body/sender/recipients via `/users/{email}/messages`. Supports `from`/`to`/`hasAttachments`/`after`/`before`.
- **Gmail**: maps to the `q` parameter with operators (`from:`, `to:`, `has:attachment`, `after:`, `before:`).

Results across mailboxes are returned in parallel; per-mailbox failures (e.g. expired tokens) are returned in `metadata.errors` without failing the whole call. See `convex/products/synatra/email/mailbox/search.ts` for full provider mapping.

If a search result has no `id`, do **not** pass `providerMessageId`/`gmailId` to `get`,
`content`, `reply`, `forward`, `draft reply`, or `draft forward`. First run
`hydrate` with the same mailbox and provider ID. Hydrate fetches the provider
message, upserts it into Synatra, and returns the canonical `id` to use for follow-up
operations.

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
