// =====================================================================
// Preparación del grafo (Taller BD Grafos Neo4j) para la API REST de Personas
// Equivale a la sección "Datos NEO, para la API" de la clase, adaptada al modelo del taller.
// NO borra nada: solo agrega ids, constraints e índices.
// Ejecutar completo en Neo4j Aura > Query (después de bd_grafos_base.cypher).
// =====================================================================

// 1. Ids de los países (la API valida el país de nacimiento por este id)
MATCH (pa:País {nombre: "Colombia"}) SET pa.id = "COL";
MATCH (pa:País {nombre: "Alemania"}) SET pa.id = "DEU";

// 2. Ids de las personas ya existentes (la API busca, actualiza y borra por id)
UNWIND [
  ["Juan Sebastián Cabal",       "1001"],
  ["Shakira",                    "1002"],
  ["Sofía Vergara",              "1003"],
  ["Fernando Botero",            "1004"],
  ["Mariana Pajón",              "1005"],
  ["Egan Bernal",                "1006"],
  ["Juan Manuel Santos",         "1007"],
  ["Carlos Vives",               "1008"],
  ["Radamel Falcao García",      "1009"],
  ["Orlando Cabrera",            "1010"],
  ["Catalina Sandino Moreno",    "1011"],
  ["Franz Beckenbauer",          "1012"],
  ["Philipp Lahm",               "1013"],
  ["Jérôme Boateng",             "1014"],
  ["Jamal Musiala",              "1015"],
  ["Angela Merkel",              "1016"],
  ["Konrad Adenauer",            "1017"],
  ["Marlene Dietrich",           "1018"],
  ["Nina Hoss",                  "1019"],
  ["Johann Wolfgang von Goethe", "1020"],
  ["Richard Wagner",             "1021"]
] AS fila
MATCH (p:Persona {nombre: fila[0]})
SET p.id = fila[1];

// 3. Constraints (como en la clase, con tus etiquetas)
CREATE CONSTRAINT unique_ciudad_nombre IF NOT EXISTS FOR (c:Ciudad) REQUIRE c.nombre IS UNIQUE;
CREATE CONSTRAINT unique_persona_id IF NOT EXISTS FOR (p:Persona) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT unique_pais_id IF NOT EXISTS FOR (pa:País) REQUIRE pa.id IS UNIQUE;
CREATE CONSTRAINT unique_usuario_email IF NOT EXISTS FOR (u:Usuario) REQUIRE u.email IS UNIQUE;

// 4. Índices
CREATE INDEX ciudad_poblacion IF NOT EXISTS FOR (c:Ciudad) ON (c.población);
CREATE INDEX persona_tipo IF NOT EXISTS FOR (p:Persona) ON (p.tipo);
CREATE INDEX sitio_tipo IF NOT EXISTS FOR (s:Sitio) ON (s.Tipo);

// 5. Verificar
MATCH (p:Persona)-[:nacioEn]->(c:Ciudad)-[:perteneceA]->(pa:País)
RETURN p.id, p.nombre, c.nombre, pa.id ORDER BY p.id;
