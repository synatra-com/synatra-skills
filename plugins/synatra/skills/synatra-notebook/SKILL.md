---
name: synatra-notebook
description: "Save to my notebook, find my notes, read a Synatra notebook link, update or highlight a saved page, or write a Standard Operating Procedure (SOP), governed procedure or checklist. Use for durable documents, nested pages, company/project notebook homes and SOPs; use synatra-capture for shared assistant learning."
metadata:
  {
    "openclaw":
      {
        "emoji": "📓",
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

# Synatra Notebook Skill

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-notebook --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Read [references/procedure.md](references/procedure.md) before you create, change or review a notebook page. It holds the shared rules that Synatra coworkers also load: search before you create, change the page that already exists, give each page a class (Reference, Decision or Record), and review a notebook for duplicates, stale pages and contradictions without changing it.

Use the Synatra Notebook API through MCP or the dedicated `synatra` CLI. Treat Notebook items as standalone business artifacts. Use parent-child hierarchy when a page belongs to or inherits context from another page; use ordinary entity links or inline references for looser relationships.

## Standard Operating Procedures (SOPs)

Read [references/sops.md](references/sops.md) before you create, convert, read or change an SOP, a governed procedure or a checklist page. An SOP is governed: nothing you write is published until a human approver accepts it in Notebook.

Routing rules:

- To create an SOP, ALWAYS use `notebook.sop.create` (MCP: `notebook_sop_create`). Never use plain `notebook.create`: it makes an ordinary document and refuses `contentType: "sop"` with markdown.
- To turn an existing Notebook page into an SOP, use `notebook.sop.convert` (MCP: `notebook_sop_convert`).
- `notebook.sop.create` never writes unapproved prose to the live document. It saves a private draft (`mode: "draft"`, the default) or submits Proposal #1 (`mode: "submit_for_review"`). A human approver publishes it in Notebook.
- Do not use `notebook.markdown.put`, `.append`, `.replace_section` or `.replace_paragraph` on an SOP. They return 403. Use `notebook.sop.draft.save` and `notebook.sop.proposal.submit`.
- Read an SOP with `notebook.sop.get`, not `notebook.markdown.get`: it returns the structured fields, your draft and the pending proposals.

## Changes that need approval

Read [references/company-updates.md](references/company-updates.md) before you prepare, change or follow up a Company Update (an announcement that people approve before it is published, and can be asked to acknowledge), or a change to any other moderated page.

- Create one with `notebook.company_update.create` (MCP: `notebook_company_update_create`), never with `notebook.create`.
- Read its draft, proposals and outcomes with `notebook.revision.get`. Change it with `notebook.revision.draft.save` and `notebook.revision.submit`. The markdown writers return 403 on it.
- When a markdown write to an ordinary page returns 403 because changes need approval, use the same `notebook.revision` operations. Such a page cannot ask people to acknowledge it.
- Submit only when the person asked you to. A submit emails the approvers. No operation approves or publishes.

## Reusable Templates

Notebook stores reusable workspace templates (`quote_letter`, `quote_terms`, and `general`) as dedicated template pages.

Routing rules:

- To create a template, ALWAYS use `notebook.templates.create` (MCP: `notebook_templates_create`). Never use plain `notebook.create`: it refuses `contentType: "notebook_template"`.
- List templates with `notebook.templates.list` (optionally filtered by `kind` or `includeArchived`) and inspect metadata with `notebook.templates.get`.
- Update title, category (`kind`), or description with `notebook.templates.update`, clone with `notebook.templates.duplicate`, and archive with `notebook.templates.archive`.
- Read and edit a template's Markdown body using its `id` with `notebook.markdown.get`, `notebook.markdown.put`, `notebook.markdown.replace_section`, `notebook.markdown.replace_paragraph`, or `notebook.markdown.append`.
- `quote_letter` and `quote_terms` templates support `{{...}}` merge-field tokens (discover the full workspace catalogue with `quotes.merge_fields.list` in `synatra-quotes`).
- Editing templates requires workspace configuration write authority (workspace admin), or finance-admin quote/invoice write access for `quote_letter` and `quote_terms` templates. Scoped credentials must also grant content write access.
- Archiving a template currently referenced as a default in Quote Settings fails with `409 TEMPLATE_IN_USE`; clear or change the workspace default first in `synatra-workspace-settings`.

## Company and project material

Before finding, creating or reorganising client/project pages, read
[references/record-homes.md](references/record-homes.md). Resolve the business
record first and reuse its native notebook home. **Companies** and **Projects**
can be system-managed section pages; an empty body does not make one redundant.
An ordinary entity link does not make a page the record's home. Use topical hubs
to link to native homes rather than moving them into a competing hierarchy.

Native home identity is not currently exposed by the assistant notebook reads.
Verify it through the record's **Notebook home** control when needed; do not
invent a resolver, infer identity from a title, or create a replacement wrapper.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

To connect a folder, list matching notebook pages in the chosen workspace. Show names and links and confirm the exact page before linking through `synatra-memory`. No tag is required.

## Workspace Discovery

Follow the shared Synatra capability preflight linked above. For Notebook operations, require a returned grant with `productSlug: synatra`. Do not treat the value passed to `--env` as a remote workspace name: it is only a local routing label. Local workspace configuration remains a cache and never substitutes for the discovery API response.

## Workspace Targeting

All commands accept `--env <workspace>`:

- Pass the explicitly selected workspace name (for example, `spider`)
- `--env dev`
- `--env circeaurasupport`

Use the routing alias selected after authoritative discovery. Do not inspect
local configuration to infer access.


## Helper Script

```bash
# List notebook items
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" list --type content_idea --page 1 --page-size 20

# Get one notebook item
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" get NOTEBOOK-ID

# Read markdown
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" markdown NOTEBOOK-ID

# Create a bodyless idea
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --title "March social idea" --content-type content_idea

# Create a document-backed item from markdown
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --title "Launch memo" --markdown-file ./memo.md

# Create one child page
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --title "Launch script" --markdown-file ./script.md --parent-id PARENT-ID

# Update metadata
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes update NOTEBOOK-ID --title "Updated title" --status archived --tag launch

# Move beneath another parent, or return to the root
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes move NOTEBOOK-ID --parent-id NEW-PARENT-ID
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes move NOTEBOOK-ID --root

# Create 1-30 child pages and update the parent with links
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes create-children PARENT-ID --pages-file ./child-pages.json --request-id launch-children-v1

# Replace markdown
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes set-markdown NOTEBOOK-ID --file ./updated.md --expected-version 3 --conflict-strategy reject

# Link to a CRM entity
skills/synatra-notebook/scripts/synatra-notebook.sh --env "$SYNATRA_WORKSPACE" --confirm yes link-entity NOTEBOOK-ID --entity-type contact --entity-id CONTACT-ID
```

The file options are helper conveniences. On MCP, pass the content inline:
`--markdown-file` becomes `markdown` on `notebook_create`, `set-markdown --file`
becomes `markdown` on `notebook_markdown_put`, and `--pages-file` becomes the
`pages` array on `notebook_nested_pages_create`.

## Common Filters

`list` supports:

- `--type <contentType>`
- `--status <status>`
- `--owner-id <userId>`
- `--stage-id <stageId>`
- `--search <term>`
- `--page <n>`
- `--page-size <n>`
- `--sort-by <title|createdAt|updatedAt|status|contentType>`
- `--sort-order <asc|desc>`

To find a page by title, tag or topic when you have no id, use `"$SYNATRA_CLI" request --operation notebook.search --env "$SYNATRA_WORKSPACE" --input '{"query":"renewal"}' --json` (also `contentType`, `status` and `limit` up to 25). Each item's `contentItemId` is the id the other Notebook operations take; operations such as `notebook.markdown.get` name that input `notebookId`. There is no cursor: when `complete` is false, narrow the search before saying nothing else matches.

## Reading large pages and keeping them useful

On MCP, use `notebook_markdown_get` with `_section: "outline"` to find headings.
Pass a returned `headings[].section` as `_section` for that heading and its
subsections. Use the ID even when titles repeat. Omit `_section` for the whole
page, including introductory text. When `meta.mcpPage.nextCursor` is present,
repeat the same call with that value as `_pageCursor` until it is null. Join
markdown chunks exactly, without inserting separators. If the page changes,
discard the partial read and start again. Never replace a whole page with a
section or incomplete read. The CLI and HTTP markdown read return the full page
without these MCP parameters.

Keep the current decision or working summary near the top. Revise the relevant
section in place instead of appending a dated update on each visit. Keep
handoffs on the task and link to separate records for history that matters.
When reorganising existing material, preserve its access and links and obtain
permission before moving or deleting anything.

## Markdown Formatting

When creating or replacing markdown for document-backed notebook items, send display-ready markdown. The API preserves the markdown you provide; it does not reflow or split dense paragraphs for you.

- Put numbered legal clauses such as `1.1`, `1.2`, and `1.3` on separate paragraphs, with a blank line between clauses.
- Use separate paragraphs or bullets for `(a)`, `(b)`, `(c)` lists when readability matters.
- Keep headings as real markdown headings (`## 5. Active Participation & Performance`) rather than bold inline text.
- To highlight text yellow, wrap it in double equals signs: `==this line changed==`. Use it to show which lines you changed in a revised page. A single `=` and spaced comparisons such as `a == b` stay plain text.
- The other highlight colours carry their name: `=={green}text==`, with `blue`, `pink`, `purple` or `orange`. A colour outside the menu reads as its hex, as in `=={#aabbcc}text==`.
- Existing highlights read with these markers in `markdown <id>`. Keep the markers when you send the page back with `set-markdown`, or you remove the owner's highlights.
- `set-markdown` replaces the whole page. It fails with `CONTENT_LOSS` (HTTP 409), and changes nothing, when that would delete content markdown cannot hold: @mentions, checklists, callouts, toggle sections, columns, embedded files and comment threads. It also fails when your markdown leaves out an image line of the page. Then change one part of the page with `notebook.markdown.replace_section`, `notebook.markdown.replace_paragraph` or `notebook.markdown.append`. Add `--allow-content-loss` only when the owner agrees to delete the content the error names.
- After `set-markdown`, read the item back with `markdown <id>` and spot-check the relevant section before handing back.

## Nested Pages

Use `create --parent-id <id>` for one child page. Use `create-children` for a batch that should also replace parent placeholders or append a `Child pages` link section.

The pages JSON must be an array containing 1-30 objects:

```json
[
  {
    "title": "Launch script",
    "markdown": "# Launch script\n\nDraft copy",
    "description": "First launch variant",
    "tags": ["launch", "script"],
    "replaceText": "Full launch script"
  }
]
```

`--request-id` is required. Choose a stable ID for the batch and always reuse it when retrying an interrupted `create-children` call. Request IDs are scoped to the parent page, so the same descriptive ID may be used for a different parent. Completed children are replayed rather than duplicated, parent markdown is re-read, and its link update uses optimistic conflict rejection. A response with `NESTED_PAGE_PARTIAL_FAILURE` or `NESTED_PAGE_PARENT_UPDATE_PENDING` includes the completed children and is safe to retry with unchanged input. If an already-created child was moved elsewhere, the retry stops with a conflict instead of silently linking a non-child page.

Do not model Notebook as a folder tree alone. Preserve native record-home placement;
keep authored child pages typed/tagged and independently discoverable.
Parent-child is one structural relationship among CRM, project, task, meeting,
and communication context.

Notebook hierarchy supports depths `0-32` inclusive. A root page is depth `0`; creating or moving a page below depth `32` is rejected so breadcrumbs, inherited privacy, and move validation remain consistent.

## Sharing

To share a page, read its sharing operation first, then change visibility (`private` or `workspace`, and the edit policy) or add or remove one workspace member's share by user ID; only the page owner or someone who may manage workspace privacy can, a new share emails the person, and every change is recorded in the privacy history. Give `visibility` when you create a page that others should see from the start. Child pages that inherit follow their parent, so share the parent.

## Privacy history

To answer "who made this page visible, when, and how", read the page's privacy history operation; do not infer it from `updatedAt`, versions or the page's last privacy fields, which later edits overwrite. Only the page owner or someone who may manage its sharing gets a result; anyone else gets 404.

- Each event has `previous` and `next` policy. `policy_initialized` means the page was created visible beyond its owner; `reason` names the rule (for example `workspace_default`).
- `origin.via` is `session` for a signed-in Synatra client and `server` for an API credential, Luna, a coworker or scheduled work. `origin.apiKeyId` and `origin.apiKeyName` name the API key when an API request made the change; `source` names the feature or assistant thread when known.
- People see the same history in the app under "Show change history" in the page's Visibility & sharing dialog.
- The actor is an account. It does not show whether a person or an agent used that account. Say so when you report it.
- Events before 2 November 2026 hold only the new value, and pages created before then have no creation event.
- If the page took its visibility from the workspace default, the workspace settings skill can read when that default changed.

## Write Behavior

Write operations can trigger approval if the workspace uses assistant keys with approval gates enabled. The script sends `X-Run-Id` and records approval challenges so webhook correlation still works.


## Notes

- Markdown routes only work for document-backed notebook items.
- Bodyless creates are currently limited to allowlisted notebook content types such as `content_idea`.
- Markdown write conflict handling supports `overwrite` and `reject`. A write that sends `expectedVersion` (the `sourceVersion` you read) is refused with a conflict when the page changed since: read again, reapply your change, and retry with the new version. Send `conflictStrategy: "overwrite"` only when the user asked to discard newer edits. A write without a version always replaces the page.
- Moving requires edit access to both the page and its destination parent. Inaccessible parents are reported as not found.
- Moving an inheriting page under an ordinary parent makes it inherit that parent's access. Moving it to the root or beneath a structural section/home preserves its resolved access. A home keeps its record-derived privacy wherever it moves; see the record-home reference above.
- `create-children` requires an explicit stable request ID because write run IDs change between CLI invocations.
