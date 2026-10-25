#!/usr/bin/env bash
#
# sync-vendor — refresh the vendored, portable copies of the in-repo pieces the
# local render harness needs, so this tool runs OUTSIDE the circeaura repo with
# just `bun install`. Run this from inside the circeaura checkout whenever the
# compile package or _shared change. The single source of truth stays in-repo;
# this snapshots it into vendor/.
#
#   ./sync-vendor.sh [REPO_ROOT]
#
# Produces:
#   vendor/cms-theme-compile.mjs   self-contained bundle of @circeaura/cms-theme-compile
#                                  (@shared/types + zod inlined; astro + jszip external)
#   vendor/_shared/                snapshot of repo-themes/_shared (standard blocks)
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="${1:-$(cd "$HERE/../../../.." && pwd)}"
VENDOR="$HERE/vendor"

if [[ ! -d "$REPO/packages/cms-theme-compile" ]]; then
  echo "error: cannot find packages/cms-theme-compile under REPO_ROOT='$REPO'" >&2
  echo "       pass the circeaura repo root explicitly: ./sync-vendor.sh /path/to/circeaura" >&2
  exit 1
fi

mkdir -p "$VENDOR"
echo "[sync-vendor] source repo: $REPO"

# 1. Standard-blocks shared package (small — copied verbatim).
rm -rf "$VENDOR/_shared"
cp -R "$REPO/repo-themes/_shared" "$VENDOR/_shared"
# Repo tests import fixtures by repo-relative path; they are not part of the
# runtime snapshot and would break this tool's own `bun test`.
find "$VENDOR/_shared" -type d -name __tests__ -prune -exec rm -rf {} +
echo "[sync-vendor] _shared → vendor/_shared ($(find "$VENDOR/_shared" -type f | wc -l | tr -d ' ') files)"

# 2. Bundle the compile package into one importable mjs. @shared/types (+ its
#    zod schemas) get inlined; astro + jszip are externalized — the tool's own
#    package.json provides those (astro must match the runtime the compiled
#    theme externalizes).
bun build "$REPO/packages/cms-theme-compile/src/index.ts" \
  --target=node --format=esm \
  --external astro --external jszip \
  --outfile "$VENDOR/cms-theme-compile.mjs"
echo "[sync-vendor] cms-theme-compile → vendor/cms-theme-compile.mjs ($(wc -c < "$VENDOR/cms-theme-compile.mjs" | tr -d ' ') bytes)"

# Record provenance so a stale vendor is detectable.
{
  echo "{"
  echo "  \"vendoredAt\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\","
  # A fixed name, not $REPO: the vendor is published and must not carry a local path.
  echo "  \"sourceRepo\": \"circeaura\","
  echo "  \"compilePackageVersion\": \"$(node -e "console.log(require('$REPO/packages/cms-theme-compile/package.json').version)")\""
  echo "}"
} > "$VENDOR/PROVENANCE.json"
echo "[sync-vendor] done."
