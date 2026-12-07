// controllers/paisesNeo.controller.js
// CRUD de los nodos (:País) del modelo propio (Taller BD Grafos Neo4j)
const {driver} = require('../database/neo4jConnection');

/*
{
  "id":"ARG",
  "nombre":"Argentina",
  "poblacion":"46,23",
  "continente":"Sur América"
}
*/

const createPais = async (req, res) => {
  const { id,
          nombre,
          poblacion,
          continente } = req.body;

  const session = driver.session();

  try {

    //Crea el País (en el grafo la propiedad se llama población)
    await session.run(
      `CREATE (pa:País {
        id: $id,
        nombre: $nombre,
        población: $poblacion,
        continente: $continente
      })`,
      { id, nombre, poblacion: poblacion ?? null, continente: continente ?? null }
    );

    res.status(201).json({ message: 'País creado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const getAllPaises = async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (pa:País)
       OPTIONAL MATCH (c:Ciudad)-[:perteneceA]->(pa)
       RETURN pa, count(c) AS total_ciudades
       ORDER BY pa.nombre`
    );
    const paises = result.records.map(record => ({
      ...record.get('pa').properties,
      total_ciudades: record.get('total_ciudades').toNumber()
    }));
    res.json(paises);
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const getPaisById = async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (pa:País {id: $id})
       OPTIONAL MATCH (c:Ciudad)-[:perteneceA]->(pa)
       RETURN pa, collect(c.nombre) AS ciudades`,
      { id: req.params.id }
    );
    if (!result.records.length) {
      return res.status(404).json({ message: 'País no encontrado' });
    }
    const record = result.records[0];
    res.json({
      ...record.get('pa').properties,
      ciudades: record.get('ciudades')
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const updatePais = async (req, res) => {
  const { nombre, poblacion, continente } = req.body;
  const session = driver.session();
  try {
    //coalesce: si un campo no viene en el body se deja el valor que tenía
    await session.run(
      `MATCH (pa:País {id: $id})
       SET pa.nombre = coalesce($nombre, pa.nombre),
           pa.población = coalesce($poblacion, pa.población),
           pa.continente = coalesce($continente, pa.continente)`,
      {
        id: req.params.id,
        nombre: nombre ?? null,
        poblacion: poblacion ?? null,
        continente: continente ?? null
      }
    );
    res.json({ message: 'País actualizado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const deletePais = async (req, res) => {
  const session = driver.session();
  try {

    //La ruta valida antes (paisSinCiudades) que el país no tenga ciudades
    await session.run(
      `MATCH (pa:País {id: $id}) DELETE pa`,
      { id: req.params.id }
    );
    res.json({ message: 'País eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


module.exports = {
    createPais,
    getAllPaises,
    getPaisById,
    updatePais,
    deletePais
  };
