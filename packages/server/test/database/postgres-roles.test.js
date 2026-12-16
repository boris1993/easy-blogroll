'use strict';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { openDatabase } from '../../core/database/adapter.js';
import { databaseConfig } from '../../core/database/config.js';
import { startServer } from '../../index.js';
import { migrateDatabase } from '../../scripts/db-migrate.js';
import { freshDatabase } from '../../test-support/database.js';

async function withLogin(admin, env, prefix, work) {
  const url = new URL(env.DATABASE_URL);
  const role = prefix + '_' + randomUUID().replaceAll('-', '');
  url.username = role;
  url.password = randomUUID();
  await admin.query(`CREATE ROLE ${role} LOGIN NOSUPERUSER PASSWORD '${url.password}'`);
  try {
    await work(role, { ...env, DATABASE_URL: url.href });
  } finally {
    await admin.query(`DROP OWNED BY ${role}`);
    await admin.query(`DROP ROLE ${role}`);
  }
}

test('PostgreSQL migrates a pre-created schema and serves sites under a separate login without DDL', {
  skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL',
}, async t => {
  const source = new URL(process.env.TEST_PG_URL);
  source.searchParams.set('schema', 'links');
  const { env } = await freshDatabase(t, source.href);
  const config = databaseConfig(env);
  const admin = openDatabase(config);
  try {
    await admin.query('CREATE SCHEMA links');
    await withLogin(admin, env, 'migrator', async (migrator, migrationEnv) => {
      await admin.query(`GRANT USAGE, CREATE ON SCHEMA links TO ${migrator}`);
      await assert.rejects(migrateDatabase(migrationEnv), /already exists.*CREATE on the database/);
      await admin.query(`GRANT CREATE ON DATABASE ${config.options.database} TO ${migrator}`);
      await migrateDatabase(migrationEnv);
      await admin.query(`REVOKE CREATE ON DATABASE ${config.options.database} FROM ${migrator}`);

      await withLogin(admin, env, 'runtime', async (runtime, runtimeEnv) => {
        await admin.query(`GRANT USAGE ON SCHEMA links TO ${runtime}`);
        await admin.query(`GRANT SELECT ON ALL TABLES IN SCHEMA links TO ${runtime}`);
        // Credential preparation locks the administrator row with SELECT FOR UPDATE.
        await admin.query(`GRANT UPDATE (id) ON admins TO ${runtime}`);
        await admin.query(`GRANT INSERT, UPDATE, DELETE ON sites TO ${runtime}`);
        await admin.query(`GRANT DELETE ON admin_sessions, auth_flows TO ${runtime}`);
        const service = await startServer({ ...runtimeEnv, BLOGROLL_AUTO_MIGRATE: 'false' });
        try {
          const db = service.database;
          assert.deepEqual(await db.query('SELECT current_user AS role'), [{ role: runtime }]);
          await assert.rejects(db.query('CREATE TABLE forbidden (id integer)'), { code: '42501' });
          await assert.rejects(db.query('DELETE FROM __drizzle_migrations'), { code: '42501' });
          await db.query(`INSERT INTO sites (site_name, site_description, site_url, favicon_url)
            VALUES ('Example', 'About', 'https://example.com/', 'https://example.com/icon')`);
          await db.query('UPDATE sites SET is_approved = true');
          const [{ build_secret: secret }] = await admin.query('SELECT build_secret FROM installation_secrets');
          const response = await fetch(`http://127.0.0.1:${service.server.address().port}/api/v1/sites`, {
            headers: { authorization: 'Bearer ' + secret },
          });
          assert.equal(response.status, 200);
          const sites = await response.json();
          assert.equal(sites.length, 1);
          assert.equal(sites[0].siteUrl, 'https://example.com/');
        } finally {
          await service.close();
        }
      });
    });
  } finally {
    await admin.close();
  }
});
