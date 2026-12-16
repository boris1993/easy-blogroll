'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { openDatabase } from '../../core/database/adapter.js';
import { databaseConfig } from '../../core/database/config.js';
import { freshDatabase } from '../../test-support/database.js';

test('PostgreSQL never falls back to public when the configured schema or table is missing', {
  skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL',
}, async t => {
  const { env } = await freshDatabase(t, process.env.TEST_PG_URL);
  const database = openDatabase(databaseConfig({ ...env, PG_SCHEMA: 'blogroll' }));
  try {
    await database.query('CREATE TABLE public.sites AS SELECT 1 AS id');
    assert.deepEqual(await database.query('SELECT id FROM public.sites'), [{ id: 1 }]);
    await assert.rejects(database.query('SELECT id FROM sites'), { code: '42P01' });

    await database.query('CREATE SCHEMA blogroll');
    await assert.rejects(database.query('SELECT id FROM sites'), { code: '42P01' });

    await database.query('CREATE TABLE blogroll.sites AS SELECT 2 AS id');
    assert.deepEqual(await database.query('SELECT id FROM sites'), [{ id: 2 }]);
  } finally {
    await database.close();
  }
});
