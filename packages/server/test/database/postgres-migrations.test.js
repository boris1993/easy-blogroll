'use strict';

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const migrations = new URL('../../drizzle/postgres/', import.meta.url);
const qualifiedName = /(?:"(?:[^"]|"")+"|[a-z_][\w$]*)\s*\.\s*["a-z_]/i;
const schemaCommand = /\b(?:(?:create|alter|drop|set)\s+schema|set\s+(?:(?:local|session)\s+)?search_path)\b/i;

test('PostgreSQL migrations use the schema selected by the migration runner', () => {
  const files = readdirSync(migrations).filter(name => name.endsWith('.sql'));
  assert.ok(files.length > 0);
  for (const file of files) {
    const sql = readFileSync(new URL(file, migrations), 'utf8')
      .replace(/'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\//g, ' ');
    assert.doesNotMatch(sql, qualifiedName, file);
    assert.doesNotMatch(sql, schemaCommand, file);
  }
});

test('the migration guard catches schema-qualified foreign key targets', () => {
  assert.match('REFERENCES "public"."admins"("id")', qualifiedName);
  assert.match('REFERENCES custom_schema . admins(id)', qualifiedName);
  assert.doesNotMatch('REFERENCES "admins"("id")', qualifiedName);
});
