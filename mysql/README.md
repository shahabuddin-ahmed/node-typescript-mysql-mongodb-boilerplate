# MySQL Backend API

Express 5 + TypeScript + MySQL 8 REST API boilerplate, with a Post CRUD that shows how every layer fits together.

## Features

-   Layers: router → controller → service → repository → model
-   Tables from versioned migrations (Umzug), never `sequelize.sync()`
-   Public UUIDs: the number id of a row never leaves the server
-   Strict Joi validation, one response format, one global error handler
-   Settings checked at start-up, so a wrong value stops the app with a clear message
-   Security headers, CORS allow-list, rate limit, request ids and JSON logs
-   Unit tests and integration tests against a real MySQL
-   Docker Compose for development and production

## Quick start with Docker

Needs Docker Compose 2.24 or newer.

```bash
git clone https://github.com/shahabuddin-ahmed/node-typescript-mysql-mongodb-boilerplate.git
```

```bash
cd node-typescript-mysql-mongodb-boilerplate/mysql
```

```bash
docker compose up --build
```

This starts MySQL, creates the database and tables, and runs the API with reload on save.

| What       | Where                               |
| ---------- | ----------------------------------- |
| API        | http://localhost:3000/api/v1        |
| Health     | http://localhost:3000/api/v1/health |
| phpMyAdmin | http://localhost:8080               |
| MySQL      | `127.0.0.1:3306` (user `root`)      |

## Run on your computer

Needs Node.js 24, Yarn and MySQL 8.4 (`docker compose up db -d` gives you one).

```bash
cp .env.example .env
```

```bash
yarn install
```

```bash
yarn db:migrate
```

```bash
yarn dev
```

To debug, `yarn debug` builds the API and starts it with the Node debugger on port 9229.

## API

CRUD for posts under `/api/v1/posts`, and a health check. Endpoints, fields and samples: [API.md](API.md).

## Settings

All settings come from the environment or `.env`. See [.env.example](.env.example).

| Name                        | Default                                       | Meaning                                 |
| --------------------------- | --------------------------------------------- | --------------------------------------- |
| `NODE_ENV`                  | `development`                                 | `development`, `test` or `production`   |
| `APPLICATION_SERVER_PORT`   | `PORT`, else `3000`                           | Port of the API                         |
| `APP_FORCE_SHUTDOWN_SECOND` | `30`                                          | Time to finish requests before stopping |
| `WEB_ORIGIN`                | `http://localhost:3001,http://localhost:5173` | Browser origins that may call the API   |
| `RATE_LIMIT_PER_MINUTE`     | `600`                                         | Requests per IP address                 |
| `TRUST_PROXY`               | `0`                                           | Number of proxies in front of the API   |
| `MYSQL_HOST`                | `127.0.0.1`                                   |                                         |
| `MYSQL_PORT`                | `3306`                                        |                                         |
| `MYSQL_DATABASE`            | `boilerplate`                                 | Letters, digits and `_`                 |
| `MYSQL_TEST_DATABASE`       | `<MYSQL_DATABASE>_test`                       | Used by the tests only                  |
| `MYSQL_USER`                | `root`                                        |                                         |
| `MYSQL_PASSWORD`            | `root`                                        | Required in production                  |
| `MYSQL_SSL`                 | `false`                                       | Encrypt the connection                  |
| `MYSQL_SSL_VERIFY`          | `true`                                        | Check the database server's certificate |

## Database changes

| Command                  | Does                                          |
| ------------------------ | --------------------------------------------- |
| `yarn db:migrate`        | Create the database if missing, run new files |
| `yarn db:migrate:down`   | Undo the last migration                       |
| `yarn db:migrate:status` | Show what has run and what is pending         |
| `yarn db:seed`           | Run new seeders (default data)                |
| `yarn db:seed:down`      | Undo the seeders                              |

To change a table, add a file in `src/infra/migrations` named `YYYYMMDDHHMMSS-what-it-does.ts` with `up` and `down`.
Never edit a migration that has already run. The API does not start while a migration is pending.

## Tests

| Command           | What                          |
| ----------------- | ----------------------------- |
| `yarn lint`       | Type check and ESLint         |
| `yarn test-unit`  | Unit tests, no database       |
| `yarn test-integ` | Integration tests, need MySQL |
| `yarn test`       | Both, with a coverage report  |

Integration tests create and empty `MYSQL_TEST_DATABASE`. They refuse a database whose name does not end in `_test`.

## Production

Set `MYSQL_PASSWORD` in `.env`, then:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

The container runs the migrations and seeders, then starts the compiled API as an unprivileged user.

## Project structure

```text
src/
├── app.ts            wires repositories, services, controllers and routes
├── server.ts         starts and stops the HTTP server
├── config/           settings, checked with Joi
├── constant/         enums, limits, error codes and messages
├── infra/            database connection, migrations, seeders, logger
├── model/            Sequelize table definitions and record interfaces
├── repo/             database calls and transactions
├── service/          business rules and what the client sees
├── utils/            small helpers
└── web/
    ├── controller/   input checks and responses
    ├── exception/    errors with an HTTP status
    ├── middleware/   security, logging, rate limit, error handler
    └── router/       routes
```

Tests live next to the code in `test/` folders. [AGENTS.md](AGENTS.md) lists the rules for each layer.

## Add a new resource

Copy the Post files and rename them, in this order:

1. A migration, then its `model`
2. `repo`, `service`
3. `web/controller/v1`, `web/router/v1`
4. Wire them in `app.ts` and `web/router/v1/index.ts`
5. Add its error codes in `constant/error.ts` and its table in `infra/test/test-database.ts`

## Coming from the earlier version

-   Routes take the public UUID (`/posts/:id`), not the number id.
-   Updates use `PATCH` instead of `PUT`.
-   `createdAt`, `updatedAt` and unknown fields are rejected.
-   Request bodies must be JSON.
-   Columns are now `snake_case`. The migration stops with "Table 'posts' already exists" on an old database: use a new
    `MYSQL_DATABASE`, or move the old table away first. Old rows are not copied.
-   `MYSQL_HOST` and `MYSQL_PORT` name the database server (`DB_HOST` and `DB_PORT` are not read).
