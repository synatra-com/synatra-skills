---
name: synatra-capture
description: "Remember a durable correction, decision, or shared assistant learning in Synatra. Use for context captures; use synatra-notebook for a user-facing saved document."
metadata:
  {
    "openclaw":
      {
        "emoji": "🧠",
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

# Synatra Capture Skill

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-capture --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Use this skill to write durable learnings back into Synatra's shared context layer. Captures are tenant-scoped, deduplicated by normalized content, linkable to known entities, and queued for future graph enrichment.

This is the CirceAura/Synatra equivalent of an Open Brain-style capture protocol for Codex, Claude Code, OpenClaw, and future MCP clients. It is a behavioral protocol, not a hidden background hook.

<!-- mcp:omit -->
## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

Use `--env <workspace>` to target a configured workspace. MCP clients reach the same operations through the Synatra MCP endpoint, which is bound to one workspace per URL; never capture into a default or guessed workspace.


## Helper Script

```bash
# Capture a decision
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --type decision --text "Use dedicated context capture tables for assistant memory."

# Capture a session summary from a file
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --type session_summary --file ./summary.md

# Link a capture to an entity
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --type correction --text "The primary contact prefers email." --entity-type contact --entity-id CONTACT-ID

# List and inspect captures
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" list --type decision --limit 20
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" get CAPTURE-ID

# Soft-delete a capture (e.g. to clear an accidental duplicate). Requires --confirm yes
# and a key holding the generated delete permission. This cannot be undone via this tool.
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" delete CAPTURE-ID --confirm yes
```

On MCP, `--text` and `--file` both become the `content` field of
`context_captures_create`: read the file and pass its text inline.

The helper intentionally omits `captureType` unless `--type` is supplied. This
prevents duplicate replays from downgrading an existing decision, preference, or
session summary into a generic thought.
<!-- /mcp:omit -->
<!-- mcp:only
## Calls

Never capture into a default or guessed workspace. A write needs approval. A delete is a soft delete, needs the delete permission and cannot be undone here. Set `captureType` when you know it: without it the capture is stored as a generic thought. Read a local file and pass its text as `content`.

```text
context_captures_create({"captureType":"decision","content":"Use dedicated context capture tables for assistant memory."})
context_captures_create({"captureType":"correction","content":"The primary contact prefers email.","links":[{"entityType":"contact","entityId":"CONTACT-ID"}]})
context_captures_list({"captureType":"decision","limit":20})
context_captures_get({"captureId":"CAPTURE-ID"})
context_captures_delete({"captureId":"CAPTURE-ID"})
```
-->

## Create Response & Idempotency (read before retrying)

A successful `create` returns the new capture nested under `data.capture`, plus
top-level flags. The id is at **`data.capture.captureId`** (and the equal `.id`),
**not** `data.id`:

```jsonc
{ "success": true,
  "data": {
    "capture": { "captureId": "…", "captureType": "…", "content": "…", "createdAt": 0 },
    "deduped": false,          // true → matched existing content, nothing new written
    "enrichmentQueued": true } }
```

**Never blind-retry a create because you "couldn't parse the response."** Dedup is
by normalized content, so any change in wording (even whitespace) creates a NEW row,
and changing content can create another row. The supported `delete` operation
soft-deletes a capture with the required permission and authorization; it does
not provide a general supersession operation. If a create's result is unclear, list the recent captures of
that type, or get the capture by id, to confirm before re-sending.

<!-- mcp:omit -->
The helper prints a parsed `✓ capture <id> created (… deduped=…)` line to stderr
so that success is not mistaken for failure.
<!-- /mcp:omit -->

## Capture Types

- `thought`
- `decision`
- `session_summary`
- `correction`
- `preference`
- `implementation_note`
- `review_finding`
- `rejected_approach`
- `unresolved_question`

## Auto-Capture Protocol

When a session produces durable value, capture only the highest-signal items:

- decisions made
- durable user or project preferences
- corrections to existing context
- unresolved follow-ups or ACT NOW items
- implementation notes likely to matter in future sessions
- one concise final session summary

Skip:

- secrets, credentials, or sensitive raw payloads
- raw transcripts or low-value conversation logs
- temporary debugging noise
- obvious duplicates
- facts that are already in canonical product records unless the capture adds interpretation

Each capture should be self-contained enough to be useful months later without reopening the original chat.

Before you add a capture, search recent captures on the same subject (`context.captures.list` with `search`). If one already says it, do not add another. A new capture does not retire an older one: nothing reads `metadata.supersedesCaptureId` yet. When a capture corrects an older one, say so in its text and name the older capture id.

To feed a capture into a domain context pack, include metadata with:

- `domainKey`: the target context-pack domain, for example `codebase.circeaura.synatra`
- `productKey`: product key such as `synatra`, `pulse`, or `platform`
- `subsystem`: focused area such as `context-platform`, `scheduler`, `crm`, or `context-graph`
- `memoryKind`: optional `implementation_note`, `review_finding`, `rejected_approach`, `unresolved_question`, or `session_summary`
- `sourceAgent`: `codex`, `claude-code`, `openclaw`, or the calling assistant
- `sourceRepo`: usually `circeaura`
- `sourceFiles`: compact array of high-signal repo paths
- `status`: `active` unless the capture is intentionally draft or superseded
- `supersedesCaptureId`: optional capture id when replacing older shared learning

The enrichment job cancels a capture whose `domainKey` has no active domain in that workspace, so the capture never reaches a context pack. Before you rely on a domain, read its pack (`context_pack.domain.get`). If the read returns `NOT_FOUND`, say that the capture is stored but will not be promoted.

The enrichment cron promotes domain-keyed captures into promoted Synatra memory records, where they become visible through the domain context-pack endpoint.

<!-- mcp:omit -->
MCP clients can use the Synatra MCP endpoint instead of the CLI. The `synatra-capture` group (`/mcp/workspaces/<workspaceId>/synatra-capture`, or `synatra mcp serve --env <workspace> --group synatra-capture` over stdio) exposes `context_captures_create`, `context_captures_list`, `context_captures_get`, and `context_captures_delete`; entity context and domain packs live in the `synatra-context` group. Tool inputs are the same flat objects as `--input`, and the same confirmation rule applies before any write.

## Session-Close Examples

Codex:

```bash
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --type session_summary --text "Implemented the context capture permission boundary tests and retrieval ordering. Follow-up: run the read-only audit before staging."
```

Claude Code:

```bash
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --type implementation_note --text "Context capture writes do not imply read access; duplicate writes from write-only keys return only captureId."
```

OpenClaw:

```bash
skills/synatra-capture/scripts/synatra-capture.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --type correction --text "Use context.captures.create for durable assistant memory, not content notes." --entity-type project --entity-id PROJECT-ID
```
<!-- /mcp:omit -->
<!-- mcp:only
Entity context and domain packs live in the `synatra-context` skill.

## Session-close example

```text
context_captures_create({"captureType":"session_summary","content":"Implemented the context capture permission boundary tests and retrieval ordering. Follow-up: run the read-only audit before staging."})
```
-->
