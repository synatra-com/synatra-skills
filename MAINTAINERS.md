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

This repository owns the authored files in `plugins/synatra/skills/`, including
hidden `.shared` helpers, plugin manifests, branding and marketplace catalogs.
Edit authored skills here. Consumer directories are symlink views of that package.
The former CirceAura source-copy pipeline has been retired.

CirceAura owns the generated CLI and API references. Files named
`references/operations.generated.md`, `references/capabilities.generated.md`, and
`references/swagger.json` are generated from its capability registry. Do not edit
them manually or use runtime export to replace authored skill instructions.

## Update Workflow

1. Edit authored skills here, maintaining their capability-preflight convention.
2. For API/CLI changes, run `bun run skills:export:synatra-runtime` in CirceAura.
3. Run `node scripts/prepare-release.mjs <runtime-export> patch` here. It verifies
   hashes and file destinations, imports only generated artifacts, and updates
   both plugin versions together. It does not commit or push.
4. Run `./test.sh`, review the diff, then commit and push only when authorized.
5. In CirceAura, run `bun run skills:import:synatra <this-checkout>` after authored
   changes are committed, followed by `skills:sync` and `skills:validate`.

CirceAura retains a revision-pinned authored snapshot so a fresh checkout can
build offline. Its snapshot guard rejects direct authored edits. Its API
references remain generated locally. Adding or removing a skill also requires
updating CirceAura's skill registry/capability ownership mapping before import.

For a skill-only release, bump both plugin manifests together, run the same tests,
and publish after review. Preserve their runtime catalog/protocol metadata.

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
