# Neo4j Graph REST API

[![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Neo4j](https://img.shields.io/badge/Neo4j-5_(Aura)-4581C3?logo=neo4j&logoColor=white)](https://neo4j.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-Sequelize_6-4479A1?logo=mysql&logoColor=white)](https://sequelize.org/)

*[Leer en español](README.es.md)*

A REST API built with **Node.js + Express** that exposes CRUD operations over a
**Neo4j graph database** (people, cities and countries connected by relationships),
alongside the MongoDB and MySQL modules developed during a university databases course.

> Academic project for a *Databases II* course. The Neo4j module adapts the class
> pattern to my own graph model and extends it with full CRUD for countries and
> cities, including relationship management and referential-integrity checks.

---

## Features

- **Personas (Neo4j)** – full CRUD; each person is linked to their birth city with
  `(:Persona)-[:nacioEn]->(:Ciudad)`. Changing the birth city re-creates the relationship.
- **Países (Neo4j)** – full CRUD; a country **cannot be deleted while it still has cities**.
- **Ciudades (Neo4j)** – full CRUD plus *cities by country*; creating a city also creates
  `(:Ciudad)-[:perteneceA]->(:País)`, and sending a new `pais` on update moves that relationship.
  A city **cannot be deleted while people, places or dishes are related to it**.
- **Partial updates** with Cypher `coalesce()` – fields not sent keep their current value.
- **Request validation** with `express-validator` (required fields, existence/uniqueness
  checks against the graph, city-belongs-to-country checks) and consistent `400` responses.
- **Parameterized Cypher queries** (`$param`) everywhere – no string concatenation of user input.
- **MongoDB module** (class base) – paginated CRUD for heroes with Mongoose.
- **MySQL module** (class base, currently disabled – see [Limitations](#limitations)) –
  heroes, production companies and users with **bcrypt** password hashing and **JWT** authentication.

## Tech stack

| Layer | Technology |
|---|---|
| Runtime / framework | Node.js 24, Express 5 |
| Graph database | Neo4j 5 (Neo4j Aura) via `neo4j-driver` 6 |
| Document database | MongoDB via Mongoose 9 |
| Relational database | MySQL / MariaDB via Sequelize 6 |
| Validation | express-validator 7 |
| Auth (MySQL module) | bcryptjs, jsonwebtoken |
| Config | dotenv |
| Dev | nodemon |

## Architecture

```mermaid
flowchart LR
    C[Client<br/>Thunder Client / Postman] -->|HTTP JSON| S[Express server<br/>models/server.js]
    S --> R[Routes<br/>routes/*.route.js]
    R --> V[Validators<br/>express-validator + helpers/db-validators*]
    V --> CT[Controllers<br/>controllers/*.controller.js]
    CT -->|Cypher| N[(Neo4j Aura)]
    CT -->|Mongoose| M[(MongoDB)]
    CT -.->|Sequelize<br/>disabled| Q[(MySQL)]
```

```
.
├── app.js                    # Entry point (loads .env and starts the server)
├── models/server.js          # Express app, middlewares, route mounting, DB connections
├── routes/                   # Endpoint definitions + validation chains
├── controllers/              # Request handlers (Cypher / Mongoose / Sequelize)
├── helpers/                  # Custom validators (graph lookups) and JWT helper
├── middlewares/              # validar-campos (validation result), validar-jwt
├── database/
│   ├── neo4jConnection.js    # Neo4j driver (env-based config)
│   ├── mongoConnection.js    # Mongoose connection (env-based config)
│   ├── mySqlConnection.js    # Sequelize instances (env-based config)
│   └── cypher/               # Graph seed, API setup and sample queries
└── docs/                     # Screenshots and sample requests
```

## Graph model

```mermaid
graph LR
    P((Persona)) -- nacioEn --> C((Ciudad))
    C -- perteneceA --> PA((País))
    C -- Famoso --> P
    S((Sitio)) -- ubicadoEn --> C
    S -- Prepara --> PL((Plato))
    C -- comidaTípica --> PL
    U((Usuario)) -- Visitó --> S
    U -- Consumió --> PL
```

| Label | Main properties |
|---|---|
| `Persona` | `id` (unique), `nombre`, `tipo`, `sexo`, `nacimiento` |
| `Ciudad` | `nombre` (unique), `población`, `latitud`, `longitud` |
| `País` | `id` (unique, e.g. `COL`, `DEU`), `nombre`, `población`, `continente` |

Constraints: `unique_persona_id`, `unique_ciudad_nombre`, `unique_pais_id`, `unique_usuario_email`.
Indexes: `persona_tipo`, `ciudad_poblacion`, `sitio_tipo`.
The API only reads/writes `Persona`, `Ciudad` and `País`; the other labels belong to the
original graph exercise and are protected by the delete checks.

## API endpoints

Base URL: `http://localhost:<PORT>`

### Neo4j (mounted)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/personas` | List people with birth city and country |
| GET | `/api/personas/:id` | Get a person by id |
| POST | `/api/personas` | Create a person and its `nacioEn` relationship |
| PUT | `/api/personas/:id` | Partial update; can move the `nacioEn` relationship |
| DELETE | `/api/personas/:id` | Delete a person and its relationships |
| GET | `/api/paises` | List countries |
| GET | `/api/paises/:id` | Get a country by id |
| POST | `/api/paises` | Create a country |
| PUT | `/api/paises/:id` | Partial update of a country |
| DELETE | `/api/paises/:id` | Delete a country (only if it has no cities) |
| GET | `/api/ciudades` | List cities with their country |
| GET | `/api/ciudades/:nombre` | Get a city by name |
| GET | `/api/ciudades/pais/:id` | Cities that belong to a country |
| POST | `/api/ciudades` | Create a city and its `perteneceA` relationship |
| PUT | `/api/ciudades/:nombre` | Partial update; `pais` moves the relationship |
| DELETE | `/api/ciudades/:nombre` | Delete a city (only if nothing else depends on it) |

### MongoDB (mounted, class base)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/heroesm?limite=5&desde=0` | Paginated list |
| GET / PUT / DELETE | `/api/heroesm/:id` | Read / update / delete by Mongo id |
| POST | `/api/heroesm` | Create |

### MySQL (implemented, **not mounted** in the current server configuration)

`/api/heroes`, `/api/casas-productoras`, `/api/usuarios` (including `POST /api/usuarios/login`).
These routes are protected with a JWT sent in the `x-token` header.

Ready-to-run examples for every Neo4j endpoint are in [`docs/requests.http`](docs/requests.http).

## Getting started

### Prerequisites

- Node.js 18+ (developed with Node.js 24)
- A Neo4j 5 database (local Neo4j Desktop / Docker, or a free Neo4j Aura instance)
- Optional: MongoDB (local or Atlas) for `/api/heroesm`

### 1. Install

```bash
git clone <this-repository-url>
cd neo4j-graph-rest-api
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your own values. **Never commit `.env`** – it is already in `.gitignore`.

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port |
| `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE` | Neo4j connection |
| `MONGODB_CNN` | MongoDB connection string |
| `SECRETORPRIVATEKEY` | JWT signing secret (MySQL module) |
| `MYSQL_*`, `MYSQL_CLOUD_*` | MySQL connections (only if the MySQL routes are enabled) |

### 3. Load the graph

In Neo4j Browser / Aura Query, run the scripts in `database/cypher/` in order:

1. `01-graph-seed.cypher` – creates the sample graph.
   ⚠️ **It starts with `MATCH (n) DETACH DELETE n`**: run it only on an empty or dedicated database.
2. `02-api-setup.cypher` – adds ids, constraints and indexes used by the API (non-destructive).
3. `03-sample-queries.cypher` – optional read queries from the original exercise.

### 4. Run

```bash
npm start        # nodemon (development)
npm run iniciar  # node
```

## Evidence

Screenshots taken while testing the `personas` endpoints with Thunder Client against
a Neo4j Aura instance. Identifiers of the database instance were redacted.

| Request | Result in the graph |
|---|---|
| `GET /api/personas` ![GET](docs/screenshots/01-get-personas.png) | `GET /api/personas/:id` ![GET by id](docs/screenshots/02-get-persona-by-id.png) |
| `POST /api/personas` ![POST](docs/screenshots/03-post-persona.png) | ![POST graph](docs/screenshots/04-post-persona-graph.png) |
| `PUT /api/personas/:id` ![PUT](docs/screenshots/05-put-persona.png) | ![PUT graph](docs/screenshots/06-put-persona-graph.png) |
| `DELETE /api/personas/:id` ![DELETE](docs/screenshots/07-delete-persona.png) | ![DELETE graph](docs/screenshots/08-delete-persona-graph.png) |

## Security

- All credentials are read from environment variables; `.env` is git-ignored and
  `.env.example` contains placeholders only.
- All Cypher queries use driver parameters; the MySQL search uses Sequelize
  replacements / operators instead of string concatenation.
- Passwords (MySQL module) are hashed with bcrypt and never returned by the API.
- Secret scanning runs on every push and pull request with Gitleaks
  ([`.github/workflows/security.yml`](.github/workflows/security.yml)), plus GitHub
  dependency review on pull requests. A local pre-commit hook is provided in
  [`scripts/pre-commit`](scripts/pre-commit) – see [`SECURITY.md`](SECURITY.md).
- The sample data consists of public figures and fictional users (`@ejemplo.com`).

## Limitations

- **No automated tests**; endpoints were tested manually with Thunder Client.
- The **MySQL routes are commented out** in `models/server.js`, and `dbConnection()` is
  not called, so that module was not verified in this version.
- Error responses for unexpected failures return the driver's error message (`500`);
  a production version should log details and return generic messages.
- CORS is open to all origins and there is no rate limiting or authentication on the
  Neo4j and MongoDB endpoints – suitable for local/academic use only.
- Cities are identified by `nombre`, so two cities with the same name cannot coexist.
- Numeric values such as `población` are stored as strings, as in the original graph.

## Authorship and credits

- **Course base code** (provided in class by the course instructor): Express server
  structure, MySQL modules (heroes, production companies, users/JWT), MongoDB heroes
  module and the Neo4j `personas` CRUD pattern.
- **My work**: adaptation of the Neo4j module to my own graph model (`Persona`, `Ciudad`,
  `País` and related labels), the graph seed scripts, the `países` and `ciudades` CRUD
  with relationship handling and the graph validators in `helpers/db-validatorsNeo4j.js`.
  Parts of this work were developed with the help of an AI coding assistant and reviewed by me.
- Third-party libraries are used under their own licenses (see `package.json`).

## License

No open-source license has been chosen for this repository. Part of the code comes from
course material whose authors retain their rights, so all rights are reserved unless
stated otherwise.
