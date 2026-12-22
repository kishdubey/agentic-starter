import { spawn, execFileSync } from 'node:child_process';
import { watchFile, appendFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error('Usage: npm run db -- <command> [args...]');
  process.exit(2);
}

// Restrict server tools to the private socket. Never inherit a configured service or target.
const env = { ...process.env };
for (const key of Object.keys(env)) {
  if (key.startsWith('PG') || key === 'DATABASE_URL') delete env[key];
}
const socket = mkdtempSync(join(tmpdir(), 'starter-'));
const data = join(socket, 'data');
const schema = 'wt_' + randomBytes(8).toString('hex');
Object.assign(env, { PGHOST: socket, PGPORT: '5432', PGUSER: 'starter', PGDATABASE: 'postgres' });
const run = (program, ...parameters) => execFileSync(program, parameters, {
  env, stdio: ['ignore', 'ignore', 'inherit'],
});
let started = false;
let child;
let signal;
for (const name of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(name, () => {
    signal = name;
    if (child?.pid) {
      try { process.kill(-child.pid, name); } catch (error) {
        if (error.code !== 'ESRCH') throw error;
      }
    }
  });
}
try {
  run('initdb', '-D', data, '-U', 'starter', '--no-locale', '-E', 'UTF8',
    '--auth-local=trust', '--auth-host=reject');
  appendFileSync(join(data, 'postgresql.auto.conf'),
    "\nunix_socket_directories = '" + socket.replaceAll("'", "''") + "'\n");
  run('pg_ctl', '-D', data, '-l', join(socket, 'postgres.log'),
    '-o', "-c listen_addresses='' -c unix_socket_permissions=0700", '-w', 'start');
  started = true;
  run('psql', '-X', '-v', 'ON_ERROR_STOP=1', '-c',
    `CREATE SCHEMA ${schema}; ALTER ROLE starter SET search_path TO ${schema};`);
  const url = new URL('postgresql://starter@localhost/postgres');
  url.searchParams.set('host', socket);
  env.DATABASE_URL = url.href;
  env.DATABASE_SCHEMA = schema;
  child = spawn(command, args, { env, stdio: 'inherit', detached: true });
  watchFile(process.cwd(), { persistent: false, interval: 1000 }, (current, previous) => {
    if (!current.nlink || current.ino !== previous.ino) process.emit('SIGTERM');
  });
  const [code] = await once(child, 'exit');
  process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1);
} finally {
  if (started) run('pg_ctl', '-D', data, '-m', 'fast', '-w', 'stop');
  rmSync(socket, { recursive: true, force: true });
}
