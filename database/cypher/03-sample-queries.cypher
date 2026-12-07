// =====================================================================
// Taller BD Grafos Neo4j - País asignado: Alemania
// PUNTO 9: CONSULTAS
// Ejecutar cada consulta por separado en Neo4j Aura > Query
// =====================================================================


// ---------------------------------------------------------------------
// CONSULTA OBLIGATORIA 1
// Personas famosas que son deportistas, hombres, indicando su procedencia
// ---------------------------------------------------------------------
MATCH (p:Persona {tipo: "Deportista", sexo: "hombre"})-[:nacioEn]->(c:Ciudad)-[:perteneceA]->(pa:País)
RETURN p.nombre     AS deportista,
       p.nacimiento AS nacimiento,
       c.nombre     AS ciudad_nacimiento,
       pa.nombre    AS país
ORDER BY país, deportista;



// ---------------------------------------------------------------------
// CONSULTA OBLIGATORIA 2
// Plato más consumido por los usuarios, y el lugar donde se consumió
// ---------------------------------------------------------------------
MATCH (:Usuario)-[c:Consumió]->(p:Plato)
WITH p, count(c) AS total_consumos, collect(c.lugar) AS lugares
ORDER BY total_consumos DESC
LIMIT 1
UNWIND lugares AS lugar
RETURN p.nombre        AS plato,
       total_consumos,
       lugar,
       count(*)        AS consumos_en_el_lugar
ORDER BY consumos_en_el_lugar DESC;



// ---------------------------------------------------------------------
// CONSULTA ADICIONAL 1
// Cuánto ha gastado cada usuario en comida (separado por moneda)
// ---------------------------------------------------------------------
MATCH (u:Usuario)-[c:Consumió]->(:Plato)
RETURN u.nombre       AS usuario,
       c.moneda       AS moneda,
       count(c)       AS platos_consumidos,
       round(sum(c.precio), 2) AS total_gastado
ORDER BY usuario, moneda;


// ---------------------------------------------------------------------
// CONSULTA ADICIONAL 2
// Top 5 de sitios más visitados por los usuarios
// ---------------------------------------------------------------------
MATCH (:Usuario)-[v:Visitó]->(s:Sitio)-[:ubicadoEn]->(c:Ciudad)-[:perteneceA]->(pa:País)
RETURN s.nombre   AS sitio,
       s.Tipo     AS tipo,
       c.nombre   AS ciudad,
       pa.nombre  AS país,
       count(v)   AS visitas
ORDER BY visitas DESC, sitio
LIMIT 5;


// ---------------------------------------------------------------------
// CONSULTA ADICIONAL 3
// Plato más caro y más barato de cada país, y dónde se consigue
// ---------------------------------------------------------------------
MATCH (s:Sitio)-[pr:Prepara]->(pl:Plato),
      (s)-[:ubicadoEn]->(:Ciudad)-[:perteneceA]->(pa:País)
WITH pa, pl, s, pr
ORDER BY pr.precio DESC
WITH pa, collect({plato: pl.nombre, sitio: s.nombre, precio: pr.precio, moneda: pr.moneda}) AS platos
RETURN pa.nombre          AS país,
       platos[0].plato    AS plato_más_caro,
       platos[0].sitio    AS sitio_más_caro,
       platos[0].precio   AS precio_más_caro,
       platos[-1].plato   AS plato_más_barato,
       platos[-1].sitio   AS sitio_más_barato,
       platos[-1].precio  AS precio_más_barato,
       platos[0].moneda   AS moneda;


// ---------------------------------------------------------------------
// CONSULTA ADICIONAL 4
// Usuarios que han visitado los dos países, y las ciudades que conocieron
// ---------------------------------------------------------------------
MATCH (u:Usuario)-[:Visitó]->(:Sitio)-[:ubicadoEn]->(c:Ciudad)-[:perteneceA]->(pa:País)
WITH u, collect(DISTINCT pa.nombre) AS países, collect(DISTINCT c.nombre) AS ciudades
WHERE size(países) = 2
RETURN u.nombre AS usuario, países, ciudades
ORDER BY usuario;


// ---------------------------------------------------------------------
// CONSULTA ADICIONAL 5
// Recomendación: platos que un usuario NO ha probado, pero que preparan
// en los restaurantes que ya visitó
// ---------------------------------------------------------------------
MATCH (u:Usuario)-[:Visitó]->(s:Sitio)-[pr:Prepara]->(p:Plato)
WHERE NOT EXISTS { (u)-[:Consumió]->(p) }
RETURN u.nombre                AS usuario,
       s.nombre                AS restaurante,
       collect(p.nombre)       AS platos_recomendados
ORDER BY usuario, restaurante;
