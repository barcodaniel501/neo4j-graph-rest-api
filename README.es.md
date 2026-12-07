# API REST con grafo en Neo4j

*[Read in English](README.md)*

API REST construida con **Node.js + Express** que expone operaciones CRUD sobre una
**base de datos de grafos en Neo4j** (personas, ciudades y países conectados por
relaciones), junto a los módulos de MongoDB y MySQL desarrollados en un curso
universitario de bases de datos.

> Proyecto académico del curso *Bases de Datos II*. El módulo de Neo4j adapta el patrón
> visto en clase a mi propio modelo de grafo y lo amplía con CRUD completo de países y
> ciudades, incluyendo manejo de relaciones y validaciones de integridad referencial.

## Funcionalidades

- **Personas (Neo4j)**: CRUD completo; cada persona se relaciona con su ciudad de
  nacimiento mediante `(:Persona)-[:nacioEn]->(:Ciudad)`. Al cambiar la ciudad se recrea la relación.
- **Países (Neo4j)**: CRUD completo; **no se puede eliminar un país que todavía tenga ciudades**.
- **Ciudades (Neo4j)**: CRUD completo y consulta de *ciudades por país*. Al crear una ciudad
  se crea `(:Ciudad)-[:perteneceA]->(:País)`, y enviar un nuevo `pais` al actualizar mueve
  esa relación. **No se puede eliminar una ciudad con personas, sitios o platos relacionados**.
- **Actualizaciones parciales** con `coalesce()` en Cypher.
- **Validación de peticiones** con `express-validator` (campos obligatorios, existencia y
  unicidad en el grafo, ciudad que pertenece al país) y respuestas `400` consistentes.
- **Consultas Cypher parametrizadas** (`$param`) en todos los casos.
- **Módulo MongoDB** (base de la clase): CRUD paginado de héroes con Mongoose.
- **Módulo MySQL** (base de la clase, actualmente deshabilitado): héroes, casas productoras
  y usuarios con contraseñas cifradas con **bcrypt** y autenticación **JWT**.

## Tecnologías

Node.js 24 · Express 5 · Neo4j 5 (Aura) con `neo4j-driver` 6 · MongoDB con Mongoose 9 ·
MySQL/MariaDB con Sequelize 6 · express-validator 7 · bcryptjs · jsonwebtoken · dotenv · nodemon

Los diagramas de arquitectura y del modelo de grafo, la tabla completa de endpoints y las
capturas de evidencia están en el [README en inglés](README.md).

## Puesta en marcha

```bash
git clone <url-del-repositorio>
cd neo4j-graph-rest-api
npm install
cp .env.example .env   # completa tus propios valores; nunca subas .env
```

Carga el grafo ejecutando en orden los scripts de `database/cypher/`:

1. `01-graph-seed.cypher`: crea el grafo de ejemplo.
   ⚠️ **Empieza con `MATCH (n) DETACH DELETE n`**: ejecútalo solo en una base vacía o dedicada.
2. `02-api-setup.cypher`: agrega ids, constraints e índices que usa la API (no borra nada).
3. `03-sample-queries.cypher`: consultas de lectura del taller (opcional).

```bash
npm start        # con nodemon
npm run iniciar  # con node
```

Ejemplos listos para cada endpoint: [`docs/requests.http`](docs/requests.http).

## Seguridad

- Las credenciales se leen de variables de entorno; `.env` está en `.gitignore` y
  `.env.example` solo tiene valores de ejemplo.
- Escaneo de secretos con Gitleaks y revisión de dependencias en GitHub Actions, y un hook
  `pre-commit` local. Detalles en [`SECURITY.md`](SECURITY.md).

## Limitaciones

- No hay pruebas automatizadas; los endpoints se probaron manualmente con Thunder Client.
- Las rutas de MySQL están comentadas en `models/server.js`, por lo que ese módulo no se
  verificó en esta versión.
- Los errores inesperados devuelven el mensaje del driver (`500`); CORS abierto y sin
  autenticación en los endpoints de Neo4j y MongoDB: uso local/académico.
- Las ciudades se identifican por `nombre`; valores como `población` se guardan como texto.

## Autoría y créditos

- **Código base del curso** (entregado en clase por el docente): estructura del servidor
  Express, módulos MySQL (héroes, casas productoras, usuarios/JWT), módulo de héroes en
  MongoDB y el patrón CRUD de `personas` en Neo4j.
- **Mi trabajo**: adaptación del módulo Neo4j a mi propio modelo de grafo, los scripts del
  grafo, el CRUD de `países` y `ciudades` con manejo de relaciones y los validadores de
  `helpers/db-validatorsNeo4j.js`. Parte de este trabajo se desarrolló con ayuda de un
  asistente de programación con IA y fue revisado por mí.

## Licencia

No se ha elegido una licencia de código abierto. Parte del código proviene de material del
curso cuyos autores conservan sus derechos, por lo que se reservan todos los derechos salvo
indicación contraria.
