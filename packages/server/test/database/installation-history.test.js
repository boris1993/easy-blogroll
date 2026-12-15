'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { openDatabase } from '../../core/database/adapter.js';
import { databaseConfig } from '../../core/database/config.js';
import { migrate } from '../../core/database/migrate.js';
import { assertDatabaseReady, ledgerName } from '../../core/database/readiness.js';
import { freshDatabase } from '../../test-support/database.js';

for (const type of ['MYSQL', 'PG']) {
  const source = process.env[`TEST_${type}_URL`];
  test(`${type} refuses an earlier deployment and preserves its webhook configuration`, { skip: !source }, async t => {
    const { env } = await freshDatabase(t, source);
    const db = openDatabase(databaseConfig(env));
    try {
      await migrate(db);
      await db.query('INSERT INTO webhooks (name, url) VALUES (?, ?)', ['Previous target', 'https://example.test/hook']);
      await db.query(`UPDATE ${ledgerName(db.dialect)} SET created_at = 1`);
      await assert.rejects(migrate(db), /history does not match/);
      await assert.rejects(assertDatabaseReady(db), /migrations are incomplete/);
      assert.deepEqual(await db.query('SELECT name FROM webhooks'), [{ name: 'Previous target' }]);
    } finally {
      await db.close();
    }
  });
}
