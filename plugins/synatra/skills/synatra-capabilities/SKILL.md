---
name: synatra-capabilities
description: "Inspect which Synatra skill or API/MCP operation owns an action, what operations exist, and what permissions or credential grants are required. Use for skill-ownership questions, capability discovery, missing MCP tools, or permission errors."
---

# Synatra Capabilities

Use the generated capability registry for factual availability and permission answers. Do not infer capability support from skill prose or from a permission name alone.

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-capabilities --json` before treating this skill's owned operations as factual.

Read [references/operations.generated.md](references/operations.generated.md) when selecting one of those operations or constructing a canonical CLI request command.

## Inspect capabilities

List the local canonical registry without making a network request:

```bash
"$SYNATRA_CLI" capabilities list --json
"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-email --json
"$SYNATRA_CLI" capabilities list --permission synatra:email:write --json
"$SYNATRA_CLI" capabilities list --status live --json
"$SYNATRA_CLI" capabilities explain tasks.complete --json
```

Intersect the registry with the effective permissions returned by a configured workspace:

```bash
"$SYNATRA_CLI" capabilities list --available --env spider --json
```

`--available` is a read-only preflight. It does not bypass assistant approval: a listed write may still require a human action grant when executed.

## Interpret the registry

Keep these axes separate:

- `requiredPermission`: whether the authenticated actor may attempt the operation.
- `permissionPolicy`: whether personal, scoped-assistant, or legacy API-key credentials can receive that permission.
- `defaultPolicy`: whether an authorized assistant action requires a human grant.
- `availability`: whether the public HTTP and CLI transports are live, preview, or unavailable.
- `agent`: the primary owning skill, or an explicit unassigned reason.

Treat `preview` as incomplete and `unavailable` as non-executable even when an operation key is registered. Switch to the owning skill only after confirming the requested operation is live.

## Diagnose access

1. Run `capabilities explain` for the requested operation.
2. Check transport availability before checking credentials.
3. Run `capabilities list --available` for the target workspace.
4. If the operation is live but absent, report its required permission and credential grant policy.
5. If it is present but is a write, hand off to the owning skill and preserve its confirmation and approval workflow.

Never suggest the deprecated `synatra:api:read` or `synatra:api:write` scopes. Use the operation's resource-specific permission.

## MCP tools

Almost every live HTTP operation in the registry is also an MCP tool on the Synatra MCP endpoint (personal OAuth connection `POST /mcp`, which adds a required `workspaceId` input from `synatra_workspaces_list`, or `POST /mcp/workspaces/<workspaceId>[/<owning-skill>]`). When those tools are connected, prefer them over the CLI, as the shared preflight says. Most tool names are the operation key with `.` replaced by `_` (`tasks.complete` → `tasks_complete`), the group is the owning skill, and the input is the same flat object `request --input` takes. Confirm a tool name in the tool list or with `synatra_search` rather than deriving it. Tool annotations mirror `actionType`; the required permission and approval policy travel in `_meta`. Availability, permissions, and approval semantics come from this registry, never from the tool list alone. The exceptions:

- Operations that differ only by record type are one family tool with an `entityType` input: `attachments_list`, `attachments_link`, `attachments_unlink`, `attachments_download_url_get`, `attachments_upload_url_create`, `attachments_confirm` and `context_entity_get`. `attachments.contact.list` is `attachments_list` with `entityType: "contact"`. A task upload keeps its own tool, `attachments_task_upload_url_create` (it takes an optional `requestId` retry key); task confirm uses `attachments_confirm`.
- Only `bots.issue_key` (it returns a secret) and the platform-admin `product_updates.*` are CLI-only. Signed-URL uploads are listed: record attachments, `brand_kits_logo_upload_url_create`, `cms_assets_uploadUrl`, `cms_themes_packageUploadUrl`, `emails_uploads_create`, media and video review uploads. The agent sends the bytes to the returned URL from a shell, then calls the confirm tool where there is one; the owning skill gives the steps.
- Operations whose permission must be named on a credential (`laforge.*`) are hidden on the personal `/mcp` and compact connections, because a personal sign-in never carries those permissions. Use a workspace connection backed by a scoped assistant credential that an operator granted them, or the CLI with such a credential.

There is no `capabilities` operation on MCP. `capabilities list` and `capabilities explain` are CLI-only. Over MCP, the connected tool list is the capability list: a tool that is absent is not available on that connection. On the compact connection (`/mcp/compact`), call `synatra_search` with the operation key or the task; each match carries its live `inputSchema` and says whether to run it with `synatra_read` or `synatra_write`. A permission refusal comes back in the tool error, so report the missing permission it names.

When an MCP tool call returns `input_required` with an approval link, show that link to the user, wait for them to approve in Synatra, then retry the same call unchanged. Never route around a pending approval through the CLI or another tool.

## Full generated reference

Read [references/capabilities.generated.md](references/capabilities.generated.md) only when a complete cross-domain inventory, permission matrix, coverage report, or explicit gap list is required. Prefer the filtered CLI commands for ordinary requests.

The generated Markdown is large. When inspecting it directly, search an exact operation key, owner skill, or permission first, for example `rg -n 'tasks\.complete|synatra:tasks:write' references/capabilities.generated.md`, and read only the matching section.

Read [references/swagger.json](references/swagger.json) when a tool needs the generated OpenAPI 3.1 HTTP contract. Shared method/path endpoints preserve their logical permission variants in `x-synatra-operation-variants`. Treat generic request or response schemas as placeholders and use the owning skill for endpoint-specific payload guidance.
