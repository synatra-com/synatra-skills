# Assistant workspace credential configuration

New workspace-token entries keep secrets out of JSON and reference one
environment-specific credential profile:

```json
{
  "defaultWorkspace": "spider-production",
  "workspaces": {
    "spider-production": {
      "label": "Spider",
      "baseUrl": "https://convex-actions.circeaura.com",
      "workspaceId": "<tenant-id>",
      "productSlug": "synatra",
      "credentialProfile": "personal-production"
    }
  }
}
```

Store the long-lived personal or scoped-assistant credential in the native
credential store under the referenced profile. The dedicated `synatra` CLI and
its reusable TypeScript core are the implementation authority for discovery,
token exchange, protected caching, renewal, and catalog-backed requests. Use
`synatra auth login --env <workspace>` for interactive setup or `--key-stdin`
for automation; credentials are never accepted as command arguments.

Skill scripts route catalog-resolvable JSON reads and writes through `synatra`.
The shared resolver uses an installed binary first and the local
`packages/synatra-cli` source when running inside the CirceAura repository.
Uncatalogued requests fail closed; add the operation to the canonical registry
before a skill can execute it. Only legacy entries fall back to the shell token
path. Signed binary upload/download transfers still use `curl` after the CLI
obtains their short-lived URL. The fallback preserves the existing mode-0600
cache schema, five-minute renewal window plus jitter, and single-flight
exchange behavior. Legacy entries with `.apiKey` and no `.workspaceId`
continue to use direct-key authentication during migration.

Personal credentials use the `synp_` prefix. The resolver treats them as opaque
long-lived credentials and exchanges them for `cawat_` workspace tokens.

If a request returns `WORKSPACE_TOKEN_EXPIRED`, call
`refresh_synatra_workspace_token` and retry that request once. Do not loop and
do not print either credential class in diagnostic output.

Useful diagnostics are deliberately redacted:

```bash
synatra auth status --env <workspace> --json
synatra workspace current --env <workspace> --json
synatra token status --env <workspace> --json
```
