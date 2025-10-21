# Appointment Service (Fastify · GraphQL · TypeORM · Awilix · Yarn PnP)

A clean-architecture Node.js service for managing appointments, exposing a GraphQL API on Fastify (via Mercurius), with TypeORM for persistence and Awilix for dependency injection. The project uses **Yarn Berry (PnP)** and runs **PostgreSQL via Docker Compose**.

---

## Table of Contents

* [Features](#features)
* [Architecture](#architecture)
* [Directory Structure](#directory-structure)
* [Prerequisites](#prerequisites)
* [Configuration](#configuration)
* [Run PostgreSQL (Docker Compose)](#run-postgresql-docker-compose)
* [Install, Build & Run](#install-build--run)
* [GraphQL API](#graphql-api)
* [Dependency Injection (Awilix)](#dependency-injection-awilix)
* [Common Pitfalls & Troubleshooting](#common-pitfalls--troubleshooting)
* [Recommended .gitignore](#recommended-gitignore)
* [License](#license)

---

## Features

* **Clean Architecture**: domain, ports (interfaces), use-cases, adapters (GraphQL, TypeORM).
* **GraphQL** via **Mercurius** (`/graphql`) with GraphiQL in non-production.
* **Persistence** with **TypeORM** and PostgreSQL.
* **DI** with **Awilix** (container + per-request scope).
* **Yarn PnP (Berry)**, **No-Cache** mode.

---

## Architecture

* **Domain** (`src/domain`): core business model (`Appointment`).
* **Ports** (`src/ports`): contracts like `AppointmentRepository`.
* **Use Cases** (`src/usecases`): application logic (e.g., `CreateAppointment`, `GetAppointmentById`).
* **Adapters**:

    * **GraphQL** (`src/adapters/graphql`): `schema.graphql`, `resolvers.ts`.
    * **TypeORM** (`src/adapters/typeorm`): `AppointmentRepositoryImpl`, entities.
* **Infrastructure / Composition Root**:

    * **DI container** (`src/container.ts`) wires everything.
    * **Server** (`src/server.ts`) bootstraps Fastify + Mercurius.
    * **Entry** (`src/main.ts`) boots DI and starts HTTP server.

---

## Directory Structure

```
src/
  adapters/
    graphql/
      schema.graphql
      resolvers.ts
    typeorm/
      entities/
        appoinment.entities.ts
      appointmentRepositoryImpl.ts
  domain/
    appointment.ts
  ports/
    appointmentRepository.ts
  usecases/
    createAppoinment.ts
    getAppointmentById.ts
  container.ts
  server.ts
  main.ts
ormconfig.ts
docker-compose.yml
.yarnrc.yml
.pnp.cjs
```

---

## Prerequisites

* **Node.js** ≥ 18
* **Yarn** (Berry / v3+)
* **Docker** & **Docker Compose**

---

## Configuration

Create a root **`.env`** file. Example (adjust to your environment):

```
# HTTP
PORT=4000
NODE_ENV=development

# Postgres (Compose will read these too)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=appointments
DB_USER=app_user
DB_PASS=app_pass
```

> **Note:** Docker Compose auto-loads `.env` in the same directory. Your **ormconfig** should read from `process.env`.

---

## Run PostgreSQL (Docker Compose)

From project root:

```bash
docker compose up -d
# or: docker-compose up -d
```

This starts a Postgres service using the credentials from `.env`.

---

## Install, Build & Run

Project uses **Yarn PnP (No-Cache)**.

```bash
# install deps (PnP)
yarn install

# dev (auto-reload with ts-node/nodemon)
yarn dev

# production build
yarn build

# run compiled app
yarn start
```

> The build step also copies `src/**/*.graphql` into `dist` so Mercurius can load the schema at runtime.

---

## GraphQL API

* **Endpoint**: `http://localhost:4000/graphql`
* **IDE**: GraphiQL at `/graphiql` in non-production.

### Query (example)

```json
{
  "query": "query ($id: ID!) { appointment(id: $id) { title startAt description } }",
  "variables": { "id": 33 }
}
```

### Mutation (example)

```json
{
  "query": "mutation ($input: CreateAppointmentInput!) { createAppointment(input: $input) { ok } }",
  "variables": {
    "input": {
      "title": "Check-up",
      "reservedById": 123,
      "reservedDoctorId": 456,
      "startAt": "2025-10-22T10:00:00Z",
      "description": "Annual check-up"
    }
  }
}
```

---

## Dependency Injection (Awilix)

* **Container** (`src/container.ts`) registers:

    * `config` (asValue from `process.env`) — **singleton**
    * `dataSource` (TypeORM `DataSource`) — **singleton** (constructed once, registered asValue)
    * `appointmentRepository` (TypeORM impl) — **scoped**
    * `createAppointmentUseCase`, `getAppointmentUseCase` — **scoped**
* **Per-request scope**: In `server.ts`, Mercurius `context` creates `scope = container.createScope()`; resolvers resolve use-cases with `scope.resolve('getAppointmentUseCase')`, etc.

**Why per-request for use-cases/repos?** To carry request context (auth, request id, tenant) and avoid shared mutable state across requests.

---

## Common Pitfalls & Troubleshooting

* **`Route POST:/ not found`**
  You posted to `/`. The GraphQL endpoint is **`/graphql`**.

* **`Could not resolve 'findById'` (Awilix)**
  With `InjectionMode.PROXY`, pass **object-shaped constructors**:

    * Use-case: `constructor({ appointmentRepository }) { … }`
    * Repo: `constructor({ dataSource }) { … }`
      Ensure container registers tokens with the same names.

* **`dataSource.getRepository is not a function`**
  You injected a **Promise** instead of an initialized DataSource. Build the DataSource once (outside Awilix or before scope creation) and **register asValue(ds)**.

* **`mercurius tried to access graphql … peer dependency`**
  Install `graphql@^16` (peer dep): `yarn add graphql@^16`.

* **`__dirname is not defined in ES module scope`**
  In ESM, use:

  ```ts
  import { fileURLToPath } from "url";
  import path from "path";
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  ```

  Then resolve `schema.graphql` with `path.resolve(__dirname, ...)`.

* **Schema file not found (ENOENT)**
  Ensure build **copies** `src/**/*.graphql` to `dist`. Either:

    * Keep `copyfiles -u 1 "src/**/*.graphql" dist` and read from `../adapters/graphql/schema.graphql`, or
    * Remove `-u 1` and read from `./adapters/graphql/schema.graphql`.

* **`ENOTFOUND postgres`**
  You ran the app on the host, but DB host is `postgres` (Docker DNS). On host use `DB_HOST=localhost`. Use `postgres` only from another container on the same Compose network.

* **Yarn PnP peer deps**
  PnP is strict: install all **peerDependencies** explicitly in your project.

---

## License

MIT