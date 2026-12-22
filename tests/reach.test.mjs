import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const launcher = fileURLToPath(new URL('../scripts/reach.mjs', import.meta.url));
const example = 'https://example.com';
const release = 'https://github.com/Panniantong/Agent-Reach/releases/download/v1.6.2/agent-reach.zip';

function cli(t, fixtures = {}) {
  const bin = mkdtempSync(join(tmpdir(), 'starter-reach-test-'));
  t.after(() => rmSync(bin, { recursive: true, force: true }));
  for (const [name, source] of Object.entries(fixtures)) {
    writeFileSync(join(bin, name), `#!${process.execPath}\n${source}\n`, { mode: 0o755 });
  }
  return (...args) => spawnSync(process.execPath, [launcher, ...args], {
    encoding: 'utf8',
    env: { ...process.env, PATH: bin },
  });
}

function fakeReach(version) {
  return `
    const args = process.argv.slice(2);
    if (args[0] === 'version') {
      console.log(JSON.stringify({ schema_version: 1, ok: true, result: { version: '${version}' } }));
    } else {
      console.log(JSON.stringify(args));
    }
  `;
}

test('uses compatible installed CLI and pins both read spellings to anonymous Jina', (t) => {
  const run = cli(t, { 'agent-reach': fakeReach('1.6.2') });
  assert.equal(JSON.parse(run('version').stdout).result.version, '1.6.2');
  for (const args of [['web', 'read', example], ['read', example, '--backend', 'public-web']]) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), ['web', 'read', example, '--backend', 'jina']);
  }
});

test('falls back to the official pinned release when the local version differs', (t) => {
  const run = cli(t, {
    'agent-reach': fakeReach('1.6.1'),
    uvx: 'console.log(JSON.stringify(process.argv.slice(2))); process.exitCode = 7;',
  });
  const result = run('web', 'read', example);
  assert.equal(result.status, 7);
  assert.deepEqual(JSON.parse(result.stdout), [
    '--from', release, 'agent-reach', 'web', 'read', example, '--backend', 'jina',
  ]);
  assert.deepEqual(JSON.parse(run('version').stdout), ['--from', release, 'agent-reach', 'version']);
});

test('reports missing prerequisites and rejects unsupported commands before execution', (t) => {
  const run = cli(t);
  const missing = run('version');
  assert.equal(missing.status, 127);
  assert.match(missing.stderr, /1\.6\.2 or uvx on PATH/);

  for (const args of [
    ['login', 'github'],
    ['web', 'read', example, '--backend', 'exa'],
    ['web', 'read', 'file:///etc/passwd'],
    ['web', 'read', 'https://name:secret@example.com'],
  ]) {
    const rejected = run(...args);
    assert.equal(rejected.status, 2);
    assert.match(rejected.stderr, /^Usage:/);
    assert.doesNotMatch(rejected.stderr, /secret/);
  }
});
