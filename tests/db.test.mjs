import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { promisify } from 'node:util';

const run = promisify(execFile);
test('database wrapper needs an explicit command', async () => {
  await assert.rejects(run(process.execPath, ['scripts/db.mjs']), /Usage:/);
});

test('private PostgreSQL instances isolate parallel commands and clean up on failure',
  { skip: process.env.STARTER_TEST_POSTGRES !== '1' }, async () => {
    const probe = `
      const { execFileSync } = require('node:child_process');
      const sql = 'create table public.probe(id int); select pg_sleep(0.2); select current_schema()';
      const out = execFileSync('psql', ['-XqAt', '-v', 'ON_ERROR_STOP=1', '-c', sql], {encoding:'utf8'});
      console.log(JSON.stringify([process.env.PGHOST, out.trim(), process.env.DATABASE_SCHEMA]));
      process.exitCode = Number(process.argv[1]);
    `;
    async function attempt(code) {
      const result = await run(process.execPath, ['scripts/db.mjs', process.execPath, '-e', probe, String(code)],
        { env: { ...process.env, PGHOST: 'bad.invalid', DATABASE_URL: 'bad' } }
      ).catch(error => error);
      assert.equal(result.code ?? 0, code, result.stderr);
      const [socket, actual, expected] = JSON.parse(result.stdout);
      assert.equal(existsSync(socket), false);
      assert.match(actual, /^wt_[0-9a-f]{16}$/);
      assert.equal(actual, expected);
      return actual;
    }
    const [a, b] = await Promise.all([attempt(0), attempt(7)]);
    assert.notEqual(a, b);
  });
