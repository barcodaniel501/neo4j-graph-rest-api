// controllers/ciudadesNeo.controller.js
// CRUD de los nodos (:Ciudad) y su relación (:Ciudad)-[:perteneceA]->(:País)
// La ciudad se identifica por su nombre (constraint unique_ciudad_nombre)
const {driver} = require('../database/neo4jConnection');

/*
{
  "nombre":"Armenia",
  "poblacion":"0,305",
  "latitud":"4°32'00\"N",
  "longitud":"75°40'00\"O",
  "pais":"COL"
}
*/

const createCiudad = async (req, res) => {
  const { nombre,
          poblacion,
          latitud,
          longitud,
          pais } = req.body;

  const session = driver.session();

  try {

    //Crea la Ciudad y la relaciona con su País en una sola consulta
    await session.run(
      `MATCH (pa:País {id: $pais})
       CREATE (c:Ciudad {
         nombre: $nombre,
         población: $poblacion,
         latitud: $latitud,
         longitud: $longitud
       })-[:perteneceA]->(pa)`,
      {
        nombre,
        poblacion: poblacion ?? null,
        latitud: latitud ?? null,
        longitud: longitud ?? null,
        pais
      }
    );

    res.status(201).json({ message: 'Ciudad creada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const getAllCiudades = async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (c:Ciudad)
       OPTIONAL MATCH (c)-[:perteneceA]->(pa:País)
       RETURN c, pa.id AS pais, pa.nombre AS pais_nombre
       ORDER BY pais_nombre, c.nombre`
    );
    const ciudades = result.records.map(record => ({
      ...record.get('c').properties,
      pais: record.get('pais'),
      pais_nombre: record.get('pais_nombre')
    }));
    res.json(ciudades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const getCiudadByNombre = async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (c:Ciudad {nombre: $nombre})
       OPTIONAL MATCH (c)-[:perteneceA]->(pa:País)
       RETURN c, pa.id AS pais, pa.nombre AS pais_nombre`,
      { nombre: req.params.nombre }
    );
    if (!result.records.length) {
      return res.status(404).json({ message: 'Ciudad no encontrada' });
    }
    const record = result.records[0];
    res.json({
      ...record.get('c').properties,
      pais: record.get('pais'),
      pais_nombre: record.get('pais_nombre')
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


//Ciudades de un País: GET /api/ciudades/pais/:id
const getCiudadesByPais = async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (c:Ciudad)-[:perteneceA]->(pa:País {id: $id})
       RETURN c ORDER BY c.nombre`,
      { id: req.params.id }
    );
    res.json(result.records.map(record => record.get('c').properties));
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const updateCiudad = async (req, res) => {
  const { poblacion, latitud, longitud, pais } = req.body;
  const session = driver.session();
  try {
    //coalesce: si un campo no viene en el body se deja el valor que tenía
    await session.run(
      `MATCH (c:Ciudad {nombre: $nombre})
       SET c.población = coalesce($poblacion, c.población),
           c.latitud = coalesce($latitud, c.latitud),
           c.longitud = coalesce($longitud, c.longitud)`,
      {
        nombre: req.params.nombre,
        poblacion: poblacion ?? null,
        latitud: latitud ?? null,
        longitud: longitud ?? null
      }
    );

    //Si viene "pais", se cambia la relación perteneceA al nuevo País
    if (pais) {
      await session.run(
        `MATCH (c:Ciudad {nombre: $nombre})
         OPTIONAL MATCH (c)-[r:perteneceA]->(:País)
         DELETE r
         WITH DISTINCT c
         MATCH (pa:País {id: $pais})
         CREATE (c)-[:perteneceA]->(pa)`,
        { nombre: req.params.nombre, pais }
      );
    }

    res.json({ message: 'Ciudad actualizada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const deleteCiudad = async (req, res) => {
  const session = driver.session();
  try {

    //Se elimina la relación con el País
    await session.run(
      `MATCH (c:Ciudad {nombre: $nombre})-[r:perteneceA]->(:País)
      DELETE r`,
      { nombre: req.params.nombre }
    );

    //La ruta valida antes (ciudadSinDependencias) que no tenga personas, sitios ni platos
    await session.run(
      `MATCH (c:Ciudad {nombre: $nombre}) DELETE c`,
      { nombre: req.params.nombre }
    );
    res.json({ message: 'Ciudad eliminada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


module.exports = {
    createCiudad,
    getAllCiudades,
    getCiudadByNombre,
    getCiudadesByPais,
    updateCiudad,
    deleteCiudad
  };
