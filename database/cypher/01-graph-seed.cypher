// =====================================================================
// Taller BD Grafos Neo4j - País asignado: Alemania
// ⚠️  WARNING: this script DELETES ALL nodes and relationships, then recreates the graph.
// ⚠️  Run it only on an empty or dedicated database (never on a database with real data).
// Ejecutar completo en Neo4j Aura > Query
// =====================================================================

// 1. Borrar todos los nodos y relaciones existentes
MATCH (n) DETACH DELETE n;

// 2. Crear nodos y relaciones
CREATE
  // =================== BASE DEL GRÁFICO (ejemplo) ===================
  // ---------- País ----------
  (colombia:País {nombre: "Colombia", población: "51,52", continente: "Sur América"}),

  // ---------- Ciudad ----------
  (cali:Ciudad {nombre: "Santiago de Cali", población: "2,228",
                latitud: "3°26'24\"N", longitud: "76°31'11\"O"}),

  // ---------- Sitios ----------
  (zaguan:Sitio {nombre: "El Zaguan De San Antonio", Tipo: "Restaurante", estilo: "Comida Colombiana"}),
  (ermita:Sitio {nombre: "Iglesia la Ermita", Tipo: "Iglesia",
                 latitud: "3°27'14\"N", longitud: "76°31'55\"O"}),

  // ---------- Plato ----------
  (sancocho:Plato {nombre: "Sancocho de gallina", cocina: "Típica"}),

  // ---------- Persona ----------
  (cabal:Persona {nombre: "Juan Sebastián Cabal", tipo: "Deportista", sexo: "hombre", nacimiento: "25/04/1986"}),

  // ---------- Relaciones ----------
  (zaguan)-[:Prepara {precio: 35000, moneda: "COP"}]->(sancocho),
  (zaguan)-[:ubicadoEn]->(cali),
  (ermita)-[:ubicadoEn]->(cali),
  (cali)-[:comidaTípica]->(sancocho),
  (cali)-[:perteneceA]->(colombia),
  (cali)-[:Famoso]->(cabal),

  // =================== PUNTO 1: 10 CIUDADES MÁS DE COLOMBIA ===================
  // población en millones de habitantes (mismo formato del ejemplo)
  (bogota:Ciudad       {nombre: "Bogotá",       población: "7,907", latitud: "4°36'35\"N",  longitud: "74°04'54\"O"}),
  (medellin:Ciudad     {nombre: "Medellín",     población: "2,612", latitud: "6°14'41\"N",  longitud: "75°34'29\"O"}),
  (barranquilla:Ciudad {nombre: "Barranquilla", población: "1,326", latitud: "10°57'50\"N", longitud: "74°47'47\"O"}),
  (cartagena:Ciudad    {nombre: "Cartagena",    población: "1,059", latitud: "10°23'59\"N", longitud: "75°30'52\"O"}),
  (bucaramanga:Ciudad  {nombre: "Bucaramanga",  población: "0,623", latitud: "7°07'09\"N",  longitud: "73°07'21\"O"}),
  (pereira:Ciudad      {nombre: "Pereira",      población: "0,481", latitud: "4°48'50\"N",  longitud: "75°41'40\"O"}),
  (manizales:Ciudad    {nombre: "Manizales",    población: "0,454", latitud: "5°04'14\"N",  longitud: "75°30'50\"O"}),
  (santamarta:Ciudad   {nombre: "Santa Marta",  población: "0,538", latitud: "11°14'27\"N", longitud: "74°12'19\"O"}),
  (pasto:Ciudad        {nombre: "Pasto",        población: "0,392", latitud: "1°12'52\"N",  longitud: "77°16'51\"O"}),
  (popayan:Ciudad      {nombre: "Popayán",      población: "0,325", latitud: "2°26'39\"N",  longitud: "76°36'47\"O"}),

  (bogota)-[:perteneceA]->(colombia),
  (medellin)-[:perteneceA]->(colombia),
  (barranquilla)-[:perteneceA]->(colombia),
  (cartagena)-[:perteneceA]->(colombia),
  (bucaramanga)-[:perteneceA]->(colombia),
  (pereira)-[:perteneceA]->(colombia),
  (manizales)-[:perteneceA]->(colombia),
  (santamarta)-[:perteneceA]->(colombia),
  (pasto)-[:perteneceA]->(colombia),
  (popayan)-[:perteneceA]->(colombia),

  // =================== PUNTO 2: PAÍS ASIGNADO - ALEMANIA ===================
  (alemania:País {nombre: "Alemania", población: "84,48", continente: "Europa"}),

  // =================== PUNTO 3: 10 CIUDADES DE ALEMANIA ===================
  // longitud Este (E)
  (berlin:Ciudad     {nombre: "Berlín",     población: "3,755", latitud: "52°31'12\"N", longitud: "13°24'18\"E"}),
  (munich:Ciudad     {nombre: "Múnich",     población: "1,512", latitud: "48°08'15\"N", longitud: "11°34'31\"E"}),
  (hamburgo:Ciudad   {nombre: "Hamburgo",   población: "1,892", latitud: "53°33'01\"N", longitud: "9°59'37\"E"}),
  (francfort:Ciudad  {nombre: "Fráncfort",  población: "0,773", latitud: "50°06'38\"N", longitud: "8°40'56\"E"}),
  (colonia:Ciudad    {nombre: "Colonia",    población: "1,084", latitud: "50°56'33\"N", longitud: "6°57'10\"E"}),
  (stuttgart:Ciudad  {nombre: "Stuttgart",  población: "0,633", latitud: "48°46'39\"N", longitud: "9°10'47\"E"}),
  (dusseldorf:Ciudad {nombre: "Düsseldorf", población: "0,629", latitud: "51°13'32\"N", longitud: "6°46'34\"E"}),
  (dresde:Ciudad     {nombre: "Dresde",     población: "0,566", latitud: "51°03'00\"N", longitud: "13°44'24\"E"}),
  (leipzig:Ciudad    {nombre: "Leipzig",    población: "0,616", latitud: "51°20'26\"N", longitud: "12°22'29\"E"}),
  (nuremberg:Ciudad  {nombre: "Núremberg",  población: "0,526", latitud: "49°27'15\"N", longitud: "11°04'38\"E"}),

  (berlin)-[:perteneceA]->(alemania),
  (munich)-[:perteneceA]->(alemania),
  (hamburgo)-[:perteneceA]->(alemania),
  (francfort)-[:perteneceA]->(alemania),
  (colonia)-[:perteneceA]->(alemania),
  (stuttgart)-[:perteneceA]->(alemania),
  (dusseldorf)-[:perteneceA]->(alemania),
  (dresde)-[:perteneceA]->(alemania),
  (leipzig)-[:perteneceA]->(alemania),
  (nuremberg)-[:perteneceA]->(alemania),

  // =================== PUNTO 4: 10 FAMOSOS DE COLOMBIA ===================
  // (ciudad)-[:Famoso]->(persona)   = ciudad a la que está asignado
  // (persona)-[:nacioEn]->(ciudad)  = ciudad donde nació
  (cabal)-[:nacioEn]->(cali),

  (shakira:Persona  {nombre: "Shakira",                 tipo: "Cantante",   sexo: "mujer",  nacimiento: "02/02/1977"}),
  (vergara:Persona  {nombre: "Sofía Vergara",           tipo: "Actor",      sexo: "mujer",  nacimiento: "10/07/1972"}),
  (botero:Persona   {nombre: "Fernando Botero",         tipo: "Pintor",     sexo: "hombre", nacimiento: "19/04/1932"}),
  (pajon:Persona    {nombre: "Mariana Pajón",           tipo: "Deportista", sexo: "mujer",  nacimiento: "10/10/1991"}),
  (bernal:Persona   {nombre: "Egan Bernal",             tipo: "Deportista", sexo: "hombre", nacimiento: "13/01/1997"}),
  (santos:Persona   {nombre: "Juan Manuel Santos",      tipo: "Político",   sexo: "hombre", nacimiento: "10/08/1951"}),
  (vives:Persona    {nombre: "Carlos Vives",            tipo: "Cantante",   sexo: "hombre", nacimiento: "07/08/1961"}),
  (falcao:Persona   {nombre: "Radamel Falcao García",   tipo: "Deportista", sexo: "hombre", nacimiento: "10/02/1986"}),
  (cabrera:Persona  {nombre: "Orlando Cabrera",         tipo: "Deportista", sexo: "hombre", nacimiento: "02/11/1974"}),
  (sandino:Persona  {nombre: "Catalina Sandino Moreno", tipo: "Actor",      sexo: "mujer",  nacimiento: "19/04/1981"}),

  (barranquilla)-[:Famoso]->(shakira),  (shakira)-[:nacioEn]->(barranquilla),
  (barranquilla)-[:Famoso]->(vergara),  (vergara)-[:nacioEn]->(barranquilla),
  (medellin)-[:Famoso]->(botero),       (botero)-[:nacioEn]->(medellin),
  (medellin)-[:Famoso]->(pajon),        (pajon)-[:nacioEn]->(medellin),
  (bogota)-[:Famoso]->(bernal),         (bernal)-[:nacioEn]->(bogota),
  (bogota)-[:Famoso]->(santos),         (santos)-[:nacioEn]->(bogota),
  (santamarta)-[:Famoso]->(vives),      (vives)-[:nacioEn]->(santamarta),
  (santamarta)-[:Famoso]->(falcao),     (falcao)-[:nacioEn]->(santamarta),
  (cartagena)-[:Famoso]->(cabrera),     (cabrera)-[:nacioEn]->(cartagena),
  (bogota)-[:Famoso]->(sandino),        (sandino)-[:nacioEn]->(bogota),

  // =================== PUNTO 5: 10 FAMOSOS DE ALEMANIA ===================
  (beckenbauer:Persona {nombre: "Franz Beckenbauer",          tipo: "Deportista", sexo: "hombre", nacimiento: "11/09/1945"}),
  (lahm:Persona        {nombre: "Philipp Lahm",               tipo: "Deportista", sexo: "hombre", nacimiento: "11/11/1983"}),
  (boateng:Persona     {nombre: "Jérôme Boateng",             tipo: "Deportista", sexo: "hombre", nacimiento: "03/09/1988"}),
  (musiala:Persona     {nombre: "Jamal Musiala",              tipo: "Deportista", sexo: "hombre", nacimiento: "26/02/2003"}),
  (merkel:Persona      {nombre: "Angela Merkel",              tipo: "Político",   sexo: "mujer",  nacimiento: "17/07/1954"}),
  (adenauer:Persona    {nombre: "Konrad Adenauer",            tipo: "Político",   sexo: "hombre", nacimiento: "05/01/1876"}),
  (dietrich:Persona    {nombre: "Marlene Dietrich",           tipo: "Actor",      sexo: "mujer",  nacimiento: "27/12/1901"}),
  (hoss:Persona        {nombre: "Nina Hoss",                  tipo: "Actor",      sexo: "mujer",  nacimiento: "07/07/1975"}),
  (goethe:Persona      {nombre: "Johann Wolfgang von Goethe", tipo: "Escritor",   sexo: "hombre", nacimiento: "28/08/1749"}),
  (wagner:Persona      {nombre: "Richard Wagner",             tipo: "Músico",     sexo: "hombre", nacimiento: "22/05/1813"}),

  (munich)-[:Famoso]->(beckenbauer),    (beckenbauer)-[:nacioEn]->(munich),
  (munich)-[:Famoso]->(lahm),           (lahm)-[:nacioEn]->(munich),
  (berlin)-[:Famoso]->(boateng),        (boateng)-[:nacioEn]->(berlin),
  (stuttgart)-[:Famoso]->(musiala),     (musiala)-[:nacioEn]->(stuttgart),
  (berlin)-[:Famoso]->(merkel),         (merkel)-[:nacioEn]->(hamburgo),   // famosa en Berlín (canciller), nació en Hamburgo
  (colonia)-[:Famoso]->(adenauer),      (adenauer)-[:nacioEn]->(colonia),
  (berlin)-[:Famoso]->(dietrich),       (dietrich)-[:nacioEn]->(berlin),
  (stuttgart)-[:Famoso]->(hoss),        (hoss)-[:nacioEn]->(stuttgart),
  (francfort)-[:Famoso]->(goethe),      (goethe)-[:nacioEn]->(francfort),
  (leipzig)-[:Famoso]->(wagner),        (wagner)-[:nacioEn]->(leipzig),

  // =================== PUNTO 6: 10 SITIOS POR PAÍS ===================
  // ---------- Sitios de Colombia ----------
  (andres:Sitio      {nombre: "Andrés D.C.",                     Tipo: "Restaurante", estilo: "Comida Colombiana",
                      latitud: "4°40'00\"N",  longitud: "74°03'11\"O"}),
  (puertafalsa:Sitio {nombre: "La Puerta Falsa",                 Tipo: "Restaurante", estilo: "Comida Santafereña",
                      latitud: "4°35'52\"N",  longitud: "74°04'30\"O"}),
  (hacienda:Sitio    {nombre: "Restaurante Hacienda",            Tipo: "Restaurante", estilo: "Comida Paisa",
                      latitud: "6°14'59\"N",  longitud: "75°34'08\"O"}),
  (cevicheria:Sitio  {nombre: "La Cevichería",                   Tipo: "Restaurante", estilo: "Comida de Mar",
                      latitud: "10°25'34\"N", longitud: "75°32'52\"O"}),
  (lafresa:Sitio     {nombre: "La Fresa",                        Tipo: "Restaurante", estilo: "Comida Payanesa",
                      latitud: "2°26'40\"N",  longitud: "76°36'25\"O"}),
  (museooro:Sitio    {nombre: "Museo del Oro",                   Tipo: "Museo",
                      latitud: "4°36'07\"N",  longitud: "74°04'19\"O"}),
  (sanfelipe:Sitio   {nombre: "Castillo San Felipe de Barajas",  Tipo: "Monumento",
                      latitud: "10°25'22\"N", longitud: "75°32'21\"O"}),
  (santaclara:Sitio  {nombre: "Hotel Sofitel Legend Santa Clara", Tipo: "Hotel",
                      latitud: "10°25'40\"N", longitud: "75°32'53\"O"}),
  (tayrona:Sitio     {nombre: "Parque Nacional Tayrona",         Tipo: "Parque",
                      latitud: "11°18'00\"N", longitud: "74°02'00\"O"}),
  (catmanizales:Sitio {nombre: "Catedral Basílica de Manizales", Tipo: "Iglesia",
                      latitud: "5°04'05\"N",  longitud: "75°31'03\"O"}),

  (andres)-[:ubicadoEn]->(bogota),
  (puertafalsa)-[:ubicadoEn]->(bogota),
  (hacienda)-[:ubicadoEn]->(medellin),
  (cevicheria)-[:ubicadoEn]->(cartagena),
  (lafresa)-[:ubicadoEn]->(popayan),
  (museooro)-[:ubicadoEn]->(bogota),
  (sanfelipe)-[:ubicadoEn]->(cartagena),
  (santaclara)-[:ubicadoEn]->(cartagena),
  (tayrona)-[:ubicadoEn]->(santamarta),
  (catmanizales)-[:ubicadoEn]->(manizales),

  // ---------- Sitios de Alemania ----------
  (hofbrau:Sitio     {nombre: "Hofbräuhaus München",   Tipo: "Restaurante", estilo: "Comida Bávara",
                      latitud: "48°08'15\"N", longitud: "11°34'47\"E"}),
  (curry36:Sitio     {nombre: "Curry 36",              Tipo: "Restaurante", estilo: "Comida Rápida Berlinesa",
                      latitud: "52°29'35\"N", longitud: "13°23'18\"E"}),
  (auerbach:Sitio    {nombre: "Auerbachs Keller",      Tipo: "Restaurante", estilo: "Comida Sajona",
                      latitud: "51°20'25\"N", longitud: "12°22'33\"E"}),
  (fruh:Sitio        {nombre: "Früh am Dom",           Tipo: "Restaurante", estilo: "Comida Renana",
                      latitud: "50°56'24\"N", longitud: "6°57'25\"E"}),
  (gemalten:Sitio    {nombre: "Zum Gemalten Haus",     Tipo: "Restaurante", estilo: "Comida de Fráncfort",
                      latitud: "50°06'15\"N", longitud: "8°41'01\"E"}),
  (roslein:Sitio     {nombre: "Bratwurst Röslein",     Tipo: "Restaurante", estilo: "Comida de Franconia",
                      latitud: "49°27'09\"N", longitud: "11°04'35\"E"}),
  (brandeburgo:Sitio {nombre: "Puerta de Brandeburgo", Tipo: "Monumento",
                      latitud: "52°30'59\"N", longitud: "13°22'39\"E"}),
  (catcolonia:Sitio  {nombre: "Catedral de Colonia",   Tipo: "Iglesia",
                      latitud: "50°56'33\"N", longitud: "6°57'30\"E"}),
  (mercedes:Sitio    {nombre: "Museo Mercedes-Benz",   Tipo: "Museo",
                      latitud: "48°47'18\"N", longitud: "9°13'59\"E"}),
  (adlon:Sitio       {nombre: "Hotel Adlon Kempinski", Tipo: "Hotel",
                      latitud: "52°30'58\"N", longitud: "13°22'49\"E"}),

  (hofbrau)-[:ubicadoEn]->(munich),
  (curry36)-[:ubicadoEn]->(berlin),
  (auerbach)-[:ubicadoEn]->(leipzig),
  (fruh)-[:ubicadoEn]->(colonia),
  (gemalten)-[:ubicadoEn]->(francfort),
  (roslein)-[:ubicadoEn]->(nuremberg),
  (brandeburgo)-[:ubicadoEn]->(berlin),
  (catcolonia)-[:ubicadoEn]->(colonia),
  (mercedes)-[:ubicadoEn]->(stuttgart),
  (adlon)-[:ubicadoEn]->(berlin),

  // =================== PUNTO 7: 10 PLATOS TRADICIONALES POR PAÍS ===================
  // (sitio)-[:Prepara {precio, moneda}]->(plato) = dónde conseguirlo y cuánto cuesta allí
  // (ciudad)-[:comidaTípica]->(plato)            = como en el ejemplo
  // ---------- Platos de Colombia (precios en pesos colombianos) ----------
  (bandeja:Plato    {nombre: "Bandeja paisa",        cocina: "Típica"}),
  (ajiaco:Plato     {nombre: "Ajiaco santafereño",   cocina: "Típica"}),
  (tamal:Plato      {nombre: "Tamal santafereño",    cocina: "Típica"}),
  (mondongo:Plato   {nombre: "Mondongo antioqueño",  cocina: "Típica"}),
  (ceviche:Plato    {nombre: "Ceviche de camarón",   cocina: "Típica"}),
  (cazuela:Plato    {nombre: "Cazuela de mariscos",  cocina: "Típica"}),
  (arepahuevo:Plato {nombre: "Arepa de huevo",       cocina: "Típica"}),
  (pipian:Plato     {nombre: "Empanadas de pipián",  cocina: "Típica"}),
  (lechona:Plato    {nombre: "Lechona tolimense",    cocina: "Típica"}),
  (chuleta:Plato    {nombre: "Chuleta valluna",      cocina: "Típica"}),

  (hacienda)-[:Prepara {precio: 45000, moneda: "COP"}]->(bandeja),
  (andres)-[:Prepara {precio: 52000, moneda: "COP"}]->(bandeja),
  (puertafalsa)-[:Prepara {precio: 32000, moneda: "COP"}]->(ajiaco),
  (andres)-[:Prepara {precio: 46000, moneda: "COP"}]->(ajiaco),
  (puertafalsa)-[:Prepara {precio: 18000, moneda: "COP"}]->(tamal),
  (hacienda)-[:Prepara {precio: 38000, moneda: "COP"}]->(mondongo),
  (cevicheria)-[:Prepara {precio: 55000, moneda: "COP"}]->(ceviche),
  (cevicheria)-[:Prepara {precio: 68000, moneda: "COP"}]->(cazuela),
  (cevicheria)-[:Prepara {precio: 12000, moneda: "COP"}]->(arepahuevo),
  (lafresa)-[:Prepara {precio: 8000, moneda: "COP"}]->(pipian),
  (andres)-[:Prepara {precio: 40000, moneda: "COP"}]->(lechona),
  (zaguan)-[:Prepara {precio: 38000, moneda: "COP"}]->(chuleta),

  (medellin)-[:comidaTípica]->(bandeja),
  (bogota)-[:comidaTípica]->(ajiaco),
  (bogota)-[:comidaTípica]->(tamal),
  (medellin)-[:comidaTípica]->(mondongo),
  (cartagena)-[:comidaTípica]->(ceviche),
  (cartagena)-[:comidaTípica]->(cazuela),
  (barranquilla)-[:comidaTípica]->(arepahuevo),
  (popayan)-[:comidaTípica]->(pipian),
  (cali)-[:comidaTípica]->(chuleta),

  // ---------- Platos de Alemania (precios en euros) ----------
  (weisswurst:Plato  {nombre: "Weißwurst con Brezel",       cocina: "Típica"}),
  (haxe:Plato        {nombre: "Schweinshaxe",               cocina: "Típica"}),
  (currywurst:Plato  {nombre: "Currywurst",                 cocina: "Típica"}),
  (rostbrat:Plato    {nombre: "Nürnberger Rostbratwürste",  cocina: "Típica"}),
  (sauerbraten:Plato {nombre: "Sauerbraten",                cocina: "Típica"}),
  (himmel:Plato      {nombre: "Himmel un Ääd",              cocina: "Típica"}),
  (gruene:Plato      {nombre: "Frankfurter Grüne Soße",     cocina: "Típica"}),
  (wurstchen:Plato   {nombre: "Frankfurter Würstchen",      cocina: "Típica"}),
  (allerlei:Plato    {nombre: "Leipziger Allerlei",         cocina: "Típica"}),
  (spaetzle:Plato    {nombre: "Käsespätzle",                cocina: "Típica"}),

  (hofbrau)-[:Prepara {precio: 9.50, moneda: "EUR"}]->(weisswurst),
  (hofbrau)-[:Prepara {precio: 21.90, moneda: "EUR"}]->(haxe),
  (curry36)-[:Prepara {precio: 4.50, moneda: "EUR"}]->(currywurst),
  (roslein)-[:Prepara {precio: 12.90, moneda: "EUR"}]->(rostbrat),
  (fruh)-[:Prepara {precio: 22.50, moneda: "EUR"}]->(sauerbraten),
  (fruh)-[:Prepara {precio: 15.90, moneda: "EUR"}]->(himmel),
  (gemalten)-[:Prepara {precio: 14.50, moneda: "EUR"}]->(gruene),
  (gemalten)-[:Prepara {precio: 9.80, moneda: "EUR"}]->(wurstchen),
  (auerbach)-[:Prepara {precio: 16.90, moneda: "EUR"}]->(allerlei),
  (hofbrau)-[:Prepara {precio: 15.50, moneda: "EUR"}]->(spaetzle),

  (munich)-[:comidaTípica]->(weisswurst),
  (munich)-[:comidaTípica]->(haxe),
  (berlin)-[:comidaTípica]->(currywurst),
  (nuremberg)-[:comidaTípica]->(rostbrat),
  (colonia)-[:comidaTípica]->(sauerbraten),
  (colonia)-[:comidaTípica]->(himmel),
  (francfort)-[:comidaTípica]->(gruene),
  (francfort)-[:comidaTípica]->(wurstchen),
  (leipzig)-[:comidaTípica]->(allerlei),
  (stuttgart)-[:comidaTípica]->(spaetzle),

  // =================== PUNTO 8: USUARIOS DE LA BASE DE DATOS ===================
  // (usuario)-[:Visitó {fechaHora}]->(sitio)                      = sitio visitado, fecha y hora
  // (usuario)-[:Consumió {fecha, lugar, precio, moneda}]->(plato)  = plato consumido, dónde y cuánto costó
  (u1:Usuario {id: 1, nombre: "Laura Gómez",     email: "laura.gomez@ejemplo.com"}),
  (u2:Usuario {id: 2, nombre: "Andrés Torres",   email: "andres.torres@ejemplo.com"}),
  (u3:Usuario {id: 3, nombre: "Valentina Ruiz",  email: "valentina.ruiz@ejemplo.com"}),
  (u4:Usuario {id: 4, nombre: "Santiago Mejía",  email: "santiago.mejia@ejemplo.com"}),
  (u5:Usuario {id: 5, nombre: "Camila Herrera",  email: "camila.herrera@ejemplo.com"}),

  // ---------- Usuario 1: Laura Gómez ----------
  (u1)-[:Visitó {fechaHora: datetime('2026-03-14T10:00:00')}]->(museooro),
  (u1)-[:Visitó {fechaHora: datetime('2026-03-14T13:15:00')}]->(puertafalsa),
  (u1)-[:Consumió {fecha: date('2026-03-14'), lugar: "La Puerta Falsa", precio: 32000, moneda: "COP"}]->(ajiaco),
  (u1)-[:Visitó {fechaHora: datetime('2026-04-02T12:45:00')}]->(hacienda),
  (u1)-[:Consumió {fecha: date('2026-04-02'), lugar: "Restaurante Hacienda", precio: 45000, moneda: "COP"}]->(bandeja),
  (u1)-[:Visitó {fechaHora: datetime('2026-09-20T19:30:00')}]->(hofbrau),
  (u1)-[:Consumió {fecha: date('2026-09-20'), lugar: "Hofbräuhaus München", precio: 9.50, moneda: "EUR"}]->(weisswurst),

  // ---------- Usuario 2: Andrés Torres ----------
  (u2)-[:Visitó {fechaHora: datetime('2026-02-08T20:00:00')}]->(andres),
  (u2)-[:Consumió {fecha: date('2026-02-08'), lugar: "Andrés D.C.", precio: 52000, moneda: "COP"}]->(bandeja),
  (u2)-[:Visitó {fechaHora: datetime('2026-05-10T09:30:00')}]->(sanfelipe),
  (u2)-[:Visitó {fechaHora: datetime('2026-05-10T13:00:00')}]->(cevicheria),
  (u2)-[:Consumió {fecha: date('2026-05-10'), lugar: "La Cevichería", precio: 55000, moneda: "COP"}]->(ceviche),
  (u2)-[:Visitó {fechaHora: datetime('2026-05-10T18:00:00')}]->(santaclara),
  (u2)-[:Visitó {fechaHora: datetime('2026-06-21T13:30:00')}]->(hacienda),
  (u2)-[:Consumió {fecha: date('2026-06-21'), lugar: "Restaurante Hacienda", precio: 45000, moneda: "COP"}]->(bandeja),

  // ---------- Usuario 3: Valentina Ruiz ----------
  (u3)-[:Visitó {fechaHora: datetime('2026-08-03T10:15:00')}]->(brandeburgo),
  (u3)-[:Visitó {fechaHora: datetime('2026-08-03T14:00:00')}]->(curry36),
  (u3)-[:Consumió {fecha: date('2026-08-03'), lugar: "Curry 36", precio: 4.50, moneda: "EUR"}]->(currywurst),
  (u3)-[:Visitó {fechaHora: datetime('2026-08-03T21:00:00')}]->(adlon),
  (u3)-[:Visitó {fechaHora: datetime('2026-08-06T11:00:00')}]->(catcolonia),
  (u3)-[:Visitó {fechaHora: datetime('2026-08-06T13:30:00')}]->(fruh),
  (u3)-[:Consumió {fecha: date('2026-08-06'), lugar: "Früh am Dom", precio: 22.50, moneda: "EUR"}]->(sauerbraten),
  (u3)-[:Visitó {fechaHora: datetime('2026-08-09T19:00:00')}]->(hofbrau),
  (u3)-[:Consumió {fecha: date('2026-08-09'), lugar: "Hofbräuhaus München", precio: 21.90, moneda: "EUR"}]->(haxe),

  // ---------- Usuario 4: Santiago Mejía ----------
  (u4)-[:Visitó {fechaHora: datetime('2026-01-18T09:00:00')}]->(ermita),
  (u4)-[:Visitó {fechaHora: datetime('2026-01-18T12:30:00')}]->(zaguan),
  (u4)-[:Consumió {fecha: date('2026-01-18'), lugar: "El Zaguan De San Antonio", precio: 35000, moneda: "COP"}]->(sancocho),
  (u4)-[:Visitó {fechaHora: datetime('2026-03-28T13:00:00')}]->(hacienda),
  (u4)-[:Consumió {fecha: date('2026-03-28'), lugar: "Restaurante Hacienda", precio: 45000, moneda: "COP"}]->(bandeja),
  (u4)-[:Visitó {fechaHora: datetime('2026-10-01T15:30:00')}]->(curry36),
  (u4)-[:Consumió {fecha: date('2026-10-01'), lugar: "Curry 36", precio: 4.50, moneda: "EUR"}]->(currywurst),
  (u4)-[:Visitó {fechaHora: datetime('2026-10-04T11:00:00')}]->(mercedes),

  // ---------- Usuario 5: Camila Herrera ----------
  (u5)-[:Visitó {fechaHora: datetime('2026-06-15T08:00:00')}]->(tayrona),
  (u5)-[:Visitó {fechaHora: datetime('2026-07-20T16:00:00')}]->(lafresa),
  (u5)-[:Consumió {fecha: date('2026-07-20'), lugar: "La Fresa", precio: 8000, moneda: "COP"}]->(pipian),
  (u5)-[:Visitó {fechaHora: datetime('2026-07-25T10:30:00')}]->(catmanizales),
  (u5)-[:Visitó {fechaHora: datetime('2026-09-12T21:00:00')}]->(andres),
  (u5)-[:Consumió {fecha: date('2026-09-12'), lugar: "Andrés D.C.", precio: 52000, moneda: "COP"}]->(bandeja),
  (u5)-[:Visitó {fechaHora: datetime('2026-10-25T13:00:00')}]->(curry36),
  (u5)-[:Consumió {fecha: date('2026-10-25'), lugar: "Curry 36", precio: 4.50, moneda: "EUR"}]->(currywurst);

// 3. Verificar: mostrar todo el grafo
MATCH (n)-[r]->(m) RETURN n, r, m;
