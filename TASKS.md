# Open tasks

## Easy Blogroll rename and workspace restructuring

- 75e80b3 moved the plugin. Two Hexo 8.1.2 / NexT 8.29.1 builds with a mock API verified automatic discovery, the form and refreshed links.
- 17fdd15 updated the README and repository instructions. VuePress built 23 pages under `/easy-blogroll/` with no missing internal page targets. Site edits remain uncommitted by request.
- f3a12b6 renamed workspace packages and updated CI. Frozen installation and all six Dependabot tests passed.
- 02c1bb9 updated both Cloudflare entry points. Both Wrangler dry runs bound DB to `easy-blogroll`. The Vercel production build script migrated a disposable PostgreSQL schema.
- 4b3415a updated branding. Verified sign-in and the authenticated header at 1280×800 and 375×812. No horizontal clipping.
- 9710e6e made migrations readable when the source directory has mode 0700. The unmodified repository Dockerfile built with Node 24.24.0 on Bookworm Slim. The default non-root user initialized a fresh PostgreSQL schema and served the branded login page (HTTP 200).
- Independent review found no rename regressions. Plugin 369/369, server 169/169, integrated 538/538 with MySQL 8.4, PostgreSQL 17 and local Wrangler D1. No skips. Branch coverage 95.96% excluding test directories.
- Existing deployments must check Worker names and D1 bindings before publishing. Replace the prior plugin dependency in the consuming Hexo site. No release or remote changes were made.

- [x] RN-01 Move NexT plugin
- [x] RN-02 Rename plugin and update metadata
- [x] RN-03 Update root workspaces
- [x] RN-04 Update plugin test script
- [x] RN-05 Consolidate lockfiles
- [x] RN-06 Check plugin paths and discovery
- [x] RN-07 Generate a real NexT site
- [x] RN-08 Rename server packages
- [x] RN-09 Update deployment dependencies
- [x] RN-10 Update Docker filters
- [x] RN-11 Update CI filters
- [x] RN-12 Migrate Dependabot detection and tests
- [x] RN-13 Verify frozen install and package selection
- [x] RN-14 Rename Worker and D1 defaults
- [x] RN-15 Rename preview database
- [x] RN-16 Update deployment assertions
- [x] RN-17 Check both Cloudflare entry points
- [x] RN-18 Verify Docker, Vercel and local D1
- [x] RN-19 Rename admin header and titles
- [x] RN-20 Check all login locales
- [x] RN-21 Rename Passkey RP display name
- [x] RN-22 Rename TOTP issuer
- [x] RN-23 Test admin and authentication
- [x] RN-24 Check desktop and mobile layout
- [x] RN-25 Update root README
- [x] RN-26 Update bilingual site branding
- [x] RN-27 Update plugin installation guides
- [x] RN-28 Check deployment guides
- [x] RN-29 Update repository instructions
- [x] RN-30 Update plugin agent path
- [x] RN-31 Build docs and verify links
- [x] RN-32 Scan for obsolete references
- [x] RN-33 Verify frozen workspace install
- [x] RN-34 Run package suites
- [x] RN-35 Run integrated tests and check coverage
- [x] RN-36 Review changes independently
- [x] RN-37 Record acceptance results

## Neon connection URLs

- [x] Verify hyphenated PostgreSQL schemas, strict channel binding and redacted warnings for unknown URL parameters. Local Vercel CLI 69.8.0 production migration and login passed against PostgreSQL 17 over TLS. Non-PLUS authentication was rejected. All 82 database and Vercel tests passed. Recheck the authentication hooks when upgrading pg.

## PostgreSQL schema support

Fresh installations only. DB-38a supersedes the original two-account example in DB-31. The same account migrates and runs the service.

### Configuration

- [x] DB-01 Separate MySQL and PostgreSQL field maps. 59c0108, 3 config tests passed.
- [x] DB-02 Remove MYSQL_DB_* and PG_DB_* aliases. ea7acd0, 4 config tests passed.
- [x] DB-03 Remove MYSQL_SCHEMA. 2e32275, 5 config tests, 100% branches.
- [x] DB-04 Separate PG_SCHEMA from PG_DATABASE. 66ef31f, 6 config tests.
- [x] DB-05 Parse PostgreSQL URL schema. d033034, 8 config tests.
- [x] DB-06 Validate schema identifiers and reserved names. a0105b8, 9 config tests.
- [x] DB-07 Resolve conflicts and default to public. 5ebab9d, 10 config tests.
- [x] DB-08 Complete configuration regression tests. 1f40f20, 12 config tests.
- [x] DB-09 Verify configuration and local MySQL authentication. 13/13 config and live MySQL driver tests passed at 1f40f20.

### Connections

- [x] DB-10 Pass schema to the adapter. 230c3e4, 3 live adapter checks.
- [x] DB-11 Configure pool search_path and UTC. 6487415, PG public and select, 5 pool connections, UTC and MySQL checks passed.
- [x] DB-12 Verify schema across queries, transactions and migration connections. 3/3 live checks at 6487415, including matching backend PIDs.
- [x] DB-13 Exclude public fallback. 6b4b7b1, PG 17 returned 42P01 for missing schema and table, then read only the intended table.
- [x] DB-14 Test real PostgreSQL connections. 4d65e93, 4/4 PG connection cases.
- [x] DB-15 Test reconnects. dfd4b97, 5/5 PG tests including changed backend PID. Review: 37149ff fixed direct PG calls and test URL conflicts, 6/6 twice plus Vercel pool test passed.

### Migrations

- [x] DB-16 Regenerate PostgreSQL baseline and metadata. d218d5e, no regeneration drift, 6/6 startup and history tests.
- [x] DB-17 Remove fixed public foreign key references. 5531c73, 6 local foreign keys, violation and cascade checked in public and select.
- [x] DB-18 Guard migration SQL against fixed schemas. 4509d4e, 2 static tests.
- [x] DB-19 Create missing schema during migration. 775a3b0, 4 live checks including mismatched search path.
- [x] DB-20 Store migration ledger in application schema. fdb024c, 6 startup/history tests plus links, public and drizzle coexistence.
- [x] DB-21 Scope history reads and validation. ffda7e3, 7/7 history and startup tests on both engines.
- [x] DB-22 Scope migration lock. 63dbad3, 4 startup tests plus lock exclusion, independence and release.
- [x] DB-23 Test fresh installation, repeats and failure recovery. 554c7e7, 4/4 checks including DDL rollback and retry.
- [x] DB-24 Check foreign key namespaces. 85b5084, 5/5 tests, all six foreign keys verified. Review: 0bc9267 guards quoted search_path, 6/6 tests passed.

### Readiness

- [x] DB-25 Scope table checks. 757b023, 5 live checks including a misleading search path.
- [x] DB-26 Scope ledger checks. 6380bbc, 6 startup and scope tests.
- [x] DB-27 Scope installation checks. f33aec9, 6 checks including public decoy rows, red then green.
- [x] DB-28 Reject incompatible tables without data loss. 6f49abf, 9 migration tests including three legacy fixtures.
- [x] DB-29 Ensure no DDL when automatic migration is disabled. 88ab564, 2 startup rejections with catalog unchanged.
- [x] DB-30 Explain missing schema, privilege and history errors. 7a10979, 25 live checks including HTTP smoke.
- [x] DB-31 Test separate migration and runtime roles. d9325de, restricted runtime SQL write and HTTP read passed, previous migrator required database CREATE (superseded by DB-38a).
- [x] DB-32 Reject missing tables despite namesakes. 5f66d85, 3/3 startup checks, public.webhooks cannot satisfy missing table. Review: e5a98d4 checks required migration hashes on startup, 16 checks passed.

### Isolation and regression tests

- [x] DB-33 Support multiple schemas in test fixtures. 3c6fe29, 5/5 checks with shared database fixture.
- [x] DB-34 Test independent startup. 3b9147e, 3 distinct stable identities, 6 HTTP reads.
- [x] DB-35 Test moderation isolation. 588fc8b, 2 live tests, HTTP moderation with simulated Turnstile.
- [x] DB-36 Test admin, session and passkey isolation. 437084a, 3/3 live tests, same WebAuthn RP and cross-schema rejection.
- [x] DB-37 Test secrets and webhook isolation. 19bfb38, 5/5 checks including rotation, TOTP keys and mock webhook deliveries.
- [x] DB-38 Test migration history isolation. 4d97861, 4 tests including isolated corrupt history.
- [x] DB-38a Support a single login with ALL on a pre-created PostgreSQL schema for migration and runtime. 923ee17, 39 checks passed. Supersedes DB-31. Database CREATE is needed only for a missing schema.
- [x] DB-39 Test same-schema serialization. 81e575f, same-schema wait and successful release observed on PG 17.
- [x] DB-40 Test independent schema migrations. 082d1e5, 2/2 lock tests.
- [x] DB-41 Run MySQL regression tests. 30 passed with MySQL filter at 082d1e5, including file-level results.
- [x] DB-42 Run Wrangler D1 regression tests. Admin build passed, local Wrangler enabled, 102 passed and 51 SQL cases deferred to DB-43 at 082d1e5.
- [x] DB-43 Run full suites and measure branch coverage. 082d1e5, pnpm server:test 153/153, pnpm test 522/522, branch coverage 96.42%, no skips. Review: 52adcaf bounded lock waits to catch leaked locks, 2/2 tests passed.

### Documentation and acceptance

- [x] DB-44 Update DATABASE_SCHEMA.md. 730960b, 14 checks plus baseline hash match.
- [x] DB-45 Update README and environment reference. 768e273, 12 config tests.
- [x] DB-46 Update English and Chinese Node guides. Diff checked, intentionally unstaged.
- [x] DB-47 Update English and Chinese Docker guides and examples. Diff checked, intentionally unstaged.
- [x] DB-48 Update English and Chinese Vercel guides. Two insertion-only changes, intentionally unstaged.
- [x] DB-49 Audit stale configuration and schema references. No stale active settings or split-account requirements found at 768e273 plus working guides.
- [x] DB-50 Review complete diff and acceptance evidence. Rebased at 768e273, Admin build passed, server 153/153 and integrated 522/522 with no skips, 96.46% branch coverage. PostgreSQL 17, MySQL 8.4 and local Wrangler D1 were enabled. After review, fa7d656 passed all 5 readiness tests with each of two source URL variants. The final bilingual guides built 23 pages and remain unstaged by request.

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
