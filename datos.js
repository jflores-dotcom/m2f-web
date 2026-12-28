/* Datos reales de proyectos (fuente: TRASPASO.md y fichas). Nada inventado:
   lo que no se sabe se deja vacío. Orden: de más reciente a más antiguo. */
window.M2F = {
  proyectos: [
    { id:"skymas", nombre:"SkyMas", ano:2026, tipo:"Espectáculo de drones", lugar:"Hipódromo de la Zarzuela", fecha:"19 a 23 de diciembre", promotor:"", codigo:"", img:"img/skymas.jpg", personas:21980, fotos:["img/skymas.jpg"] },
    { id:"mago-yunke", nombre:"Mago Yunke, Hangar 52", ano:2026, tipo:"Espectáculo de magia", lugar:"La Vaguada", promotor:"", codigo:"", img:"img/mago-yunke.jpg", nota:"unas 500 personas al día durante tres meses", cifra:"Unas 500 personas al día", fotos:["img/mago-yunke.jpg"] },
    { id:"bernabeu-sky", nombre:"Bernabéu Skywalk, Cirque du Soleil", ano:2026, tipo:"Azotea y experiencia inmersiva", lugar:"Estadio Santiago Bernabéu", fecha:"13 de noviembre de 2026 a 10 de enero de 2027", promotor:"", codigo:"", img:"img/bernabeu-sky.jpg", cifra:"Unas 500 personas al día", fotos:["img/bernabeu-sky.jpg"] },
    { id:"shakira", nombre:"Shakira, Residencia Europea", ano:2026, tipo:"Residencia de conciertos",
      lugar:"Iberdrola Music, Villaverde", promotor:"Live Nation", codigo:"SK_0026", img:"img/shakira.jpg",
      personas:750000, nota:"ciclo de conciertos", ficha:true, fotos:["img/shakira.jpg"] },
    { id:"madring", nombre:"MADRING, Gran Premio de España", ano:2026, tipo:"Fórmula 1",
      lugar:"Circuito urbano IFEMA–Valdebebas", promotor:"", codigo:"MR_0026", img:"img/madring.jpg",
      personas:352618, nota:"asistentes acumulados, cifra oficial de la organización", ficha:false, fotos:["img/madring.jpg"] },
    { id:"visita-papal", nombre:"Visita Papal a Madrid", ano:2026, tipo:"Dispositivo institucional",
      lugar:"Plaza de Lima, Cibeles y Bernabéu", promotor:"", codigo:"VP_0026", img:"img/visita-papal.jpg",
      personas:1850000, nota:"oficina técnica del dispositivo extraordinario", ficha:true, fotos:["img/visita-papal.jpg", "img/visita-papal-2.jpg"] },
    { id:"mbfw", nombre:"Mercedes-Benz Fashion Week Madrid", ano:2026, tipo:"Pasarela", lugar:"Universidad Nebrija, campus de Comunicación y Artes", promotor:"", codigo:"", img:"img/mbfw.jpg", fotos:["img/mbfw.jpg"] },
    { id:"droneart", nombre:"DroneArt Show, Harry Potter", ano:2026, tipo:"Espectáculo de drones", lugar:"Hipódromo de la Zarzuela", fecha:"17 y 18 de septiembre", promotor:"", codigo:"", img:"img/droneart.jpg", personas:7360, fotos:["img/droneart.jpg"] },
    { id:"water-lantern", nombre:"Water Lantern Festival", ano:2026, tipo:"Festival", lugar:"Parque Juan Carlos I", fecha:"18 y 19 de septiembre", promotor:"", codigo:"", img:"img/water-lantern.jpg", personas:9200, fotos:["img/water-lantern.jpg"] },
    { id:"lap57", nombre:"Lap57", ano:2026, tipo:"Evento", lugar:"Universidad Autónoma de Madrid, Cantoblanco", promotor:"", codigo:"", img:"img/lap57.jpg", fotos:["img/lap57.jpg"] },
    { id:"black-coffee", nombre:"Black Coffee", ano:2026, tipo:"Evento musical", lugar:"Universidad Autónoma de Madrid, Cantoblanco", promotor:"", codigo:"", img:"img/black-coffee.jpg", fotos:["img/black-coffee.jpg"] },
    { id:"ccme", nombre:"Coca-Cola Music Experience", ano:2026, tipo:"Festival", lugar:"Iberdrola Music, Villaverde", promotor:"", codigo:"CC_0026", img:"img/ccme.jpg", personas:28000, fotos:["img/ccme.jpg"] },
    { id:"mcr", nombre:"My Chemical Romance", ano:2026, tipo:"Concierto", lugar:"Iberdrola Music, Villaverde", promotor:"", codigo:"MCR_0026", img:"img/mcr.jpg", personas:38000, fotos:["img/mcr.jpg"] },
    { id:"mad-cool", nombre:"Mad Cool Festival", ano:2026, tipo:"Festival", lugar:"Iberdrola Music, Villaverde", promotor:"", codigo:"MC_0026", img:"img/mad-cool.jpg", personas:250000, fotos:["img/mad-cool.jpg"] },
    { id:"iberdrola-music", nombre:"125 aniversario de Iberdrola", ano:2026, tipo:"Evento", lugar:"Iberdrola Music, Villaverde", promotor:"", codigo:"IM_0026", img:"img/iberdrola-music.jpg", personas:30000, fotos:["img/iberdrola-music.jpg"] },
    { id:"camelphat", nombre:"Camelphat", ano:2025, tipo:"Evento musical", lugar:"IFEMA", fecha:"20 de diciembre", promotor:"", codigo:"", img:"img/camelphat.jpg", fotos:["img/camelphat.jpg"] },
    { id:"pulse-of-gaia", nombre:"Pulse of Gaia", ano:2025, tipo:"Festival", lugar:"Universidad Autónoma de Madrid, Cantoblanco", promotor:"", codigo:"", img:"img/pulse-of-gaia.jpg", fotos:["img/pulse-of-gaia.jpg"] },
    { id:"rbf", nombre:"RBF, Reggaeton Beach Festival", ano:2025, tipo:"Festival", lugar:"Iberdrola Music", fecha:"19 y 20 de julio", promotor:"", codigo:"", img:"img/rbf.jpg", cifra:"Más de 40.000 personas", fotos:["img/rbf.jpg"] },
  ]
};

/* Coordenadas: geocodificación de OpenStreetMap (Nominatim); Cibeles y Plaza de Lima, en Cibeles.
   Personas por recinto: tabla de cifras de M2F (diciembre de 2026), salvo donde se indica.
   Cibeles y Plaza de Lima: Visita del Papa León XIV, 1.850.000.
   Iberdrola Music: Shakira 750.000, Mad Cool Festival 250.000, My Chemical Romance 38.000, 125 aniversario de Iberdrola
   30.000, Coca-Cola Music Experience 28.000 (2 jornadas); RBF 2025 >40.000 (vozpopuli.com).
   IFEMA–Valdebebas: MADRING 352.618 (nota oficial, 4 jornadas). Camelphat sin cifra.
   Bernabéu: Encuentro diocesano de la Visita Papal, +80.000 (dossier M2F). Skywalk: unas 500 al día (cifra de M2F);
   fechas de bernabeuskybycirquedusoleil.com.
   UAM: festivales del campus de Cantoblanco, 45.000 (3 eventos).
   Parque Juan Carlos I: Water Lantern Festival, 9.200 personas en 2 jornadas.
   Hipódromo de la Zarzuela: 29.340 en los dos shows de drones (SkyMas 21.980, DroneArt 7.360), cifras de M2F.
   La Vaguada (Mago Yunke): unas 500 personas al día durante tres meses, sin total. Universidad Nebrija: sin cifra. */
window.M2F.recintos = [
  { k:"cibeles", corto:"Cibeles y Plaza de Lima", lat:40.4193, lon:-3.6930, nombre:"Cibeles y Plaza de Lima", proyectos:["Visita Papal a Madrid"], personas:1850000 },
  { k:"iberdrola", corto:"Iberdrola Music", lat:40.3291, lon:-3.7124, nombre:"Iberdrola Music", proyectos:["Shakira","Mad Cool Festival","Coca-Cola Music Experience","My Chemical Romance","125 aniversario de Iberdrola","RBF"], personas:1136000 },
  { k:"ifema", corto:"IFEMA", lat:40.4664, lon:-3.6172, nombre:"IFEMA y Valdebebas", proyectos:["MADRING","Camelphat"], personas:352618 },
  { k:"bernabeu", corto:"Bernabéu", lat:40.4530, lon:-3.6882, nombre:"Estadio Santiago Bernabéu", proyectos:["Bernabéu Skywalk","Visita Papal a Madrid"], personas:80000 },
  { k:"uam", corto:"UAM", lat:40.5454, lon:-3.6950, nombre:"Universidad Autónoma de Madrid", proyectos:["Lap57","Black Coffee","Pulse of Gaia"], personas:45000 },
  { k:"hipodromo", corto:"Hipódromo", lat:40.4693, lon:-3.7591, nombre:"Hipódromo de la Zarzuela", proyectos:["SkyMas","DroneArt Show"], personas:29340 },
  { k:"juancarlos", corto:"Juan Carlos I", lat:40.4636, lon:-3.6094, nombre:"Parque Juan Carlos I", proyectos:["Water Lantern Festival"], personas:9200 },
  { k:"vaguada", corto:"La Vaguada", lat:40.4806, lon:-3.7065, nombre:"La Vaguada", proyectos:["Mago Yunke"], personas:null },
  { k:"nebrija", corto:"Nebrija", lat:40.4432, lon:-3.7106, nombre:"Universidad Nebrija", proyectos:["Mercedes-Benz Fashion Week Madrid"], personas:null }
];

