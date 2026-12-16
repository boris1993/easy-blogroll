'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { openDatabase } from '../../core/database/adapter.js';
import { databaseConfig } from '../../core/database/config.js';
import { listTables } from '../../core/database/readiness.js';
import { freshDatabase } from '../../test-support/database.js';

test('PostgreSQL lists only configured base tables even when search_path points to public', {
  skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL',
}, async t => {
  const url = new URL(process.env.TEST_PG_URL);
  url.searchParams.set('schema', 'blogroll');
  const { env } = await freshDatabase(t, url.href);
  const database = openDatabase(databaseConfig(env));
  try {
    await database.transaction(async db => {
      await db.query('SET LOCAL search_path TO public');
      await db.query('CREATE TABLE public.sites (id integer)');
      assert.deepEqual(await listTables(db), []);

      await db.query('CREATE SCHEMA blogroll');
      await db.query('CREATE VIEW blogroll.admins AS SELECT 1 AS id');
      await db.query('CREATE TABLE blogroll.sites (id integer)');
      assert.deepEqual(await listTables(db), [{ name: 'sites', namespace: 'blogroll' }]);
    });
  } finally {
    await database.close();
  }
});
