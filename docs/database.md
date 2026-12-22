# Disposable PostgreSQL

Full and Core can run one command in a temporary local PostgreSQL instance. The starter itself does not need a database. Use macOS, Linux or WSL with PostgreSQL server and client tools (`initdb`, `pg_ctl`, `psql`) on PATH as a non-root user.

```sh
npm run db -- psql -Atc 'select current_schema()'
npm run db -- npm run verify
```

Each invocation creates its own private Unix socket directory and random schema. The child receives `DATABASE_URL`, `DATABASE_SCHEMA` and libpq connection variables. Use a driver that supports Unix socket paths in the URL's host query parameter, or use the libpq variables. Check the connection before running migrations. Tools with their own configuration or other database variables can still connect elsewhere.

For migrations followed by tests, put both in a single script and run that script with `npm run db --`. The server stops and its data is removed when the command exits, including on ordinary failure. Stop the command before removing the worktree. A forced kill or machine crash can leave temporary data. This helper is for disposable development data only.
