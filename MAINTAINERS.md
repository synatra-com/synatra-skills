# Maintainers

This repository is the public/shareable Codex and Claude plugin marketplace
for Synatra. It is not the primary product repository.

## Purpose

The repo lets external users install the versioned Synatra plugin without
cloning the full CirceAura product repository, while retaining a compatibility
path for filesystem-only agents.

Supported consumers:

- Codex
- Claude Code
- OpenClaw

## Source Of Truth

The canonical skill sources live in the private CirceAura repository under
`skills/synatra-*` and `skills/shared`. This repository contains a copied,
self-contained release bundle under `plugins/synatra/`.

Do **not** edit skills directly in this repo. Make skill changes in CirceAura
first, then sync. The `plugins/synatra/skills/.sync-provenance.json` file
records that this is a generated copy.

The consumer folders are views over that bundle:

```text
.agents/plugins/    Codex marketplace catalog
.claude-plugin/     Claude marketplace catalog
.agents/skills/     Codex compatibility view
.claude/skills/     Claude compatibility view
openclaw-skills/    OpenClaw compatibility view
```

## Update Workflow

This bundle is synced **from** CirceAura using the push-based external-sync
mechanism in that repo (`scripts/sync-external-skills.ts`), configured by the
`synatra` target in `skills/external-targets.json`.

From a CirceAura checkout (with this repo cloned alongside at `../synatra-skills`):

```bash
# 1. Make and validate the skill change in CirceAura
bun run skills:sync
bun run skills:validate
bun run skills:test

# 2. Bump the plugin version once for the release
bun run skills:version:synatra -- patch

# 3. Copy the complete package here for review without committing
bun run skills:sync:external --target synatra --no-commit

# 4. Validate this checkout, then commit and publish only after approval
cd ../synatra-skills
./test.sh
```

`skills:sync:external` clean-copies each listed skill into
`plugins/synatra/skills/`, copies both plugin manifests, both marketplace
catalogs, the canonical logo assets, and the generated standalone CLI, then
rebuilds all three compatibility views. It rejects substantive changes when
the published manifest version has not changed. Push remains opt-in and must
only happen after review.

To add or drop a published skill, edit the `synatra.skills` list in CirceAura's
`skills/external-targets.json` — not here.

### Consumer view symlinks

The CirceAura external-sync target rebuilds the consumer-view symlinks from its
canonical skill list. Do not maintain the views by hand. When adding a skill,
update the target configuration and the included-skill list in `README.md`.

## Validation Checklist

Before pushing, run a local install smoke test:

```bash
./test.sh

# Or inspect the individual checks manually:
tmp="$(mktemp -d)"
./install.sh --dest "$tmp/codex-skills"
find "$tmp/codex-skills" -maxdepth 2 -name SKILL.md | wc -l
test -f "$tmp/codex-skills/.shared/resolve-env.sh"
test -x "$tmp/bin/synatra"
"$tmp/bin/synatra" capabilities list --json >/dev/null
"$tmp/codex-skills/synatra-tasks/scripts/synatra-tasks.sh" --help
"$tmp/codex-skills/synatra-teams/scripts/synatra-teams.sh" --help
```

Check executable modes:

```bash
find plugins/synatra/skills -path '*/scripts/*.sh' -type f ! -perm -111 -print
```

If that command prints any script paths, fix them with `chmod +x`.

## Windows

The skill scripts are bash (`#!/bin/bash`). On Windows that means **Git Bash or
WSL** — both work; native PowerShell / cmd are not supported entry points.

### Symlinks on cloning

The consumer views (`.claude/skills/`, `.agents/skills/`, `openclaw-skills/`)
are symlinks committed into this repo. Git on Windows ignores symlinks by
default — you'd see plain text files containing the link target instead of
working skill directories. Two ways to fix it:

```bash
# Either set this once before cloning (Git for Windows must be ≥2.10):
git config --global core.symlinks true

# Or, if you already cloned, re-checkout to materialise the links:
git -C <synatra-skills-clone> checkout -- .
```

Symlinks themselves additionally require either **Developer Mode enabled** in
Windows Settings → For developers, or running Git Bash as administrator on
that first clone. WSL has none of this restriction — symlinks just work.

### Update notifier

`plugins/synatra/skills/.shared/resolve-env.sh` ships a non-blocking update notifier that prints
`[synatra-skills] update available — run: git -C <clone> pull` on stderr when
the local clone is behind `origin/HEAD`. The probe runs at most once per 24h
and never blocks the foreground command.

Override knobs (set in your shell rc):

| Env var | What it does |
|---|---|
| `SYNATRA_SKILLS_NO_UPDATE_CHECK=1` | Hard-disable the notifier. |
| `SYNATRA_SKILLS_DIR=<path>` | Point at a non-default clone location (e.g. `C:\dev\synatra-skills` under Git Bash → `/c/dev/synatra-skills`). Defaults to auto-detecting the clone this script lives in. |
| `SYNATRA_SKILLS_UPDATE_CACHE_TTL=<seconds>` | Recheck interval. Default 86400 (24h). |
| `SYNATRA_SKILLS_UPDATE_REMOTE=<url>` | Remote to probe. Default this repo's public URL. |

CI environments (`$CI`, `$GITHUB_ACTIONS`, `$GITLAB_CI`) auto-skip with no
config. Authors editing this code in the CirceAura source repo also auto-skip
— the notifier verifies the toplevel's origin actually points at a
synatra-skills remote before running. Native Codex and Claude plugin caches do
not contain the marketplace repository's `.git` directory, so the Git notifier
also skips there; native plugin update handling remains authoritative.

## Credential Notes

Do not commit credentials, workspace config files, API keys, OAuth tokens, or
tenant-specific secrets.

The public bundle should only contain:

- skill instructions
- helper scripts
- safe examples
- install and maintenance docs

Users configure access locally through environment variables
(`SYNATRA_API_KEY` / `SYNATRA_BASE_URL`, with the legacy `SYNATRA_*`
variables still honored) or:

```text
~/.config/circeaura/assistant-workspaces.json
```
