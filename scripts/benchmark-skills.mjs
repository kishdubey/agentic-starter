import { execFileSync } from 'node:child_process';

const prompt = 'Reply only OK. Do not use tools or inspect files.';
const clients = {
  claude: ['-p', prompt, '--tools', '', '--no-session-persistence', '--strict-mcp-config',
    '--setting-sources', 'project', '--max-turns', '1', '--output-format', 'json'],
  codex: ['exec', '--ephemeral', '--json', '--sandbox', 'read-only', '--no-subagents', prompt],
};
const [client, consent] = process.argv.slice(2);
if (!Object.hasOwn(clients, client) || consent !== '--send') {
  console.error('Usage: node scripts/benchmark-skills.mjs <codex|claude> --send');
  console.error('Runs a real model request with your client settings and project context. Charges may apply.');
  process.exit(2);
}

const output = execFileSync(client, clients[client], {
  encoding: 'utf8', timeout: 90000, stdio: ['ignore', 'pipe', 'pipe'],
});
const result = client === 'claude' ? JSON.parse(output) :
  output.trim().split('\n').map(line => JSON.parse(line)).find(event => event.type === 'turn.completed');
const usage = result?.usage;
if (!Number.isFinite(usage?.input_tokens) || result.is_error) throw new Error('No successful usage report.');
const tokens = usage.input_tokens + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
console.log(JSON.stringify({ client, inputTokens: tokens, prompt }));
