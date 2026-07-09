---
name: synatra-companies
description: "Read and manage Synatra companies through the assistant REST API. Use when a user wants to list companies, inspect a company, create a company, update company details, or delete a company. Supports --env <workspace> to target a configured workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "🏢",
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

# Companies

Use the Synatra companies REST API through the shared assistant workspace config.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace.

## Helper Script

Run from the repository root:

```bash
skills/synatra-companies/scripts/synatra-companies.sh list
skills/synatra-companies/scripts/synatra-companies.sh --env dev list --stage-id STAGE-ID
skills/synatra-companies/scripts/synatra-companies.sh get <companyId>
skills/synatra-companies/scripts/synatra-companies.sh create --name "Acme Ltd" --domain acme.com --confirm yes
skills/synatra-companies/scripts/synatra-companies.sh upsert-by-external-id --source itglue --source-config-id pulse-import --external-id external_id:123 --name "Acme Ltd" --domain acme.com --confirm yes
skills/synatra-companies/scripts/synatra-companies.sh update <companyId> --industry "Manufacturing" --confirm yes
skills/synatra-companies/scripts/synatra-companies.sh delete <companyId> --confirm yes
```

## Commands

- `list`: List companies. Options: `--search`, `--owner-id`, `--team-id`, `--territory-id`, `--pipeline-id`, `--stage-id`, `--sort-by`, `--sort-order`, `--limit`, `--cursor`.
- `get <companyId>`: Fetch one company.
- `create`: Create a company. Requires `--name` and `--confirm yes`.
- `upsert-by-external-id`: Idempotently create/update a company by indexed external identifiers. Requires `--source`, `--source-config-id`, at least one `--external-id <keyType:value>`, `--name`, and `--confirm yes`.
- `update <companyId>`: Update company fields. Requires `--confirm yes`.
- `delete <companyId>`: Delete a company. Requires `--confirm yes`.

## Company IDs (`<companyId>`)

> **Use the `id` field from list/get responses for every endpoint that takes `<companyId>`. Do not pass HubSpot, Xero, Salesforce, or other upstream identifiers — Synatra only routes its own canonical UUID.**

Every company object the API returns exposes a single canonical identifier. Foreign-system IDs (HubSpot record IDs, Xero ContactIDs, mailing-list rows) may appear inside `metadata.integrations.*` for cross-system reference, but they are NOT valid `<companyId>` path segments.

| Field | Format | Use it for |
|---|---|---|
| `id` | UUID — `9f3e1c7a-1a4b-4c2e-9f01-b0c1d2e3f4a5` | ✅ **All Synatra endpoints.** This is what `<companyId>` means in every URL path. |
| `metadata.integrations.<source>.recordId` | Provider-side identifier | Direct provider API queries only. Do **not** pass to Synatra. |
| `domain` | Domain string | Filtering with `?search=<domain>` on the list endpoint. Not a routable ID. |

If you only have a domain or name, call `GET /api/v1/synatra/companies?search=<term>` and read the `id` from the matching record before calling get/update/delete.

## Write Fields

Create accepts:

- `--name` (required)
- `--domain`
- `--website`
- `--phone`
- `--email`
- `--industry`
- `--city`
- `--state`
- `--country`
- `--tag <value>` (repeatable to set multiple tags)

External-ID upsert accepts the create fields plus:

- `--source`
- `--source-config-id`
- `--external-id <keyType:value>` (repeatable; key types include `external_id`, `guid`, `code`, `email`, `domain`, `number`)
- `--metadata-json <json>`

Update accepts the same fields plus omits `--name` requirement; only the fields you pass are changed.

## Permissions

- `synatra:companies:read`
- `synatra:companies:write` (create / update / delete)
