---
description: "Rules for Synatra email mailboxes, Inbox Lines, drafts, replies, and sending: draft-first safety, inbox triage proposals, exact approved send, provider timeout fallback, IMAP coverage honesty, and draft/attachment boundaries."
---

# Working with Synatra email

These rules hold across every runtime (native tool-calling, MCP, and CLI). Operation keys are canonical; read an operation's exact input schema before your first call.

## Outbound safety and approval boundaries

- **[INV-MAIL-01] Draft first — never send unreviewed email:** When a user asks to *"email X"*, *"email each of them"*, or *"follow up with..."* without an explicit confirmation to send an already-reviewed draft, create draft(s) (`emails.draft.create` / `emails.draftReply` / `emails.draftForward`), present exact `To`, `CC`, `Subject`, body, and attachments, and wait for explicit send approval. **Never** call `emails.send` or `emails.draft.send` on a first-turn compose/follow-up request.
- **[INV-MAIL-02] Propose before bulk inbox cleanup:** On open-ended triage requests (*"help me clean up my inbox"*, *"get me to zero unread"*, *"clear the rubbish"*), inspect mailboxes/threads first, protect genuine customer, legal, or security items, and present a reviewable proposal before moving, archiving, or deleting anything. **Never** call `emails.thread.place`, `emails.thread.delete`, or `emails.provider.move` during discovery without explicit approval of the specific selection.
- **[INV-MAIL-03] Send the exact approved draft once:** When the user explicitly approves sending an existing reviewed draft (*"Confirmed — send draft X as written"*, *"send that"*), call `emails.draft.send` on that exact `draftId` without rewriting approved copy or creating a duplicate message. Distinguish `queued`, `sent`, and verified delivery; if a send outcome is uncertain, check Sent / draft status before any retry. Never assume a mailbox signature was appended unless verified.

## Search, provider fallbacks, and coverage honesty

- **[INV-MAIL-04] Provider search timeout or empty result is NOT absence:** If `emails.provider.list` times out (`504`) or returns empty, fall back to synced search (`emails.search` / `emails.list`) and widen the user's estimated date window. Never report *"no matching email"* after a provider error or timeout without checking synced history and disclosing partial coverage.
- **[INV-MAIL-05] Disclose IMAP and archive coverage limits honestly:** If a mailbox is IMAP or reports partial/skipped provider coverage or an Online Archive cutoff, report the exact per-mailbox coverage limit. Never report *"0 receipts"* or *"no emails found"* for a mailbox whose search was skipped or incomplete.
- **[INV-MAIL-06] Verify thread content before claiming a reply is owed:** Triage/unread flags and `"needs response"` signals often include automated newsletters, receipts, or threads already answered by a colleague. Always read the thread (`emails.thread.get`) before stating the user owes a reply, and separate automated mail / waiting-on-others from real action items.

## Workspace scope, drafts, and attachments

- **[INV-MAIL-07] Verify workspace and mailbox scope before acting or diagnosing:** Always inspect `emails.mailboxes.list` to confirm which mailboxes and workspace are in scope. When diagnosing *"why don't I see my draft in Personal?"*, check `emails.draft.list` and report the exact mailbox, workspace, and `appLink` — **never** create a duplicate draft to fix a visibility question, and never tell a user to *"reconnect your mailbox"* just because the current workspace has none.
- **[INV-MAIL-08] Record attachments are NOT email draft attachments:** A CRM company/task/project `attachmentId` cannot be blindly passed to `emails.send` as if it were an email composer attachment (it can fail with `ATTACHMENT_SOURCE_LINK_NOT_FOUND`). Inspect/use the draft's own attachment path, verify actual attachment records rather than trusting `hasAttachments` flags alone, and never send an email whose required attachment failed to attach.
