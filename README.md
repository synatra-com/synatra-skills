# Synatra Skills

This repository contains the Synatra assistant skills for agents that can
load filesystem-based skills, including Codex, Claude Code, and OpenClaw.

> The skill IDs are now `synatra-*`. The helper scripts read current workspace
> config and existing OpenClaw workspace entries for compatibility, so existing
> credentials keep working.

The canonical source is the `skills/` directory in the private CirceAura
monorepo. This repo is a published copy. Consumer-specific folders are included
as convenience views so agents can install from the layout they expect without
maintaining separate copies.

Maintainers should read `MAINTAINERS.md` before changing this repository. It
documents how this public bundle is synced from the private CirceAura assistant
skill sources and what validation should run before each push.

## Layout

```text
skills/                 Canonical Synatra skills and shared helpers
bin/synatra             Bundled standalone CLI used by the skills
.agents/skills/         Codex-style view, linked to skills/
.claude/skills/         Claude Code-style view, linked to skills/
openclaw-skills/        OpenClaw-style view, linked to skills/
install.sh              Local installer for Codex, Claude Code, or OpenClaw
MAINTAINERS.md          Update workflow for this public bundle
test.sh                 Clean-install and bundled-CLI smoke test
```

## Install

Clone the repository, then install for the agent you use.

Codex:

```bash
./install.sh --target codex
```

Claude Code:

```bash
./install.sh --target claude
```

OpenClaw:

```bash
./install.sh --target openclaw
```

Install to all default locations:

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

Agents that can install skills directly from a repo path can use the canonical
paths under `skills/`. Always include `skills/shared` with any Synatra skill,
because the shell helpers resolve workspace and API configuration through
`shared/resolve-env.sh`.

For example, install Tasks with:

```text
skills/synatra-tasks
skills/shared
```

Or install multiple skills from the same repository:

```text
skills/synatra-tasks
skills/synatra-calendar
skills/synatra-email
skills/shared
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
~/.codex/skills/shared/synatra-env-list.sh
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
