'use strict';

import { getTableName } from 'drizzle-orm';
import pg from 'pg';
import mysqlJournal from '../../drizzle/mysql/meta/_journal.json' with { type: 'json' };
import postgresJournal from '../../drizzle/postgres/meta/_journal.json' with { type: 'json' };
import * as mysqlSchema from './mysql-schema.js';
import * as postgresSchema from './postgres-schema.js';

export const migrationLedger = '__drizzle_migrations';

const journals = { mysql: mysqlJournal, postgres: postgresJournal };
const schemas = { mysql: mysqlSchema, postgres: postgresSchema };
const retryInstruction = 'Run db:migrate against this database before starting the service.';

export function projectTables(dialect) {
  return Object.values(schemas[dialect]).map(getTableName);
}

function tableName(db, name) {
  return db.dialect === 'postgres'
    ? `${pg.escapeIdentifier(db.schemaName)}.${pg.escapeIdentifier(name)}`
    : name;
}

export function ledgerName(db) {
  return tableName(db, migrationLedger);
}

export async function listTables(db) {
  const mysql = db.dialect === 'mysql';
  return db.query(`SELECT table_name AS name, table_schema AS namespace FROM information_schema.tables
    WHERE table_type = 'BASE TABLE' AND table_schema = ${mysql ? 'DATABASE()' : '?'}`, mysql ? [] : [db.schemaName]);
}

export function hasMigrationLedger(db, tables) {
  return tables.some(({ name, namespace }) => name === migrationLedger &&
    (db.dialect !== 'postgres' || namespace === db.schemaName));
}

export function migrationHistory(db) {
  return db.query(`SELECT hash, created_at FROM ${ledgerName(db)} ORDER BY created_at`);
}

export async function installationState(db) {
  const [row] = await db.query(`SELECT (SELECT id FROM ${tableName(db, 'settings')} WHERE id = 1) AS settings_id,
    (SELECT id FROM ${tableName(db, 'admins')} WHERE id = 1) AS admin_id,
    (SELECT id FROM ${tableName(db, 'installation_secrets')} WHERE id = 1) AS installation_id`);
  return { admin: row.admin_id === 1, settings: row.settings_id === 1, secrets: row.installation_id === 1 };
}

export async function assertDatabaseReady(database) {
  const { dialect } = database;
  const tables = await listTables(database);
  if (!hasMigrationLedger(database, tables)) throw new Error(`Database migrations are missing. ${retryInstruction}`);

  const history = await migrationHistory(database);
  if (!journals[dialect].entries.every(({ when }, index) => Number(history[index]?.created_at) === when)) {
    throw new Error(`Database migrations are incomplete. ${retryInstruction}`);
  }
  for (const table of projectTables(dialect)) {
    if (!tables.some(({ name }) => name === table)) {
      throw new Error(`Required database table ${table} is missing. ${retryInstruction}`);
    }
  }
  const installation = await installationState(database);
  if (!installation.settings || !installation.secrets || !installation.admin) {
    throw new Error(`Database installation is incomplete. ${retryInstruction}`);
  }
}
