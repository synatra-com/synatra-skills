import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'synatra-release-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, value); };
  const script = path.join(root, 'scripts/prepare-release.mjs');
  write(script, fs.readFileSync(new URL('./prepare-release.mjs', import.meta.url)));
  const plugin = path.join(root, 'plugins/synatra');
  for (const kind of ['codex', 'claude']) write(path.join(plugin, `.${kind}-plugin/plugin.json`), JSON.stringify({ name: 'synatra', version: '1.2.3' }));
  write(path.join(plugin, 'skills/synatra-tasks/SKILL.md'), 'authored');
  write(path.join(plugin, 'skills/synatra-tasks/references/operations.generated.md'), 'old');
  const runtime = path.join(root, 'runtime');
  const sha256 = {};
  for (const [file, text] of [['bin/synatra', 'cli'], ['skills/synatra-tasks/references/operations.generated.md', 'new']]) {
    write(path.join(runtime, file), text);
    sha256[file] = createHash('sha256').update(text).digest('hex');
  }
  const metadata = { format: 1, capabilityRegistryVersion: 'synatra-capabilities-v1-abc', apiProtocolVersion: 1, sha256 };
  const save = () => write(path.join(runtime, 'runtime.json'), JSON.stringify(metadata));
  save();
  const run = () => spawnSync(process.execPath, [script, runtime, 'minor'], { encoding: 'utf8' });
  return { root, plugin, runtime, metadata, save, run };
}

test('updates both versions and runtime while preserving authored content', t => {
  const { plugin, run } = fixture(t);
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  for (const kind of ['codex', 'claude']) assert.equal(JSON.parse(fs.readFileSync(path.join(plugin, `.${kind}-plugin/plugin.json`))).version, '1.3.0');
  assert.equal(fs.readFileSync(path.join(plugin, 'skills/synatra-tasks/SKILL.md'), 'utf8'), 'authored');
  assert.equal(fs.readFileSync(path.join(plugin, 'skills/synatra-tasks/references/operations.generated.md'), 'utf8'), 'new');
});

for (const scenario of ['hash mismatch', 'authored path', 'path traversal', 'missing reference']) {
  test(`rejects ${scenario} before writing any release files`, t => {
    const { plugin, runtime, metadata, save, run } = fixture(t);
    if (scenario === 'hash mismatch') fs.writeFileSync(path.join(runtime, 'bin/synatra'), 'modified');
    if (scenario === 'authored path') metadata.sha256['skills/synatra-tasks/SKILL.md'] = 'invalid';
    if (scenario === 'path traversal') metadata.sha256['../escape'] = 'invalid';
    if (scenario === 'missing reference') delete metadata.sha256['skills/synatra-tasks/references/operations.generated.md'];
    save();
    assert.notEqual(run().status, 0);
    assert.equal(JSON.parse(fs.readFileSync(path.join(plugin, '.codex-plugin/plugin.json'))).version, '1.2.3');
    assert.equal(fs.readFileSync(path.join(plugin, 'skills/synatra-tasks/references/operations.generated.md'), 'utf8'), 'old');
  });
}
