<div align="center">

# 🌐 Neo4j Graph REST API

**A Node.js + Express REST API that manages people, cities and countries as a graph in Neo4j –
with relationship handling, referential-integrity rules and request validation.**

[![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Neo4j](https://img.shields.io/badge/Neo4j-5_Aura-4581C3?logo=neo4j&logoColor=white)](https://neo4j.com/)
[![Cypher](https://img.shields.io/badge/Cypher-parameterized-018BFF)](https://neo4j.com/docs/cypher-manual/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-Sequelize_6-4479A1?logo=mysql&logoColor=white)](https://sequelize.org/)
[![Security](https://img.shields.io/badge/secret_scan-Gitleaks-blue)](.github/workflows/security.yml)

*[Leer en español](README.es.md)*

</div>

---

## 📌 Table of contents

1. [Overview](#-overview)
2. [What I built](#-what-i-built)
3. [Tech stack](#-tech-stack)
4. [Architecture](#-architecture)
5. [Graph model](#-graph-model)
6. [Data migration to the API model](#-data-migration-to-the-api-model)
7. [API reference](#-api-reference)
8. [Business rules and validation](#-business-rules-and-validation)
9. [Getting started](#-getting-started)
10. [Evidence (screenshots)](#-evidence-screenshots)
11. [Security](#-security)
12. [Limitations and next steps](#-limitations-and-next-steps)
13. [Authorship and credits](#-authorship-and-credits)

---

## 🔎 Overview

This project is the final assignment of a **Databases II** university course. Over the course,
the same Express API grew across three database engines:

| Stage | Engine | Data access | What it covers |
|---|---|---|---|
| 1 | **MySQL / MariaDB** | Sequelize (ORM) | Heroes, production companies and users with JWT login |
| 2 | **MongoDB** | Mongoose (ODM) | Heroes as documents, paginated CRUD |
| 3 | **Neo4j** | `neo4j-driver` + Cypher | People, cities and countries as **nodes and relationships** |

The Neo4j stage is the focus of this repository: a graph that was first built by hand in a
graph-modeling workshop (92 nodes, 174 relationships about Colombia and Germany) was
**migrated to an API-ready model** and exposed through a REST API with full CRUD.

## 🛠 What I built

- **Graph design and seed** – a graph of 2 countries, 21 cities, 21 famous people, 22 places,
  21 typical dishes and 5 fictional users, connected by 8 relationship types
  ([`01-graph-seed.cypher`](database/cypher/01-graph-seed.cypher)).
- **Migration script** that prepares that existing graph for the API without deleting anything:
  business ids, uniqueness constraints and indexes
  ([`02-api-setup.cypher`](database/cypher/02-api-setup.cypher)) – see [below](#-data-migration-to-the-api-model).
- **Personas CRUD** adapted from the class pattern to my own graph: each person is linked to the
  city where they were born, and the API validates that the city really belongs to the given country.
- **Países CRUD** (new): list with number of cities, detail with the list of its cities,
  partial update, and delete **blocked while the country still has cities**.
- **Ciudades CRUD** (new): every city is created already linked to its country; an update can
  **move the city to another country** (the relationship is rebuilt); delete is **blocked while
  people, places or dishes depend on the city**, and the error explains which relationships remain.
- **Graph validators** (`helpers/db-validatorsNeo4j.js`) – 9 reusable `express-validator`
  checks that query the graph (exists / does not exist / has dependencies).
- **Repository hardening** for publication: credentials moved to environment variables,
  secret scanning in CI, pre-commit hook, redacted evidence.

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Runtime / framework | Node.js 24, Express 5 |
| Graph database | Neo4j 5 (Neo4j Aura) via `neo4j-driver` 6, Cypher |
| Document database | MongoDB via Mongoose 9 |
| Relational database | MySQL / MariaDB via Sequelize 6 |
| Validation | express-validator 7 |
| Auth (MySQL module) | bcryptjs, jsonwebtoken |
| Config / tooling | dotenv, nodemon, Thunder Client (manual testing) |
| CI security | Gitleaks, GitHub dependency review, npm audit |

## 🏗 Architecture

```mermaid
flowchart LR
    C[Client<br/>Thunder Client / Postman] -->|HTTP + JSON| S[Express server<br/>models/server.js]
    S --> R[Routes<br/>routes/*.route.js]
    R --> V[Validation chain<br/>express-validator +<br/>helpers/db-validators*]
    V -->|400 if invalid| C
    V --> CT[Controllers<br/>controllers/*.controller.js]
    CT -->|Cypher with $params| N[(Neo4j Aura)]
    CT -->|Mongoose| M[(MongoDB)]
    CT -.->|Sequelize · disabled| Q[(MySQL)]
```

Request lifecycle for `POST /api/ciudades`:

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route + validators
    participant DB as Neo4j
    participant CT as Controller
    C->>R: POST /api/ciudades {nombre, pais, ...}
    R->>DB: Does the city name already exist?
    R->>DB: Does the country id exist?
    alt validation fails
        R-->>C: 400 {errors: [...]}
    else valid
        R->>CT: createCiudad()
        CT->>DB: MATCH (pa:País {id:$pais})<br/>CREATE (c:Ciudad {...})-[:perteneceA]->(pa)
        CT-->>C: 201 {message: "Ciudad creada"}
    end
```

```
.
├── app.js                    # Entry point (loads .env, starts the server)
├── models/server.js          # Express app, middlewares, route mounting, DB connections
├── routes/                   # Endpoints + validation chains
├── controllers/              # Request handlers (Cypher / Mongoose / Sequelize)
├── helpers/                  # Graph validators, MySQL validators, JWT helper
├── middlewares/              # validar-campos, validar-jwt
├── database/
│   ├── neo4jConnection.js    # Neo4j driver (env-based)
│   ├── mongoConnection.js    # Mongoose connection (env-based)
│   ├── mySqlConnection.js    # Sequelize instances (env-based)
│   └── cypher/               # Seed, migration and sample queries
└── docs/                     # Sample requests and screenshots
```

## 🕸 Graph model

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

| Label | Nodes | Main properties |
|---|---|---|
| `País` | 2 | `id` (unique, `COL`, `DEU`), `nombre`, `población`, `continente` |
| `Ciudad` | 21 | `nombre` (unique), `población`, `latitud`, `longitud` |
| `Persona` | 21 | `id` (unique), `nombre`, `tipo`, `sexo`, `nacimiento` |
| `Sitio` | 22 | `nombre`, `Tipo`, `estilo` |
| `Plato` | 21 | `nombre`, … |
| `Usuario` | 5 | `id`, `nombre`, `email` (unique, fictional) |

The API reads and writes `Persona`, `Ciudad` and `País`. The other labels belong to the
original workshop graph; the API protects them through the delete rules.

## 🔄 Data migration to the API model

The workshop graph was designed for queries, not for a REST API: nodes had no stable business
identifiers and nothing prevented duplicates. Instead of rebuilding the database, I wrote a
**non-destructive migration** ([`02-api-setup.cypher`](database/cypher/02-api-setup.cypher))
that runs on top of the existing data:

| Step | What it does | Why the API needs it |
|---|---|---|
| 1. Country ids | `Colombia → "COL"`, `Alemania → "DEU"` | Countries are addressed as `/api/paises/:id` and referenced by `pais` / `pais_nacimiento` |
| 2. Person ids | Assigns ids `1001`–`1021` to the 21 existing people with an `UNWIND` list | People are addressed as `/api/personas/:id` |
| 3. Constraints | `unique_persona_id`, `unique_pais_id`, `unique_ciudad_nombre`, `unique_usuario_email` | Guarantees at database level what the validators check at API level |
| 4. Indexes | `persona_tipo`, `ciudad_poblacion`, `sitio_tipo` | Faster lookups on frequently filtered properties |
| 5. Verification | Lists every `Persona → Ciudad → País` path with its ids | Confirms that every person ended up correctly linked |

Two mapping decisions were kept between the JSON API and the graph:

- The JSON field `poblacion` is stored as the graph property `población`, which the original
  graph already used, so new and migrated nodes share the same shape.
- The person's birthplace is **not** stored as a property: `ciudad_nacimiento` and
  `pais_nacimiento` from the request become a `nacioEn` relationship, and responses rebuild
  them from the graph.

## 📡 API reference

Base URL: `http://localhost:<PORT>` · All bodies are JSON.

### Personas

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/personas` | List people with birth city and country |
| GET | `/api/personas/:id` | Get a person by id |
| POST | `/api/personas` | Create a person and its `nacioEn` relationship |
| PUT | `/api/personas/:id` | Partial update; can move the `nacioEn` relationship |
| DELETE | `/api/personas/:id` | Delete a person and its relationships |

### Países

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/paises` | List countries with `total_ciudades` |
| GET | `/api/paises/:id` | Country with the list of its cities |
| POST | `/api/paises` | Create a country |
| PUT | `/api/paises/:id` | Partial update |
| DELETE | `/api/paises/:id` | Delete (only if it has no cities) |

### Ciudades

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ciudades` | List cities with their country |
| GET | `/api/ciudades/:nombre` | Get a city by name |
| GET | `/api/ciudades/pais/:id` | Cities of a country |
| POST | `/api/ciudades` | Create a city linked to its country |
| PUT | `/api/ciudades/:nombre` | Partial update; `pais` moves the city to another country |
| DELETE | `/api/ciudades/:nombre` | Delete (only if nothing depends on it) |

<details>
<summary><b>Example: create a person</b></summary>

```http
POST /api/personas
Content-Type: application/json

{
  "id": "1144000001",
  "nombre": "Sofia Rodriguez",
  "tipo": "Deportista",
  "sexo": "mujer",
  "nacimiento": "08/10/2001",
  "ciudad_nacimiento": "Santiago de Cali",
  "pais_nacimiento": "COL"
}
```
```json
201 Created
{ "message": "Persona creada" }
```
</details>

<details>
<summary><b>Example: get a country with its cities</b></summary>

```http
GET /api/paises/COL
```
```json
{
  "continente": "Sur América",
  "id": "COL",
  "nombre": "Colombia",
  "población": "51,52",
  "ciudades": ["Santiago de Cali", "Bogotá", "Medellín", "Barranquilla", "..."]
}
```
</details>

<details>
<summary><b>Example: move a city to another country</b></summary>

```http
PUT /api/ciudades/Rosario
Content-Type: application/json

{ "poblacion": "1,300", "pais": "COL" }
```
```json
200 OK
{ "message": "Ciudad actualizada" }
```
The old `perteneceA` relationship is deleted and a new one to `COL` is created.
</details>

### MongoDB (class base)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/heroesm?limite=5&desde=0` | Paginated list |
| GET / PUT / DELETE | `/api/heroesm/:id` | Read / update / delete by Mongo id |
| POST | `/api/heroesm` | Create |

### MySQL (class base – implemented but **not mounted**)

`/api/heroes`, `/api/casas-productoras` and `/api/usuarios` (including `POST /api/usuarios/login`),
protected by a JWT in the `x-token` header. They are commented out in `models/server.js`.

Ready-to-run requests for every Neo4j endpoint: [`docs/requests.http`](docs/requests.http).

## ✅ Business rules and validation

| Rule | Where | Response when violated |
|---|---|---|
| Person, country and city ids/names must be unique | validators + DB constraints | `400` – *"El id del País ya existe ARG en la BD"* |
| A person's birth city must belong to the given country | `existeCiudadEnPais` | `400` – *"La ciudad X no existe en el País Y"* |
| A city must be created in an existing country | `existePaisPorId` | `400` – *"El id del País no existe PER"* |
| A country with cities cannot be deleted | `paisSinCiudades` | `400` – *"El País ARG tiene 1 ciudades asociadas, elimínelas o muévalas primero"* |
| A city with people, places or dishes cannot be deleted | `ciudadSinDependencias` | `400` – lists the remaining relationships, e.g. *"ubicadoEn: 2, comidaTípica: 2, Famoso: 1, nacioEn: 1"* |
| Fields not sent in a `PUT` keep their value | `coalesce()` in Cypher | – |
| No string-built queries | `$param` in every Cypher query | – |

## 🚀 Getting started

**Prerequisites:** Node.js 18+ (developed with 24), a Neo4j 5 database (Neo4j Desktop, Docker or
a free Neo4j Aura instance) and, optionally, MongoDB for `/api/heroesm`.

```bash
git clone https://github.com/<your-user>/neo4j-graph-rest-api.git
cd neo4j-graph-rest-api
npm install
cp .env.example .env      # fill in your own values – never commit .env
```

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port |
| `NEO4J_URI`, `NEO4J_USERNAME`, `NEO4J_PASSWORD`, `NEO4J_DATABASE` | Neo4j connection |
| `MONGODB_CNN` | MongoDB connection string |
| `SECRETORPRIVATEKEY` | JWT signing secret (MySQL module) |
| `MYSQL_*`, `MYSQL_CLOUD_*` | MySQL connections (only if the MySQL routes are enabled) |

Load the graph in Neo4j Browser / Aura Query, in order:

1. `database/cypher/01-graph-seed.cypher` – creates the graph.
   ⚠️ **It starts with `MATCH (n) DETACH DELETE n`**: use an empty or dedicated database.
2. `database/cypher/02-api-setup.cypher` – migration: ids, constraints and indexes (non-destructive).
3. `database/cypher/03-sample-queries.cypher` – optional workshop queries.

```bash
npm start         # nodemon
npm run iniciar   # node
```

## 📸 Evidence (screenshots)

All screenshots are real tests made with **Thunder Client** against a **Neo4j Aura** instance,
next to the resulting graph in **Neo4j Browser**. Database instance identifiers were redacted.

### Personas

| Request (Thunder Client) | Result |
|---|---|
| **GET** `/api/personas`<br>![](docs/screenshots/01-get-personas.png) | **GET** `/api/personas/:id`<br>![](docs/screenshots/02-get-persona-by-id.png) |
| **POST** `/api/personas`<br>![](docs/screenshots/03-post-persona.png) | Person created and linked to *Santiago de Cali*<br>![](docs/screenshots/04-post-persona-graph.png) |
| **PUT** `/api/personas/:id` – new type and birth city<br>![](docs/screenshots/05-put-persona.png) | `nacioEn` now points to *Múnich*<br>![](docs/screenshots/06-put-persona-graph.png) |
| **DELETE** `/api/personas/:id`<br>![](docs/screenshots/07-delete-persona.png) | The node no longer exists<br>![](docs/screenshots/08-delete-persona-graph.png) |

<details>
<summary><b>Países – 8 screenshots</b></summary>

| | |
|---|---|
| **GET** `/api/paises` (with `total_ciudades`)<br>![](docs/screenshots/09-get-paises.png) | **GET** `/api/paises/COL` (with its cities)<br>![](docs/screenshots/10-get-pais-by-id.png) |
| **POST** `/api/paises`<br>![](docs/screenshots/11-post-pais.png) | New `País` node in the graph<br>![](docs/screenshots/12-post-pais-graph.png) |
| Duplicate id rejected (`400`)<br>![](docs/screenshots/13-post-pais-duplicate.png) | **PUT** `/api/paises/ARG` (partial update)<br>![](docs/screenshots/14-put-pais.png) |
| Population updated in the graph<br>![](docs/screenshots/15-put-pais-graph.png) | **GET** after the update<br>![](docs/screenshots/16-get-pais-updated.png) |

</details>

<details>
<summary><b>Ciudades and the city–country relationship – 15 screenshots</b></summary>

| | |
|---|---|
| **GET** `/api/ciudades`<br>![](docs/screenshots/17-get-ciudades.png) | **GET** `/api/ciudades/:nombre`<br>![](docs/screenshots/18-get-ciudad-by-name.png) |
| **POST** `/api/ciudades`<br>![](docs/screenshots/19-post-ciudad.png) | New `Ciudad` node<br>![](docs/screenshots/20-post-ciudad-graph.png) |
| Duplicate city rejected (`400`)<br>![](docs/screenshots/21-post-ciudad-duplicate.png) | Non-existent country rejected (`400`)<br>![](docs/screenshots/22-post-ciudad-invalid-country.png) |
| **GET** `/api/ciudades/pais/ARG`<br>![](docs/screenshots/23-get-ciudades-by-pais.png) | Country with cities cannot be deleted (`400`)<br>![](docs/screenshots/24-delete-pais-with-cities.png) |
| **PUT** – move *Rosario* to Colombia<br>![](docs/screenshots/25-put-ciudad-move-country.png) | `perteneceA` now points to *Colombia*<br>![](docs/screenshots/26-put-ciudad-graph.png) |
| **GET** after the move<br>![](docs/screenshots/27-get-ciudad-updated.png) | City with relationships cannot be deleted (`400`)<br>![](docs/screenshots/28-delete-ciudad-with-relations.png) |
| **DELETE** `/api/ciudades/Rosario`<br>![](docs/screenshots/29-delete-ciudad.png) | **DELETE** `/api/paises/ARG`<br>![](docs/screenshots/30-delete-pais.png) |
| Only the original countries remain<br>![](docs/screenshots/31-delete-pais-graph.png) | |

</details>

## 🔐 Security

- All credentials come from environment variables; `.env` is git-ignored and
  [`.env.example`](.env.example) contains placeholders only.
- Every Cypher query uses driver parameters; the MySQL search uses Sequelize replacements /
  operators – no string-concatenated queries.
- Passwords (MySQL module) are hashed with bcrypt and never returned by the API.
- CI ([`security.yml`](.github/workflows/security.yml)): Gitleaks over the full history on every
  push and PR, dependency review on PRs and `npm audit` (high severity).
- Local [`pre-commit`](scripts/pre-commit) hook blocks `.env`, keys and archives and runs Gitleaks
  on staged changes. Details in [`SECURITY.md`](SECURITY.md).
- Sample data uses public figures and fictional users (`@ejemplo.com`).

## ⚠️ Limitations and next steps

- **No automated tests** – endpoints were tested manually (see the screenshots).
  Next step: integration tests with Jest + Supertest against a disposable Neo4j container.
- The **MySQL routes are disabled** in `models/server.js`, so that module was not verified in
  this version.
- Unexpected errors return the driver message with `500`; a production version should log
  them and return a generic message.
- CORS is open and the Neo4j / MongoDB endpoints have no authentication or rate limiting –
  intended for local and academic use.
- Cities are identified by `nombre`, so two cities with the same name cannot coexist.
- Numeric values such as `población` are stored as strings, as in the original graph.
- 4 moderate `npm audit` advisories remain in `nodemon` (dev only) and `sequelize` (`uuid`);
  fixing them requires breaking upgrades.

## 👤 Authorship and credits

- **Course base code** (provided in class by the course instructor): Express server structure,
  MySQL modules (heroes, production companies, users/JWT), MongoDB heroes module and the Neo4j
  `personas` CRUD pattern.
- **My work**: graph design and seed, the migration script, adaptation of the Neo4j module to my
  graph, the `países` and `ciudades` CRUD with relationship handling, the graph validators,
  manual testing and the repository hardening. Parts of this work were developed with the help
  of an AI coding assistant and reviewed by me.
- Third-party libraries are used under their own licenses (see `package.json`).

## 📄 License

No open-source license has been chosen. Part of the code comes from course material whose
authors retain their rights, so all rights are reserved unless stated otherwise.
