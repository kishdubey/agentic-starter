import { spawn } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { once } from 'node:events';

import './ensure-local-env.mjs';

for (let attempt = 0; attempt < 10; attempt++) {
  const child = spawn(process.execPath, ['.next/standalone/server.js'], {
    env: { ...process.env, HOSTNAME: '127.0.0.1', PORT: String(randomInt(49152, 65536)) },
    stdio: ['ignore', 'inherit', 'pipe'],
  });
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', (chunk) => {
    stderr += chunk;
  });
  const [code, signal] = await once(child, 'close');

  if (code === 1 && stderr.includes("code: 'EADDRINUSE'")) continue;
  process.stderr.write(stderr);
  process.exitCode = code ?? (signal ? 1 : 0);
  break;
}

if (process.exitCode === undefined) {
  console.error('Could not bind a loopback port for the standalone server.');
  process.exitCode = 1;
}
