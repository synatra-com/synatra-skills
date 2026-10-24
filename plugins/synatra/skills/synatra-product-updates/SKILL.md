---
name: synatra-product-updates
description: "Draft and edit Synatra product updates (What's new cards: pop-up Highlights, page-only Minors and Welcome cards) as DRAFTS for a CirceAura platform admin to publish. Use when James asks an agent to write up a shipped feature for What's new, to turn release notes into a product update, or to revise an unpublished draft. Platform-admin only; never publishes."
---

# Synatra Product Updates (What's new)

> **Superseded.** Use the `circeaura-product-updates` skill and the CirceAura
> platform-admin MCP (`circeaura-admin`) instead; it can also publish and archive
> with a platform admin's approval. This CLI skill stays only until Release B
> removes the Synatra `product_updates.*` operations
> (docs/platform/plans/platform-admin-mcp-plan.md).

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-product-updates --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## What this skill is for

Synatra tells people about new features with a pop-up and a What's new page. Platform admins write the cards in `/system-admin/product-updates`. This skill lets an agent do the writing: it creates and edits **drafts only**. Only a person publishes, archives, or edits a published card, in `/system-admin/product-updates`. There is no publish operation, on purpose: a published Highlight pops up for every user at once and cannot be unseen.

These operations are platform-level, not workspace data. The capability listing shows the API-access baseline only; the server additionally requires that the personal credential is granted to the CirceAura platform workspace and that its owner holds the platform product-updates permission. Any other credential, including scoped assistant credentials and LaForge run tokens, receives 403. If a request is refused, stop and tell James; do not try another credential.

These operations are CLI-only. They are not offered as MCP tools.

## Workflow

1. Confirm the facts of the feature first: what shipped, which product area it belongs to, where a person opens it. Read the pull request, release notes, or the relevant spec; do not invent behaviour.
2. Run `product_updates.list` with `status=draft` to check for an existing draft on the same topic. Edit that draft instead of creating a second one.
3. Draft the card (rules below). Show the complete content to James and get explicit approval before the write.
4. Create with `product_updates.create`, or replace a draft with `product_updates.update`, adding `--confirm yes` only after approval. `update` replaces the whole content: send every field again, because an omitted `bodyMarkdown`, `media` or `cta` is cleared.
5. Read the result back with `product_updates.get` and give James the id and the title. Tell him the draft is waiting in `/system-admin/product-updates`, where he previews, edits and publishes it.

Never ask for, suggest, or work around a publish step. If James wants the card live, point him to the admin page.

## Content rules

- **kind**: `highlight` pops up for everyone and shows on the page; `minor` shows on the page only; `welcome` pops up for new users only and never shows on the page. Use `highlight` for a feature worth interrupting people for, `minor` for everything else, `welcome` only when James asks for an onboarding card.
- **title**: at most 60 characters. Name the feature, not the work ("Inbox preview is here", not "Implemented inbox preview").
- **summary**: at most 180 characters. One or two plain sentences that say what the person can now do. This is the pop-up text, so it must stand alone.
- **area**: one product-area key from the generated reference, for example `home`, `crm`, `sales`, `operations`, `finance`, `settings`. It sets the card colour.
- **label**: a short tag shown on the card, usually the feature or module name, for example `Inbox`.
- **bodyMarkdown**: optional Markdown for the What's new page. Short paragraphs, a bullet list of what changed, and how to find it. No internal jargon, ticket numbers, or branch names.
- **cta** (optional button): `label` plus `href`. `href` is an in-app path starting with a single slash, which opens in the person's current workspace (for example `/inbox` or `/settings/ai-assistant`), or a full `https://` link, which opens in a new tab. Nothing else is accepted.
- **media** (optional): `kind: image` with an `https://` image or GIF URL, or `kind: video` with a YouTube or Loom `https://` link. Do not upload files through this skill; use an image that is already hosted, or leave media out and tell James to upload the image in the editor.
- Write in the product's voice: second person, present tense, British English, no exclamation marks, no marketing superlatives.
- One feature per card. Several small changes can share one `minor` card with a bullet list.

## Reading

`product_updates.list` returns every status, newest edit first; filter with `status`. `product_updates.get` returns one card with its `seen`, `dismissed` and `clicked` counts. Treat the counts as a floor when `stats.sampled` is true.

## Example

```bash
"$SYNATRA_CLI" request --operation product_updates.list --env "$SYNATRA_WORKSPACE" --input '{"status":"draft"}' --json
"$SYNATRA_CLI" request --operation product_updates.create --env "$SYNATRA_WORKSPACE" --confirm yes --json --input '{
  "kind": "highlight",
  "title": "Inbox preview is here",
  "summary": "See every connected mailbox in one list and open a thread without leaving your work.",
  "area": "home",
  "label": "Inbox",
  "bodyMarkdown": "## What changed\n\n- All mailboxes in one list\n- Open a thread in place\n\nFind it under **Home → Inbox**.",
  "cta": { "label": "Open Inbox", "href": "/inbox" }
}'
"$SYNATRA_CLI" request --operation product_updates.update --env "$SYNATRA_WORKSPACE" --confirm yes --json --input '{"updateId":"<id>", ...complete content... }'
```

Use the generated reference for the exact input shapes; `updateId` is a path parameter at the top level of the input.
