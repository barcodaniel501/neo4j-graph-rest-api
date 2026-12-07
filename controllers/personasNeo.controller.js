// controllers/personasNeo.controller.js
// Adaptado de la clase al modelo propio (Taller BD Grafos Neo4j):
//   (:Persona)-[:nacioEn]->(:Ciudad)-[:perteneceA]->(:País)
const {driver} = require('../database/neo4jConnection');

/*
{
  "id":"1144000001",
  "nombre":"Sofia Rodriguez",
  "tipo": "Deportista",
  "sexo": "mujer",
  "nacimiento":"08/10/2001",
  "ciudad_nacimiento":"Santiago de Cali",
  "pais_nacimiento":"COL"
}
*/

const createPersona = async (req, res) => {
  const { id,
          nombre,
          tipo,
          sexo,
          nacimiento,
          ciudad_nacimiento } = req.body;

  const session = driver.session();

  try {

    //Crea la Persona
    await session.run(
      `CREATE (p:Persona {
        id: $id,
        nombre: $nombre,
        tipo: $tipo,
        sexo: $sexo,
        nacimiento: $nacimiento
      })`,
      { id, nombre, tipo, sexo, nacimiento }
    );


    //Establece la relacion con la ciudad donde nacio (y esa ciudad pertenece al pais validado)
    await session.run(
      `MATCH (p:Persona {id: $id}), (c:Ciudad {nombre: $ciudad_nacimiento})
       CREATE (p)-[:nacioEn]->(c)`,
      { id, ciudad_nacimiento }
    );

    res.status(201).json({ message: 'Persona creada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const getAllPersonas = async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (p:Persona)
       OPTIONAL MATCH (p)-[:nacioEn]->(c:Ciudad)-[:perteneceA]->(pa:País)
       RETURN p, c.nombre AS ciudad_nacimiento, pa.id AS pais_nacimiento`
    );
    const personas = result.records.map(record => ({
      ...record.get('p').properties,
      ciudad_nacimiento: record.get('ciudad_nacimiento'),
      pais_nacimiento: record.get('pais_nacimiento')
    }));
    res.json(personas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const getPersonaById = async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (p:Persona {id: $id})
       OPTIONAL MATCH (p)-[:nacioEn]->(c:Ciudad)-[:perteneceA]->(pa:País)
       RETURN p, c.nombre AS ciudad_nacimiento, pa.id AS pais_nacimiento`,
      { id: req.params.id }
    );
    if (!result.records.length) {
      return res.status(404).json({ message: 'Persona no encontrada' });
    }
    const record = result.records[0];
    res.json({
      ...record.get('p').properties,
      ciudad_nacimiento: record.get('ciudad_nacimiento'),
      pais_nacimiento: record.get('pais_nacimiento')
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const updatePersona = async (req, res) => {
  const { nombre, tipo, sexo, nacimiento, ciudad_nacimiento } = req.body;
  const session = driver.session();
  try {
    await session.run(
      `MATCH (p:Persona {id: $id})
       SET p.nombre = $nombre,
           p.tipo = $tipo,
           p.sexo = $sexo,
           p.nacimiento = $nacimiento`,
      {
        id: req.params.id,
        nombre,
        tipo,
        sexo,
        nacimiento
      }
    );

    //Si cambia la ciudad de nacimiento, se reemplaza la relacion nacioEn
    if (ciudad_nacimiento) {
      await session.run(
        `MATCH (p:Persona {id: $id})
         OPTIONAL MATCH (p)-[r:nacioEn]->(:Ciudad)
         DELETE r
         WITH DISTINCT p
         MATCH (c:Ciudad {nombre: $ciudad_nacimiento})
         CREATE (p)-[:nacioEn]->(c)`,
        { id: req.params.id, ciudad_nacimiento }
      );
    }

    res.json({ message: 'Persona actualizada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


const deletePersona = async (req, res) => {
  const session = driver.session();
  try {

    //En tu grafo la Persona tiene nacioEn y además (Ciudad)-[:Famoso]->(Persona),
    //por eso se borran todas sus relaciones antes del nodo
    await session.run(
      `MATCH (p:Persona {id: $id})-[r]-()
      DELETE r`,
      { id: req.params.id }
    );

    //DETACH
    /*
    await session.run(
      `MATCH (p:Persona {id: $id}) DETACH DELETE p`,
      { id: req.params.id }
    );
    */

    await session.run(
      `MATCH (p:Persona {id: $id}) DELETE p`,
      { id: req.params.id }
    );
    res.json({ message: 'Persona eliminada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await session.close();
  }
};


module.exports = {
    createPersona,
    getAllPersonas,
    getPersonaById,
    updatePersona,
    deletePersona
  };
