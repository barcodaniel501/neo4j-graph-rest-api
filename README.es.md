# API REST con grafo en Neo4j

*[Read in English](README.md)*

API REST construida con **Node.js + Express** que expone operaciones CRUD sobre una
**base de datos de grafos en Neo4j** (personas, ciudades y países conectados por
relaciones), junto a los módulos de MongoDB y MySQL desarrollados en un curso
universitario de bases de datos.

> Proyecto académico del curso *Bases de Datos II*. El módulo de Neo4j adapta el patrón
> visto en clase a mi propio modelo de grafo y lo amplía con CRUD completo de países y
> ciudades, incluyendo manejo de relaciones y validaciones de integridad referencial.

## Recorrido del proyecto

Durante el curso la misma API en Express creció sobre tres motores de bases de datos:

| Etapa | Motor | Acceso a datos | Qué cubre |
|---|---|---|---|
| 1 | **MySQL / MariaDB** | Sequelize (ORM) | Héroes, casas productoras y usuarios con login JWT |
| 2 | **MongoDB** | Mongoose (ODM) | Héroes como documentos, CRUD paginado |
| 3 | **Neo4j** | `neo4j-driver` + Cypher | Personas, ciudades y países como **nodos y relaciones** |

El grafo del taller (92 nodos y 174 relaciones sobre Colombia y Alemania) se **migró a un
modelo listo para la API** y se expuso con CRUD completo.

## Migración de datos al modelo de la API

El grafo del taller estaba pensado para consultas, no para una API REST: los nodos no tenían
identificadores estables y nada impedía duplicados. En lugar de recrear la base, el script
[`02-api-setup.cypher`](database/cypher/02-api-setup.cypher) hace una **migración que no borra nada**:

| Paso | Qué hace | Por qué lo necesita la API |
|---|---|---|
| 1. Ids de países | `Colombia → "COL"`, `Alemania → "DEU"` | Los países se consultan como `/api/paises/:id` |
| 2. Ids de personas | Asigna `1001`–`1021` a las 21 personas existentes con `UNWIND` | Las personas se consultan como `/api/personas/:id` |
| 3. Constraints | `unique_persona_id`, `unique_pais_id`, `unique_ciudad_nombre`, `unique_usuario_email` | Garantiza en la base lo que los validadores revisan en la API |
| 4. Índices | `persona_tipo`, `ciudad_poblacion`, `sitio_tipo` | Búsquedas más rápidas |
| 5. Verificación | Lista cada camino `Persona → Ciudad → País` | Confirma que todo quedó bien enlazado |

Además, el campo JSON `poblacion` se guarda como la propiedad `población` que ya usaba el
grafo, y el lugar de nacimiento no es una propiedad: `ciudad_nacimiento` y `pais_nacimiento`
se convierten en la relación `nacioEn`.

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

Los diagramas de arquitectura y del modelo de grafo, la referencia completa de endpoints, las
reglas de validación y las **31 capturas de evidencia** (personas, países y ciudades) están en el
[README en inglés](README.md#-evidence-screenshots).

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
- Quedan 4 avisos moderados de `npm audit` en `nodemon` (solo desarrollo) y `sequelize` (`uuid`).

## Autoría y créditos

- **Código base del curso** (entregado en clase por el docente): estructura del servidor
  Express, módulos MySQL (héroes, casas productoras, usuarios/JWT), módulo de héroes en
  MongoDB y el patrón CRUD de `personas` en Neo4j.
- **Mi trabajo**: diseño del grafo y su script de carga, el script de migración, la adaptación
  del módulo Neo4j a mi grafo, el CRUD de `países` y `ciudades` con manejo de relaciones y los validadores de
  `helpers/db-validatorsNeo4j.js`. Parte de este trabajo se desarrolló con ayuda de un
  asistente de programación con IA y fue revisado por mí.

## Licencia

No se ha elegido una licencia de código abierto. Parte del código proviene de material del
curso cuyos autores conservan sus derechos, por lo que se reservan todos los derechos salvo
indicación contraria.
