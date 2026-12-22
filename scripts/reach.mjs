import { spawnSync } from 'node:child_process';

const version = '1.6.2';
const release = `https://github.com/Panniantong/Agent-Reach/releases/download/v${version}/agent-reach.zip`;
const usage = 'Usage: npm run --silent reach -- version | web read <public-http(s)-url>';
const args = process.argv.slice(2);
const versionOnly = args.length === 1 && args[0] === 'version';

// Accept the previously documented spelling while keeping the request on the web channel.
const legacyRead = args.length === 4 && args[0] === 'read'
  && args[2] === '--backend' && args[3] === 'public-web';
const webRead = args.length === 3 && args[0] === 'web' && args[1] === 'read';
const target = legacyRead ? args[1] : args[2];

function publicWebTarget(value) {
  // Agent Reach's pinned web adapter validates public hosts and IP literals.
  if (!/^https?:\/\//i.test(value) || /[\s\\\x00-\x1f\x7f]/.test(value)) {
    return false;
  }
  const url = URL.parse(value);
  return url && url.hostname && !url.username && !url.password;
}

function installedVersion(stdout) {
  try {
    const reply = JSON.parse(stdout);
    return reply.schema_version === 1 && reply.ok === true ? reply.result?.version : undefined;
  } catch {
    return undefined;
  }
}

function main() {
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) {
    console.log(usage);
    return 0;
  }
  if (!versionOnly && (!(legacyRead || webRead) || !publicWebTarget(target))) {
    console.error(usage);
    return 2;
  }

  const probe = spawnSync('agent-reach', ['version'], { encoding: 'utf8', timeout: 5000 });
  const detectedVersion = probe.status === 0 ? installedVersion(probe.stdout) : undefined;
  const installed = detectedVersion === version;
  if (versionOnly && installed) {
    process.stdout.write(probe.stdout);
    return 0;
  }

  // In 1.6.2, the generic web channel calls its anonymous reader "jina".
  const commandArgs = versionOnly ? ['version'] : ['web', 'read', target, '--backend', 'jina'];
  const command = installed ? 'agent-reach' : 'uvx';
  const prefix = installed ? [] : ['--from', release, 'agent-reach'];
  const result = spawnSync(command, [...prefix, ...commandArgs], { stdio: 'inherit' });

  if (result.error?.code === 'ENOENT' && !installed) {
    const local = detectedVersion ? `Found Agent Reach ${detectedVersion} on PATH.` : 'Agent Reach was unavailable on PATH.';
    console.error(`${local} Put Agent Reach ${version} or uvx on PATH. Install uv from https://docs.astral.sh/uv/getting-started/installation/.`);
    return 127;
  }
  if (result.error || result.signal) {
    console.error(`Could not finish running ${command}: ${result.error?.message ?? result.signal}.`);
  }
  return result.status ?? 1;
}

process.exitCode = main();
