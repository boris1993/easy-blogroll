'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { openDatabase } from '../../core/database/adapter.js';
import { databaseConfig } from '../../core/database/config.js';
import { hasMigrationLedger, listTables, migrationHistory } from '../../core/database/readiness.js';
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

test('PostgreSQL recognizes and reads only the configured migration ledger', {
  skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL',
}, async t => {
  const url = new URL(process.env.TEST_PG_URL);
  url.searchParams.set('schema', 'blogroll');
  const { env } = await freshDatabase(t, url.href);
  const database = openDatabase(databaseConfig(env));
  try {
    await database.transaction(async db => {
      await db.query('SET LOCAL search_path TO public');
      await db.query("CREATE TABLE public.__drizzle_migrations AS SELECT 'other' AS hash, 1 AS created_at");
      const publicTables = await listTables({ ...db, schemaName: 'public' });
      assert.equal(publicTables.length, 1);
      assert.equal(hasMigrationLedger(db, publicTables), false);

      await db.query('CREATE SCHEMA blogroll');
      await db.query("CREATE TABLE blogroll.__drizzle_migrations AS SELECT 'target' AS hash, 2 AS created_at");
      assert.equal(hasMigrationLedger(db, [...publicTables, ...await listTables(db)]), true);
      assert.deepEqual(await migrationHistory(db), [{ hash: 'target', created_at: 2 }]);
    });
  } finally {
    await database.close();
  }
});
