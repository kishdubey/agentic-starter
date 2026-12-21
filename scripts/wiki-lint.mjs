import { readFile, readdir, stat } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = new URL('../', import.meta.url);
const wiki = new URL('knowledge/', repo);
const errors = [];
const markdownLink = /(?<!!)\[[^\]\n]+\]\(([^)\s]+)\)/g;

function label(url) {
  return relative(fileURLToPath(repo), fileURLToPath(url));
}

async function localLinks(from, body) {
  const local = [];
  for (const match of body.matchAll(markdownLink)) {
    const href = match[1];
    if (href.startsWith('#') || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) continue;
    const target = new URL(href, from);
    const file = new URL(target.pathname, target);
    const exists = file.href.startsWith(repo.href) && await stat(file).catch((error) => {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return undefined;
      throw error;
    });
    if (!exists) {
      errors.push(`${label(from)} has a broken or out-of-repo link to ${href}.`);
      continue;
    }
    local.push(file.href);
  }
  return local;
}

async function readPages(folder) {
  const files = await readdir(new URL(folder, wiki), { withFileTypes: true });
  return new Set(files.filter((file) => file.isFile() && file.name.endsWith('.md')).map((file) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(file.name)) {
      errors.push(`${folder}${file.name} should use a kebab-case Markdown filename.`);
    }
    return new URL(`${folder}${file.name}`, wiki).href;
  }));
}

const index = new URL('index.md', wiki);
const indexBody = await readFile(index, 'utf8');
const indexed = new Set(await localLinks(index, indexBody));
const pages = await readPages('pages/');
const sources = await readPages('raw/');

for (const href of pages) {
  const page = new URL(href);
  if (!indexed.has(href)) errors.push(`${label(page)} is missing from knowledge/index.md.`);
  const markdown = await readFile(page, 'utf8');
  const date = markdown.match(/^Reviewed: (\d{4}-\d{2}-\d{2})\r?$/m)?.[1];
  const reviewed = date && new Date(`${date}T00:00:00Z`);
  if (!reviewed || Number.isNaN(reviewed.getTime()) || reviewed.toISOString().slice(0, 10) !== date) {
    errors.push(`${label(page)} needs a valid Reviewed: YYYY-MM-DD line.`);
  }
  await localLinks(page, markdown);
  const sourceBlock = markdown.match(/^## Sources[ \t]*\r?\n([\s\S]*)/m)?.[1] ?? '';
  const cited = [...sourceBlock.matchAll(markdownLink)].map((match) => new URL(match[1], page).href);
  if (cited.length === 0 || cited.some((link) => !sources.has(link)) || /^## /m.test(sourceBlock)) {
    errors.push(`${label(page)} needs a final Sources section linking to records in knowledge/raw/.`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Wiki checks passed (${pages.size} pages, ${sources.size} source records).`);
}
