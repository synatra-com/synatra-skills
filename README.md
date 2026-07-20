# Synatra Skills

This repository is the official Synatra plugin marketplace for Codex and
Claude Code. It also contains a compatibility installer for OpenClaw and other
agents that load filesystem-based skills directly.

> The skill IDs are now `synatra-*`. The helper scripts read current workspace
> config and existing OpenClaw workspace entries for compatibility, so existing
> credentials keep working.

The canonical source is the `skills/` directory in the private CirceAura
monorepo. The self-contained published package lives at `plugins/synatra/`.
Consumer-specific folders are convenience views over that package rather than
separate copies.

Maintainers should read `MAINTAINERS.md` before changing this repository. It
documents how this public bundle is synced from the private CirceAura assistant
skill sources and what validation should run before each push.

## Layout

```text
plugins/synatra/        Versioned Codex and Claude plugin package
  skills/               Synatra skills plus hidden shared support
  bin/synatra           Bundled standalone CLI used by the skills
  assets/               Canonical Synatra marketplace artwork
.agents/plugins/        Codex marketplace catalog
.claude-plugin/         Claude marketplace catalog
.agents/skills/         Compatibility view linked to the plugin skills
.claude/skills/         Compatibility view linked to the plugin skills
openclaw-skills/        OpenClaw view linked to the plugin skills
install.sh              Compatibility installer for filesystem-only agents
MAINTAINERS.md          Update workflow for this public bundle
test.sh                 Plugin, clean-install, and bundled-CLI smoke test
```

## Install

Install the marketplace and plugin using your agent's native plugin manager.

Codex:

```bash
codex plugin marketplace add https://git.circeaura.com/synatra/synatra-skills.git
codex plugin add synatra@synatra
```

Claude Code:

```bash
claude plugin marketplace add https://git.circeaura.com/synatra/synatra-skills.git
claude plugin install synatra@synatra
```

Restart the agent or begin a new session after installation or upgrade.

### Compatibility installer

Clone the repository and use `install.sh` only when the agent does not support
native plugins or when testing the filesystem-only fallback.

OpenClaw:

```bash
./install.sh --target openclaw
```

Install loose skills to all legacy default locations:

```bash
./install.sh --target all
```

Replace older installed copies:

```bash
./install.sh --target codex --force
```

Install into a custom skills directory:

```bash
./install.sh --target codex --dest /path/to/skills
```

Restart or reload the target agent after installation.

The installer places the bundled CLI beside the target `skills/` directory
(for example `~/.codex/bin/synatra`). The shared skill launcher resolves that
copy automatically, so no global Synatra CLI installation is required. The
CLI requires Node.js 22 or newer.

Validate a checkout before publishing with:

```bash
./test.sh
```

## Install From A Repo Path

Agents that can install skills directly from a repo path can use paths under
`plugins/synatra/skills/`. Always include the hidden `.shared` support folder,
because the shell helpers resolve workspace and API configuration through
`.shared/resolve-env.sh`.

For example, install Tasks with:

```text
plugins/synatra/skills/synatra-tasks
plugins/synatra/skills/.shared
```

Or install multiple skills from the same repository:

```text
plugins/synatra/skills/synatra-tasks
plugins/synatra/skills/synatra-calendar
plugins/synatra/skills/synatra-email
plugins/synatra/skills/.shared
```

## Configure Access

The skills call the Synatra assistant API. Configure credentials by either
setting environment variables or creating a workspace config file.

Environment variables:

```bash
export SYNATRA_API_KEY="..."
export SYNATRA_BASE_URL="https://convex-actions.circeaura.com"
```

Set both variables when using environment-based configuration. For multiple
workspaces, prefer the workspace config file below.

Workspace config:

```text
~/.config/circeaura/assistant-workspaces.json
```

After credentials are configured, list available workspaces with:

```bash
~/.codex/skills/.shared/synatra-env-list.sh
```

Use the equivalent installed path for Claude Code or OpenClaw if you installed
there instead.

## Usage

Ask your agent to use a Synatra skill, for example:

- "Use Synatra to show my tasks."
- "Use Synatra to draft an email."
- "Use Synatra to show my calendar tomorrow."

Most scripts accept `--env <workspace>` to target a configured workspace:

```bash
~/.codex/skills/synatra-tasks/scripts/synatra-tasks.sh --env dev list
```

## Included Skills

- `synatra-activity-notes`
- `synatra-attachments`
- `synatra-attention`
- `synatra-calendar`
- `synatra-calls`
- `synatra-capabilities`
- `synatra-capture`
- `synatra-cms`
- `synatra-companies`
- `synatra-contacts`
- `synatra-context`
- `synatra-deals`
- `synatra-digest`
- `synatra-email`
- `synatra-entity-comments`
- `synatra-forms`
- `synatra-leads`
- `synatra-meetings`
- `synatra-notebook`
- `synatra-pipelines`
- `synatra-products`
- `synatra-projects`
- `synatra-segments`
- `synatra-social`
- `synatra-task-write`
- `synatra-tasks`
- `synatra-teams`
- `synatra-theme-builder`
