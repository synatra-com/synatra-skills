#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
test_root="$(mktemp -d "${TMPDIR:-/tmp}/synatra-skills-test.XXXXXX")"
trap 'rm -rf "$test_root"' EXIT

"$repo_root/install.sh" --dest "$test_root/skills" >/dev/null

manifest_count="$(find "$test_root/skills" -mindepth 2 -maxdepth 2 -name SKILL.md | wc -l | tr -d ' ')"
if [[ "$manifest_count" != "29" ]]; then
  echo "Expected 29 Synatra skill manifests, found $manifest_count." >&2
  exit 1
fi

test -x "$test_root/bin/synatra"
test -x "$test_root/skills/shared/synatra-cli.sh"

"$test_root/skills/shared/synatra-cli.sh" capabilities list --json | node -e '
let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => input += chunk);
process.stdin.on("end", () => {
  const output = JSON.parse(input);
  if (output.data?.count !== 338) throw new Error(`Expected 338 operations, found ${output.data?.count}`);
  const upload = output.data.operations.find((operation) => operation.key === "cms.assets.uploadUrl");
  if (upload?.actionType !== "write" || upload.requiredPermission !== "synatra:cms:write") {
    throw new Error("CMS asset upload capability is stale");
  }
});
'

echo "Synatra skills clean-install smoke passed."
