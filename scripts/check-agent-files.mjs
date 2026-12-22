import { readFile, readdir, realpath, stat } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const codexSkills = new URL('.agents/skills/', root);
const claudeSkills = new URL('.claude/skills/', root);
const skillNames = (await readdir(codexSkills, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const requiredSkills = ['poteto-mode', 'project-wiki', 'project-agent-reach'];
// These files are loaded by the skill host or launcher rather than linked in Markdown.
const implicitSupportFiles = {
  'improve-ui': ['agents/openai.yaml'],
  statechart: [
    'scripts/statechart', 'scripts/ir.ts', 'scripts/package.json', 'scripts/pipeline.ts',
    'scripts/run.ts', 'scripts/tsconfig.json', 'scripts/worker.ts',
  ],
};
const markdownLink = /\[[^\]\n]+\]\(([^)\s]+)\)/g;
const supportPath = /`((?:\.\.?\/)*(?:playbooks|references|scripts|agents)\/[\w./-]+)`/g;

function checkMetadata(name, body) {
  const frontmatter = body.match(/^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*\r?$/m);
  if (frontmatter?.index !== 0) throw new Error(`Missing frontmatter in ${name}/SKILL.md.`);
  const fields = new Map();
  if (/^(?![ \t#]|[\w-]+:[ \t]|[\w-]+:\r?$)\S/m.test(frontmatter[1])) {
    throw new Error(`Malformed frontmatter in ${name}/SKILL.md.`);
  }
  for (const field of frontmatter[1].matchAll(/^([\w-]+):[ \t]*([^\r\n]*)(?:\r?\n([ \t]+[^\n]*(?:\n[ \t]+[^\n]*)*))?/gm)) {
    if (fields.has(field[1])) throw new Error(`Duplicate ${field[1]} in ${name}/SKILL.md.`);
    fields.set(field[1], { value: field[2].trim(), continuation: field[3]?.trim() });
  }
  const unquote = (value) => value?.replace(/^(['"])(.*)\1$/, '$2').trim();
  const description = fields.get('description');
  const value = description?.value;
  const block = /^[>|][+-]?$/.test(value ?? '');
  const quoted = /^(['"]).*\1$/.test(value ?? '');
  const plain = value && !/^[>|[\]{}!&*#@%'"]|^[-?:](?:\s|$)|:\s|:\s*$/.test(value) &&
    !/^(?:true|false|null|~|[+-]?\d+(?:\.\d+)?)$/i.test(value);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64 ||
      unquote(fields.get('name')?.value) !== name) {
    throw new Error(`The name in ${name}/SKILL.md must match the skill directory.`);
  }
  if (!(block ? description.continuation : (quoted || plain) && unquote(value))) {
    throw new Error(`Missing or malformed description in ${name}/SKILL.md.`);
  }
}

async function checkSupportFiles(folder, skill = folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      await checkSupportFiles(new URL(`${entry.name}/`, folder), skill);
    } else if (entry.name.endsWith('.md')) {
      const document = new URL(entry.name, folder);
      const body = await readFile(document, 'utf8');
      const paths = [
        ...[...body.matchAll(supportPath)].map((match) => [match[1], match[1].startsWith('.') ? document : skill]),
        ...[...body.matchAll(markdownLink)].map((match) => match[1])
          .filter((href) => !href.startsWith('//') && /\.[a-z0-9]+(?:[?#].*)?$/i.test(href) &&
            !/^(?:[a-z][a-z\d+.-]*:|#)/i.test(href)).map((href) => [href, document]),
      ];
      for (const [path, base] of paths) {
        const target = new URL(path, base);
        target.search = '';
        target.hash = '';
        if (!target.href.startsWith(root.href) ||
            !(await stat(target).catch(() => undefined))?.isFile()) {
          throw new Error(`Broken skill reference in ${document.pathname.slice(root.pathname.length)}: ${path}`);
        }
      }
    }
  }
}

for (const required of requiredSkills) {
  if (!skillNames.includes(required)) throw new Error(`Missing skill: ${required}`);
}

const claudeNames = (await readdir(claudeSkills)).sort();
if (JSON.stringify(claudeNames) !== JSON.stringify(skillNames)) {
  throw new Error('The Claude skill entries differ from .agents/skills.');
}

for (const name of skillNames) {
  const canonical = new URL(`${name}/`, codexSkills);
  const mirror = new URL(`${name}/`, claudeSkills);
  if (await realpath(mirror).catch(() => undefined) !== await realpath(canonical)) {
    throw new Error(`Broken Claude skill link: ${name}`);
  }
  checkMetadata(name, await readFile(new URL('SKILL.md', canonical), 'utf8'));
  await checkSupportFiles(canonical);
  for (const path of implicitSupportFiles[name] ?? []) {
    if (!(await stat(new URL(path, canonical)).catch(() => undefined))?.isFile()) {
      throw new Error(`Missing skill support file: ${name}/${path}`);
    }
  }
}

const claude = (await readFile(new URL('CLAUDE.md', root), 'utf8')).trim();
if (claude !== '@AGENTS.md') throw new Error('CLAUDE.md should import AGENTS.md.');
await stat(new URL('AGENTS.md', root));

const t3 = JSON.parse(await readFile(new URL('t3.json', root), 'utf8'));
if (t3.defaultThreadEnvMode !== 'worktree' ||
    !t3.scripts?.some((script) => script.name === 'Verify' && script.command === 'npm run verify')) {
  throw new Error('T3 must default to worktrees and offer the shared Verify action.');
}

console.log(`Agent configuration passed (${skillNames.length} mirrored skills).`);
