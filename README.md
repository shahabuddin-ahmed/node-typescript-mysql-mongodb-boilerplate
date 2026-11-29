# Express + TypeScript Boilerplates (MySQL and MongoDB)

Two separate starters for a REST API built with Express 5 and TypeScript. Each folder has its own packages, Docker files
and Post CRUD, so use the one you need.

| Folder                        | Database                       | Structure                                            |
| ----------------------------- | ------------------------------ | ---------------------------------------------------- |
| [mysql/](mysql/README.md)     | MySQL 8.4 with Sequelize       | router → controller → service → repository → model   |
| [mongodb/](mongodb/README.md) | MongoDB with the native driver | An earlier, simpler version of the same layer layout |

## MySQL

-   Post CRUD with public UUIDs, search, filtering and paging
-   Versioned migrations and seeders
-   Joi validation, one response format and one global error handler
-   Security headers, CORS, rate limit, request ids and JSON logs
-   Unit tests and integration tests against a real MySQL
-   Docker Compose for development and production

Start it with Docker Compose 2.24 or newer:

```bash
git clone https://github.com/shahabuddin-ahmed/node-typescript-mysql-mongodb-boilerplate.git
```

```bash
cd node-typescript-mysql-mongodb-boilerplate/mysql
```

```bash
docker compose up --build
```

The API runs at http://localhost:3000/api/v1. Setup without Docker, settings and tests are in
[mysql/README.md](mysql/README.md), and the endpoints are in [mysql/API.md](mysql/API.md).

## MongoDB

Post CRUD with Joi validation, error handling, unit tests and Docker files. See
[mongodb/README.md](mongodb/README.md).

## License

[MIT](LICENSE)
