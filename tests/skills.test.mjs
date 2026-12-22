import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, lstat, mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

async function fixture(t) {
  const repo = await mkdtemp(join(tmpdir(), 'starter-skills-'));
  t.after(() => rm(repo, { recursive: true, force: true }));
  for (const path of ['scripts', '.agents', '.claude', 'AGENTS.md', 'CLAUDE.md', 'knowledge', 't3.json']) {
    await cp(join(root, path), join(repo, path), { recursive: true, verbatimSymlinks: true });
  }
  // Supply optional entries even when running from a pruned starter.
  for (const name of ['baseline-ui', 'project-agent-reach']) {
    const canonical = join(repo, '.agents/skills', name);
    const mirror = join(repo, '.claude/skills', name);
    await mkdir(canonical, { recursive: true });
    await writeFile(join(canonical, 'SKILL.md'), `---\nname: ${name}\ndescription: A skill résumé.\n---\nBody\n`);
    await rm(mirror, { force: true });
    await symlink(`../../.agents/skills/${name}`, mirror);
  }
  return repo;
}

function run(repo, args, status = 0) {
  const result = spawnSync(process.execPath, args, { cwd: repo, encoding: 'utf8' });
  assert.equal(result.status, status, result.stderr);
  return result;
}

test('lists metadata bytes and prunes optional groups across both clients on explicit apply', async (t) => {
  const repo = await fixture(t);
  const runSkills = (...args) => run(repo, ['scripts/skills.mjs', ...args]).stdout;
  const ui = join(repo, '.agents/skills/baseline-ui');
  const mirror = join(repo, '.claude/skills/baseline-ui');
  assert.match(runSkills('list'), /^baseline-ui\tui\t57 metadata bytes$/m);
  assert.match(runSkills('remove', 'ui'), /Would remove if present .*baseline-ui/);
  assert.ok((await lstat(ui)).isDirectory());
  assert.ok((await lstat(mirror)).isSymbolicLink());
  for (const group of ['ui', 'reach']) {
    runSkills('remove', group, '--apply');
    runSkills('remove', group, '--apply');
  }
  await assert.rejects(lstat(ui), { code: 'ENOENT' });
  await assert.rejects(lstat(mirror), { code: 'ENOENT' });
  assert.doesNotMatch(runSkills('list'), /baseline-ui|project-agent-reach/);
  assert.match(run(repo, ['scripts/skills.mjs', 'remove', 'pstack', '--apply'], 1).stderr, /removable group/);
  run(repo, ['scripts/check-agent-files.mjs']);
});

test('reports latest upstream releases and commits without changing the local inventory', async (t) => {
  const repo = await fixture(t);
  await writeFile(join(repo, 'mock-github.mjs'), `
    globalThis.fetch = async (url) => {
      if (url.endsWith('/painhardcore/pstack/releases/latest')) return Response.json({ tag_name: 'v1.2.1' });
      if (url.endsWith('/ibelick/skills/commits/HEAD')) return Response.json({ sha: 'a'.repeat(40) });
      if (url.endsWith('/Panniantong/Agent-Reach/releases/latest')) return new Response('', { status: 403 });
      throw new Error('Unexpected fetch ' + url);
    };
  `);
  const inventory = () => run(repo, ['scripts/skills.mjs', 'list']).stdout;
  const before = inventory();
  const { stdout, stderr } = run(repo, ['--import', './mock-github.mjs', 'scripts/skills.mjs', 'updates'], 1);
  assert.match(stdout, /pstack: pinned v1\.2\.1 .* latest v1\.2\.1 \(matches pin\)/);
  assert.match(stdout, /ui: pinned 62ac2c76\w+, latest a{40} \(review upstream changes\)/);
  assert.match(stdout, /https:\/\/github\.com\/ibelick\/skills\/compare\//);
  assert.match(stderr, /reach: pinned v1\.6\.2, latest unavailable \(GitHub returned HTTP 403\)/);
  assert.equal(inventory(), before);
});
