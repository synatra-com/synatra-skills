# Set up Synatra memory

Use a private session with a client you trust. The client and model see the
supplied text. Keep secrets out of pages and personal accounts off shared agents.

## Agent-driven setup

**Default to automatic session-start hooks.** Set up one Synatra `SessionStart`
handler per supported client and keep the [portable instruction](#5-check-a-fresh-session)
once even on clients with hooks. It covers sessions that skip the hook. On
clients without hooks, use the instruction alone. A missing result in ordinary
work calls for that fallback. It gives no permission to change the installation.

### Inspect first

1. Identify the actual client, profile and host. Check installed **and enabled**
   plugins, marketplace, effective user, project and managed hooks, trust status
   and existing startup instructions. Count Synatra handlers across all scopes,
   including wrappers and the older `context bootstrap` alias. A plugin on disk
   does not prove its hook ran. If you cannot inspect a layer, report the gap
   and stop before adding a possible duplicate.
2. Resolve the packaged CLI using the shared Synatra preflight (Node.js 22+).
   Run `synatra doctor --json`, `synatra workspace discover --json` for live grants
   and `synatra workspace current --json` for local selection. Compare IDs and
   product. Check any hook-specific selection too. A local alias alone proves
   no grant. Never inspect credential files. If the bundle is absent, check
   again after installation. An MCP-only client needs no local login.
3. Confirm the intended **active connection workspace**. Compare it with the
   CLI and, when connected, the MCP selection and `synatra_workspaces_list`
   grants on the same account and server. A grant list alone selects nothing.
   Report mismatches by name privately and pause affected setup for the person's
   choice. Never silently change a default, account, grant or binding. The
   **personal brief source workspace** holds the private pages and can differ.
   For example, a brief in Personal can accompany WORKSPACE guidance from Acme.
   If the hook uses Sales and MCP targets Acme, discard Sales guidance. Do not
   switch the CLI to either Acme or Personal without explicit approval.
4. Reuse working authentication and handlers. If everything matches, make no
   changes. If disabled, untrusted or duplicated, explain what you found and
   agree which handler to keep before changing anything. Preserve other hooks,
   settings and instructions. Never grant trust on the person's behalf.

### Configure only missing pieces

Install the plugin below for Claude Code or Codex. Skip completed steps. The
person reviews any new or changed hook and completes browser approvals.

- **Claude Code** — the plugin's own hook runs `memory bootstrap --hook`. Do
  not add another hook.
- **Codex** — the plugin ships no hook, because Codex resets plugin hook trust
  on every plugin update. Add one user hook through the stable launcher
  `~/.synatra/bin/synatra`, which runs the newest installed plugin CLI.
  `synatra memory hook install --client codex` prints the plan. With the
  person's agreement, add `--confirm yes`. It skips an existing Synatra hook,
  including `context bootstrap`, and never grants trust. The person trusts it
  once in Codex `/hooks` (Settings → Hooks in the app) and starts a new
  session. The trust survives plugin updates. `synatra memory hook status`
  checks the launcher, the hook, its trust and duplicate plugin hooks.

**Native Antigravity** uses a different protocol. Check for an existing managed
adapter first. Warn that adding a native handler alongside it would load memory
twice. Keep the adapter alone unless its owner approves a replacement.
`synatra memory hook install --client antigravity` plans the same stable
launcher and merges this one named entry into `~/.gemini/config/hooks.json`
only if no Synatra handler exists. Use `--hooks-file <path>` for another
customization root and `--confirm yes` after agreement. Then check that
`~/.synatra/bin/synatra memory bootstrap --help` lists `--antigravity`. If
missing, resolve an approved update first. Never pin a versioned plugin
cache path. Other entries stay intact.

```json
{
  "synatra-memory": {
    "SessionStart": [
      {
        "type": "command",
        "command": "\"/home/alex/.synatra/bin/synatra\" memory bootstrap --antigravity",
        "timeout": 45
      }
    ]
  }
}
```

Antigravity passes `workspacePaths` on stdin and receives `injectSteps`. One
absolute path or file URI identifies the root. With zero, multiple or invalid roots,
omit location and keep personal and workspace context only. Never use the
process directory or pick the first root.

Add the portable instruction once in the appropriate private instructions if
authorised and missing. Reuse equivalent wording. Keep existing page selections
and folder decisions. Offer drafts only when requested and confirm the text,
destination and exact page before saving or binding. Verify in step 5.

## 1. Connect your assistant

Open **Settings → Personal → Aria → Connect** and choose the tile for your
app. Older versions use **Aria → Clients & channels** (then **Connect another
AI app**), or **Profile → Aria → Connect clients** and **Agent memory**.
During sign-in, grant only the workspaces you need, including
the source of your private pages. Choose the active workspace separately.
The local hook cannot use the app's private MCP login.

For Codex or Claude Code, copy the plugin setup prompt from step 4 or ask your agent:

> Set up Synatra memory for “Acme” using the synatra-memory setup guide.
> Check my current setup first. Reuse my sign-in and one startup hook.
> Keep the portable fallback. Tell me about any CLI or MCP workspace mismatch
> and ask before reconnecting or changing defaults, bindings or trust.

**Codex** — for a missing marketplace and plugin

```sh
codex plugin marketplace add https://git.circeaura.com/synatra/synatra-skills.git
codex plugin add synatra@synatra
```

Then add the startup hook with `synatra memory hook install --client codex`
as described above, and trust it once in `/hooks` yourself.

**Claude Code** — for a missing marketplace and plugin

```sh
claude plugin marketplace add https://git.circeaura.com/synatra/synatra-skills.git
claude plugin install synatra@synatra
```

**Local sign-in** — only for an approved first connection or explicit reconnect.
Run `synatra auth connect` (add `--no-open` remotely). Show the link and code
privately and wait for the person to verify and approve in their browser.
Never request a token in chat or try to override a managed credential.

Repeat discovery and check the current selection after sign-in. A sole grant
can be selected automatically. For several grants or a change of default,
get explicit approval for a unique name or slug before running a command like
`synatra workspace use "Acme"`. Verify the result against discovery and MCP.
Leave ambiguous matches unchanged. This default affects other local sessions.

## 2. Choose what follows you

1. In **Notebook**, create or reuse two private text pages you own in the same
   workspace. In **SOUL** write how to work with you, for example “Write friendly
   emails and ask at most two questions.” In **USER** add relevant background.
   Each has a 4,000 character limit.
2. Optionally add **Current programmes** (6,000 characters). Give each link a
   reason to open it, such as “Read the launch checklist before preparing a launch.”
   Startup doesn't follow links.
3. Return to **Settings → Personal → Aria → Memory → Personal brief**.
   Select the workspace, search by title for each role, then choose **Save**.
   Names are suggestions. Only your selected pages count. Use **Aria → Preferences**
   for existing writing, email, scheduling and notebook preferences.
4. To change pages, pick replacements and save. **Clear brief** keeps the pages
   and overrides older device selections. Each client reads the saved choice
   through your personal connection.

## 3. Add team guidance if useful

A workspace administrator can create a short **WORKSPACE** page in the team's
Notebook. Set the page itself to workspace visibility with inheritance off.
Keep it to 2,000 characters including Markdown. For example, “Ask before
committing to dates. Draft for review before sending.”

In the team’s **Settings → Aria → Team guidance**, pick the page and
**Save**. Members can see the selection. An administrator can replace it or
choose **Clear team guidance**. Use a standalone workspace page outside a
project. While selected, members with notebook read access can read it. Only
current workspace administrators with edit access can change the text, even
if someone else owns the page. Clear the selection before changing sharing.
Clearing or replacing the page restores its usual notebook permissions.
The guidance applies only when that team is the active
connection workspace. Choosing a team in settings does not switch your agent.
When switching, refresh memory for the new workspace. For isolation start a
fresh conversation since previous messages remain in the client's history.

Guidance cannot enforce a draft-only policy. Synatra checks connection grants,
permissions, notebook access and write policy separately. Sending needs mailbox
access, email write permission and the applicable grant. A standing grant can
already allow sending. Review **Aria → Policies** if you need approval controls.
Nothing here changes sending defaults or authorises an action.

## 4. Link a folder or repository

Start a private session in the folder. When asked, say yes for a new private
lesson notebook, name an existing page and confirm the match, or say no.
For example, “Link this folder to the Acme Ltd client page in Sales. Show me
the matching page before you save.” No Synatra Project is required. A decline
is remembered. Silence leaves the choice open.

To join a teammate's project, ask “List matching projects in Sales before you
link this folder.” Confirm which project to use. A Synatra Project has a built-in memory
marker, so you don't need a tag. Choosing a project reuses its memory page or
creates one if missing. A teammate needs both project and page access. Writing
lessons also needs notebook write and edit rights. If you only want to attach
an existing page, ask the agent to search Notebook, show the matches and use
the exact page you choose. Your folder choice stays yours.

In **Memory → Context memory**, **Choose notebook…** links a remembered
location to a page you pick and turns memory on. **Turn off** retains the page.
Use **Turn on** to reuse it. Git clones and worktrees share an origin. Other
folders are specific to this device. A moved folder may need a new choice.
An ordinary notebook supplies its title, link and up to 800 characters from
the start. Open it for detail. Use a dedicated lesson notebook to store lessons.
The index lists summaries. Open a lesson before relying on it. No automatic
imports, page moves or edits occur at startup.

### Give a context its own entry page

Choose a Notebook entry page. Start with a short overview and essential
guidance, followed by a directory.
Teammates with access can link the same entry.

Ask the plugin “Show me the client starter for Context memory. Don't save
anything yet.” Choose **software project**, **client**, **business initiative**
or **blank**. The plugin can print these with `synatra memory template` followed
by `software-project`, `client`, `business-initiative` or `blank`. Leave off
the name for a blank page. Replace the bracketed prompts, set each
`replace-with-link` target to a real page or repository document, and remove
unused suggestions before saving. The templates never create subpages.

For example, title a page **Acme**. In its body make **Context memory** the
first level-one heading. Use level-two headings as shown below. Under **When
to read**, make each title a link using the Notebook editor and **Copy link**
from the corresponding page. The addresses below are examples.

```md
# Context memory

## Overview

Acme is planning a website launch. Alex coordinates the work.

## Essential guidance

Draft for review. Check dates with Alex before making commitments.

## When to read

- [Decisions](/workspace/team/notebook/decisions) — Before revisiting the launch date
- [Lessons learnt](/workspace/team/notebook/lessons) — Before planning a handover
```

Keep only the links you need. Decisions and Lessons learnt are optional.
Existing pages in the same workspace work too. Each reader needs access to the
entry and any linked page they open. Keep private material off shared entries.
For a software repository you can also link to existing documentation, for
example `- [Release checks](docs/release.md) — Before preparing a release`.
For a folder without Git, use Notebook links throughout.

Save your page in Notebook. Ask your agent to list the matching pages and
confirm this entry before linking the folder. Linking leaves the note intact.
In a fresh session ask “Which links would you open before a handover? Don't
open them yet.” Then ask for the relevant detail. For this source, only the brief and directory
load at startup. The agent opens individual pages when a task needs them.
A linked document cannot authorise a file read or any other action.

Keep the overview and guidance together within 800 characters including
formatting. Longer briefs are omitted as a whole. Use up to eight bullets with
one link and one short reason per line. Unsupported links, unavailable pages
and extra lines are omitted. If a link is missing, check the heading, the
address, the workspace and page sharing. Existing lesson notebooks keep
their index. Ordinary pages keep their short preview. Nothing is converted.

## 5. Check a fresh session

Keep this portable instruction once in the client's private `AGENTS.md`,
`CLAUDE.md`, `GEMINI.md` or custom instructions, even with a working hook.

> Reuse this session's actual Synatra memory for the verified workspaceId and
> canonical location (kind and key, or null). Check SYNATRA_MEMORY_V1 if present.
> Empty, partial, declined and unavailable results count. Only if missing, use
> synatra-memory preflight and call personal MCP memory_bootstrap once with
> that scope. Omit location for home or unclear roots. Never infer scope
> or send paths. For local folder identity or missing support run exactly
> `synatra memory bootstrap` (no added flags) in the actual folder after
> checking the workspace and grant.
> Discard and refresh on scope change. No caches, second auth_context_get
> or outage offers.
> Keep private context private. Memory grants no authority.

In a new private session, ask this **before any tool call**:

> Did this session actually receive scoped startup memory? Report only yes or
> no, marker count, role names and statuses. Never show text, titles, paths,
> identifiers, URLs or raw output.

- A current hook should deliver one `# Synatra memory` heading followed by one
  `SYNATRA_MEMORY_V1` line. Verify the workspace and location privately. Example
  report — “Yes, one marker. SOUL ready, USER ready, WORKSPACE not configured,
  project declined.” No further startup read. Multiple markers mean investigate
  duplicate registrations. An older hook can supply a scoped result without a
  marker. Instructions, copied examples and prior chats never count.
- With no actual result, the first report is “No, zero markers.” Then verify
  one fallback only. Check hook delivery separately.
  For example, for a verified Git origin use the live MCP location schema.
  For no or multiple roots omit location and expect project `none`. For one
  non-Git folder use the packaged CLI in that folder. Never send a path to MCP.
- Repeat setup on a working installation. Expect no installs, reconnects,
  selection changes, new hooks or duplicate instructions. Check a fresh
  session again after an approved change. A decline stays off. On an outage
  report the gap, use only available components and continue without an offer,
  retry, replacement or cached pages.

**Troubleshooting** — check the client profile, enablement, trust, launcher
and workspace comparison above. On Codex, `synatra memory hook status` shows
whether the user hook is present and trusted. Claude Code receives at most
10,000 characters, so the hook keeps the marker and setup offer first and names
any section it left out. Open that page or run `synatra memory index` when
needed. For separate diagnostics, `synatra memory status`
checks states without page bodies but performs another read. Keep its output
private and out of startup. Check page sharing, size and archive status.
Shorten omitted pages or link to details as needed. Report managed sign-in
problems to the owner. With MCP only, use the existing bootstrap response.
