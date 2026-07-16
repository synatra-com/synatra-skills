---
name: synatra-email
description: "Read, search, send, reply, forward, draft, and permanently delete emails across connected Exchange and Gmail mailboxes. Also inspect Inbox Intelligence, apply approval-gated PPP triage decisions (Do, Defer, Delegate, Done, Delete), decide rule candidates, and manage mail categories. Use for email composition, inbox cleanup, provider-side deletion, learning triage, spam or low-value feedback, delegation, deferral, and mailbox organisation. Use --env WORKSPACE to target a specific workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "📧",
        "requires": { "bins": ["curl", "jq"] },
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

Full email feature parity with the Synatra web UI. Use this skill to:

- **Read**: list / search / get-content / threads / unread counts across all mailboxes
- **Write**: send, reply, forward, mark-read, flag, and permanently delete from Outlook/Gmail
- **Drafts**: create drafts that appear in **both** the user's Outlook/Gmail Drafts folder **and** in Synatra, with a deep-link the user can open from desktop or mobile to review and send
- **Triage**: read the email focus queue and Inbox Intelligence, then commit PPP decisions through the canonical engagement contract
- **Learning**: mark harmful or low-value mail with sender/domain scope and decide approval-gated rule candidates
- **Organisation**: manage categories, domain rules, category-aware routing policies, and Archive/Trash placement

This replaces the old `synatra-email-search` skill (read-only). All previous search functionality is still available — see [Search](#how-search-works) below.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace. Run `skills/shared/synatra-env-list.sh` to inspect configured workspaces.

## Resolve Delegates

Before a PPP `delegate` decision, use `synatra-directory` in the same workspace when the assignee is given by name or email. Pass the unique active result's `userId` as `--assignee-user`. Do not guess between duplicate names. This lookup is for internal delegation only; normal `--to`, `--cc`, and `--bcc` recipients continue to use email addresses directly.

| Workspace | Default | Flag |
|---|---|---|
| `spider` (SpiderGroup production) | yes | `--env spider` |
| `dev` (James's dev workspace) | no | `--env dev` |

## Permissions

| Operation | Required permission |
|---|---|
| Read (list / get / search / threads / unread / attachments / triage / intelligence / categories) | `synatra:email:read` |
| Write (send / reply / forward / mark / flag / delete / drafts / rules / categories) | `synatra:email:write` |
| PPP decisions | `synatra:attention:write` and `synatra:email:write` |
| Promote sender to contact | `synatra:contacts:write` |

> **Slug is singular:** the permission is `synatra:email:read` / `synatra:email:write` (NOT `synatra:emails:*`). A key granted the plural form is silently denied. Attachment list/download is gated by `synatra:email:read` (email attachments are `mailbox_message` entity attachments).

If your API key was created before this skill update, request a new one with `synatra:email:write` to use the write/draft operations.

## Quick Start

```bash
# ── DISCOVERY ──────────────────────────────────────────────────────────────
# Always run this first if you don't already know the mailbox address. The
# `address` value returned here is what you pass as --mailbox / mailboxAddress
# everywhere else.
skills/synatra-email/scripts/synatra-email.sh mailboxes

# ── READ ───────────────────────────────────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh search "invoice from Acme"
skills/synatra-email/scripts/synatra-email.sh search --from "billing@acme.com" --has-attachments
skills/synatra-email/scripts/synatra-email.sh hydrate --provider exchange --mailbox james@company.com --provider-message-id AQMk...
skills/synatra-email/scripts/synatra-email.sh hydrate --provider gmail --mailbox james@gmail.com --gmail-id 18f...
skills/synatra-email/scripts/synatra-email.sh list --mailbox james@company.com --limit 25
skills/synatra-email/scripts/synatra-email.sh get <emailId>            # response includes attachments[] when present
skills/synatra-email/scripts/synatra-email.sh content <emailId>
skills/synatra-email/scripts/synatra-email.sh attachments <emailId>   # list attachments (id, fileName, contentType, sizeBytes)
skills/synatra-email/scripts/synatra-email.sh attachment-url <emailId> <attachmentId>           # signed download URL
skills/synatra-email/scripts/synatra-email.sh attachment-download <emailId> <attachmentId> --out ./brief.docx
skills/synatra-email/scripts/synatra-email.sh thread <conversationId>
skills/synatra-email/scripts/synatra-email.sh unread

# ── SEND / REPLY / FORWARD ─────────────────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh send --mailbox you@co.com --to alice@co.com --subject "Hi" --body "Hello"
skills/synatra-email/scripts/synatra-email.sh reply <emailId> --mailbox you@co.com --body "Thanks!"
skills/synatra-email/scripts/synatra-email.sh forward <emailId> --mailbox you@co.com --to bob@co.com --body "FYI"

# Multiple recipients use ';' (semicolon) as separator — comma is unsafe
# because email display names like "Cook, James" legitimately contain commas.
skills/synatra-email/scripts/synatra-email.sh send --mailbox you@co.com \
  --to "alice@co.com;bob@co.com" --cc "manager@co.com" \
  --subject "Heads up" --body "Hello"

# ── DRAFTS (synced to provider + Synatra deep-link) ─────────────────────────────
skills/synatra-email/scripts/synatra-email.sh draft create --mailbox you@co.com --to alice@co.com --subject "Proposal" --body "<p>Hi Alice…</p>" --body-type html
skills/synatra-email/scripts/synatra-email.sh draft reply <emailId> --mailbox you@co.com --body "Thanks for the update — here's my response…"
skills/synatra-email/scripts/synatra-email.sh draft forward <emailId> --mailbox you@co.com --to bob@co.com --body "FYI"
skills/synatra-email/scripts/synatra-email.sh draft list
skills/synatra-email/scripts/synatra-email.sh draft get <draftId>
skills/synatra-email/scripts/synatra-email.sh draft update <draftId> --subject "Updated subject"
skills/synatra-email/scripts/synatra-email.sh draft send <draftId>
skills/synatra-email/scripts/synatra-email.sh draft delete <draftId>

# ── MAILBOX OPERATIONS ─────────────────────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh mark-read <emailId>
skills/synatra-email/scripts/synatra-email.sh mark-unread <emailId>
skills/synatra-email/scripts/synatra-email.sh flag <emailId> --flag flagged   # or notFlagged | complete
skills/synatra-email/scripts/synatra-email.sh delete <emailId>               # irreversible provider delete
skills/synatra-email/scripts/synatra-email.sh delete-thread <conversationId> # irreversible provider delete
skills/synatra-email/scripts/synatra-email.sh archive <emailId>
skills/synatra-email/scripts/synatra-email.sh trash <emailId> # reversible provider Trash; does not mark spam
skills/synatra-email/scripts/synatra-email.sh bulk-archive --email-ids "<emailId1>;<emailId2>"
skills/synatra-email/scripts/synatra-email.sh promote-contact <emailId> --first-name "Jane" --last-name "Doe"

# ── PPP TRIAGE / INBOX INTELLIGENCE ───────────────────────────────────────
skills/synatra-email/scripts/synatra-email.sh triage queue --limit 10
skills/synatra-email/scripts/synatra-email.sh triage inspect --thread-id <threadId> --work-item-id <workItemId>
skills/synatra-email/scripts/synatra-email.sh triage inspect --candidate-id <candidateId>
skills/synatra-email/scripts/synatra-email.sh triage decide <threadId> --action defer \
  --work-item-id <workItemId> --decision-version <decisionVersion> --return-at 1900000000000
skills/synatra-email/scripts/synatra-email.sh triage decide <threadId> --action delete \
  --work-item-id <workItemId> --decision-version <decisionVersion> \
  --delete-reason harmful --scope sender --note "Repeated phishing"
skills/synatra-email/scripts/synatra-email.sh rule decide <candidateId> --decision accepted

# Marketing is categorisation, not spam feedback.
skills/synatra-email/scripts/synatra-email.sh categories add-thread <threadId> \
  --key marketing --label "Marketing"
skills/synatra-email/scripts/synatra-email.sh categories list
skills/synatra-email/scripts/synatra-email.sh categories settings
skills/synatra-email/scripts/synatra-email.sh organise-domain preview \
  --domain ipv4.global --mailbox you@co.com
skills/synatra-email/scripts/synatra-email.sh organise-domain apply \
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

## Permanent deletion

Treat `delete` and `delete-thread` as irreversible. After approval, Synatra hard-deletes the message from the connected Outlook or Gmail provider first, then records the local tombstone. Return an error instead of hiding the message locally when the provider delete fails.

Do not use these commands when the user only wants recoverable cleanup. Use a PPP triage delete decision for Trash/Junk behavior, or use archive for mail that should remain recoverable. Never infer permanent deletion from “clean up,” “remove from inbox,” or similar wording; require an explicit delete request.

## Drafts

Drafts are the headline addition. When you create a draft via this skill:

1. Synatra persists the draft locally (table Synatra email draft storage) and schedules an async sync to the user's Outlook (Microsoft Graph) or Gmail Drafts folder.
2. **The skill script auto-polls** the draft after the create call until `syncStatus` reaches `synced` or `failed`, so the JSON the assistant sees on stdout reflects the real provider outcome — not an optimistic "pending". On `failed` the script exits non-zero and prints `syncError` to stderr.
3. If the supplied `mailboxAddress` isn't connected at all (no Convex `core_integration_oauth_resources` row), the create call returns `400 MAILBOX_NOT_CONNECTED` immediately — call `GET /api/v1/synatra/mailboxes` to discover valid addresses and retry.
4. On success, the response includes:
   - `draftId` — Synatra's local identifier.
   - `appLink` — deep-link the user can open on **desktop or mobile** (`https://go.synatra.app/workspace/{tenantId}/email/drafts/{draftId}`). The web app is responsive and the desktop Tauri build loads the same URL.
   - `syncStatus` — `synced` once the provider confirms. The skill script blocks until this is reached.
   - `providerDraftId` and `providerWebLink` — populated once synced.
   - `syncError` — populated when the provider rejects the draft for a non-discovery reason (the local draft is preserved so the user can fix and retry).

### Draft as reply

When a user asks an assistant to "draft a reply for me," call `draft reply <originalEmailId>` rather than `reply`. This produces a draft in the user's Drafts folder and a clickable Synatra link, but does **not** send. The user clicks the link, reviews, and sends.

```bash
skills/synatra-email/scripts/synatra-email.sh draft reply 9f3e1c7a... \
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

List results and `GET /emails/:id` responses include `id`. A provider search result may omit `id` when it has not been ingested yet; call `/emails/hydrate` with its provider identity. Hydrate returns only after re-resolving and verifying the canonical `id`. Treat the value as opaque.

### What you'll see if you get this wrong

If you call (e.g.) `POST /emails/AQMkAD…/draft-reply`, the response is HTTP 404 with this shape — **read the `details.hint` and re-fetch via search/list to obtain the correct `id`**:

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

## API Reference

Endpoints are under `https://convex-actions.circeaura.com/api/v1/synatra/`. Most live under `/emails/`; mailbox discovery is the one sibling endpoint.

### Mailbox discovery

| Method | Path | Description |
|---|---|---|
| GET | `/mailboxes` | List the connected mailbox addresses the authenticated user can act on |

Response shape:

```json
{
  "success": true,
  "data": {
    "mailboxes": [
      {
        "address": "james@company.com",
        "name": "James Cook",
        "provider": "exchange",
        "isPrimary": true,
        "isActive": true,
        "syncEnabled": true,
        "isDelegated": false,
        "canSendAs": true
      }
    ]
  }
}
```

Always use the returned `address` value verbatim as `mailboxAddress` in send/reply/forward/draft calls. Other addresses (aliases, "send-as" addresses surfaced by the provider but never connected to Synatra) are rejected with `MAILBOX_NOT_CONNECTED`.

### Read

| Method | Path | Body / Params | Description |
|---|---|---|---|
| GET | `/emails` | query: `mailboxAddress`, `folderId`, `contactId`, `dealId`, `isRead`, `importance`, `hasAttachments`, `search`, `limit`, `cursor` | List emails with filters |
| GET | `/emails/:id` | — | Get single email metadata. Includes an `attachments[]` summary when the email has attachments. |
| GET | `/emails/:id/content` | — | Get full email body (resolved from blob storage) |
| GET | `/emails/:id/attachments` | — | List the email's attachments (`id`, `fileName`, `contentType`, `sizeBytes`). Backed by `mailbox_message` entity attachments. |
| POST | `/emails/:id/attachments/:attachmentId/download-url` | `{ disposition?: "inline"｜"attachment" }` | Short-lived signed URL to download an attachment. Requires `synatra:email:read`. |
| GET | `/emails/thread/:conversationId` | query: `mailboxAddress`, `limit` | Get conversation thread |
| GET | `/emails/unread` | query: `folderId`, `mailboxAddress` | Unread count |
| POST | `/emails/search` | `{query, from, to, hasAttachments, after, before, mailboxAddress, limit}` | Provider-native deep search across all mailboxes |
| POST | `/emails/hydrate` | `{provider, mailboxAddress, providerMessageId? OR gmailId?, forceRefresh?}` | Fetch a provider-visible result into Synatra and return the canonical `id` |

### Write

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/emails/send` | `{mailboxAddress, to, cc?, bcc?, subject, body, bodyType?, importance?, attachmentIds?, contactId?, dealId?}` | Queue a new email to send |
| POST | `/emails/:id/reply` | `{mailboxAddress, body, bodyType?, replyAll?, attachmentIds?}` | Queue a reply |
| POST | `/emails/:id/forward` | `{mailboxAddress, to, cc?, body?, attachmentIds?}` | Queue a forward |
| POST | `/emails/:id/read` | `{isRead: boolean}` | Mark read/unread |
| POST | `/emails/:id/flag` | `{flag: "notFlagged"\|"flagged"\|"complete"}` | Set flag |
| POST | `/emails/:id/archive` | `{mailboxAddress?}` | Move one email to provider Archive |
| POST | `/emails/:id/trash` | `{mailboxAddress?}` | Move one email to provider Trash/Deleted Items (reversible; not spam) |
| POST | `/emails/bulk/archive` | `{emailIds, mailboxAddress?}` | Archive up to 100 reviewed canonical email IDs |
| POST | `/emails/bulk/trash` | `{emailIds, mailboxAddress?}` | Trash up to 100 reviewed canonical email IDs |
| POST | `/emails/thread/:conversationId/archive` | `{mailboxAddress?}` | Archive a thread |
| POST | `/emails/thread/:conversationId/trash` | `{mailboxAddress?}` | Trash a thread |
| DELETE | `/emails/:id` | — | Permanently delete from Outlook/Gmail, then tombstone locally |
| DELETE | `/emails/thread/:conversationId` | query: `mailboxAddress?` | Permanently delete every provider-backed message in the thread, then tombstone locally |
| POST | `/emails/:id/promote-contact` | `{contactEmail?, firstName?, lastName?, primaryCompanyId?, jobTitle?, phone?, source?}` | Create CRM contact from sender |

### Inbox triage and organisation

| Method | Path | Description |
|---|---|---|
| GET | `/inbox/triage` | Read a bounded email-only triage queue. |
| GET | `/inbox/intelligence` | Read the panel for `threadId`/`workItemId` or `candidateId`. |
| POST | `/inbox/triage/decision` | Commit a canonical Do/Defer/Delegate/Done/Delete contract. |
| POST | `/inbox/rule-candidates/:candidateId/decision` | Accept, reject, or snooze a candidate. |
| GET | `/mail-organisation/categories` | List category definitions. |
| POST | `/mail-organisation/categories` | Save a category definition. |
| GET | `/mail-organisation/settings` | Read organisation settings. |
| GET/POST | `/mail-organisation/domain-rules` | List or save exact domain-to-category rules. |
| DELETE | `/mail-organisation/domain-rules/:ruleId` | Delete a domain rule. |
| GET/POST | `/email-routing/policies` | List or create routing policies. Conditions include `senderDomains` and `matchCategoryKeys`; `categoryKeys` are output categories. |
| PATCH/DELETE | `/email-routing/policies/:policyId` | Update or delete a routing policy. `placementIntent: "trash"` is supported. |
| POST | `/mail-organisation/domain-plan/preview` | Preview exact domain matches and identify which results already have canonical IDs. |
| POST | `/mail-organisation/domain-plan/apply` | Upsert the category, domain rule, and category placement policy; optionally place reviewed `emailIds`. |
| POST | `/emails/:id/categories/add` | Add categories to an email. |
| POST | `/emails/:id/categories/remove` | Remove categories from an email. |
| POST | `/emails/thread/:threadId/categories/add` | Add categories across a thread. |
| POST | `/emails/thread/:threadId/categories/remove` | Remove categories across a thread. |

### Drafts

| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/emails/draft` | `{mailboxAddress, to?, cc?, bcc?, subject?, body?, bodyType?, contactId?, dealId?, attachmentIds?}` | Create new draft. Returns immediately with `syncStatus: "pending"`. Skill script auto-polls. `400 MAILBOX_NOT_CONNECTED` when no oauth resource exists for the mailbox. |
| POST | `/emails/:id/draft-reply` | `{mailboxAddress, body?, bodyType?, replyAll?, attachmentIds?}` | Create draft reply. Same async contract as `/emails/draft`. |
| POST | `/emails/:id/draft-forward` | `{mailboxAddress, to?, cc?, body?, bodyType?, attachmentIds?}` | Create draft forward. Same async contract as `/emails/draft`. |
| GET | `/emails/drafts` | query: `limit?` | List the authenticated user's drafts |
| GET | `/emails/drafts/:draftId` | — | Get draft (poll until `syncStatus` is `synced` or `failed`) |
| PATCH | `/emails/drafts/:draftId` | `{subject?, body?, bodyType?, to?, cc?, bcc?}` | Update draft (re-syncs to provider) |
| DELETE | `/emails/drafts/:draftId` | — | Delete draft locally + on provider |
| POST | `/emails/drafts/:draftId/send` | — | Dispatch a synced draft via provider |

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
      "requiredPermission": "synatra:email:write",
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

`POST /emails/send`, `/emails/:id/reply`, and `/emails/:id/forward` are **queued** (HTTP 202). They return:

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

`POST /emails/drafts/:draftId/send` is also async — the provider draft is dispatched server-side.

Draft bodies default to HTML when `bodyType` is omitted. Pass `--body-type text` only when the body should be treated as literal plain text.

## Error responses

```json
{ "error": { "code": "AUTHORIZATION_DENIED", "message": "API key does not have permission: synatra:email:write" } }
```

Common codes:
- `400` — bad request, missing field
- `400 MAILBOX_NOT_CONNECTED` — the supplied `mailboxAddress` is not a mailbox Synatra syncs for this user. Call `GET /api/v1/synatra/mailboxes` to discover valid `address` values, then retry with one of them. The error `details.triedAddress` echoes back what you sent so you can correlate logs; `details.discoveryEndpoint` names the discovery route.
- `401` — missing/invalid API key
- `403` — wrong permission scope
- `404` — email or draft not found
- `409 DRAFT_NOT_SYNCED` — tried to send a draft before provider sync completed (poll `GET /emails/drafts/:draftId` first)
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

Recovery flow for an assistant: call `GET /api/v1/synatra/mailboxes` (or `skills/synatra-email/scripts/synatra-email.sh mailboxes`), pick a row whose `address` matches what the user asked for (or whose `isPrimary` is `true` if the user did not specify), and retry the original call with that `address` as `mailboxAddress`.

## How search works

Search hits `POST /emails/search` and proxies to provider-native full-text search:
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
- HTTP routes: `convex/platform/api/http/emails.ts` + `emails.operations.ts`
- Convex draft sync: `convex/products/synatra/email/mailbox/draftSync.ts`
- Convex outbound queue (send/reply/forward): `convex/products/synatra/email/mailbox/outboundQueue.ts`
- Provider-aware message/thread deletion: `convex/products/synatra/email/mailbox/actions.ts`
- Microsoft Graph draft client: `api/src/integrations/microsoft/graph-client-email.ts` (search for `createDraft`, `createReplyDraft`, `createForwardDraft`)
- Microsoft Graph S2S handlers: `api/src/s2s/v1/email/email.handlers.ts` + `email.http.ts`
- Gmail draft service: `api/src/integrations/email/providers/gmail/gmail-drafts.service.ts`
- Gmail draft S2S handlers: `api/src/s2s/v1/integrations/gmail-drafts.handlers.ts` + `integrations.http.ts`
- Schema: `convex/schema/email.ts` — Synatra email draft storage
- Frontend draft route: `apps/web/src/experiences/synatra/routes/app/workspace/email/drafts/[draftId]/`
