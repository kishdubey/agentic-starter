import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

async function fixture(t, paths) {
  const repo = await mkdtemp(join(tmpdir(), 'starter-integrity-'));
  t.after(() => rm(repo, { recursive: true, force: true }));
  await Promise.all(['scripts', ...paths].map((path) => cp(join(root, path), join(repo, path), {
    recursive: true,
    verbatimSymlinks: true,
  })));
  return repo;
}

function run(repo, script, expectedError) {
  const result = spawnSync(process.execPath, [`scripts/${script}.mjs`], { cwd: repo, encoding: 'utf8' });
  if (expectedError) {
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, expectedError);
  } else {
    assert.equal(result.status, 0, result.stderr);
  }
}

test('checks skill references, metadata, and mirrors while allowing optional skills to be pruned', async (t) => {
  const repo = await fixture(t, ['.agents', '.claude', 'AGENTS.md', 'CLAUDE.md', 't3.json', 'knowledge']);
  const script = 'check-agent-files';
  await rm(join(repo, '.agents/skills/fixing-metadata'), { recursive: true, force: true });
  await rm(join(repo, '.claude/skills/fixing-metadata'), { force: true });
  run(repo, script);

  const playbook = join(repo, '.agents/skills/poteto-mode/playbooks/feature.md');
  const playbookBody = await readFile(playbook, 'utf8');
  await rm(playbook);
  run(repo, script, /Broken skill reference .*playbooks\/feature\.md/);
  await writeFile(playbook, playbookBody);

  const support = join(repo, '.agents/skills/poteto-mode/references/bugbot-triage.md');
  const supportBody = await readFile(support, 'utf8');
  await rm(support);
  run(repo, script, /Broken skill reference .*references\/bugbot-triage\.md/);
  await writeFile(support, supportBody);

  const skill = join(repo, '.agents/skills/poteto-mode/SKILL.md');
  const skillBody = await readFile(skill, 'utf8');
  await writeFile(skill, '---\nname: poteto-mode\ndescription: []\n---\n');
  run(repo, script, /malformed description in poteto-mode\/SKILL.md/);
  await writeFile(skill, skillBody);

  await rm(join(repo, '.claude/skills/poteto-mode'));
  run(repo, script, /Claude skill entries differ/);
});

test('checks wiki page titles, raw links, log dates, and schema links', async (t) => {
  const repo = await fixture(t, []);
  const wiki = join(repo, 'knowledge');
  await mkdir(join(wiki, 'pages'), { recursive: true });
  await mkdir(join(wiki, 'raw'));
  await writeFile(join(wiki, 'SCHEMA.md'), '# Schema\n');
  await writeFile(join(wiki, 'index.md'), '# Index\n[Page](pages/agent-workflow.md)\n');
  await writeFile(join(wiki, 'log.md'), '# Log\n');
  await writeFile(join(wiki, 'raw/starter-configuration.md'), '# Evidence\nObserved: 2026-12-21\n');
  await writeFile(join(wiki, 'pages/agent-workflow.md'),
    '# Workflow\nReviewed: 2026-12-21\n## Sources\n[Source](../raw/starter-configuration.md)\n');
  const script = 'wiki-lint';
  run(repo, script);

  for (const [path, edit, error] of [
    ['pages/agent-workflow.md', (body) => body.replace(/^# .*\n/, ''), /needs a top-level Markdown heading/],
    ['raw/starter-configuration.md', (body) => body + '\n[Missing](./absent.md)\n', /raw\/starter-configuration.md has a broken/],
    ['log.md', (body) => body + '\n- 2026-02-30 — Invalid date.\n', /log\.md entries need a valid date/],
    ['SCHEMA.md', (body) => body + '\n[Missing](./absent.md)\n', /SCHEMA.md has a broken/],
  ]) {
    const file = join(repo, 'knowledge', path);
    const original = await readFile(file, 'utf8');
    await writeFile(file, edit(original));
    run(repo, script, error);
    await writeFile(file, original);
  }
});
