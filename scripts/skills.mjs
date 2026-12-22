import { lstat, readFile, readdir, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import manifest from './skill-manifest.json' with { type: 'json' };

const repo = new URL('../', import.meta.url);
const canonical = '.agents/skills';
const mirrors = '.claude/skills';

export function skillRemovalPaths(group) {
  const entry = Object.hasOwn(manifest, group) && manifest[group];
  if (!entry?.removable) throw new Error('Choose a removable group: ui or reach.');
  return entry.skills.flatMap((name) => [`${canonical}/${name}`, `${mirrors}/${name}`]);
}

async function inventory() {
  const entries = await readdir(new URL(canonical + '/', repo), { withFileTypes: true });
  return Promise.all(entries.filter((entry) => entry.isDirectory()).map(async ({ name }) => {
    const group = Object.keys(manifest).find((key) => manifest[key].skills.includes(name)) ?? 'local';
    const document = await readFile(new URL(`${canonical}/${name}/SKILL.md`, repo), 'utf8');
    const metadata = document.match(/^---[ \t]*\r?\n[\s\S]*?^---[ \t]*(?:\r?\n|$)/m);
    if (metadata?.index !== 0) throw new Error(`Missing frontmatter in ${name}/SKILL.md.`);
    return { name, group, bytes: Buffer.byteLength(metadata[0], 'utf8') };
  }));
}

async function list() {
  const skills = await inventory();
  for (const { name, group, bytes } of skills.sort((a, b) => a.name.localeCompare(b.name))) {
    console.log(`${name}\t${group}\t${bytes} metadata bytes`);
  }
  const total = skills.reduce((bytes, skill) => bytes + skill.bytes, 0);
  console.log(`${skills.length} installed skills, ${total} metadata bytes total.`);
}

async function updates() {
  const installed = new Set((await inventory()).map(({ group }) => group));
  for (const [group, { upstream }] of Object.entries(manifest)) {
    if (!upstream || !installed.has(group)) continue;
    const { repository, pin, kind, commit } = upstream;
    const endpoint = kind === 'release' ? 'releases/latest' : 'commits/HEAD';
    const pinned = commit ? `${pin} (${commit})` : pin;
    try {
      const response = await fetch(`https://api.github.com/repos/${repository}/${endpoint}`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
      const body = await response.json();
      const latest = kind === 'release' ? body.tag_name : body.sha;
      const valid = kind === 'release' ? /^[\w.-]+$/ : /^[a-f0-9]{40}$/;
      if (typeof latest !== 'string' || !valid.test(latest)) throw new Error('unexpected GitHub response');
      console.log(`${group}: pinned ${pinned}, latest ${latest} (${latest === pin ? 'matches pin' : 'review upstream changes'})`);
      if (latest !== pin) console.log(`  https://github.com/${repository}/compare/${pin}...${latest}`);
    } catch (error) {
      console.error(`${group}: pinned ${pinned}, latest unavailable (${error.message})`);
      process.exitCode = 1;
    }
  }
}

async function remove(group, apply) {
  const paths = skillRemovalPaths(group);
  // Refuse to follow redirected parent directories when removing a skill tree.
  for (const parent of ['.agents', canonical, '.claude', mirrors]) {
    const info = await lstat(new URL(parent, repo)).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (info && !info.isDirectory()) throw new Error(`Expected a directory at ${parent}.`);
  }
  for (const path of paths) {
    if (apply) await rm(new URL(path, repo), { recursive: true, force: true });
    console.log(`${apply ? 'Removed if present' : 'Would remove if present'} ${path}`);
  }
  if (!apply) console.log('Pass --apply to remove these paths.');
}

async function main([command, group, option, ...rest]) {
  if (command === 'list' && !group) return list();
  if (command === 'updates' && !group) return updates();
  if (command === 'remove' && group && (!option || option === '--apply') && !rest.length) {
    return remove(group, option === '--apply');
  }
  throw new Error('Usage: npm run skills -- list | updates | remove <ui|reach> [--apply]');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
