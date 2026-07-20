---
name: synatra-leads
description: "Read and manage Synatra leads through the canonical CLI capability layer. Use when a user wants to list leads, inspect a lead, create a new lead, update lead details, or delete a lead. Supports explicit configured workspace selection via --env."
---

# Leads

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-leads --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use leads only through `synatra-cli`. Do not construct raw HTTP requests or
maintain a second list of operations, fields, errors, or permissions here.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target the exact configured workspace selected by the user.

## Canonical CLI workflow

Set `SYNATRA_WORKSPACE` to the selected workspace. Resolve operation support
with the capability command above, then take the operation key and complete
input shape from
[references/operations.generated.md](references/operations.generated.md).

The canonical execution form is:

```bash
"$SYNATRA_CLI" request --operation <generated-operation-key> --env "$SYNATRA_WORKSPACE" --input '<generated-input-json>' --json
```

Add `--confirm yes` only after explicit approval for a generated write or
delete operation. The bundled `scripts/synatra-leads.sh` is only a
compatibility launcher for this same CLI syntax; it has no lead-specific
verbs or field definitions.

## Lead IDs (`<leadId>`)

Use the canonical Synatra `id` returned by the generated lead list/get
operations wherever a generated input names `leadId`. Provider-side IDs are
lookup or integration inputs only when an exact generated operation
explicitly asks for them; never substitute one for a canonical `leadId`.

If only an email address or name is known, use the generated leads list
operation and take the matching canonical `id` before a subsequent get,
update, or delete.
