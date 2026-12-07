const {driver} = require('../database/neo4jConnection');

//Pais Neo4j
const existePaisPorId = async (id) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (p:País {id: $id}) RETURN p',
        { id: id }
      );
      if (!result.records.length) {
        throw new Error(`El id del País no existe ${id}`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Ciudad Neo4j: la ciudad debe existir y pertenecer al país donde nació la persona
const existeCiudadEnPais = async (ciudad, { req }) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (c:Ciudad {nombre: $ciudad})-[:perteneceA]->(pa:País {id: $pais}) RETURN c',
        { ciudad: ciudad, pais: req.body.pais_nacimiento }
      );
      if (!result.records.length) {
        throw new Error(`La ciudad ${ciudad} no existe en el País ${req.body.pais_nacimiento}`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Persona Neo4j
const existePersonaPorId = async (id) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (p:Persona {id: $id}) RETURN p',
        { id: id }
      );
      if (!result.records.length) {
        throw new Error(`El id de la Persona no existe ${id}`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Persona Neo4j
const noExistePersonaPorId = async (id) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (p:Persona {id: $id}) RETURN p',
        { id: id }
      );
      if (result.records.length) {
        throw new Error(`El id de la Persona ya existe ${id} en la BD`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Pais Neo4j: para crear, el id no debe existir
const noExistePaisPorId = async (id) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (p:País {id: $id}) RETURN p',
        { id: id }
      );
      if (result.records.length) {
        throw new Error(`El id del País ya existe ${id} en la BD`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Pais Neo4j: no se puede borrar un país que todavía tiene ciudades
const paisSinCiudades = async (id) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (c:Ciudad)-[:perteneceA]->(:País {id: $id}) RETURN count(c) AS total',
        { id: id }
      );
      const total = result.records[0].get('total').toNumber();
      if (total > 0) {
        throw new Error(`El País ${id} tiene ${total} ciudades asociadas, elimínelas o muévalas primero`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Ciudad Neo4j
const existeCiudadPorNombre = async (nombre) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (c:Ciudad {nombre: $nombre}) RETURN c',
        { nombre: nombre }
      );
      if (!result.records.length) {
        throw new Error(`La Ciudad no existe ${nombre}`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Ciudad Neo4j: para crear, el nombre no debe existir
const noExisteCiudadPorNombre = async (nombre) => {

    const session = driver.session();

    try {
      const result = await session.run(
        'MATCH (c:Ciudad {nombre: $nombre}) RETURN c',
        { nombre: nombre }
      );
      if (result.records.length) {
        throw new Error(`La Ciudad ya existe ${nombre} en la BD`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

//Ciudad Neo4j: no se puede borrar una ciudad que tiene personas, sitios o platos relacionados
const ciudadSinDependencias = async (nombre) => {

    const session = driver.session();

    try {
      const result = await session.run(
        `MATCH (c:Ciudad {nombre: $nombre})-[r]-()
         WHERE type(r) <> 'perteneceA'
         RETURN type(r) AS relacion, count(r) AS total`,
        { nombre: nombre }
      );
      if (result.records.length) {
        const detalle = result.records
          .map(r => `${r.get('relacion')}: ${r.get('total').toNumber()}`)
          .join(', ');
        throw new Error(`La Ciudad ${nombre} tiene relaciones (${detalle}), no se puede eliminar`);

      }
      } catch (error) {
      throw new Error(`Error: ${error.message}`);
    } finally {
      await session.close();
    }

  };

  module.exports = {
    existePaisPorId,
    noExistePaisPorId,
    paisSinCiudades,
    existeCiudadEnPais,
    existeCiudadPorNombre,
    noExisteCiudadPorNombre,
    ciudadSinDependencias,
    existePersonaPorId,
    noExistePersonaPorId

  };
