import { readFile, readdir, realpath, stat } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const codexSkills = new URL('.agents/skills/', root);
const claudeSkills = new URL('.claude/skills/', root);
const skillNames = (await readdir(codexSkills, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const requiredSkills = [
  'poteto-mode',
  'project-wiki',
  'project-agent-reach',
  'baseline-ui',
  'create-design-md',
  'fixing-accessibility',
  'fixing-metadata',
  'fixing-motion-performance',
  'improve-ui',
];

for (const required of requiredSkills) {
  if (!skillNames.includes(required)) throw new Error(`Missing skill: ${required}`);
}

const claudeNames = (await readdir(claudeSkills)).sort();
if (JSON.stringify(claudeNames) !== JSON.stringify(skillNames)) {
  throw new Error('The Claude skill entries differ from .agents/skills.');
}

for (const name of skillNames) {
  const canonical = new URL(`${name}/SKILL.md`, codexSkills);
  const mirror = new URL(`${name}/SKILL.md`, claudeSkills);
  if (!(await stat(canonical)).isFile() || await realpath(mirror) !== await realpath(canonical)) {
    throw new Error(`Broken Claude skill link: ${name}`);
  }
}

const claude = (await readFile(new URL('CLAUDE.md', root), 'utf8')).trim();
if (claude !== '@AGENTS.md') throw new Error('CLAUDE.md should import AGENTS.md.');
await stat(new URL('AGENTS.md', root));

const t3 = JSON.parse(await readFile(new URL('t3.json', root), 'utf8'));
if (t3.defaultThreadEnvMode !== 'worktree' ||
    !t3.scripts.some((script) => script.name === 'Verify' && script.command === 'npm run verify')) {
  throw new Error('T3 must default to worktrees and offer the shared Verify action.');
}

console.log(`Agent configuration passed (${skillNames.length} mirrored skills).`);
