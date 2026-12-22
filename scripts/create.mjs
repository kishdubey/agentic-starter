#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { lstatSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const template = 'kishdubey/agentic-starter';
const profiles = ['full', 'core', 'lite'];
const usage = 'Usage: npx https://github.com/kishdubey/agentic-starter/archive/refs/heads/main.tar.gz [owner/]name [--profile full|core|lite]';
const credentials = ['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential'];

function run(cwd, executable, args, capture = false) {
  return execFileSync(executable, args, {
    cwd, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    env: { ...process.env, GH_HOST: 'github.com' },
  })?.trim();
}

export async function create(args, { cwd = process.cwd(), execute = run, ask, pause = sleep } = {}) {
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) return console.log(usage);
  const [target, flag, value] = args;
  if (![1, 3].includes(args.length) || (args.length === 3 && flag !== '--profile') ||
      !/^(?:[a-z\d][a-z\d-]*\/)?[a-z\d_][a-z\d_.-]{0,99}$/i.test(target) || /\.git$/i.test(target)) {
    throw new Error(usage);
  }
  const name = target.split('/').at(-1);
  const dir = join(cwd, name);
  if (lstatSync(dir, { throwIfNoEntry: false })) throw new Error('Destination already exists: ' + dir);
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major !== 22 || minor < 24) throw new Error('Use Node.js 22.24.0 or a newer 22.x release.');
  const user = JSON.parse(execute(cwd, 'gh', ['api', 'user', '--jq', '{login,id}'], true));
  const repo = target.includes('/') ? target : user.login + '/' + name;
  execute(cwd, 'git', ['--version'], true);
  console.log('Private repository: github.com/' + repo + '\nLocal directory: ' + dir);
  const profile = (value ?? await ask()).trim().toLowerCase() || 'full';
  if (!profiles.includes(profile)) throw new Error(usage);

  execute(cwd, 'gh', ['repo', 'create', repo, '--private', '--template', template]);
  const url = 'https://github.com/' + repo;
  let step = 'template generation';
  try {
    // GitHub can accept clones before it has populated the default branch.
    console.log('Waiting for GitHub to copy the template…');
    for (let attempt = 0; ; attempt++) {
      const head = execute(cwd, 'git', [...credentials, 'ls-remote', url + '.git', 'HEAD'], true);
      if (/^[a-f0-9]{40}\s+HEAD$/.test(head)) break;
      if (attempt === 30) throw new Error('No default commit yet. When files appear on GitHub, clone the repo and follow manual setup.');
      await pause(2000);
    }
    step = 'clone';
    execute(cwd, 'git', [...credentials, 'clone', url + '.git', dir]);
    const git = (...parts) => execute(dir, 'git', parts, true);
    git('cat-file', '-e', 'HEAD:package.json');
    if (git('remote', 'get-url', 'origin') !== url + '.git' || git('status', '--porcelain')) {
      throw new Error('Expected a clean clone with the new repository as origin.');
    }
    const npm = (...parts) => execute(dir, 'npm', parts);
    step = 'setup';
    npm('run', 'setup');
    step = 'profile selection';
    if (profile === 'full') {
      npm('ci', '--prefix', 'web', '--ignore-scripts');
    } else {
      npm('run', 'profile', '--', profile, '--apply');
    }
    step = 'verification';
    npm('run', 'verify');
    if (profile !== 'full') {
      step = 'profile commit';
      git('add', '-u');
      if (profile === 'lite') git('add', '--', 'scripts/main.mjs', 'tests/main.test.mjs');
      git('-c', 'user.name=' + user.login, '-c',
        'user.email=' + user.id + '+' + user.login + '@users.noreply.github.com',
        'commit', '-m', 'Initialize ' + profile + ' profile');
      step = 'profile push';
      git(...credentials, 'push', 'origin', 'HEAD');
    }
    console.log('Ready: ' + url + ' (' + profile + ')\nNext: cd ' + name);
  } catch (error) {
    throw new Error('Created ' + url + ' but failed during ' + step +
      '. Keep the repository and resume from that step. Local destination: ' + dir + '\n' + error.message);
  }
}

async function prompt() {
  if (!process.stdin.isTTY) throw new Error('Choose a profile with --profile full|core|lite.');
  const reader = createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log('Full: Next.js app  |  Core: API or library  |  Lite: Node script');
    return await reader.question('Profile [full]: ');
  } finally {
    reader.close();
  }
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  create(process.argv.slice(2), { ask: prompt }).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
