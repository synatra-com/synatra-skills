---
name: synatra-notebook
description: "Read and manage Synatra Notebook items through the dedicated Synatra CLI-backed API surface. Use when a user wants to list or inspect Notebook items, read or update markdown, create standalone or nested pages, move pages between parents or the root, create resumable child-page batches, or link a Notebook item to a contact, company, deal, or lead. Supports --env WORKSPACE to target a specific workspace."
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
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-notebook --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use the Synatra Notebook API through the dedicated `synatra` CLI transport and shared assistant capability layer. Treat Notebook items as standalone business artifacts. Use parent-child hierarchy when a page belongs to or inherits context from another page; use ordinary entity links or inline references for looser relationships.

## Configuration

Notebook helper scripts resolve credentials via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). Direct `"$SYNATRA_CLI"` commands use the dedicated CLI credential store. macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--route production` to select the canonical production actions host, or `--base-url <url>` for a non-production API. Keep the host value in the CLI rather than duplicating it in skill prose.

## Workspace Discovery

Follow the shared Synatra capability preflight linked above. For Notebook operations, require a returned grant with `productSlug: synatra`. Do not treat the value passed to `--env` as a remote workspace name: it is only a local routing label. Local workspace configuration remains a cache and never substitutes for the discovery API response.

## Workspace Targeting

All commands accept `--env <workspace>`:

- Pass the explicitly selected workspace name (for example, `spider`)
- `--env dev`
- `--env circeaurasupport`

Run `skills/shared/synatra-env-list.sh` only to inspect cached routing aliases; use authoritative discovery to determine access.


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

## Markdown Formatting

When creating or replacing markdown for document-backed notebook items, send display-ready markdown. The API preserves the markdown you provide; it does not reflow or split dense paragraphs for you.

- Put numbered legal clauses such as `1.1`, `1.2`, and `1.3` on separate paragraphs, with a blank line between clauses.
- Use separate paragraphs or bullets for `(a)`, `(b)`, `(c)` lists when readability matters.
- Keep headings as real markdown headings (`## 5. Active Participation & Performance`) rather than bold inline text.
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

Do not model Notebook as a folder tree. Keep child pages typed/tagged and independently discoverable; parent-child is one structural relationship among CRM, project, task, meeting, and communication context.

Notebook hierarchy supports depths `0-32` inclusive. A root page is depth `0`; creating or moving a page below depth `32` is rejected so breadcrumbs, inherited privacy, and move validation remain consistent.

## Write Behavior

Write operations can trigger approval if the workspace uses assistant keys with approval gates enabled. The script sends `X-Run-Id` and records approval challenges so webhook correlation still works.


## Notes

- Markdown routes only work for document-backed notebook items.
- Bodyless creates are currently limited to allowlisted notebook content types such as `content_idea`.
- Markdown write conflict handling supports `overwrite` and `reject`.
- Moving requires edit access to both the page and its destination parent. Inaccessible parents are reported as not found.
- `create-children` requires an explicit stable request ID because write run IDs change between CLI invocations.
