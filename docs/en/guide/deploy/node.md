# Run locally with Node.js

Install Node.js 24.22.1 or a later 24.x release and pnpm 12.21.0. Have an empty MySQL or PostgreSQL database and your blog's Turnstile widget secret ready. See [Getting started](../getting-started.md).

## Build and start the service

Set these environment variables in your terminal, replacing the sample values with your own. Use a direct connection URL for an account that can change the schema and read and write data. For `TURNSTILE_SECRET_KEY`, use your Turnstile widget's **Secret Key**.

```sh
export DATABASE_URL='postgresql://user:password@localhost/blogroll'
export BLOGROLL_ADMIN_PASSWORD='replace-with-a-unique-password'
export TURNSTILE_SECRET_KEY='your-turnstile-secret'
```

For local MySQL, use `mysql://user:password@localhost/blogroll`. When `NODE_ENV` is unset or differs from `production`, the driver can request the RSA public key without TLS only for `localhost`, `127.0.0.1` and `::1`. For remote databases or forwarded ports, use `?sslmode=verify-full` with a trusted certificate.

Install dependencies, build the admin portal, and start the service from the repository root. The commands below limit HTTP access to your machine.

```sh
pnpm install --frozen-lockfile
pnpm --dir packages/server build
NODE_ENV=development HOST=127.0.0.1 pnpm --dir packages/server start
```

The service applies database migrations and initializes installation keys at startup. Open [http://127.0.0.1:3000](http://127.0.0.1:3000), sign in with the owner password, then follow [Connect your Hexo site](../connect.md) to configure the plugin. If startup fails, check the terminal output and [Troubleshooting](../troubleshooting.md).

## Run database migrations separately

Set `DATABASE_URL` to a direct database connection with migration permissions and run the following command from the repository root.

```sh
pnpm --dir packages/server db:migrate
```

After migration succeeds, switch `DATABASE_URL` to the runtime account and set `BLOGROLL_AUTO_MIGRATE=false` at startup. The service still checks database readiness.
