'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { openDatabase } from '../../core/database/adapter.js';
import { databaseConfig } from '../../core/database/config.js';
import { migrate } from '../../core/database/migrate.js';
import { startServer } from '../../index.js';
import { freshDatabase } from '../../test-support/database.js';

for (const state of ['missing', 'empty']) {
  test(`PostgreSQL startup without automatic migration leaves the ${state} schema untouched`, {
    skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL',
  }, async t => {
    const { env } = await freshDatabase(t, process.env.TEST_PG_URL);
    const db = openDatabase(databaseConfig(env));
    try {
      if (state === 'empty') await db.query('CREATE SCHEMA blogroll');
      // Include empty schemas and relations outside the target, including public.
      const objects = () => db.query(`SELECT n.nspname, c.relname
        FROM pg_namespace n LEFT JOIN pg_class c ON c.relnamespace = n.oid
        WHERE n.nspname !~ '^pg_' AND n.nspname <> 'information_schema'
        ORDER BY n.nspname, c.relname`);
      const before = await objects();
      await assert.rejects(async () => {
        const service = await startServer({ ...env, PG_SCHEMA: 'blogroll', BLOGROLL_AUTO_MIGRATE: 'false' });
        await service.close();
      }, /db:migrate/);
      assert.deepEqual(await objects(), before);
    } finally {
      await db.close();
    }
  });
}

test('PostgreSQL startup rejects a missing target table even when public has the same table', {
  skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL',
}, async t => {
  const { env } = await freshDatabase(t, process.env.TEST_PG_URL);
  const config = { ...env, PG_SCHEMA: 'blogroll', BLOGROLL_AUTO_MIGRATE: 'false' };
  const db = openDatabase(databaseConfig(config));
  try {
    await migrate(db);
    await db.query('ALTER TABLE blogroll.webhooks SET SCHEMA public');
    await assert.rejects(async () => {
      const service = await startServer(config);
      await service.close();
    }, /Required database table webhooks is missing in PostgreSQL schema "blogroll"/);
    assert.deepEqual(await db.query("SELECT schemaname FROM pg_tables WHERE tablename = 'webhooks'"),
      [{ schemaname: 'public' }]);
  } finally {
    await db.close();
  }
});
