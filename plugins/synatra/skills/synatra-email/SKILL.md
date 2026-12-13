---
name: synatra-email
description: "Check my inbox, clean up unread mail, configure Inbox Lines, find emailed documents, inspect Outlook/Synatra drafts, or draft/send 1:1 follow-up emails in Synatra. Use for connected Exchange/Gmail/IMAP mailboxes; sending requires authorization."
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

## Read availability honestly

Mailbox discovery describes the current actor's permitted resources in the selected
workspace (or the explicitly discovered accessible-workspace fanout). Preserve each
successful source and `unavailableSources`; a partial failure must not erase success.
An empty list is not evidence of no connection in another workspace or in Outlook.
Local Outlook presence does not authorise Synatra access.

Connection ownership, resource home, provider-shared identity and permission to read
mail are separate. Use current mailbox grants and native mail privacy for every read;
do not enumerate someone else's hidden sign-ins, counts or error reasons. If the
public read omits connection cause, verification or sync evidence, report those facts
as **unknown**. Do not infer disconnected, denied, successfully synced empty or fresh
from an empty result or `syncEnabled` alone. Notification emails supply partial
activity evidence, not complete coverage of another provider.

After the existing doctor checks route/credential/grant readiness, verify only the
requested capability with the existing mailbox/folder/email read and its exact scope
and search/window. Successful authentication is not provider readiness. Do not run
automatic broad scans, test writes, reconnects or setup schedules.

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
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --workspace-id <workspaceId> \
  --operation emails.draft.list --input '{}' --json
```

Drafts belong to the workspace that created them. “My drafts” from a Personal
credential means accessible scope; each source keeps its `workspaceId`, and the
draft `appLink` opens in that workspace. Get, update, send and delete a draft in
its source workspace with `--workspace-id`. Accessible scope returns the first
page from each workspace; follow a source's `nextCursor` with an exact read in
that workspace.

```bash
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" draft list --scope accessible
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
# for canonical email operations. Use `mailboxId` when emails.provider.* requires it.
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
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" search --from "@acme.com" --after 2026-10-01 --cursor "<nextCursor>"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" list --mailbox james@company.com --limit 25
# `list` without a folder is cross-folder mailbox history — archived and
# deleted mail included. For "what is actually sitting in my Inbox", name the
# well-known folder and the API resolves its Synatra/provider identity internally:
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" list --mailbox james@company.com --well-known-folder inbox --limit 25
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" get <emailId>            # response includes attachments[] when present
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" content <emailId>   # new message only, plain text, max 40,000 chars
# If the result says truncated: true, read on with --offset <nextOffset>. If
# hasQuotedThread is true, --part quoted reads the earlier messages it quotes.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" content <emailId> --part quoted --offset 40000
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
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes triage decide <threadId> --action done \
  --decision-version <decisionVersion>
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
# Your lines: where mail goes, which senders feed each line, this week's volume,
# where each line ends up, and the latest changes the person made.
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines get
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines get --mailbox shared@co.com
# Where does a person, address, domain or company go? Then put a new sender on a line
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines search "acme"
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines feeder add billing@newvendor.io --to money --confirm yes
# How Aria handled one thread (inbox thread id, as returned by triage/list views).
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" thread handling <threadId>
# Stops: when a line's mail reaches the person (writes need approval, then --confirm yes).
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines stop add --line alerts --moment now --when unresolved:10 --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines stop add --line clients --moment morning --as status --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines stop add --line clients --moment end-of-day --when waiting-on-me --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines stop update <stopId> --when waiting-on-me --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines stop remove <stopId> --confirm yes
# "Not sure yet": answer a question (put the sender on a line) or dismiss it
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines question answer <questionId> --line money --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines question dismiss <questionId> --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines question dismiss <questionId> --stop-asking --confirm yes
# Hand a line to a colleague, answer a line handed to you, or end a hand-off
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines handoff list
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines handoff create --line money --to <userId> --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines handoff accept <handoffId> --confirm yes
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines handoff return <handoffId> --confirm yes
# A shared mailbox's own lines, and the workspace's Starting lines (admins)
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines mailbox get support@co.com
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" starting-lines get
# Preview the sentence a set of stops reads as (changes nothing).
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" lines sentence --line newsletters --name Newsletters --ends-up reading --stop now=waiting-on-me --stop morning
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" routing-inspection \
  --mailbox you@co.com \
  --email-json '{"id":"EML-...","subject":"Message subject","from":"sender@example.com","isDraft":false}'
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" organise-domain preview \
  --domain ipv4.global --mailbox you@co.com
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes organise-domain apply \
  --domain ipv4.global --category-key marketing --category-label "Marketing" \
  --placement trash --mailbox you@co.com --email-ids "<emailId1>;<emailId2>"
```

On MCP, the helper-only reads map to tools as follows:

- `unread`: call `emails_unread_get`. With no arguments the server sums every folder of every mailbox you can read; add `wellKnownFolder` (for example `inbox`) or a `folderId`, and `mailboxAddress` for one mailbox. No client-side sum is needed.
- `attachment-download`: call `emails_attachments_downloadUrl` with `emailId`, `attachmentId` and `_body: {"disposition": "attachment"}`, then fetch the returned `url` straight away from a shell (for example `curl -fsSL -o ./brief.docx '<url>'`) and delete a partial file on failure. A client with no shell can only report the attachment's name and size from `emails_attachments_list`.

## Inbox triage and intelligence

Follow the mandatory routing and presentation rules above, then use [references/inbox-intelligence.md](references/inbox-intelligence.md) for the complete queue → inspect → decide workflow, action semantics, learning guardrails, and response examples. All writes follow the shared task-state authorization policy, including already-authorized concrete actions.

## Routing diagnostics

When asked why a message was classified, moved, or archived, first read the canonical email so the diagnostic input uses its `id`, `subject`, `from`, and `isDraft` values. Then run `routing-inspection` with that email JSON and the exact mailbox address. Do not substitute a provider message ID for the canonical `EML-…` ID. The operation is read-only, but mailbox visibility is still enforced; do not retry against another mailbox after an access denial.

## Your lines

Use `lines get` to answer "where does mail from X go?" or "what reaches me straight away?". The map lists each line with its feeders (sender domains and sender rules), this week's volume (a `volumeCapped` count is a floor, not exact), whether it reaches the person straight away, and where it ends up. Use `thread handling <threadId>` to explain one conversation: its line, the feeder that put it there, where it ends up, whether the person's own move is protecting it, and a one-sentence reason. A thread the credential cannot see answers not-found; do not retry with another id.

Stops say when a line's mail reaches the person. `lines get` lists each line's stops (with ids); a stop has a moment (`now` = straight away, `morning` = their morning brief, `end-of-day` = their end-of-day brief, `weekend` = their weekend brief) and an optional condition: `unresolved:10` (only if no later message says it resolved within 10 minutes), `waiting-on-me`, `over:5000:GBP`, or `unsure` (Aria isn't sure about it). A straight-away stop puts the conversation in the Inbox and notifies the person on the bell and their phone, never by email; once they read it in Synatra it moves on to where the line ends up. A conditional stop waits first and only reaches them if the condition holds. Stops are never retroactive: adding one does not move mail already filed. Scope a stop to one feeder with `--feeder-rule`, `--feeder-sender` or `--feeder-company` (ids from `lines get`). `thread handling` shows where one conversation stands against its stops (`stopState`); no `stopState` means it met no stop. Before adding or changing a stop, show the person the sentence from `lines sentence` and get their approval; the same sentence is what their history records. A second stop at the same moment on the same scope is refused (change the existing one instead). End-of-day and weekend stops belong to the person's own whole rule (never a feeder, shared mailbox, or handed rule), require their personal credential (`PERSONAL_CREDENTIAL_REQUIRED` otherwise), support only `always` or `waiting-on-me` (no `--as`), and require a caller `requestId` (`--request-id`, generated automatically per CLI invocation; reuse the same id within one hour to replay an interrupted write safely, while reusing it with a different payload returns `REQUEST_CONFLICT` 409). Adding an end-of-day or weekend stop automatically turns on that brief edition if it is off (recording a history line) and `lines undo` turns it back off only when that add turned it on, no other active stop uses that edition, and the briefing schedule has not changed since.

A morning brief stop is the same fact as that line's mode in the person's briefing (see the `synatra-briefing` skill): `--when always` with `--as status` or `--as highlights` (default highlights) puts the line in the brief as status lines or highlights, `--when waiting-on-me` only when something needs them, and removing the stop takes the line out of the brief. Changing it here changes the briefing and changing the briefing changes the stop; each change is recorded once in their history. Its id is `morning:<lineKey>`. The brief shows only lines in one of the person's sections, so adding or changing a stop puts a line that is in none into their first section (or a new private "Message rules" section) and the history sentence says so; removing a stop never changes sections. Each line on the person's map carries `briefing` (`mode`, `source` `override` or `default`, and `inBundle`); a line that follows the workspace default shows a stop (`createdFrom: "seed"`) only when it is in one of their sections, so `inBundle: false` means "not in your brief sections yet". `briefing` and morning stops appear, and morning stops can be changed, only with the person's own personal credential (otherwise `PERSONAL_CREDENTIAL_REQUIRED`). Morning brief stops cover the whole line on the person's own lines only (not a feeder, not a shared mailbox). Adding one creates their brief at 08:00 on weekdays if they have none, or turns it back on if they switched it off; if their brief covers a different selection of workspaces the change is refused with `BRIEFING_SCHEDULE_OTHER_SELECTION` — tell them to change it in Briefing settings. Other conditions are refused with `MOMENT_CONDITION_NOT_SUPPORTED`. `lines undo` reverses a brief change made since 20 November 2026: it puts their previous setting back (following the workspace default again if they had none), and takes out the section or turns off the brief the change created while those are still as it left them. Only the newest brief change for that line can be undone, and only while their briefing still says what that change set (otherwise `STALE`); older brief changes cannot be undone (`UNDO_NOT_SUPPORTED`), so set the stop again instead.

"Not sure yet" (line key `unsure`, `kind: "unsure"`, always listed last) holds senders Aria could not place yet. Each of its feeders carries a `question`: its id (`candidateId`), Aria's guess (`guessLineKey`, `guessLineName`), `confidence`, a one-sentence `evidence`, and `timesOutAt`. The line reaches the person in their morning brief and its mail stays in the Inbox, so nothing vanishes. Ask the person which line the sender belongs on (offer the guess), then `lines question answer <questionId> --line KEY` (the whole domain; `--scope sender` only moves an existing sender rule). "Not now" is `lines question dismiss <questionId>` (asked again in 7 days); "Stop asking" adds `--stop-asking`. A question nobody answers goes on Aria's guess seven days after it was asked; the history says "Aria added X to the Y rule." and `lines undo` reverses it, as it does an answer. A dismissal cannot be undone. A question that is not the person's own open question answers `QUESTION_NOT_FOUND`. Never mention candidates, rules or triage; say "Not sure yet", "looks like", "put it on a line".

Handing a line to someone (`lines handoff create --line KEY --to <userId>`) offers it to an active member of the workspace; nothing is shared until they accept. From then on, each conversation filed on that line is shared with them one by one (`--history-days` up to 14 also shares recent ones, at most 200, when they accept); being on a line never shares anything by itself. The sender's map shows the line ending up with that person (`endsUp.kind: "person"`, `state` `pending` then `active`) and keeps the sender's own stops. The recipient's map lists it as its own line (`kind: "handed"`, key `handoff:<id>`, `readOnly`, with `handedFrom`), next to and never instead of their own line of the same name; its senders and ends-up are the sender's and only its stops are theirs (`lines stop add --line handoff:<id> ...`). Accepting keeps the suggested morning brief stop unless `--stop` says otherwise (`now[=COND]`, `morning:status`, or `none`). `decline` turns it down, `return` hands it back (the recipient), `revoke` takes it back (the sender); either end stops the sharing of every conversation it shared and nothing else. A shared mailbox's line can only be handed from the web app (its privacy settings decide), on an optional condition. Refusals: `SELF_HANDOFF`, `RECIPIENT_NOT_MEMBER`, `HANDOFF_EXISTS` (one live hand-off per line), `HANDOFF_STATE`, `HANDOFF_NOT_FOUND`, `MAILBOX_DOOR_REQUIRED`. Say "hand to", "handed to you", "hand back", "take back"; never "grant", "delegate" or "share mailbox".

Zones are how close a sender is to the person: `inner` (someone or some company in their own circle), `team` (a workspace member or the workspace's own domain), `clients` (a company they can see with an open deal, a running project or an open budget) or `everyone`. Each feeder on the map and in `thread handling` carries its `zone` when known; machine senders (no-reply, notifications) and feeders with no sender domain have none. A stop's condition can be `zone:inner|team|clients` ("only when it's from my inner zone / my team / a client"): it holds when the sender is in that zone or a closer one, and an unknown zone never holds. Say "inner zone", "team", "clients", "everyone"; never "circle" or "relevance tier".

`lines search <text>` answers "where does X go?": each match names the line (`lineKey`, `lineName`), the feeder, why it matched (`sender` for an address's domain, `domain` for a domain or feeder label, `company` or `person` for a CRM name the person can see) and the feeder's `zone`; at most 20, and "Not sure yet" questions included. `unknown: true` means Aria hasn't seen mail from it yet; new senders start on Not sure yet. To place one now, `lines feeder add <address or domain> --to KEY` puts its whole domain on that line from now on (a repeat changes nothing and returns the same history entry; `lines undo` reverses it). One address on its own, a shared mail provider's domain (gmail.com and the like), "Not sure yet" and handed lines are refused with `SCOPE_NOT_SUPPORTED`.

Starting lines (`starting-lines get|set`, workspace admins) are the Straight away stops a new member's lines start with; they are copied once, the first time that person's lines are put together, and never applied again or enforced. Where a line ends up is the workspace's routing, shown beside each line.

Changing lines is a write: moving a feeder (`emails.lines.feeder.move`), putting a new sender on a line (`emails.lines.feeder.add`), setting where a line ends up (`emails.lines.endsUp.set`), moving a feeder's recent mail (`emails.lines.feeder.applyRecent`, Archive or Trash lines only) and undoing a change (`emails.lines.undo`). Use the canonical CLI with explicit authorization. A move is never retroactive; offer the recent-mail move separately. Describe changes in line terms ("mail.axiom.co now rides the Alerts line"), not as categories or policies. Folders created through Synatra appear in the folder catalogue straight away; folders created directly in Outlook appear within 30 to 60 minutes via background catch-up sync, and setting a line's destination to `reading` refreshes a mailbox's live folder inventory on demand when Reading is missing (at most once every two minutes per mailbox).

## Historical mailbox cleanup

Safety notes for Lines: `unresolved:N` checks the latest non-draft message after the stop, not any historical recovery. “No data”, “not resolved” and “unresolved” do not establish recovery. Axiom subject-only resolutions never establish healthy recovery; do not use this stop as verified Axiom incident state. Unanswered guesses whose line has a Junk or Trash destination expire without changing routing or learning; those destinations require an explicit answer.

Use the provider operations to inspect old years and clean up explicit messages
without hydration/import. Read [references/historical-cleanup.md](references/historical-cleanup.md)
before browsing beyond the sync window or managing live provider folders/labels.
These operations use provider IDs with an exact discovered `mailboxId`.
Folder deletion has its own provider content-effect acknowledgement and preview;
its semantics differ from message placement into Trash.

## Whole-mailbox sharing

`emails.mailboxes.sharing.get`, `.grant` and `.revoke` show and change who can
read and reply from a whole mailbox, as the Email Control Centre sharing panel
does. Use a `mailboxId` from `emails.mailboxes.list` (or
`emails.mailboxes.list` with `{"scope":"shared"}` for a workspace administrator
listing mailboxes in Shared Mailboxes connected by colleagues) and a member's
`userId` from `directory.users.list`. Read first: `canShare` and `canRevoke`
say whether the change would be accepted.

- For a private mailbox, only the person who connected it can share it, in a
  business workspace, while it is connected.
- For a mailbox in Shared Mailboxes (a verified provider-shared team mailbox,
  or a personal mailbox placed in Shared Mailboxes), either the person who
  connected it or a workspace administrator (one with configuration write or
  admin permission on both membership and credential) can inspect, grant
  and revoke access on its single-mailbox group. A mailbox in a group that
  covers other mailboxes is changed in the web app.
- A grant lets the person read and reply. It never gives triage or calendar
  access, and it never changes the sign-in.
- Sharing a mailbox gives a colleague someone's mail. Name the mailbox and the
  person, and get explicit approval for each change.

```bash
"$SYNATRA_CLI" request --operation emails.mailboxes.list --env "$SYNATRA_WORKSPACE" --input '{"scope":"shared"}' --json
"$SYNATRA_CLI" request --operation emails.mailboxes.sharing.grant --env "$SYNATRA_WORKSPACE" --input '{"mailboxId":"<mailboxId>","userId":"<userId>"}' --confirm yes --json
```

## Sync window

Each connected Exchange or Gmail mailbox keeps a number of months of mail in
sync with Synatra: 3 by default, or 6, 12, 24 or 48. `emails.mailboxes.list`
shows it on each mailbox as `syncWindow` (`months`, `isDefault`, and
`backfill` for the last widening). `emails.mailboxes.sync_window.set` changes it.

- Only someone who may change the mailbox's sync settings in the Email Control
  Centre can change it, and only while the mailbox is connected. Widening also
  needs mail sync to be on. IMAP mailboxes have no window.
- Widening starts a backfill of the older months in bounded, resumable batches.
  Follow `syncWindow.backfill.status` on `emails.mailboxes.list`: `queued`,
  `running`, then `completed`, `partial` (some Exchange folders did not
  reconcile) or `failed` (see `error`; saving the same window again retries).
  Report the status you read, never an assumed outcome.
- Narrowing stops syncing older mail from the next sync on. Mail already in
  Synatra stays; nothing is deleted in Synatra or at the provider.
- A wider window brings years of someone's mail into the workspace, where
  everyone the mailbox is shared with can read it. Name the mailbox and the
  window, and get explicit approval.

```bash
"$SYNATRA_CLI" request --operation emails.mailboxes.list --env "$SYNATRA_WORKSPACE" --input '{}' --json
"$SYNATRA_CLI" request --operation emails.mailboxes.sync_window.set --env "$SYNATRA_WORKSPACE" --input '{"mailboxId":"<mailboxId>","months":12}' --confirm yes --json
```

## Message deletion

Treat `delete` and `delete-thread` as normal, recoverable provider deletion. After approval, Synatra moves the message to Outlook Deleted Items or Gmail Trash first, then records the local tombstone so it disappears from Synatra's active mailbox views. Return an error instead of hiding the message locally when the provider move fails.

Use archive when the user wants to remove mail from the inbox without placing it in Trash. Do not describe `delete` as permanent or irreversible, and do not claim that it expunges provider data.

## Drafts

When the user asks to “draft a reply,” use `draft reply`, not `reply`; drafting is a write but does not send. The helper waits for provider sync and returns the Synatra and provider links. Read [references/drafts-and-delivery.md](references/drafts-and-delivery.md) before creating, updating, or sending a draft, or when confirming queued delivery.

## Email IDs (`<emailId>`)

> **Use the `id` field from search/list/get responses for every endpoint that takes `<emailId>`. Do not pass `providerMessageId`, `gmailId`, or `internetMessageId` as URL ids.**

Search results always carry `id`; `hydrate` is deprecated. The explicit provider operations (`emails.provider.*`) take a provider identity instead. Read [references/email-identifiers.md](references/email-identifiers.md) when choosing or recovering an identifier.


## Assistant approval gate

All writes require the skill-level explicit approval described above. The API may additionally return `403 APPROVAL_REQUIRED`; present its `approvalUrl` verbatim, wait for the user to approve it, then retry the identical call. Read operations are not gated.

## Send semantics

Send, reply, forward, and draft-send are asynchronous. Report a successful `202` as queued, not delivered; confirm delivery separately when required. See [references/drafts-and-delivery.md](references/drafts-and-delivery.md).

Before you send, reply or forward, or send a draft yourself, add the user's agent-sent marker for email on its own line at the end of the body, above the signature (see the preflight). A draft the user will send gets no marker.

## Attach a local file to a new email

`attachmentIds` on `emails.send` and `emails.draft.create` take Synatra attachment IDs, not file paths. To attach a file from the local disk, upload it first. This works over MCP and the CLI (`request <operation> --input`):

1. Call `emails.uploads.create` (MCP `emails_uploads_create`) with `fileName`, `contentType` and the exact `sizeBytes`.
2. PUT the raw file bytes to `upload.sasUrl`, with one `-H '<name>: <value>'` for each `upload.headers` entry: `curl -sS --fail -X PUT --data-binary @Receipt.pdf -H 'x-ms-blob-type: BlockBlob' ... '<sasUrl>'`. Quote the URL. The signed URL expires, so upload straight away.
3. Call `emails.uploads.confirm` with `attachmentId` and `confirmToken`.
4. Pass every confirmed ID in `attachmentIds` on `emails.send` or `emails.draft.create`. Confirm the send as usual.

The file stays in your own uploads (private to you) until the email takes it. If the client has no shell or file access (a hosted chat client), the bytes cannot be uploaded: ask the person to attach the file in the Synatra composer instead.

## Attach a local file to a reply or forward

A reply or forward takes a new file through the original email, the same path the web composer uses:

1. Call `attachments.mailbox_message.upload_url.create` (MCP `attachments_upload_url_create` with `entityType: "mailbox_message"`) with `entityId` set to the `emailId` you are replying to or forwarding, plus `fileName`, `contentType` and the exact `sizeBytes`.
2. PUT the raw bytes to `upload.sasUrl` with each `upload.headers` entry as a header, as in step 2 above.
3. Call `attachments.mailbox_message.confirm` (MCP `attachments_confirm`, same `entityType` and `entityId`) with `attachmentId` and `confirmToken`.
4. Pass the `attachmentId` in `attachmentIds` on `emails.reply` or `emails.forward` (MCP `emails_reply`, `emails_forward`). The send moves the file from the original email onto the new message. Confirm the send as usual.

## Error responses

Use the structured error code and details rather than guessing. For `MAILBOX_NOT_CONNECTED`, list mailboxes and retry only with an exact returned `address`. Read [references/error-recovery.md](references/error-recovery.md) for common codes and recovery flows.

## How search works

Search reads the mail synced to Synatra (for Exchange and Gmail, the mailbox's sync window: 3 months unless it was widened; see `syncWindow` on `emails.mailboxes.list`), across every folder of the mailboxes you can read and the threads shared with you, newest first, with paging. Read [references/search.md](references/search.md) for the word and sender rules, paging, refusals, and the live search of one mailbox (`emails.provider.list` with `query`: full history, whole bodies, unsynced mail) for mail that search does not find.

## Limitations

- Search returns at most 50 results a page (page on with `nextCursor`) and covers synced mail only
- Send and draft-send are queued (not synchronous) — confirm via UI/polling
- IMAP drafts not implemented
- `attachmentIds` must be Synatra attachment IDs; upload a local file first (see "Attach a local file to a new email" and "Attach a local file to a reply or forward")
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

On MCP, call `inbox_intelligence_get` with `threadId` (and `workItemId` when you
have one). Offer actions only when `variant` is `focus`, and then only those
whose flag in `actions` is true: `canReply`, `canDefer`, `canDelegate`,
`canDone`, `canDelete`, `canArchive`. For `proposal` or `empty`, offer none.

### Bounded Lines settings inspection

For a large map use the canonical `emails.lines.get` request with
`{"view":"settings","limit":25}`. Follow `nextCursor` unchanged as `cursor`
while `hasMore` is true, keeping the view and mailbox selection. Entries are
line settings or separate feeders with `lineKey`; collect every page before
claiming the returned map has been inspected. This view includes feeders beyond
the legacy top eight, without marking questions shown or initialising stops.
It omits recent-change history, volumes, policy ids, descriptions, repeated
provenance and question timing; it reads no mail bodies.

`coverage.returnedMapComplete` means the end of this composed map, not proof of
all upstream source data. `sourceCompleteness: "not_verified"` must be disclosed;
existing map source caps still apply. `briefingIncluded: false` cannot verify
personal morning modes: use the person's own personal credential.
`LINES_SETTINGS_CHANGED` requires restarting without the cursor; do not combine
pages across that refusal. An oversized indivisible entry is refused explicitly,
never truncated. Inspect the exact generated operation contract before use.
