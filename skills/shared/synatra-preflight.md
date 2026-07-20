# Synatra capability preflight

Run this preflight once at the beginning of every Synatra capability task, before trusting local workspace state or making an operation request.

## Resolve the canonical launcher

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

## Discover authoritative grants

Set `SYNATRA_WORKSPACE` to the intended local routing alias. Select exactly one API route: use `--route production` for the canonical production API, or `--base-url <url>` for a non-production API. Add `--credential-profile <profile>` when a stored credential's profile differs from the routing alias.

```bash
"$SYNATRA_CLI" workspace discover \
  --env "$SYNATRA_WORKSPACE" \
  --route production \
  --json
```

When a credential is intentionally supplied for this one read-only request, pass it through stdin without storing it:

```bash
printf '%s' "$SYNATRA_PERSONAL_KEY" | "$SYNATRA_CLI" workspace discover \
  --env "$SYNATRA_WORKSPACE" \
  --route production \
  --key-stdin \
  --json
```

Never print or place the credential value in an argument. Treat the discovery response as authoritative for current workspace and product access. Match the requested target against `workspaceId`, `workspaceSlug`, or `workspaceName`, and use the product required by the active skill. If no matching grant is returned, stop and report that the credential is not currently granted access.

Local workspace configuration is only a routing and selection cache. `workspace list`, `workspace current`, and `synatra-env-list.sh` cannot prove that a remote grant exists. When a returned grant is not selected under the routing alias, authenticate the same credential into the intended profile if necessary, then select it with `workspace use` before making operation requests.

## Verify the live capability registry

After selecting the workspace, run the owning skill's documented `capabilities list --available --env "$SYNATRA_WORKSPACE" --skill <skill> --json` command. This queries the live API for the deployed registry version and current effective permissions; workspace-token metadata is only a cache. Stop on `CAPABILITY_REGISTRY_VERSION_MISSING`, `CAPABILITY_REGISTRY_VERSION_MISMATCH`, or `API_PROTOCOL_VERSION_MISMATCH`; do not guess request shapes against an incompatible server.

Normal `synatra request` and `request-path` commands also perform this registry preflight automatically.
