# Open tasks

## PostgreSQL schema support

Fresh installs only. Use one new agent per task, in order. Record verification and commit IDs here. Leave blocked tasks unchecked.

### Configuration

- [x] DB-01 Separate MySQL and PostgreSQL field maps. beb8d65, 3 config tests passed.
- [x] DB-02 Remove MYSQL_DB_* and PG_DB_* aliases. c71ca21, 4 config tests passed.
- [x] DB-03 Remove MYSQL_SCHEMA. e56bdb7, 5 config tests, 100% branches.
- [x] DB-04 Separate PG_SCHEMA from PG_DATABASE. 720cda6, 6 config tests.
- [x] DB-05 Parse PostgreSQL URL schema. 2fd7a1e, 8 config tests.
- [x] DB-06 Validate schema identifiers and reserved names. 7f72a75, 9 config tests.
- [x] DB-07 Resolve conflicts and default to public. 8f5f0b8, 10 config tests.
- [x] DB-08 Complete configuration regression tests. 016d924, 12 config tests.
- [x] DB-09 Verify configuration and local MySQL authentication. 13/13 config and live MySQL driver tests passed at 016d924.

### Connections

- [x] DB-10 Pass schema to the adapter. 839fab5, 3 live adapter checks.
- [x] DB-11 Configure pool search_path and UTC. 780c18d, PG public and select, 5 pool connections, UTC and MySQL checks passed.
- [x] DB-12 Verify schema across queries, transactions and migration connections. 3/3 live checks at 780c18d, including matching backend PIDs.
- [x] DB-13 Exclude public fallback. b52f45a, PG 17 returned 42P01 for missing schema and table, then read only the intended table.
- [x] DB-14 Test real PostgreSQL connections. d41ae4e, 4/4 PG connection cases.
- [x] DB-15 Test reconnects. 00a46fb, 5/5 PG tests including changed backend PID. Review: 494bd11 fixed direct PG calls and test URL conflicts, 6/6 twice plus Vercel pool test passed.

### Migrations

- [ ] DB-16 Regenerate PostgreSQL baseline and metadata. **In progress**
- [ ] DB-17 Remove fixed public foreign key references.
- [ ] DB-18 Guard migration SQL against fixed schemas.
- [ ] DB-19 Create missing schema during migration.
- [ ] DB-20 Store migration ledger in application schema.
- [ ] DB-21 Scope history reads and validation.
- [ ] DB-22 Scope migration lock.
- [ ] DB-23 Test fresh installation, repeats and failure recovery.
- [ ] DB-24 Check foreign key namespaces.

### Readiness

- [ ] DB-25 Scope table checks.
- [ ] DB-26 Scope ledger checks.
- [ ] DB-27 Scope installation checks.
- [ ] DB-28 Reject incompatible tables without data loss.
- [ ] DB-29 Ensure no DDL when automatic migration is disabled.
- [ ] DB-30 Explain missing schema, privilege and history errors.
- [ ] DB-31 Test separate migration and runtime roles.
- [ ] DB-32 Reject missing tables despite namesakes.

### Isolation and regression tests

- [ ] DB-33 Support multiple schemas in test fixtures.
- [ ] DB-34 Test independent startup.
- [ ] DB-35 Test moderation isolation.
- [ ] DB-36 Test admin, session and passkey isolation.
- [ ] DB-37 Test secrets and webhook isolation.
- [ ] DB-38 Test migration history isolation.
- [ ] DB-39 Test same-schema serialization.
- [ ] DB-40 Test independent schema migrations.
- [ ] DB-41 Run MySQL regression tests.
- [ ] DB-42 Run Wrangler D1 regression tests.
- [ ] DB-43 Run full suites and measure branch coverage.

### Documentation and acceptance

- [ ] DB-44 Update DATABASE_SCHEMA.md.
- [ ] DB-45 Update README and environment reference.
- [ ] DB-46 Update English and Chinese Node guides.
- [ ] DB-47 Update English and Chinese Docker guides and examples.
- [ ] DB-48 Update English and Chinese Vercel guides.
- [ ] DB-49 Audit stale configuration and schema references.
- [ ] DB-50 Review complete diff and acceptance evidence.

## Admin redesign

- [x] Record the [admin redesign decisions](ADMIN_REWRITE.md) for platform-managed passwords, trash retention and Webhook configuration.
- [x] Define timestamps, search-dependent category counts and deployment feedback.
- [x] Implement the React portal, platform-managed password, permanent trash, timestamps, category totals and deployment workflow for fresh installations.
- [x] Exercise the eight desktop views and 390px layouts in Chromium with local fixtures. Verify keyboard focus on cancel and the sticky header after pagination.
- [x] Verify the integrated suite with MySQL, PostgreSQL and local Wrangler D1. All 473 tests passed, with 96.16% branch coverage across plugin sources, server core and admin UI.
- [x] Verify login, import, deletion, restore, purge, settings, logout and protected navigation in Chromium against a local Worker with fresh D1.

## Hosted deployment verification

- [ ] Verify a hosted Vercel production release with platform credentials, including migrations and database access after suspension.
- [ ] Verify hosted Cloudflare Workers production and optional preview releases with Cloudflare credentials. Confirm the preview uses an independent D1 database.
- [ ] Investigate Workers Free CPU usage during cold starts and sign-in.

## History

See the [v1 milestones](archive/v1/PLANS.md) and [completed work and verification results](archive/v1/TASKS.md).
