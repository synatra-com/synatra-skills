import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const helper = path.resolve(import.meta.dirname, '../scripts/synatra-teams.sh');

describe('Teams private file download helper', () => {
  it.each(['complete', 'short', 'expired', 'redirect', 'oversized'] as const)('publishes only complete successful bytes (%s)', state => {
    const directory = mkdtempSync(path.join(tmpdir(), 'teams-download-'));
    try {
      const bytes = Buffer.from('%PDF-1.7\nsynthetic document\n%%EOF\n');
      const output = path.join(directory, 'scorecard.pdf');
      const cli = path.join(directory, 'synatra');
      const curl = path.join(directory, 'curl');
      const config = path.join(directory, 'workspaces.json');
      writeFileSync(config, JSON.stringify({ workspaces: { test: { workspaceId: 'synthetic', baseUrl: 'https://api.example.test', credentialProfile: 'production', productSlug: 'synatra' } } }));
      writeFileSync(cli, `#!/usr/bin/env node
const args = process.argv.slice(2);
if (args[0] === 'operation') {
  console.log(JSON.stringify({version:1,command:'operation.resolve',ok:true,data:{resolved:{operation:{key:'tasks.list',actionType:'read'}}}}));
} else {
  require('node:fs').writeFileSync(${JSON.stringify(path.join(directory, 'request.json'))},JSON.stringify(args));
  console.log(JSON.stringify({version:1,ok:true,data:{status:200,body:{success:true,data:{state:'download_ready',sizeBytes:${state === 'oversized' ? 26214401 : bytes.length},downloadUrl:'https://tenant.sharepoint.com/download?temporary=private'}}}}));
}
`, { mode: 0o700 });
      writeFileSync(curl, `#!/usr/bin/env node
const fs = require('node:fs'); const args = process.argv.slice(2);
fs.writeFileSync(${JSON.stringify(path.join(directory, 'curl.json'))},JSON.stringify({args,config:fs.readFileSync(0,'utf8')}));
fs.writeFileSync(args[args.indexOf('--output')+1],Buffer.from(${JSON.stringify((state === 'short' ? bytes.subarray(0, 4) : bytes).toString('base64'))},'base64'));
process.stdout.write(${JSON.stringify(state === 'redirect' ? '302' : state === 'expired' ? '403' : '200')});
process.exit(${state === 'expired' ? 22 : 0});
`, { mode: 0o700 });
      const result = spawnSync('bash', [helper, '--env', 'test', 'attachment-download', 'TC-chat', 'TM-message', 'pdf', '--out', output], {
        encoding: 'utf8', env: { ...process.env, PATH: `${directory}:${process.env.PATH}`, SYNATRA_CLI_BIN: cli,
          SYNATRA_ASSISTANT_CONFIG_FILE: config, SYNATRA_SKILLS_NO_UPDATE_CHECK: '1' },
      });
      if (state === 'complete') {
        expect(result.status, result.stderr).toBe(0);
        expect(readFileSync(output)).toEqual(bytes);
        expect(JSON.parse(result.stdout)).toMatchObject({ ok: true, state: 'downloaded', sizeBytes: bytes.length });
        const transfer = JSON.parse(readFileSync(path.join(directory, 'curl.json'), 'utf8'));
        expect(transfer.args).toEqual(expect.arrayContaining(['--proto', '=https', '--max-filesize', String(bytes.length), '--max-redirs', '0']));
        expect(transfer.args.join(' ')).not.toMatch(/Authorization|temporary=private/);
        expect(transfer.config).toContain('temporary=private');
        expect(readFileSync(path.join(directory, 'request.json'), 'utf8')).toContain('/api/v1/synatra/teams/chats/TC-chat/messages/TM-message/attachments/pdf/download-url');
      } else {
        expect(result.status).not.toBe(0);
        expect(readdirSync(directory)).not.toContain('scorecard.pdf');
      }
      expect(readdirSync(directory).filter(name => name.includes('.part.'))).toEqual([]);
      expect(result.stdout + result.stderr).not.toContain('temporary=private');
    } finally { rmSync(directory, { recursive: true, force: true }); }
  });
});

describe('Teams channel post helper', () => {
  it('refuses a reply flag, so an intended reply never starts a new thread', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'teams-post-'));
    try {
      const cli = path.join(directory, 'synatra');
      const config = path.join(directory, 'workspaces.json');
      const requests = path.join(directory, 'request.json');
      writeFileSync(config, JSON.stringify({ workspaces: { test: { workspaceId: 'synthetic', baseUrl: 'https://api.example.test', credentialProfile: 'production', productSlug: 'synatra' } } }));
      writeFileSync(cli, `#!/usr/bin/env node
const args = process.argv.slice(2);
if (args[0] === 'operation') {
  console.log(JSON.stringify({version:1,command:'operation.resolve',ok:true,data:{resolved:{operation:args.includes('POST') ? {key:'teams.channels.post',actionType:'write'} : {key:'tasks.list',actionType:'read'}}}}));
} else {
  const fs = require('node:fs'); fs.writeFileSync(${JSON.stringify(requests)},JSON.stringify({args,body:fs.readFileSync(0,'utf8')}));
  console.log(JSON.stringify({version:1,ok:true,data:{status:202,body:{success:true,data:{queued:true}}}}));
}
`, { mode: 0o700 });
      const post = (...args: string[]) => spawnSync('bash', [helper, '--env', 'test', '--confirm', 'yes', 'post', 'TC-1', '--body', 'Starts at 3pm', ...args], {
        encoding: 'utf8', env: { ...process.env, PATH: `${directory}:${process.env.PATH}`, SYNATRA_CLI_BIN: cli,
          SYNATRA_ASSISTANT_CONFIG_FILE: config, SYNATRA_SKILLS_NO_UPDATE_CHECK: '1' },
      });
      const refused = post('--reply-to', 'TM-1');
      expect(refused.status).not.toBe(0);
      expect(refused.stderr).toContain('use reply to answer a message');
      expect(readdirSync(directory)).not.toContain('request.json');
      const sent = post('--subject', 'Friday release', '--operation-id', 'release-1');
      expect(sent.status, sent.stderr).toBe(0);
      const request = readFileSync(requests, 'utf8');
      expect(request).toContain('/api/v1/synatra/teams/channels/TC-1/posts');
      expect(JSON.parse(JSON.parse(request).body)).toEqual({ body: 'Starts at 3pm', subject: 'Friday release', clientOperationId: 'release-1' });
    } finally { rmSync(directory, { recursive: true, force: true }); }
  });
});
