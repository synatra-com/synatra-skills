#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
test_root="$(mktemp -d "${TMPDIR:-/tmp}/synatra-skills-test.XXXXXX")"
trap 'rm -rf "$test_root"' EXIT

"$repo_root/install.sh" --dest "$test_root/skills" >/dev/null

manifest_count="$(find "$test_root/skills" -mindepth 2 -maxdepth 2 -name SKILL.md | wc -l | tr -d ' ')"
expected_manifest_count="$(find "$repo_root/plugins/synatra/skills" -mindepth 2 -maxdepth 2 -name SKILL.md | wc -l | tr -d ' ')"
if [[ "$manifest_count" != "$expected_manifest_count" ]]; then
  echo "Expected $expected_manifest_count Synatra skill manifests, found $manifest_count." >&2
  exit 1
fi

test -x "$test_root/bin/synatra"
test -x "$test_root/skills/.shared/synatra-cli.sh"

"$test_root/skills/.shared/synatra-cli.sh" capabilities list --json | node -e '
let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => input += chunk);
process.stdin.on("end", () => {
  const output = JSON.parse(input);
  if (!Number.isInteger(output.data?.count) || output.data.count < 1) {
    throw new Error(`Expected a non-empty operation catalog, found ${output.data?.count}`);
  }
  const upload = output.data.operations.find((operation) => operation.key === "cms.assets.uploadUrl");
  if (upload?.actionType !== "write" || upload.requiredPermission !== "synatra:cms:write") {
    throw new Error("CMS asset upload capability is stale");
  }
});
'

node - "$repo_root" <<'NODE'
const fs = require("node:fs");
const path = require("node:path");
const root = process.argv[2];
const plugin = path.join(root, "plugins", "synatra");
const codex = JSON.parse(fs.readFileSync(path.join(plugin, ".codex-plugin", "plugin.json"), "utf8"));
const claude = JSON.parse(fs.readFileSync(path.join(plugin, ".claude-plugin", "plugin.json"), "utf8"));
if (codex.name !== "synatra" || claude.name !== "synatra" || codex.version !== claude.version) {
  throw new Error("Codex and Claude plugin identity/version mismatch");
}
for (const asset of [codex.interface.composerIcon, codex.interface.logo, codex.interface.logoDark]) {
  if (!fs.existsSync(path.resolve(plugin, asset))) throw new Error(`Missing marketplace asset: ${asset}`);
}
for (const manifest of [
  ".agents/plugins/marketplace.json",
  ".claude-plugin/marketplace.json",
]) {
  JSON.parse(fs.readFileSync(path.join(root, manifest), "utf8"));
}

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
for (const required of [
  "codex plugin marketplace add https://git.circeaura.com/synatra/synatra-skills.git",
  "claude plugin marketplace add https://git.circeaura.com/synatra/synatra-skills.git",
  "workspace discover",
]) {
  if (!readme.includes(required)) throw new Error(`README is missing: ${required}`);
}
for (const legacyInstruction of [
  "~/.codex/skills/.shared/synatra-env-list.sh",
  "~/.codex/skills/synatra-tasks/scripts/synatra-tasks.sh",
]) {
  if (readme.includes(legacyInstruction)) {
    throw new Error(`README advertises a legacy shell path: ${legacyInstruction}`);
  }
}
NODE

if command -v claude >/dev/null 2>&1; then
  claude plugin validate "$repo_root" >/dev/null
  claude plugin validate "$repo_root/plugins/synatra" >/dev/null
fi

echo "Synatra skills clean-install smoke passed."
