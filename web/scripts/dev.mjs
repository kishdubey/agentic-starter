import './ensure-local-env.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { watchFile } from 'node:fs';

const child = spawn(process.execPath, [
  'node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1', '--port', '0',
  ...process.argv.slice(2),
], { stdio: 'inherit', detached: true });

function stop(signal) {
  if (!child.pid) return;
  try { process.kill(-child.pid, signal); } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}
for (const name of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(name, () => stop(name));
watchFile(process.cwd(), { persistent: false, interval: 1000 }, (current, previous) => {
  if (!current.nlink || current.ino !== previous.ino) stop('SIGTERM');
});
const [code, signal] = await once(child, 'exit');
process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1);
