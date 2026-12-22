import { readFile, readdir, realpath } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = new URL('../', import.meta.url);
const wiki = new URL('knowledge/', repo);
const repoPath = await realpath(repo);
const dateFormat = String.raw`\d{4}-\d{2}-\d{2}`;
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
    const file = new URL(href, from);
    file.hash = '';
    file.search = '';
    const target = file.href.startsWith(repo.href) && await realpath(file).catch((error) => {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return undefined;
      throw error;
    });
    const exists = target && (target === repoPath || target.startsWith(repoPath + sep));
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

function validDate(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function checkDateLine(file, markdown, field, required) {
  const lines = [...markdown.matchAll(new RegExp(`^${field}:[ \\t]*(.*)$`, 'gm'))];
  if (lines.length === 0 && !required) return;
  if (lines.length !== 1 || !validDate(lines[0][1].trim())) {
    errors.push(`${label(file)} needs one valid ${field}: YYYY-MM-DD line.`);
  }
}

async function readMarkdown(file, requireTitle = true) {
  const body = (await readFile(file, 'utf8')).replace(/\r\n/g, '\n');
  const markdown = body.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[ \t]*$|(?![\s\S]))/gm, '');
  if (requireTitle && !/^# [ \t]*\S/m.test(markdown)) {
    errors.push(`${label(file)} needs a top-level Markdown heading.`);
  }
  return markdown;
}

const index = new URL('index.md', wiki);
const indexed = new Set(await localLinks(index, await readMarkdown(index)));
const pages = await readPages('pages/');
const sources = await readPages('raw/');

const schema = new URL('SCHEMA.md', wiki);
await localLinks(schema, await readMarkdown(schema));

const log = new URL('log.md', wiki);
const logBody = await readMarkdown(log);
await localLinks(log, logBody);
const datedEntry = new RegExp(`^- (${dateFormat}) — \\S`);
for (const entry of logBody.matchAll(/^[-*+] .*$/gm)) {
  const date = entry[0].match(datedEntry)?.[1];
  if (!date || !validDate(date)) {
    errors.push(`${label(log)} entries need a valid date and summary (- YYYY-MM-DD — summary).`);
  }
}

for (const href of sources) {
  const source = new URL(href);
  const markdown = await readMarkdown(source, false);
  checkDateLine(source, markdown, 'Observed', false);
  await localLinks(source, markdown);
}

for (const href of pages) {
  const page = new URL(href);
  if (!indexed.has(href)) errors.push(`${label(page)} is missing from knowledge/index.md.`);
  const markdown = await readMarkdown(page);
  checkDateLine(page, markdown, 'Reviewed', true);
  await localLinks(page, markdown);
  const sourceBlock = markdown.match(/^## Sources[ \t]*\n([\s\S]*)/m)?.[1] ?? '';
  const cited = [...sourceBlock.matchAll(markdownLink)].map((match) => new URL(match[1], page).href);
  if (cited.length === 0 || cited.some((link) => !sources.has(link)) || /^#{1,2}[ \t]/m.test(sourceBlock)) {
    errors.push(`${label(page)} needs a final Sources section linking to records in knowledge/raw/.`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Wiki checks passed (${pages.size} pages, ${sources.size} source records).`);
}
