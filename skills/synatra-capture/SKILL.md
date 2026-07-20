---
name: synatra-capture
description: "Save and retrieve durable Synatra assistant context captures. Use when an agent learns a durable decision, correction, preference, implementation note, unresolved follow-up, or session summary that should be available to Codex, Claude Code, OpenClaw, and future MCP clients. Supports --env <workspace> to target a configured workspace."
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
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-capture --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use this skill to write durable learnings back into Synatra's shared context layer. Captures are tenant-scoped, deduplicated by normalized content, linkable to known entities, and queued for future graph enrichment.

This is the CirceAura/Synatra equivalent of an Open Brain-style capture protocol for Codex, Claude Code, OpenClaw, and future MCP clients. It is a behavioral protocol, not a hidden background hook.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace. The Codex MCP server is write-capable and must be registered with an explicit workspace; do not rely on the local default workspace for captures.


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

The helper intentionally omits `captureType` unless `--type` is supplied. This
prevents duplicate replays from downgrading an existing decision, preference, or
session summary into a generic thought.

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
and **this tool has no delete/supersede** — duplicates are permanent without a manual
Convex dashboard edit. If a create's result is unclear, run `list --type <t>` or
`get <captureId>` to confirm before re-sending. The helper now prints a parsed
`✓ capture <id> created (… deduped=…)` line to stderr precisely so success is not
mistaken for failure.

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

To feed a capture into a domain context pack, include metadata with:

- `domainKey`: the target context-pack domain, for example `codebase.circeaura.synatra.context-platform`
- `productKey`: product key such as `synatra`, `pulse`, or `platform`
- `subsystem`: focused area such as `context-platform`, `scheduler`, `crm`, or `context-graph`
- `memoryKind`: optional `implementation_note`, `review_finding`, `rejected_approach`, `unresolved_question`, or `session_summary`
- `sourceAgent`: `codex`, `claude-code`, `openclaw`, or the calling assistant
- `sourceRepo`: usually `circeaura`
- `sourceFiles`: compact array of high-signal repo paths
- `status`: `active` unless the capture is intentionally draft or superseded
- `supersedesCaptureId`: optional capture id when replacing older shared learning

The enrichment cron promotes domain-keyed captures into promoted Synatra memory records, where they become visible through the domain context-pack endpoint.

Codex can use the registered `synatra_context` MCP server when available. It exposes `capture_context`, `search_context_captures`, `list_context_captures`, `get_context_capture`, `get_entity_context`, and `get_domain_context_pack`. The server refuses to start without `--env <workspace>` unless `SYNATRA_CONTEXT_MCP_ALLOW_DEFAULT_WORKSPACE=1` is set for a deliberate local experiment.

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
