---
name: synatra-leads
description: "Find, inspect, create, update, and delete Synatra CRM leads through the canonical CLI capability layer. Use for prospective people or organisations that have not yet been established as the intended contact/company record; resolve entity type and duplicates before writing."
---

# Synatra Leads

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-leads --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use leads only through `synatra-cli`. Do not construct raw HTTP requests or maintain a second field or operation inventory.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Confirm the entity type. A lead is a prospective person or organisation; do not create one when the user intends an established contact/company or a workspace user.
3. Resolve with the strongest supplied identifier, preferring exact email or phone over name and company context. Use list to obtain the canonical `leadId`; if multiple records match, present distinguishing fields and stop before writing.
4. Before create, search existing leads and, when the user's wording makes conversion state ambiguous, check whether the person or organisation is already represented as a contact/company. Before update or delete, get the complete current lead.
5. Build the smallest payload. Show the workspace, lead, exact fields changing, and before/after values; for delete, state that the lead record is being deleted rather than converted or marked closed. Obtain explicit approval.
6. Execute the canonical operation, then re-read or search to verify the observed state. Treat `ok: false` or a conflicting record as a failed write.
7. Lead with the verified human result and changed fields. Use name, company, and relevant contact detail for clarity; include canonical IDs only when useful.

Never overwrite a strong identifier to force two plausible leads together. Provider-side IDs are lookup or integration inputs only when the generated contract explicitly requests them.

## Canonical execution

```bash
"$SYNATRA_CLI" request --operation <generated-operation-key> --env "$SYNATRA_WORKSPACE" --input '<generated-input-json>' --json
```

Add `--confirm yes` only after approval. The bundled `scripts/synatra-leads.sh` is a compatibility launcher for the same CLI syntax; it has no separate lead contract.
