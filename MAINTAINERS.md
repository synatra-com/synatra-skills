# Maintainers

This repository is the public/shareable packaging repo for Synatra agent
skills. It is not the primary product repository.

## Purpose

The repo lets external users install Synatra skills into filesystem-based
agents without cloning the full CirceAura product repository.

Supported consumers:

- Codex
- Claude Code
- OpenClaw

## Source Of Truth

The canonical skill sources live in the private CirceAura repository under
`skills/synatra-*` and `skills/shared`. This repository contains a copied
release bundle under `skills/`.

Do **not** edit skills directly in this repo. Make skill changes in CirceAura
first, then sync. The `skills/.sync-provenance.json` file records that this is a
generated copy.

The consumer folders are views over that bundle:

```text
.agents/skills/     Codex-style view
.claude/skills/     Claude Code-style view
openclaw-skills/    OpenClaw-style view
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

# 2. Copy the listed synatra-* skills into this repo and commit there
bun run skills:sync:external

# 3. Push this repo (opt-in, remote-gated)
bun run skills:sync:external --push
```

`skills:sync:external` clean-copies each listed skill into `skills/<name>/`,
copies the generated standalone CLI into `bin/synatra`, rebuilds all three
consumer views, writes `skills/.sync-provenance.json`, and commits in this repo
only if there are changes. `--push` then pushes to `origin/main`. Use
`--no-commit` when the result needs local review first.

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
test -f "$tmp/codex-skills/shared/resolve-env.sh"
test -x "$tmp/bin/synatra"
"$tmp/bin/synatra" capabilities list --json >/dev/null
"$tmp/codex-skills/synatra-tasks/scripts/synatra-tasks.sh" --help
"$tmp/codex-skills/synatra-teams/scripts/synatra-teams.sh" --help
```

Check executable modes:

```bash
find skills -path '*/scripts/*.sh' -type f ! -perm -111 -print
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

`skills/shared/resolve-env.sh` ships a non-blocking update notifier that prints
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
synatra-skills remote before running.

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
