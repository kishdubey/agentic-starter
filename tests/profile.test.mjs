import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function invoke(cwd, command, args) {
  return spawnSync(command, args, { cwd, encoding: 'utf8' });
}

function run(cwd, command, ...args) {
  const result = invoke(cwd, command, args);
  assert.equal(result.status, 0, result.error?.message ?? result.stderr);
  return result.stdout;
}

async function fixture(t) {
  const repo = await mkdtemp(join(tmpdir(), 'starter-profile-'));
  t.after(() => rm(repo, { recursive: true, force: true }));
  await cp(join(root, 'scripts'), join(repo, 'scripts'), { recursive: true });
  const files = {
    '.gitignore': '.env\n',
    'package.json': JSON.stringify({ scripts: {
      profile: 'node scripts/profile.mjs',
      verify: 'npm run verify:quick && node scripts/verify-web.mjs verify',
      'verify:quick': 'node --version',
      'verify:web': 'npm --prefix web run verify',
      'verify:e2e': 'node scripts/verify-web.mjs test:e2e',
    } }),
    'AGENTS.md': '# Full instructions\n',
    'README.md': '# Full\n',
    'web/package.json': '{}\n',
    'docs/worktrees.md': '# Web worktrees\n',
    'docs/database.md': '# Database\n',
    'knowledge/index.md': '# Wiki\n',
    '.agents/skills/baseline-ui/SKILL.md': '# UI\n',
    '.agents/skills/project-wiki/SKILL.md': '# Wiki\n',
    '.github/dependabot.yml':
      'updates:\n  - package-ecosystem: github-actions\n    directory: /\n' +
      '  - package-ecosystem: npm\n    directory: /web\n    schedule:\n      interval: weekly\n',
    '.github/workflows/verify.yml':
      'on:\n  pull_request:\n  pull_request_review:\n    types: [submitted, dismissed]\n' +
      'jobs:\n  verify:\n    steps:\n      - name: Review vendored skill changes\n' +
      '        run: node scripts/review-skills.mjs\n' +
      '      - name: Install web dependencies\n        run: npm ci --prefix web\n' +
      '      - run: npm run verify\n      - name: Install Chromium\n' +
      '        working-directory: web\n        run: playwright install chromium\n' +
      '      - run: npm run verify:e2e\n',
  };
  for (const [path, contents] of Object.entries(files)) {
    await mkdir(dirname(join(repo, path)), { recursive: true });
    await writeFile(join(repo, path), contents);
  }
  await mkdir(join(repo, '.claude/skills'), { recursive: true });
  await symlink('../../.agents/skills/baseline-ui', join(repo, '.claude/skills/baseline-ui'));
  run(repo, 'git', 'init', '--quiet');
  run(repo, 'git', 'add', '.');
  run(repo, 'git', '-c', 'user.name=Profile Test', '-c', 'user.email=test@example.invalid',
    'commit', '--quiet', '-m', 'Initialize starter fixture');
  return repo;
}

test('previews changes, leaves Full intact, and rejects dirty checkouts', async (t) => {
  const repo = await fixture(t);
  assert.match(run(repo, 'npm', 'run', 'profile', '--', 'lite'), /Remove web\/package.json/);
  assert.match(run(repo, 'npm', 'run', 'profile', '--', 'full', '--apply'), /as-is/);
  assert.equal(run(repo, 'git', 'status', '--short'), '');
  await writeFile(join(repo, 'README.md'), '# Local changes\n');
  const dirty = invoke(repo, 'npm', ['run', 'profile', '--', 'lite', '--apply']);
  assert.equal(dirty.status, 1);
  assert.match(dirty.stderr, /requires a clean Git checkout/);
  assert.equal(await readFile(join(repo, 'README.md'), 'utf8'), '# Local changes\n');
});

test('Core removes web and the UI group while keeping engineering workflows', async (t) => {
  const repo = await fixture(t);
  await writeFile(join(repo, 'web/.env'), 'LOCAL=1\n');
  run(repo, 'npm', 'run', 'profile', '--', 'core', '--apply');
  for (const path of ['web/package.json', '.agents/skills/baseline-ui', '.claude/skills/baseline-ui',
    'docs/worktrees.md']) {
    await assert.rejects(readFile(join(repo, path)), { code: 'ENOENT' });
  }
  assert.equal(await readFile(join(repo, 'web/.env'), 'utf8'), 'LOCAL=1\n');
  assert.match(await readFile(join(repo, 'knowledge/index.md'), 'utf8'), /Wiki/);
  assert.match(await readFile(join(repo, 'docs/database.md'), 'utf8'), /Database/);
  assert.match(await readFile(join(repo, '.github/workflows/verify.yml'), 'utf8'), /Review vendored skill changes/);
  assert.doesNotMatch(await readFile(join(repo, '.github/workflows/verify.yml'), 'utf8'), /Chromium|web|verify:e2e/);
  assert.doesNotMatch(await readFile(join(repo, '.github/dependabot.yml'), 'utf8'), /\/web/);
  run(repo, 'npm', 'run', 'verify');
});

test('Lite runs the Node script and verify command after removing the starter tools', async (t) => {
  const repo = await fixture(t);
  run(repo, 'npm', 'run', 'profile', '--', 'lite', '--apply');
  for (const path of ['web', 'knowledge', '.agents', '.claude', 'docs', 'scripts/profile.mjs']) {
    await assert.rejects(readFile(join(repo, path)), { code: 'ENOENT' });
  }
  assert.doesNotMatch(await readFile(join(repo, '.github/workflows/verify.yml'), 'utf8'), /skill|pull_request_review|web/);
  assert.match(run(repo, 'npm', 'start'), /Hello from Agentic Starter Lite/);
  run(repo, 'npm', 'run', 'verify');
});
