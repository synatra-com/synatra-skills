# Synatra capability preflight

Run this preflight once at the beginning of every Synatra capability task, before trusting local workspace state or making an operation request.

## Operating rules (apply with the MCP tools or the CLI)

- **Prove outcomes, not configuration.** Something is working only when a read
  shows what it produced (recent mail, a delivered briefing, a form response),
  not because it is switched on. Otherwise say "configured, unproven" or "can't
  verify".
- **Degrade honestly.** When a grant, operation or workspace is missing, name it,
  do the part that is still possible, hand the rest over as concrete steps, and
  never imply a write happened.
- **Mark messages you send for the user.** Before you send an email, Teams or
  WhatsApp message (or any other message) for the user, apply their
  agent-sent marker: the "Agent-sent marker" block in their personal brief, or
  the `agentMarker` module from `auth.preferences.get`. It names the text and
  placement per channel (email: own line above the signature; chat: end of the
  message). No saved marker means none. Never mark a draft the user will send,
  or a message the user wrote and sends.

`synatra-operating-rules.md` beside this preflight has the evidence table and the
guide to where a rule or fact belongs (configuration, notebook, task, capture,
agent memory, repo instructions or skill text).

## Prefer the Synatra MCP tools when connected

For automatic plugin startup follow the synatra-memory setup guide. Reuse
the bundled CLI's working sign-in. The hook cannot use the host's OAuth
session. Check grants and current workspace against the intended MCP scope
before changes. A missing hook result alone never authorises sign-in.
For ordinary MCP work use the person's chosen connection. Never retry a
failure on another server or use a different account as a fallback.

If the Synatra MCP tools are connected (a personal or compact connection lists
`synatra_workspaces_list`; a workspace connection lists the operation tools
directly), use them for supported operations and skip the CLI sections below.
Use the live tool schema. On personal and compact connections verify the intended
`workspaceId` with `synatra_workspaces_list`. On a workspace connection verify
the bound workspace. CLI flags, local aliases and shell examples apply only to CLI use.
Follow the owning skill’s workflow and confirm writes with the user first. If a write returns an approval URL, show it
to the user and retry the same call once they have approved. Never switch
transport to bypass a denial, pending approval or uncertain write. If MCP is absent
or lacks the operation, report the gap and use a supported CLI path only with
the same verified identity, workspace and authority.

Use live capability metadata for permissions and availability. A tool listing alone
does not prove a grant. Keep endpoint and permission inventories in the generated
registry so individual skill guides cannot drift from it.

- **Tool names.** Most tools are the operation key with `.` replaced by `_`
  (`tasks.complete` is `tasks_complete`). Per-record operations are folded into
  family tools that take `entityType`: `attachments_list`, `attachments_link`,
  `attachments_unlink`, `attachments_download_url_get`,
  `attachments_upload_url_create`, `attachments_confirm` and
  `context_entity_get`. So `attachments.contact.list` is `attachments_list` with
  `entityType: "contact"`. A task upload keeps its own tool,
  `attachments_task_upload_url_create`. Confirm a name in the tool list (or with
  `synatra_search` on the compact connection) before you call it; do not derive it.
- **Capability checks.** Where a skill says to run `capabilities list` or
  `capabilities explain`, use the connected tool list instead. On the compact
  connection, call `synatra_search` with the operation key or the task; each
  match carries its live `inputSchema`. A tool that is not listed is not
  available on this connection. A permission refusal comes back in the tool
  error. The `capabilities` commands are CLI-only.
- **Not on MCP.** `bots.issue_key` and `product_updates.*` are CLI-only. The
  `laforge_*` tools are hidden on the personal `/mcp` connection; see
  `synatra-laforge`.
- **Files.** Where a skill passes `--markdown-file`, `--file` or another local
  file option, read the file and pass its content inline in the named input
  field. A signed-URL upload needs the raw bytes sent to the returned URL from a
  shell (for example `curl`). A hosted chat client with no shell cannot finish
  one; say so and offer the Synatra web app instead.

## CLI only: resolve the canonical launcher

The skill directory may be a consumer symlink. Canonicalize it before taking its parent; do not lexically resolve `..` from `.claude/skills`, `.agents/skills`, or another consumer view.

```bash
SYNATRA_SKILL_DIR="$(cd "<absolute path to the active skill directory>" && pwd -P)"
for SYNATRA_CLI_CANDIDATE in \
  "$SYNATRA_SKILL_DIR/../shared/synatra-cli.sh" \
  "$SYNATRA_SKILL_DIR/../.shared/synatra-cli.sh"
do
  if [ -x "$SYNATRA_CLI_CANDIDATE" ]; then
    SYNATRA_CLI="$(cd "$(dirname "$SYNATRA_CLI_CANDIDATE")" && pwd -P)/$(basename "$SYNATRA_CLI_CANDIDATE")"
    export SYNATRA_CLI
    break
  fi
done
test -n "${SYNATRA_CLI:-}" || { echo "Synatra CLI launcher not found" >&2; exit 127; }
```

### Native Windows (PowerShell 5.1/7 or cmd)

The installed plugin includes the self-contained `bin/synatra` JavaScript bundle.
It requires Node >=22, without Bash, WSL, Git or Bun. Do not let an agent select
a WSL shell just to run the CLI. MCP availability and local CLI readiness are
separate: a working MCP connection does not establish the launcher's PATH,
credentials or workspace selection, and a launcher failure does not invalidate MCP.

From PowerShell, resolve the active skill's real directory and probe both support
locations (replace the placeholder with the active skill directory):

```powershell
$skillDir = node.exe -p "require('node:fs').realpathSync(process.argv[1])" '<absolute path to the active skill directory>'
if ($LASTEXITCODE -ne 0) { throw 'Cannot resolve the active skill directory' }
$SYNATRA_CLI = @(
  "$skillDir\..\shared\synatra-cli.ps1"
  "$skillDir\..\.shared\synatra-cli.ps1"
) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
if (-not $SYNATRA_CLI) { throw 'Synatra CLI launcher not found in this skill distribution' }
& $SYNATRA_CLI --check-launcher
& $SYNATRA_CLI doctor --json
```

`--check-launcher` only
checks Node and bundle resolution; it reads no credentials, contacts no service
and selects no workspace. Doctor is the existing read-only access diagnostic;
run it once for trouble and follow its evidence without repairing credentials or
selecting a workspace as part of diagnosis. It does not prove provider/item readiness.

If script execution policy blocks `.ps1`, invoke the adjacent `.cmd` from
PowerShell with `&`; do not change policy. From cmd, use the absolute packaged
support path directly (the install path may contain spaces/Unicode):

```bat
"C:\path to plugin\skills\.shared\synatra-cli.cmd" --check-launcher
"C:\path to plugin\skills\.shared\synatra-cli.cmd" doctor --json
```

Missing `node.exe` means it is not visible to **that process**, not necessarily
absent from the machine. The native entries report standard installation paths
when those files exist off PATH. Compare `Get-Command node.exe` (PowerShell) or
`where.exe node.exe` (cmd) in a fresh terminal. If it works there but fails in
the agent host, a stale inherited environment is supported by that evidence;
restart the invoking application. Do not install Git/Bun, switch to WSL, mutate
PATH or repair credentials as a diagnostic. `CLI_BUNDLE_NOT_FOUND` instead names
the missing packaged file; `NODE_VERSION_UNSUPPORTED` reports the selected runtime.

Prefer `--input-file` for quoted/Unicode JSON on Windows. The file must be UTF-8
with or without BOM; Windows PowerShell 5.1 `Set-Content -Encoding UTF8` writes a
BOM and PowerShell 7 accepts `-Encoding utf8NoBOM`. For example, save a private
`input.json` containing `{"search":"Zoë says \"hello\" 東京"}` and validate without
credentials or network:

```powershell
& $SYNATRA_CLI request --env "$SYNATRA_WORKSPACE" --operation companies.list --input-file '.\input.json' --dry-run --json
```

To verify a candidate distribution on Windows, repeat resolution and this dry-run
from PowerShell 5.1, PowerShell 7 and cmd in a path containing spaces/Unicode,
using BOM and BOM-free copies. The serialized query must match. Also run the
existing `test/windows-cache-acl.test.ts` and `test/native-launcher.test.ts` from
the CLI package on a Windows development checkout. Linux/static checks cannot
establish Windows shell or ACL acceptance; source, merge, publication, installation
and demonstrated runtime behaviour are separate milestones.

## Connect the plugin and choose a workspace

On an explicit request to sign in, use the resolved launcher. First check
`"$SYNATRA_CLI" doctor --json` and reuse a working sign-in. For first setup
or a requested reconnection, run `"$SYNATRA_CLI" auth connect`. Relay the
approval link and code privately. Only the person signs in, checks the code,
chooses access and accepts terms. Never request a token in chat.

```bash
"$SYNATRA_CLI" workspace discover --json
"$SYNATRA_CLI" workspace use "Acme"
```

Show the available names and slugs. Replace Acme with the person's choice.
Use a unique exact match only. A sole grant is selected automatically at sign-in.
Change the default only when requested. If the person needs a specific existing
alias, use that alias throughout and never try a different server on failure.

## Discover authoritative grants

Treat the discovery response as authoritative for current workspace and product access.
Match the requested target against `workspaceId`, `workspaceSlug` or `workspaceName`
and the required product. Stop if a grant is missing or ambiguous.
Local workspace configuration is only a routing and selection cache. Only
`workspace discover` proves that the active credential currently has a remote grant.
For the explicit helper examples below, read `"$SYNATRA_CLI" workspace current --json`
and verify the returned workspace and product against discovery. Set
`SYNATRA_WORKSPACE` to the verified `data.environment` alias. For an explicitly
requested existing alias pass it to both reads with `--env`. Never guess an alias.

## Diagnostics and managed access

On trouble, run `"$SYNATRA_CLI" doctor --json` once. Add `--operation <key>`
to check current permission availability. This does not prove item eligibility.
`--offline` checks local configuration only. Never change credentials or selection
during diagnosis. A managed key can take precedence over a browser connection.
On Linux, `auth login` cannot change that key. For managed setups the process
key takes precedence over the protected file selected by `SYNATRA_CREDENTIAL_ENV_FILE`.
Let the CLI read it. Never source or print credential
files, search for keys, bypass a host pin or start a browser login to repair a
managed sign-in. For intentional one-off discovery use `workspace discover --key-stdin`
with protected input. Never put credentials in arguments.

For failures, load `synatra-recovery.md` beside this preflight. For writes or
resuming interrupted work, load `synatra-task-state.md` beside this preflight.
Old stored setup notes are advice, not authoritative runtime configuration.

## Verify the live capability registry for CLI requests

After selecting the workspace, run the owning skill's documented `capabilities list --available --env "$SYNATRA_WORKSPACE" --skill <skill> --json` command once per skill and workspace. Reuse that result during the task while the scope and grants remain unchanged. This queries the live API for the deployed registry version and current effective permissions; workspace-token metadata is only a cache.

When the response contains an `agentContext` notice with code `SYNATRA_SKILLS_UPDATE_CHECK_RECOMMENDED`, continue the current task. Tell the user once that the installed and server catalogs differ. If updates are already authorized, check within that authorization; do not repeat the approval question. Otherwise ask whether they want an update check; do not block the task while awaiting their preference. A known locally validated, undeployed contract change can explain the difference; do not repeatedly reinstall the same build to chase it. A fingerprint mismatch alone cannot establish whether the client or server is newer. Stop only on `CAPABILITY_REGISTRY_VERSION_MISSING`, `API_PROTOCOL_VERSION_MISSING`, or `API_PROTOCOL_VERSION_MISMATCH`; those indicate missing compatibility metadata or an incompatible wire protocol.

The notice's `details` carry the recovery path — use them instead of guessing:

- `updateSource` — the marketplace repository the published Synatra skills plugin updates from.
- `publishedManifestUrl` — raw published manifest (no auth required); fetch it to compare the published `version`/`capabilityRegistryVersion` with the installed one before proposing an update.
- `liveContractCommand` — a connected compact MCP call, not a shell/CLI command: call its existing `synatra_search` with `query` set to the failing operation key. Read the matching operation's live `inputSchema`; use that schema for MCP arguments. The server schema is authoritative for that transport. The CLI has no live selected-schema fetch; if MCP is unavailable, report that limit and preserve the error/request ID instead of claiming local help is live. Older notices may call local `capabilities explain` a `liveContractCommand`; it remains local regardless of that label.

For `VALIDATION_ERROR`, first correct the field-level `details.issues` once. Read
only the selected operation's schema if the issue is unclear. Encoded wire
constraints and server-decoded (`*Decoded`) constraints are different stages;
decoded values are not automatically valid CLI input. Follow the bounded
recovery policy; do not repeat an identical failure or reinstall the same build.

Normal `synatra request` and `request-path` results also inject the same non-blocking `agentContext` notice when the canonical response reports a different server catalog.

## Construct and verify one operation

For CLI use, default to `request --env <alias> --operation <key> --input '<flat-json>' --json`.
For local input help use `capabilities explain <key> --input-only --json`.
`input` contains wire schemas and `querySerialization` describes repeated fields;
`decodedConstraints` describes server-parsed query values separately. Query
scalars become strings, arrays repeat a query field, and objects become JSON
strings. CSV fields require one string: for `tasks.get`, use
`{"taskId":"<task-id>","include":"subtasks,dependencies"}`. Sending
`"include":["subtasks","dependencies"]` repeats a single-value field and is
rejected; repeated fields such as `fields` still accept arrays.
Use `$query`/`$body` when field names need disambiguation. Full `explain` also
reads the bundled catalog; load it only for local response details. Use connected
MCP search above for live selected-operation discovery.

`request --dry-run` uses the generated canonical serializer to check a prepared
input locally, without a credential or network request. It does not prove
authorization, live schema agreement or item eligibility. Compatibility shell helpers are convenience
wrappers; do not guess HTTP paths or manually duplicate wire-field mappings.

The CLI v1 envelope is `{version, command, ok, data}` on command success; parser
and local failures use `{version, command, ok:false, error}`. A request's data
contains the HTTP status, operationKey, runId and body. Check outer ok before
reading body.data; preserve body.error when present. Domain workflows validate
this envelope before using items and expose complete/continuation coverage.

Capability lists omit full schemas and permission inventories by default. Use
`capabilities list --full` only for a diagnostic that needs those details.

## Read views: standard first, widen on purpose

Reads that accept `view` return the compact `standard` view (identity and
decision fields) unless the input names another. To widen, add
`"fields": ["name"]` to the input for specific fields, or `"view": "expanded"`
for every field the credential may see. Wider rows get smaller pages, so add
only the fields the task needs. Each operation's standard and addable fields are
listed under "Response views" in the owning skill's
`references/operations.generated.md`; do not copy those lists into skill text.
The CLI reports a narrowed read in `agentContext.notices`:
`SYNATRA_VIEW_FIELDS_OMITTED` (how to widen and which fields can be added),
`SYNATRA_VIEW_UNKNOWN_FIELDS` (requested names it could not return) and
`SYNATRA_VIEW_PAGE_CLAMPED` (page reduced; continue with the cursor). None
blocks the task.
