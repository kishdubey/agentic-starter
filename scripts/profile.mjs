import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const coreRemovals = ['scripts/create.mjs', 'tests/create.test.mjs', 'web', 'scripts/verify-web.mjs', 'docs/worktrees.md'];
const liteRemovals = [
  '.agents', '.claude', '.github/ISSUE_TEMPLATE', '.github/pull_request_template.md',
  '.github/workflows/skill-review.yml', 'docs', 'knowledge', 'third_party', 't3.json',
  'scripts/setup-actions.mjs', 'tests/setup-actions.test.mjs',
  'scripts/check-agent-files.mjs', 'scripts/benchmark-skills.mjs', 'scripts/db.mjs', 'scripts/profile.mjs',
  'scripts/reach.mjs', 'scripts/review-skills.mjs', 'scripts/skills.mjs', 'scripts/skill-manifest.json',
  'scripts/wiki-lint.mjs', 'tests/db.test.mjs', 'tests/integrity.test.mjs',
  'tests/profile.test.mjs', 'tests/reach.test.mjs', 'tests/skills.test.mjs',
  'tests/review-skills.test.mjs', 'tests/verify-web.test.mjs',
];

const liteReadme = `# Agentic Starter Lite

A dependency-free Node.js script starter.

Use the Node.js version in \`.node-version\`. Run \`npm start\` for the example
script and \`npm run verify\` for its test. GitHub Actions runs the same checks
on pull requests and pushes to main.

See [AGENTS.md](AGENTS.md) for project instructions.
`;
const liteAgents = `# Project instructions

- Keep changes focused and add a test when behavior changes.
- Run \`npm run verify\` before handing off a change.
- Keep credentials and local data out of Git.
`;
const coreAgents = `# Project instructions

- Read the issue and acceptance checks first. Use one writing agent per worktree. Review the exact commit in a separate read-only session.
- Use \`poteto-mode\` for substantial work and \`project-wiki\` to query or update [project knowledge](knowledge/index.md). Check claims against source, tests and [decisions](docs/decisions/).
- When installed, use \`project-agent-reach\` for public links when built-in browsing falls short. Keep secrets, signed URLs and production data outside agent worktrees.
- Run \`npm run verify\` before handoff. Report the results and any untested paths.
- Get explicit authorization for pushes, PRs, merges, deployments and other external writes.
`;

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}

function read(path) {
  return readFileSync(resolve(root, path), 'utf8');
}

function json(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

function pathInfo(path) {
  return lstatSync(resolve(root, path), { throwIfNoEntry: false });
}

async function makePlan(profile, tracked) {
  const lite = profile === 'lite';
  const removals = [
    ...coreRemovals,
    ...(lite ? liteRemovals : (await import('./skills.mjs')).skillRemovalPaths('ui')),
  ];
  const remove = [...tracked].filter((path) =>
    removals.some((target) => path === target || path.startsWith(target + '/')));
  const pkg = JSON.parse(read('package.json'));
  delete pkg.bin;
  delete pkg.files;
  const scripts = pkg.scripts;
  delete scripts['verify:web'];
  delete scripts['verify:e2e'];
  scripts.verify = 'npm run verify:quick';
  const coreLinks = [
    ['Starter profiles', 'docs/profiles.md'],
    ['Skill groups', 'docs/skills.md'],
    ['Database helper', 'docs/database.md'],
  ].filter(([, path]) => tracked.has(path)).map(([label, path]) => `- [${label}](${path})\n`).join('');
  const coreReadme = `# Agentic Starter Core

A starter for projects that want shared agent instructions, engineering
playbooks, a Markdown wiki and Agent Reach.

Use the Node.js version in \`.node-version\` and run \`npm run verify\`. GitHub Actions
runs the same checks on pull requests and pushes to main. Add your product checks
to \`verify\` in [package.json](package.json).

- [Agent instructions](AGENTS.md)
- [Project wiki](knowledge/index.md)
- [Pstack provenance](third_party/pstack/PROVENANCE.md)
- [Agent Reach launcher](scripts/reach.mjs)
${coreLinks}
`;
  let workflow = read('.github/workflows/verify.yml')
    .replace(/^    env:\n      NEXT_TELEMETRY_DISABLED:.*\n/m, '')
    .replace(/^      - name: (?:Install web dependencies|Install Chromium)\n(?: {8,}[^\n]*\n)*/gm, '')
    .replace(/^      - run: npm run verify:e2e\n/m, '');
  if (lite) {
    workflow = workflow
      .replace(/^  pull-requests: read\n/m, '')
      .replace(/^  pull_request_review:\n    types: \[submitted, dismissed\]\n/m, '')
      .replace(/^      - name: Review vendored skill changes\n(?: {8,}[^\n]*\n)*/m, '')
      .replace(/^          fetch-depth: 0\n/m, '');
  }
  const dependabot = read('.github/dependabot.yml')
    .replace(/^  - package-ecosystem: npm\n    directory: \/web\n(?: {4,}[^\n]*\n)*/m, '');
  const edit = new Map([
    ['README.md', lite ? liteReadme : coreReadme],
    ['AGENTS.md', lite ? liteAgents : coreAgents],
    ['package.json', json(lite ? {
      name: pkg.name, private: pkg.private, type: pkg.type, engines: pkg.engines,
      scripts: { start: 'node scripts/main.mjs', verify: 'node --test tests/*.test.mjs' },
    } : pkg)],
    ['.github/workflows/verify.yml', workflow],
    ['.github/dependabot.yml', dependabot],
  ]);
  if (!lite && tracked.has('docs/dogfooding.md')) {
    edit.set('docs/dogfooding.md', read('docs/dogfooding.md')
      .replace(/ A good web task is [^\n]*/, '')
      .replace(/^- Give one agent [^\n]*/m,
        '- Give one agent the issue and acceptance checks. Add a test for each changed behavior.')
      .replace(' the README prompt.', ' a read-only request to find the project review workflow.'));
  }
  const add = new Map();
  if (lite) {
    add.set('scripts/main.mjs', "console.log('Hello from Agentic Starter Lite.');\n");
    add.set('tests/main.test.mjs', [
      "import assert from 'node:assert/strict';",
      "import { execFileSync } from 'node:child_process';",
      "import { test } from 'node:test';",
      "",
      "test('the starter script runs', () => {",
      "  const output = execFileSync(process.execPath, ['scripts/main.mjs'], { encoding: 'utf8' });",
      "  assert.equal(output.trim(), 'Hello from Agentic Starter Lite.');",
      "});",
      "",
    ].join('\n'));
  }
  return { remove, edit, add };
}

async function main([profile, ...flags]) {
  if (!['lite', 'core', 'full'].includes(profile) ||
      flags.length > 1 || (flags.length === 1 && flags[0] !== '--apply')) {
    throw new Error('Usage: npm run profile -- lite|core|full [--apply]');
  }
  if (profile === 'full') {
    console.log('Full keeps the current checkout as-is.');
    return;
  }
  const apply = flags.length === 1;
  if (git('rev-parse', '--show-prefix').trim() !== '') {
    throw new Error('Run this command in a Git checkout of the starter.');
  }
  if (git('ls-files', '-v', '-z').split('\0').some((entry) => entry && !entry.startsWith('H '))) {
    throw new Error('Use a complete checkout with all tracked files visible to Git.');
  }
  if (apply && git('status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none').trim()) {
    throw new Error('Applying a profile requires a clean Git checkout.');
  }
  const tracked = new Set(git('ls-files', '-z').split('\0').filter(Boolean));
  if (apply && git('ls-files', '--others', '-z', '--', '.agents/skills', '.claude/skills')) {
    throw new Error('Move ignored local files out of skill directories before applying a profile.');
  }
  const { remove, edit, add } = await makePlan(profile, tracked);
  for (const [path, contents] of edit) {
    if (!tracked.has(path) || !pathInfo(path)?.isFile()) {
      throw new Error(`Expected a tracked regular file at ${path}.`);
    }
    if (read(path) === contents) edit.delete(path);
  }
  for (const path of remove) {
    const info = pathInfo(path);
    if (!info?.isFile() && !info?.isSymbolicLink()) {
      throw new Error(`Expected a tracked file at ${path}.`);
    }
  }
  for (const path of add.keys()) {
    if (pathInfo(path)) throw new Error(`Cannot create ${path} because it already exists.`);
    const parent = pathInfo(dirname(path));
    if (parent && !parent.isDirectory()) throw new Error(`Expected a directory at ${dirname(path)}.`);
  }
  if (apply) {
    const directories = new Set();
    for (const path of remove) {
      unlinkSync(resolve(root, path));
      for (let parent = dirname(path); parent !== '.'; parent = dirname(parent)) {
        directories.add(parent);
      }
    }
    for (const path of [...directories].sort((first, second) => second.length - first.length)) {
      try {
        rmdirSync(resolve(root, path));
      } catch (error) {
        if (!['ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error;
      }
    }
    for (const [path, contents] of edit) writeFileSync(resolve(root, path), contents);
    for (const [path, contents] of add) {
      mkdirSync(resolve(root, dirname(path)), { recursive: true });
      writeFileSync(resolve(root, path), contents, { flag: 'wx' });
    }
  }
  console.log(`${profile}: ${apply ? 'applied' : 'preview (pass --apply to write changes)'}`);
  for (const [action, paths] of [['Remove', remove], ['Update', edit.keys()], ['Create', add.keys()]]) {
    for (const path of paths) console.log(`${action} ${path}`);
  }
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
