import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const plugin = path.join(root, 'plugins/synatra');
const [input, bump] = process.argv.slice(2);
if (!input || !['patch', 'minor', 'major'].includes(bump) || process.argv.length !== 4) throw new Error('Usage: node scripts/prepare-release.mjs <runtime-export> patch|minor|major');
const runtime = path.resolve(input);
const metadata = JSON.parse(fs.readFileSync(path.join(runtime, 'runtime.json')));
if (metadata.format !== 1 || !/^synatra-capabilities-v1-[a-zA-Z0-9]+$/.test(metadata.capabilityRegistryVersion) || !Number.isSafeInteger(metadata.apiProtocolVersion) || metadata.apiProtocolVersion < 1) throw new Error('Invalid runtime metadata');
const files = Object.entries(metadata.sha256 ?? {});
if (!files.some(([file]) => file === 'bin/synatra')) throw new Error('Missing CLI');
const expectedSkills = fs.readdirSync(path.join(plugin, 'skills')).filter(name => name.startsWith('synatra-'));
for (const skill of expectedSkills) {
  if (fs.existsSync(path.join(plugin, 'skills', skill, 'references/operations.generated.md')) && !files.some(([file]) => file === `skills/${skill}/references/operations.generated.md`)) throw new Error(`Missing operation reference: ${skill}`);
}
// Validate every byte and destination before changing the package.
for (const [file, digest] of files) {
  if (file !== 'bin/synatra' && !/^skills\/synatra-[a-z-]+\/references\/(operations\.generated\.md|capabilities\.generated\.md|swagger\.json)$/.test(file)) throw new Error(`Not a generated runtime file: ${file}`);
  if (file.startsWith('skills/') && !expectedSkills.includes(file.split('/')[1])) throw new Error(`Unknown authored skill: ${file}`);
  if (!fs.lstatSync(path.join(runtime, file)).isFile()) throw new Error(`Not a regular file: ${file}`);
  if (createHash('sha256').update(fs.readFileSync(path.join(runtime, file))).digest('hex') !== digest) throw new Error(`Runtime hash mismatch: ${file}`);
}
const manifestPaths = ['.codex-plugin/plugin.json', '.claude-plugin/plugin.json'];
const manifests = manifestPaths.map(file => JSON.parse(fs.readFileSync(path.join(plugin, file))));
if (manifests[0].version !== manifests[1].version || !/^\d+\.\d+\.\d+$/.test(manifests[0].version)) throw new Error('Plugin release versions disagree');
const parts = manifests[0].version.split('.').map(Number);
const part = ['major', 'minor', 'patch'].indexOf(bump);
parts[part]++;
for (let i = part + 1; i < 3; i++) parts[i] = 0;
for (const [file] of files) {
  fs.mkdirSync(path.dirname(path.join(plugin, file)), { recursive: true });
  fs.copyFileSync(path.join(runtime, file), path.join(plugin, file));
  if (file === 'bin/synatra') fs.chmodSync(path.join(plugin, file), 0o755);
}
for (const [index, manifest] of manifests.entries()) {
  manifest.version = parts.join('.');
  manifest.capabilityRegistryVersion = metadata.capabilityRegistryVersion;
  manifest.apiProtocolVersion = metadata.apiProtocolVersion;
  fs.writeFileSync(path.join(plugin, manifestPaths[index]), `${JSON.stringify(manifest, null, 2)}\n`);
}
fs.writeFileSync(path.join(plugin, 'runtime-manifest.json'), `${JSON.stringify(metadata, null, 2)}\n`);
console.log(`Prepared Synatra ${parts.join('.')}. Authored skills preserved. Run ./test.sh, review the diff, then commit and push when authorized.`);
