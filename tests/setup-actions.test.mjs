import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialize, repository } from '../scripts/setup-actions.mjs';

const origin = 'git@github.com:example/demo.git';
const policy = { enabled: true, allowed_actions: 'all', sha_pinning_required: false };
const project = { full_name: 'example/demo', id: 42, private: true,
  template_repository: { id: 1506412702 }, permissions: { admin: true } };

function fixture(repo = project, before = policy, count = 0, after = before) {
  const writes = [];
  function api(path, ...args) {
    if (args.length) return writes.push([path, ...args]);
    if (path === 'repos/example/demo') return repo;
    if (path === 'repositories/42/actions/permissions') return writes.length ? after : before;
    if (path === 'repositories/42/actions/runs?per_page=1') return { total_count: count };
    throw new Error('Unexpected request ' + path);
  }
  return { writes, run: () => initialize(origin, api) };
}

test('accepts GitHub SSH and HTTPS origins and rejects other hosts or credentials', () => {
  for (const url of [origin, 'https://github.com/example/demo', 'ssh://git@github.com/example/demo.git']) {
    assert.equal(repository(url), 'example/demo');
  }
  for (const url of ['https://github.com.evil/example/demo', 'https://secret@github.com/example/demo', 'git@github.com:a/..']) {
    assert.throws(() => repository(url));
  }
});

test('only reapplies enabled=true and verifies the result', () => {
  const { run, writes } = fixture();
  assert.match(run(), /Saved/);
  assert.deepEqual(writes, [['repositories/42/actions/permissions', '-X', 'PUT', '-F', 'enabled=true']]);
  assert.throws(fixture(project, policy, 0, { ...policy, enabled: false }).run, /changed/);
});

test('skips unrelated, inactive, restricted and previously running repositories', () => {
  for (const check of [
    ...[{ fork: true }, { archived: true }, { private: false }, { template_repository: null },
      { template_repository: { id: 1 } }, { full_name: 'other/demo' }].map(change => fixture({ ...project, ...change })),
    ...[{ enabled: false }, { allowed_actions: 'selected' }, { sha_pinning_required: true }]
      .map(change => fixture(project, { ...policy, ...change })),
    fixture(project, policy, 1),
  ]) {
    assert.match(check.run(), /Skipped/);
    assert.deepEqual(check.writes, []);
  }
  const check = fixture({ ...project, permissions: {} });
  assert.throws(check.run, /admin/);
  assert.deepEqual(check.writes, []);
});
