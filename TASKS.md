# Open tasks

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
