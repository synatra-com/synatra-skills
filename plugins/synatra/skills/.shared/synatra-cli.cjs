// Shared by the native Windows entries; never invoke a shell or a global CLI.
const { statSync, realpathSync } = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

function fail(code, message, hint, status = 127) {
  console.error(JSON.stringify({ version: 1, command: "launcher.resolve", ok: false, error: { code, message, hint } }));
  process.exit(status);
}

if (Number(process.versions.node.split(".")[0]) < 22) {
  fail("NODE_VERSION_UNSUPPORTED", `Synatra requires Node >=22; this process uses ${process.version} at ${process.execPath}.`, "Use a supported Node in the invoking application's environment; restart that application after changing PATH.");
}

// Resolve the support directory itself before walking to the distribution root.
const supportDirectory = realpathSync(__dirname);
const bundle = path.resolve(supportDirectory, "../../bin/synatra");
try {
  if (!statSync(bundle).isFile()) throw new Error("not a file");
} catch {
  fail("CLI_BUNDLE_NOT_FOUND", `Packaged Synatra CLI not found at ${bundle}.`, "Check the selected plugin installation contains bin/synatra. Git, Bun and WSL are not required for the packaged CLI.");
}

if (process.argv.length === 3 && process.argv[2] === "--check-launcher") {
  console.log(JSON.stringify({ version: 1, command: "launcher.resolve", ok: true, data: {
    node: process.execPath, nodeVersion: process.version, supportDirectory, bundle,
    scope: "launcher_only", credentialsChecked: false, liveAccessVerified: false, mcpAvailability: "not_checked",
  } }));
} else {
  const result = spawnSync(process.execPath, [bundle, ...process.argv.slice(2)], {
    stdio: "inherit", shell: false,
    env: { ...process.env, SYNATRA_CLI_LAUNCHER: process.env.SYNATRA_CLI_LAUNCHER || __filename },
  });
  if (result.error) fail("CLI_LAUNCH_FAILED", result.error.message, "Check the executable and bundle reported by --check-launcher.");
  process.exit(result.status ?? 1);
}
