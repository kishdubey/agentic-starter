import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

if (!existsSync('web')) {
  console.log('No web directory. Skipping the optional web checks.');
} else if (!existsSync('web/package.json') || !existsSync('web/node_modules/.bin/next')) {
  console.error('Web profile incomplete. Check web/package.json and run npm ci --prefix web.');
  process.exitCode = 1;
} else {
  const result = spawnSync('npm', ['--prefix', 'web', 'run', process.argv[2]], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
