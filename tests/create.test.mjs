import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { create } from '../scripts/create.mjs';

function fixture(t, profile, fail) {
  const cwd = mkdtempSync(join(tmpdir(), 'creator-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const calls = [];
  const options = {
    cwd,
    ask: () => { calls.push('prompt'); return profile; },
    execute: (dir, program, args) => {
      const cmd = [program, ...args].join(' ');
      calls.push(cmd);
      if (cmd === fail) throw new Error('failed');
      if (cmd.startsWith('gh api user')) return '{"login":"sample","id":42}';
      if (cmd.includes('remote get-url')) return 'https://github.com/sample/demo.git';
      if (program === 'npm') assert.equal(dir, join(cwd, 'demo'));
      return '';
    },
  };
  return { cwd, calls, start: (...args) => create(args, options) };
}

test('chooses before creation, clones privately and runs setup before trimming', async t => {
  for (const profile of ['lite', 'core']) {
    const { calls, start } = fixture(t, profile);
    await start('demo');
    const creation = calls.indexOf('gh repo create sample/demo --private --template kishdubey/agentic-starter');
    assert.ok(creation > calls.indexOf('prompt') && calls.includes('prompt'));
    assert.match(calls[creation+1], /clone https:\/\/github.com\/sample\/demo.git /);
    assert.deepEqual(calls.filter(c => c.startsWith('npm ')), [
      'npm run setup', 'npm run profile -- ' + profile + ' --apply', 'npm run verify',
    ]);
    assert.ok(calls.some(c => c.includes('42+sample@users.noreply.github.com')));
    assert.match(calls.at(-1), /push origin HEAD$/);
  }
});

test('explicit Full installs the locked dependencies and verifies without a profile push', async t => {
  const { calls, start } = fixture(t);
  await start('sample/demo', '--profile', 'full');
  assert.ok(!calls.includes('prompt'));
  assert.deepEqual(calls.slice(-3), ['npm run setup', 'npm ci --prefix web --ignore-scripts', 'npm run verify']);
});

test('rejects invalid requests and existing paths before creating anything', async t => {
  const { cwd, calls, start } = fixture(t, 'unknown');
  mkdirSync(join(cwd, 'taken'));
  for (const name of ['taken', '../demo', 'a/b/c', 'demo.git', '--bad', 'demo']) {
    await assert.rejects(start(name));
  }
  assert.ok(!calls.some(c => c.includes('repo create')));
});

test('failed verification keeps the project and never pushes', async t => {
  const { calls, start } = fixture(t, 'lite', 'npm run verify');
  await assert.rejects(start('demo'), /Created .*sample\/demo but failed during verification/);
  assert.equal(calls.at(-1), 'npm run verify');
});
