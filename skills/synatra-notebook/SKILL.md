---
name: synatra-notebook
description: "Read and manage Synatra notebook items over the external REST API. Use when a user wants to list notebook items, inspect a notebook item, read or update markdown, create a new notebook item, or link a notebook item to a contact, company, deal, or lead. Supports --env <workspace> to target a specific workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "📓",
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

# Synatra Notebook Skill

Use the Synatra notebook REST API through the shared assistant capability layer. This skill treats notebook items (backed by Synatra content item rows) as the public resource model and exposes document-backed markdown access through notebook-item subroutes.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace. Run `skills/shared/synatra-env-list.sh` to inspect configured workspaces.

## Workspace Targeting

All commands accept `--env <workspace>`:

- `spider` by default
- `--env dev`
- `--env circeaurasupport`

Run `skills/shared/synatra-env-list.sh` to see configured workspaces.

## Supported Endpoints

- `GET /api/v1/synatra/notebook/items`
- `POST /api/v1/synatra/notebook/items`
- `GET /api/v1/synatra/notebook/items/:id`
- `PATCH /api/v1/synatra/notebook/items/:id`
- `GET /api/v1/synatra/notebook/items/:id/markdown`
- `PUT /api/v1/synatra/notebook/items/:id/markdown`
- `POST /api/v1/synatra/notebook/items/:id/entity-links`

## Helper Script

```bash
# List notebook items
skills/synatra-notebook/scripts/synatra-notebook.sh list --type content_idea --page 1 --page-size 20

# Get one notebook item
skills/synatra-notebook/scripts/synatra-notebook.sh get NOTEBOOK-ID

# Read markdown
skills/synatra-notebook/scripts/synatra-notebook.sh markdown NOTEBOOK-ID

# Create a bodyless idea
skills/synatra-notebook/scripts/synatra-notebook.sh create --title "March social idea" --content-type content_idea

# Create a document-backed item from markdown
skills/synatra-notebook/scripts/synatra-notebook.sh create --title "Launch memo" --markdown-file ./memo.md

# Update metadata
skills/synatra-notebook/scripts/synatra-notebook.sh update NOTEBOOK-ID --title "Updated title" --status archived --tag launch

# Replace markdown
skills/synatra-notebook/scripts/synatra-notebook.sh set-markdown NOTEBOOK-ID --file ./updated.md --expected-version 3 --conflict-strategy reject

# Link to a CRM entity
skills/synatra-notebook/scripts/synatra-notebook.sh link-entity NOTEBOOK-ID --entity-type contact --entity-id CONTACT-ID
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

## Write Behavior

Write operations can trigger approval if the workspace uses assistant keys with approval gates enabled. The script sends `X-Run-Id` and records approval challenges so webhook correlation still works.

## Permissions

- Read: `synatra:content:read`
- Write: `synatra:content:write`

The stored permission strings are intentionally retained as `synatra:content:*` to keep deployed role grants stable across the rename. User-facing labels and the API surface are Notebook.

## Notes

- Markdown routes only work for document-backed notebook items.
- Bodyless creates are currently limited to allowlisted notebook content types such as `content_idea`.
- Markdown write conflict handling supports `overwrite` and `reject`.
