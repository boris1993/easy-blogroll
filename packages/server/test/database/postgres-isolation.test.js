'use strict';

import assert from 'node:assert/strict';
import test from 'node:test';
import { startServer } from '../../index.js';
import { freshPostgresSchemas } from '../../test-support/database.js';

const postgres = { skip: !process.env.TEST_PG_URL && 'set TEST_PG_URL' };
const password = 'test password';

async function withServers(environments, run, dependencies) {
  const instances = [];
  try {
    for (const env of Object.values(environments)) {
      const service = await startServer({ ...env, BLOGROLL_ADMIN_PASSWORD: password, TURNSTILE_SECRET_KEY: 'test' }, dependencies);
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

async function request({ base }, method, path, body, cookie = '', status = 200) {
  const response = await fetch(base + path, {
    method,
    headers: { origin: base, cookie, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  assert.equal(response.status, status, method + ' ' + path);
  return response;
}

async function login(instance) {
  const response = await request(instance, 'POST', '/api/v1/login', { method: 'password', password });
  const cookie = response.headers.getSetCookie()[0].split(';')[0];
  await response.json();
  const admin = async (method, path, body, status) => {
    const result = await request(instance, method, '/api/admin/v1' + path, body, cookie, status);
    return result.json();
  };
  return { cookie, admin };
}

test('PostgreSQL isolates submissions, moderation and published lists for identical site IDs and URLs', postgres, async t => {
  const environments = await freshPostgresSchemas(t);
  await withServers(environments, async instances => {
    const blogs = [];
    for (const instance of instances) {
      const { admin } = await login(instance);
      const { secret } = await admin('GET', '/settings/build-secret');
      const site = {
        siteName: 'Blog ' + blogs.length,
        siteDescription: 'Independent review',
        siteUrl: 'https://example.org/',
        faviconUrl: 'https://example.org/favicon.ico',
      };
      const response = await request(instance, 'POST', '/api/v1/submit', { ...site, turnstileToken: 'token' }, '', 201);
      assert.deepEqual(await response.json(), { status: 'pending' });
      blogs.push({ instance, admin, site, secret });
    }

    async function check(...states) {
      for (const [index, state] of states.entries()) {
        const { instance, admin, site, secret } = blogs[index];
        const deleted = state === 'deleted';
        const { counts, items } = await admin('GET', deleted ? '/sites?status=deleted' : '/sites');
        assert.deepEqual(counts, {
          all: Number(!deleted), pending: Number(state === 'pending'),
          approved: Number(state === 'approved'), deleted: Number(deleted),
        });
        assert.deepEqual(items.map(({ id, siteName, status, isApproved }) => [id, siteName, status, isApproved]),
          [[1, site.siteName, state, state !== 'pending']]);
        const response = await fetch(instance.base + '/api/v1/sites', { headers: { authorization: 'Bearer ' + secret } });
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), state === 'approved' ? [site] : []);
      }
    }

    const [, a, b] = blogs;
    await check('pending', 'pending', 'pending');
    await a.admin('PATCH', '/site/approve/1');
    await check('pending', 'approved', 'pending');
    await a.admin('DELETE', '/site/1');
    await b.admin('PATCH', '/site/approve/1');
    await check('pending', 'deleted', 'approved');
    await a.admin('PATCH', '/site/restore/1');
    await check('pending', 'approved', 'approved');
  }, { fetch: async () => Response.json({ success: true, action: 'blogroll_submit' }) });
});
