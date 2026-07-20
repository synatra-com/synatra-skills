---
name: synatra-deals
description: "Read and manage Synatra CRM deals through synatra-cli. Use when a user wants to find or inspect deals, create an opportunity, change deal details or pipeline placement, or delete a deal."
---

# Synatra Deals

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-deals --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## Workflow

1. Select the intended workspace explicitly and set `SYNATRA_WORKSPACE` to its configured name. Never rely on a default workspace.
2. Inspect the canonical capabilities and use only operations whose CLI availability is `live`.
3. Resolve canonical Synatra IDs with a list operation before reading or changing a specific deal.
4. For a write, show the exact proposed change and obtain user approval before adding `--confirm yes`. Preserve any assistant approval challenge returned by the API.
5. Report the affected deal ID and the server result. Do not claim success from a request that returned `ok: false`.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Place path parameters at the top level; GET fields become query parameters and non-GET fields become the JSON body.

```bash
"$SYNATRA_CLI" request --operation deals.list --env "$SYNATRA_WORKSPACE" --input '{"search":"Acme","limit":20}' --json
"$SYNATRA_CLI" request --operation deals.get --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID"}' --json
"$SYNATRA_CLI" request --operation deals.create --env "$SYNATRA_WORKSPACE" --input '{"title":"Renewal","companyId":"COMPANY-ID"}' --confirm yes --json
```

Use canonical Synatra `dealId`, `companyId`, `contactId`, lifecycle pipeline, and lifecycle stage IDs rather than provider-side identifiers. For money or dates, preserve the user's intended currency and date value; do not invent either.
