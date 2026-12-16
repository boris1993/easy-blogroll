'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { startServer } from '../../index.js';
import { freshPostgresSchemas } from '../../test-support/database.js';

const postgres = { skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL' };

async function withServers(environments, run, dependencies) {
  const instances = [];
  try {
    for (const env of Object.values(environments)) {
      const service = await startServer({ ...env, BLOGROLL_ADMIN_PASSWORD: 'test password' }, dependencies);
      const base = 'http://127.0.0.1:' + service.server.address().port;
      instances.push({ service, db: service.database, base });
    }
    return await run(instances);
  } finally {
    await Promise.all(instances.map(({ service }) => service.close()));
  }
}

test('PostgreSQL starts and restarts three independent installations in one database', postgres, async t => {
  const environments = await freshPostgresSchemas(t);
  const inspect = async instances => {
    const handles = [];
    for (const { db, base } of instances) {
      const [owner] = await db.query('SELECT current_schema() AS name, webauthn_user_handle FROM admins WHERE id = 1');
      const [{ build_secret: secret }] = await db.query('SELECT build_secret FROM installation_secrets');
      const response = await fetch(base + '/api/v1/sites', { headers: { authorization: 'Bearer ' + secret } });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), []);
      handles.push([owner.name, owner.webauthn_user_handle.toString('hex')]);
    }
    return handles;
  };
  const initial = await withServers(environments, inspect);
  assert.deepEqual(initial.map(([name]) => name), ['public', 'blog_a', 'blog_b']);
  assert.equal(new Set(initial.map(([, handle]) => handle)).size, 3);
  assert.deepEqual(await withServers(environments, inspect), initial);
});
