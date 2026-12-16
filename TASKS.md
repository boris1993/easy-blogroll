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

- [x] DB-16 Regenerate PostgreSQL baseline and metadata. 4549392, no regeneration drift, 6/6 startup and history tests.
- [x] DB-17 Remove fixed public foreign key references. 2c6b897, 6 local foreign keys, violation and cascade checked in public and select.
- [x] DB-18 Guard migration SQL against fixed schemas. 3d7c340, 2 static tests.
- [x] DB-19 Create missing schema during migration. 934027c, 4 live checks including mismatched search path.
- [x] DB-20 Store migration ledger in application schema. 34a57f3, 6 startup/history tests plus links, public and drizzle coexistence.
- [x] DB-21 Scope history reads and validation. 93427ef, 7/7 history and startup tests on both engines.
- [x] DB-22 Scope migration lock. 6dc2beb, 4 startup tests plus lock exclusion, independence and release.
- [x] DB-23 Test fresh installation, repeats and failure recovery. 34ec770, 4/4 checks including DDL rollback and retry.
- [x] DB-24 Check foreign key namespaces. ccddc2a, 5/5 tests, all six foreign keys verified. Review: 8a78ef0 guards quoted search_path, 6/6 tests passed.

### Readiness

- [x] DB-25 Scope table checks. 0a0cdb2, 5 live checks including a misleading search path.
- [x] DB-26 Scope ledger checks. d3f5205, 6 startup and scope tests.
- [x] DB-27 Scope installation checks. 4f8af92, 6 checks including public decoy rows, red then green.
- [x] DB-28 Reject incompatible tables without data loss. 83c4f28, 9 migration tests including three legacy fixtures.
- [x] DB-29 Ensure no DDL when automatic migration is disabled. 5cc54cf, 2 startup rejections with catalog unchanged.
- [x] DB-30 Explain missing schema, privilege and history errors. 6c77c32, 25 live checks including HTTP smoke.
- [x] DB-31 Test separate migration and runtime roles. 11f97e9, restricted runtime SQL write and HTTP read passed, previous migrator required database CREATE (superseded by DB-38a).
- [x] DB-32 Reject missing tables despite namesakes. 018f969, 3/3 startup checks, public.webhooks cannot satisfy missing table. Review: 2ebf52b checks required migration hashes on startup, 16 checks passed.

### Isolation and regression tests

- [x] DB-33 Support multiple schemas in test fixtures. 99f7f6d, 5/5 checks with shared database fixture.
- [x] DB-34 Test independent startup. 65fe48b, 3 distinct stable identities, 6 HTTP reads.
- [x] DB-35 Test moderation isolation. 22edf08, 2 live tests, HTTP moderation with simulated Turnstile.
- [x] DB-36 Test admin, session and passkey isolation. b835641, 3/3 live tests, same WebAuthn RP and cross-schema rejection.
- [x] DB-37 Test secrets and webhook isolation. 65d9990, 5/5 checks including rotation, TOTP keys and mock webhook deliveries.
- [x] DB-38 Test migration history isolation. da5d82f, 4 tests including isolated corrupt history.
- [x] DB-38a Support a single login with ALL on a pre-created PostgreSQL schema for migration and runtime. 5bf0b85, 39 checks passed. Supersedes DB-31. Database CREATE is needed only for a missing schema.
- [x] DB-39 Test same-schema serialization. 2a60156, same-schema wait and successful release observed on PG 17.
- [x] DB-40 Test independent schema migrations. 34370fb, 2/2 lock tests.
- [x] DB-41 Run MySQL regression tests. 30 passed with MySQL filter at 34370fb, including file-level results.
- [x] DB-42 Run Wrangler D1 regression tests. Admin build passed, local Wrangler enabled, 102 passed and 51 SQL cases deferred to DB-43 at 34370fb.
- [x] DB-43 Run full suites and measure branch coverage. 34370fb, pnpm server:test 153/153, pnpm test 522/522, branch coverage 96.42%, no skips. Review: 327ef1b bounded lock waits to catch leaked locks, 2/2 tests passed.

### Documentation and acceptance

- [ ] DB-44 Update DATABASE_SCHEMA.md. **In progress**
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
