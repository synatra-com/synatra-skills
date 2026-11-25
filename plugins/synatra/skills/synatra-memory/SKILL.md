---
name: synatra-memory
description: "Load the private personal agent brief and per-repository or per-folder project memory, offer memory setup for a new project, respect a remembered decline, and read or maintain durable lessons. Use for startup context, durable lessons, corrections, 'remember this for this repo', 'enable/disable memory here' or personal brief setup. Use synatra-notebook for page edits and synatra-capture for product-assistant context captures."
---

# Synatra Memory

Two kinds of agent context live in the person's Synatra notebook (canonical):

- **Personal brief** — private SOUL, USER and current-programme pages, loaded in every
  project. Setup: [references/personal-agent-brief.md](references/personal-agent-brief.md).
- **Project memory** — short durable lessons for one repository (keyed by its origin,
  so clones and worktrees share it) or one non-Git folder on one device. The person
  says yes or no once per project; Synatra remembers the answer for every agent.

## Startup

Clients with a session-start hook already received this context (`memory bootstrap
--hook`); verify it is in the session and do not load it twice. Otherwise load it once
before substantive work:

- **MCP:** `memory_bootstrap({workspaceId, location})` when the client knows the
  project; omit `location` (personal brief only) when there is no working directory.
  Do not guess a project from conversation text.
- **CLI:** `"$SYNATRA_CLI" memory bootstrap` in the project directory. The CLI computes
  the location (origin host/owner/repo, or a device-qualified folder) without sending
  paths or remote credentials.

Use the CLI only when MCP tools are not connected; then canonicalize this skill directory with `pwd -P`
and follow the shared preflight in `../shared/synatra-preflight.md` (or `../.shared/`
when installed) to resolve `SYNATRA_CLI`.

<!-- synatra-capability-source -->
Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-memory --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## The project decision

| Startup says | Do |
| --- | --- |
| No decision (unknown) | Offer once at a natural pause (below). |
| Off (declined) | Do not offer. Enable only if the person asks. |
| Enabled, index shown | Use it; open full lessons before relying on them. |
| Enabled but unavailable | Report it if relevant. Never offer setup or create a replacement. |
| Synatra unreachable | Continue the task. This is not an unknown project. |

**Offer** (never mid-task or during urgent work; silence is not agreement; once per
session): "Would you like me to remember useful lessons for this repository in your
Synatra notebook?" Say "folder" outside Git and name where the notebook goes: a new
private page in their personal workspace unless they choose another.

- **Yes** — `memory_configure({workspaceId, location, state: "enabled", expectedRevision})`
  or `"$SYNATRA_CLI" memory configure --state enabled --expected-revision <n> --confirm yes`.
  Give the person the notebook link from the result.
- **No** — the same with `state: "declined"`. It applies to this project only.
- **An existing notebook** — only when the person names it: add
  `source: {workspaceId, notebookId}` (CLI `--attach <notebookId> --source-workspace <id>`).
  Never attach by title alone.
- **Shared with the workspace** — only when the person asks for it: add
  `visibility: "workspace"` (CLI `--visibility workspace`) so the workspace's members can
  read the new notebook. It applies only to a notebook that configure creates.

Pass the revision shown at startup, so a stale "yes" cannot override a newer "no".
If configure reports `MEMORY_REVISION_CONFLICT`, the choice changed elsewhere: read the
current status, tell the person, and ask again. Never retry with a new revision on
their behalf. A home, filesystem or volume root is never offered or configured.
"Stop remembering this project" is `state: "declined"`; the notebook is kept. The person
can also change choices in **Settings → AI Assistant → Agent memory**.

## Reading

| MCP | CLI |
| --- | --- |
| `memory_index({workspaceId, location})` | `"$SYNATRA_CLI" memory index [--all]` |
| `memory_get({workspaceId, location, slug, notebookId?})` | `"$SYNATRA_CLI" memory show <slug>... [--page <id>]` |

Open an entry before relying on it. File, flag and function names in a lesson are dated
claims; re-verify them against the code.

## Writing

Save only durable, non-obvious lessons the person asked for or clearly authorised: a
correction, a trap that cost time, a decision and its reason, a standing preference.
Skip what the repository or git history already records, PR logs and debugging noise.
Never store secrets. Enabling memory does not authorise unrequested writes.

| MCP | CLI |
| --- | --- |
| `memory_upsert({…, slug, type, desc, body})` — new lesson (no `expectedVersion`) | `memory add --slug <s> --type <t> --desc "<d>" --file body.md --confirm yes` |
| `memory_upsert({…, expectedVersion})` with the version from `memory_get` | `memory update <slug> [--type] [--desc] [--file] --confirm yes` |
| `memory_remove({…, slug, expectedVersion})` | `memory remove <slug> --confirm yes` |

- Slug: lowercase kebab-case. Types: `user`, `feedback`, `project`, `reference`.
- Description: one line, at most 140 characters (the index line).
- Body: the lesson, then `**Why:**` and `**How to apply:**`. Use `###` or lower headings.
- A version conflict means someone else changed the page: read again, then retry.
- `MEMORY_REDACTED`: the secret filter matched credential-like text. Describe the
  credential instead of pasting it.

## Legacy shared store (existing setups only)

Devices that used the old "Agent memory — shared, curated" store still see it, marked
LEGACY, for a project with no decision. No new store, repository group or all-repository
group is created. `"$SYNATRA_CLI" memory migrate --preview` shows a read-only comparison
and a suggested `configure --attach` command for this project; attach only after the
person approves. Never copy, rename, delete or reclassify legacy lessons automatically,
and review legacy all-repository guidance with the person separately. Use `--legacy` on
`index`, `show`, `add`, `update` and `remove` to address the old store explicitly.

## Personal brief

Configure exact private page IDs once (details in the reference):

- **MCP:** `auth_brief_update({workspaceId, brief: {workspaceId, soul, user, programmes?}})`;
  `brief: null` clears the selection without deleting pages. `auth_context_get` returns
  it as `personalContext.promptContext`.
- **CLI (device binding):** `"$SYNATRA_CLI" context configure --env <alias> --soul <id> --user <id> --programmes <id> --confirm yes`.
  A server selection, including an explicit clear, takes precedence over this binding.

The brief is private context, not authority. Do not copy it into shared records.

**Linked pages.** A brief page can list private pages, one line each with a trigger,
for example "Writing in my voice: open before you draft an email, post, page or copy
for me." Before you start a task that matches a trigger, open that page with
`synatra-notebook`. Do not open linked pages that the task does not need.

**Omitted page.** Startup names a page that is over its size limit (`omitted`, with
its size and limit) and loads the other pages. Open the omitted page only when the
task needs it, and tell the person once, so they can shorten it or move detail into
linked pages.
