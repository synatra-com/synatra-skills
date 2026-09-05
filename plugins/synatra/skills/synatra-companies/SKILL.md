---
name: synatra-companies
description: "Find, inspect, create, update, and delete Synatra company records through the canonical CLI capability layer. Use for organisations and account records; resolve whether the user means a company rather than a person, lead, or free-text employer before writing."
---

# Synatra Companies

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-companies --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use companies only through `synatra-cli`. Do not construct raw HTTP requests or maintain a second field or operation inventory.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Confirm the entity type. A company is an organisation record; do not silently turn a contact's employer text, lead, or workspace team into a company.
3. Resolve with the strongest supplied identifier, preferring an exact website/domain or other unique business identifier over name alone. Use company name plus location or related people when needed. Obtain the canonical `companyId`; if multiple records match, present distinguishing fields and stop before writing.
4. Before create, search for an existing company by domain and exact name to prevent duplicates. Before update or delete, get the complete current record.
5. Build the smallest payload. Show the workspace, company, exact fields changing, and before/after values; for delete, state that the company record is being deleted rather than merely unlinked from contacts or deals. Obtain explicit approval.
6. Execute the canonical operation, then re-read or search to verify the observed state. Treat `ok: false` or a conflicting record as a failed write.
7. Lead with the verified business result and changed fields. Include the domain or location when it distinguishes similarly named organisations; include canonical IDs only when useful.

Never merge similarly named organisations or replace a verified domain solely to resolve a duplicate without explicit direction. Provider-side identifiers are lookup context only unless the generated contract explicitly requests one.

## Canonical execution

```bash
"$SYNATRA_CLI" request --operation <generated-operation-key> --env "$SYNATRA_WORKSPACE" --input '<generated-input-json>' --json
```

Add `--confirm yes` only after approval. The bundled `scripts/synatra-companies.sh` is a compatibility launcher for the same CLI syntax; it has no separate company contract.
