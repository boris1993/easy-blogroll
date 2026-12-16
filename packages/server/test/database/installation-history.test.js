'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { openDatabase } from '../../core/database/adapter.js';
import { databaseConfig } from '../../core/database/config.js';
import { migrate } from '../../core/database/migrate.js';
import { assertDatabaseReady, ledgerName, migrationHistory } from '../../core/database/readiness.js';
import { freshDatabase } from '../../test-support/database.js';

for (const type of ['MYSQL', 'PG']) {
  const source = process.env[`TEST_${type}_URL`];
  test(`${type} refuses an earlier deployment and preserves its webhook configuration`, { skip: !source }, async t => {
    const { env } = await freshDatabase(t, source);
    const db = openDatabase(databaseConfig(env));
    try {
      await migrate(db);
      await db.query('INSERT INTO webhooks (name, url) VALUES (?, ?)', ['Previous target', 'https://example.test/hook']);
      await db.query(`UPDATE ${ledgerName(db)} SET created_at = 1`);
      await assert.rejects(migrate(db), /history does not match/);
      await assert.rejects(assertDatabaseReady(db), /migrations are incomplete/);
      assert.deepEqual(await db.query('SELECT name FROM webhooks'), [{ name: 'Previous target' }]);
    } finally {
      await db.close();
    }
  });
}

test('PG validates the configured ledger even when public comes first in search_path', {
  skip: !process.env.TEST_PG_URL,
}, async t => {
  const { env } = await freshDatabase(t, process.env.TEST_PG_URL);
  const db = openDatabase({ ...databaseConfig(env), schemaName: 'select' });
  try {
    await migrate(db);
    const expected = await migrationHistory(db);
    await db.query('CREATE TABLE public.__drizzle_migrations AS TABLE "select".__drizzle_migrations');
    await db.query('UPDATE public.__drizzle_migrations SET created_at = 1');
    await db.transaction(async tx => {
      await tx.query('SET LOCAL search_path = public, "select"');
      assert.deepEqual(await migrationHistory(tx), expected);
    });
    await migrate(db);
    await assertDatabaseReady(db);
  } finally {
    await db.close();
  }
});
