/* =============================================================================
   DATOS.JS — Asturias, rumbo al CESA
   =============================================================================
   ESTE ES EL ÚNICO ARCHIVO QUE SE TOCA DURANTE EL CAMPEONATO.

   Flujo de trabajo real:

   DÍAS ANTES (con calma, desde el ordenador):
   · Carga el calendario completo con fecha, hora, rival y sede
   · Pega el youtubeId de cada partido según se programen los directos en
     YouTube. Con el enlace puesto, la tarjeta ofrece "Recordatorio en
     YouTube" y EL REPRODUCTOR SE ENCIENDE SOLO a la hora del partido.

   DURANTE EL CAMPEONATO (desde el móvil):
   · Termina un partido  →  estado: "finalizado" + golesAsturias/golesRival
   · Llega la galería    →  pega la URL en galeria
   · estado: "directo" solo hace falta para FORZAR el reproductor fuera de
     hora (un partido adelantado, una prórroga larga...)
   · Entra el patrocinador principal →  patrocinadorPrincipal: activo: true

   youtubeId es SOLO el identificador, no la URL completa:
   https://www.youtube.com/watch?v=dQw4w9WgXcQ  →  youtubeId: "dQw4w9WgXcQ"

   Calendario de la fase de grupos: escaneo "CALENDARIOS CESA" de la
   organización (3 de diciembre de 2026), con rival, hora y pista de cada
   partido del 3 al 5 de enero de 2027. Si falta un dato: con hora: "" la web
   pone "Hora por confirmar" (y el partido nunca se marca "en juego" solo) y
   con sede: "" pone "Sede por confirmar". Las horas, siempre con dos cifras
   ("09:30"), para que los partidos se ordenen bien. Los cruces y la fase final (hasta el 8 de
   enero) se añaden cuando se conozcan los rivales.
   Cada partido sigue este formato (sede: id de SEDES):
     { id: "im-j1", fecha: "2027-01-03", hora: "10:00", fase: "Fase de grupos — J1",
       rival: "La Rioja", sede: "blanes-2",
       estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "", galeria: "" }
   ============================================================================= */

export const CONFIG = {
  nombreSitio: "Asturias, rumbo al CESA",
  descripcion: "Toda la cobertura de las selecciones asturianas en el CESA 2027: convocatorias, calendario, resultados y directos.",
  dominio: "rumboalcesa.es",
  edicion: "CESA 2027",
  fechas: "Del 3 al 8 de enero de 2027",
  lugar: "Cataluña",

  // Federación: contacto y textos legales (los de fbmpa.es) que salen en el pie
  federacion: {
    web: "https://www.fbmpa.es",
    email: "fbmpa@fbmpa.com",
    telefono: "985 39 51 72",
    direccion: "C/ Espronceda 19, bajo · 33208 Gijón",
    contacto: "https://fbmpa.es/contacto/",
    avisoLegal: "https://fbmpa.es/aviso-legal/",
    privacidad: "https://fbmpa.es/politica-de-privacidad/",
    cookies: "https://fbmpa.es/politica-de-cookies/"
  },
  // Firma de quien hizo la web: sale en el pie de todas las páginas
  autor: {
    nombre: "Rubén Candás",
    web: "https://www.rubencandas.com",
    instagram: "https://www.instagram.com/soyrubencandas/",
    usuario: "@soyrubencandas"
  },
  // A quién escribe una empresa interesada en patrocinar la cobertura
  contactoPatrocinio: "marketing@fbmpa.com",
  // Redes sociales de la federación: se muestran en el pie al rellenarlas
  redes: {
    twitter: "https://twitter.com/fbmpa_oficial",
    instagram: "https://www.instagram.com/fbmpa/",
    facebook: "https://www.facebook.com/Federaci%C3%B3n-de-Balonmano-del-Principado-de-Asturias-679453935782831/",
    youtube: ""      // sin enlace al canal por decisión de Rubén; si se rellena, sale el icono en el pie
  },

  // Patrocinador principal: sale en la franja superior, en el cierre de cada
  // página, en la página de patrocinadores y junto a cada directo (bajo el
  // reproductor y en los dos banners de la sala). Con activo:false, esos
  // huecos vuelven a ofrecerse ("Este espacio puede ser tuyo").
  patrocinadorPrincipal: {
    activo: true,
    nombre: "Varsovia",
    logo: "img/patrocinadores/varsovia.png",          // granate, fondo transparente
    logoClaro: "img/patrocinadores/varsovia-blanco.png",  // blanco, para ir sobre su color
    color: "#8A1820",       // granate de la marca: tiñe sus espacios
    colorOscuro: "#5E0B12",
    lema: "",        // línea opcional bajo el logo. Vacía: tienen varios locales, no se cita ninguno
    banner: "",      // creatividad ancha propia para la sala del directo (opcional)
    url: "https://varsoviagijon.com/"
  }
};

/* --- SEDES --------------------------------------------------------------- */
/* Localidad y pista de cada partido, tal como vienen en el calendario de la
   organización (escaneo "CALENDARIOS CESA", 3 de diciembre de 2026). No trae
   nombre de pabellón ni dirección: cuando se sepan, rellenar direccion y mapa
   (con mapa, el nombre enlaza a Google Maps). Los partidos enlazan por id.
   Con sede: "" un partido pone "Sede por confirmar". */
export const SEDES = [
  { id: "blanes-1",    nombre: "Blanes · Pista 1",    municipio: "Blanes",         direccion: "", mapa: "" },
  { id: "blanes-2",    nombre: "Blanes · Pista 2",    municipio: "Blanes",         direccion: "", mapa: "" },
  { id: "blanes-3",    nombre: "Blanes · Pista 3",    municipio: "Blanes",         direccion: "", mapa: "" },
  { id: "blanes-4",    nombre: "Blanes · Pista 4",    municipio: "Blanes",         direccion: "", mapa: "" },
  { id: "blanes-roja", nombre: "Blanes · Pista Roja", municipio: "Blanes",         direccion: "", mapa: "" },
  { id: "lloret",      nombre: "Lloret de Mar",       municipio: "Lloret de Mar",  direccion: "", mapa: "" },
  { id: "lloret-2",    nombre: "Lloret de Mar · Pista 2", municipio: "Lloret de Mar", direccion: "", mapa: "" },
  { id: "malgrat",     nombre: "Malgrat de Mar",      municipio: "Malgrat de Mar", direccion: "", mapa: "" }
];

/* --- AMISTOSOS DE PREPARACIÓN --------------------------------------------- */
/* Partidos de preparación antes del CESA (noticias de fbmpa.es). Van aparte
   del calendario del campeonato: no entran en la agenda ni en la cuenta atrás.
   Salen en la portada y en la página de cada selección. 'local: false'
   cuando Asturias juega fuera (se pinta "Rival – Asturias"). 'seleccion' es
   el id de SELECCIONES.
   'torneo' (opcional): nombre del torneo, sale en la cabecera de la tarjeta.
   'nota' (opcional): aviso que sale al pie de la tarjeta.
   Resultado: añadir golesAsturias y golesRival al partido; sale el marcador
   en lugar de la hora y el partido se queda a la vista. Un amistoso ya pasado
   y sin resultado se retira solo al día siguiente. El bloque entero
   desaparece cuando empieza el campeonato. */
const TORNEO_SANTIAGO = "IV Torneo Nacional Deputación da Coruña";
const NOTA_SANTIAGO = "La hora indicada incluye el calentamiento.";
export const AMISTOSOS = [
  // Lunes 7 de diciembre de 2026 — Asturias – Galicia
  { fecha: "2026-12-07", hora: "12:00", seleccion: "juvenil-femenina",  rival: "Galicia", local: true,
    golesAsturias: 24, golesRival: 32,
    lugar: "Polideportivo Municipal de Pola de Laviana", municipio: "Pola de Laviana" },
  { fecha: "2026-12-07", hora: "13:30", seleccion: "juvenil-masculina", rival: "Galicia", local: true,
    golesAsturias: 23, golesRival: 44,
    lugar: "Polideportivo Municipal de Pola de Laviana", municipio: "Pola de Laviana" },
  // Martes 8 de diciembre de 2026 — Castilla y León – Asturias
  { fecha: "2026-12-08", hora: "10:00", seleccion: "infantil-masculina", rival: "Castilla y León", local: false,
    golesAsturias: 23, golesRival: 38,
    lugar: "Polideportivo Antonio Sánchez del Valle", municipio: "Santa Lucía de Gordón" },
  { fecha: "2026-12-08", hora: "11:30", seleccion: "cadete-masculina",   rival: "Castilla y León", local: false,
    golesAsturias: 27, golesRival: 36,
    lugar: "Polideportivo Antonio Sánchez del Valle", municipio: "Santa Lucía de Gordón" },
  { fecha: "2026-12-08", hora: "13:15", seleccion: "juvenil-masculina",  rival: "Castilla y León", local: false,
    golesAsturias: 23, golesRival: 43,
    lugar: "Polideportivo Antonio Sánchez del Valle", municipio: "Santa Lucía de Gordón" },
  { fecha: "2026-12-08", hora: "10:45", seleccion: "cadete-femenina",    rival: "Castilla y León", local: false,
    golesAsturias: 30, golesRival: 35,
    lugar: "Pabellón C.H.F.", municipio: "León" },
  { fecha: "2026-12-08", hora: "11:30", seleccion: "infantil-femenina",  rival: "Castilla y León", local: false,
    golesAsturias: 28, golesRival: 24,
    lugar: "Pabellón Hispánico", municipio: "León" },
  { fecha: "2026-12-08", hora: "12:30", seleccion: "juvenil-femenina",   rival: "Castilla y León", local: false,
    golesAsturias: 26, golesRival: 32,
    lugar: "Pabellón C.H.F.", municipio: "León" },
  // 19 y 20 de diciembre de 2026 — torneo en Santiago de Compostela. Calendario
  // "Calendario IV Torneo Santiago 2026" (el segundo que mandó la organización;
  // cambia horas, cruces y pabellones del primero). Juegan infantiles y
  // cadetes. La hora es el inicio de la franja, que incluye el calentamiento.
  { fecha: "2026-12-19", hora: "14:30", seleccion: "cadete-femenina", rival: "Porto", local: false,
    golesAsturias: 38, golesRival: 23,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Quiroga Palacios", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-19", hora: "15:00", seleccion: "cadete-masculina", rival: "Galicia", local: false,
    golesAsturias: 38, golesRival: 42,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Santa Isabel", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-19", hora: "16:15", seleccion: "infantil-masculina", rival: "Porto", local: false,
    golesAsturias: 31, golesRival: 31,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Quiroga Palacios", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-19", hora: "16:45", seleccion: "infantil-femenina", rival: "Porto", local: false,
    golesAsturias: 33, golesRival: 20,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Santa Isabel", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-19", hora: "20:15", seleccion: "cadete-masculina", rival: "Porto", local: false,
    golesAsturias: 37, golesRival: 43,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Santa Isabel", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-19", hora: "20:15", seleccion: "cadete-femenina", rival: "Madeira", local: false,
    golesAsturias: 34, golesRival: 20,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Quiroga Palacios", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-20", hora: "09:30", seleccion: "infantil-femenina", rival: "Galicia", local: false,
    golesAsturias: 19, golesRival: 15,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Santa Isabel", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-20", hora: "09:30", seleccion: "infantil-masculina", rival: "Galicia", local: false,
    golesAsturias: 31, golesRival: 43,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón O Restollal", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-20", hora: "11:45", seleccion: "cadete-masculina", rival: "Madeira", local: false,
    golesAsturias: 42, golesRival: 35,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón O Milladoiro (Ames)", municipio: "Santiago de Compostela" },
  { fecha: "2026-12-20", hora: "12:45", seleccion: "cadete-femenina", rival: "Galicia", local: false,
    golesAsturias: 33, golesRival: 31,
    torneo: TORNEO_SANTIAGO, nota: NOTA_SANTIAGO, lugar: "Pabellón Santa Isabel", municipio: "Santiago de Compostela" }
];

/* --- PATROCINADORES (todos los niveles) ---------------------------------- */
/* 'nivel' queda listo para cuando la federación defina los niveles.
   'fondo' solo hace falta cuando el logo trae su propio color de fondo
   incrustado (no transparente): el hueco se tiñe de ese color y el logo
   ocupa la tarjeta entera, en vez de quedar como un recorte sobre blanco.
   'alto: true' para un logo casi cuadrado: se le da más altura en la tarjeta.
   Sin 'url', el logo sale igual pero sin enlace. */
export const PATROCINADORES = [
  {
    nombre: "Caja Rural de Asturias",
    logo: "img/patrocinadores/caja-rural-asturias.jpg",
    url: "https://www.cajaruraldeasturias.com/es",
    nivel: "",
    fondo: "#00613E"
  },
  {
    nombre: "VIR Construcciones",
    logo: "img/patrocinadores/vir-construcciones.jpg",
    url: "https://virconstrucciones.com/",
    nivel: ""
  },
  {
    nombre: "Almacenes Silgar",
    logo: "img/patrocinadores/almacenes-silgar.jpg",
    url: "https://www.almacenessilgar.com/",
    nivel: "",
    fondo: "#151316"
  },
  {
    nombre: "Joma",
    logo: "img/patrocinadores/joma.png",
    url: "https://www.joma-sport.com/",
    nivel: ""
  },
  {
    nombre: "Confía",
    logo: "img/patrocinadores/confia.svg",
    url: "https://www.confia.es/",
    nivel: ""
  },
  {
    nombre: "Cajamar Caja Rural",
    logo: "img/patrocinadores/cajamar.jpg",
    url: "https://www.cajamar.es/es/comun/",
    nivel: ""
  },
  {
    nombre: "Excade",
    logo: "img/patrocinadores/excade.jpg",
    url: "https://www.excade.com/",
    nivel: ""
  },
  {
    nombre: "Hotel San Miguel",
    logo: "img/patrocinadores/hotel-san-miguel.jpg",
    url: "https://www.hsanmiguel.com/",
    nivel: "",
    alto: true
  },
  {
    nombre: "Deporte Asturiano",
    logo: "img/patrocinadores/deporte-asturiano.png",
    url: "https://deporteasturiano.org/",
    nivel: "",
    fondo: "#0119A9"
  },
  {
    // Logo recortado de su banner (PDF "ACADEMIA AYALA-1"): la marca sobre su azul
    nombre: "Academia Ayala",
    logo: "img/patrocinadores/academia-ayala.png",
    url: "https://www.instagram.com/academia_ayala/",   // su web no carga: se enlaza su Instagram
    nivel: "",
    fondo: "#00247D"
  },
  {
    // Imagotipo en positivo (negro, fondo transparente), del PDF de la marca
    nombre: "Senda Entrenamiento y Salud",
    logo: "img/patrocinadores/senda.png",
    url: "https://www.instagram.com/sendaentrenamiento/",
    nivel: ""
  }
];

/* --- SELECCIONES ---------------------------------------------------------- */
/* Posiciones: Portero, Extremo izq., Lateral izq., Central, Pivote,
               Lateral der., Extremo der.
   Plantilla: nombre y club, en el orden de la convocatoria oficial. dorsal,
   posicion y foto son opcionales: se añaden a cada ficha cuando se tengan
     { dorsal: 7, nombre: "...", posicion: "Central", club: "...", foto: "img/jugadores/..." }
   Staff: se muestra tal cual, en este orden (el del boletín de la federación).
   El cargo va ya en masculino o femenino según la persona (Entrenador /
   Entrenadora, Delegado / Delegada), no con "/a".
   Grupos: tal cual el orden oficial del sorteo. El de Asturias se detecta
   solo (el que incluye "Asturias") y se destaca como "Nuestro grupo".
   Valen grupos de 3 o 4 equipos y 2 o 3 grupos por categoría. */

export const SELECCIONES = [
  {
    id: "infantil-masculina",
    categoria: "Infantil",
    genero: "Masculina",
    escudo: "",
    portada: "",   // foto de ambiente propia para la cabecera (opcional): "img/ambiente/....webp"
    competicion: "Copa de España",
    grupos: [
      { letra: "A", equipos: ["Región de Murcia", "Extremadura", "Baleares"] },
      { letra: "B", equipos: ["Madrid", "Castilla y León", "Euskadi"] },
      { letra: "C", equipos: ["Canarias", "La Rioja", "Melilla", "Asturias"] }
    ],
    staff: [
      { rol: "Director deportivo", nombre: "Jorge Martínez Martínez", foto: "" },
      { rol: "Entrenador", nombre: "Sergio Bao Nicieza", foto: "img/staff/sergio-bao-nicieza.webp" },
      { rol: "Entrenador", nombre: "Rubén Rozada Doval", foto: "img/staff/ruben-rozada-doval.webp" },
      { rol: "Entrenador de porteros", nombre: "Antonio Suárez Crespo", foto: "img/staff/antonio-suarez-crespo.webp" },
      { rol: "Fisioterapeuta", nombre: "Patricia Tejero Álvarez", foto: "img/staff/patricia-tejero-alvarez.webp" },
      { rol: "Delegado", nombre: "Eduardo Valdés Menéndez", foto: "" },
      { rol: "Responsable de selecciones", nombre: "Francisco Cimadevilla Pérez", foto: "img/staff/francisco-cimadevilla-perez.webp" }
    ],
    plantilla: [
      { nombre: "Juan José Estupiñán Freire", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/infantil-masculina/juan-jose-estupinan-freire.webp" },
      { nombre: "Diego Reyero González", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/infantil-masculina/diego-reyero-gonzalez.webp" },
      { nombre: "Carlos Fernández Fernández", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/infantil-masculina/carlos-fernandez-fernandez.webp" },
      { nombre: "Yago Sol Colmenero", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/infantil-masculina/yago-sol-colmenero.webp" },
      { nombre: "Bruno Rosal Sutil", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/infantil-masculina/bruno-rosal-sutil.webp" },
      { nombre: "Abraham Vázquez Oliveira", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/infantil-masculina/abraham-vazquez-oliveira.webp" },
      { nombre: "Pelayo García-Rendueles Gutiérrez", club: "C.D. Villa de Luanco", foto: "img/jugadores/infantil-masculina/pelayo-garcia-rendueles-gutierrez.webp" },
      { nombre: "Hugo Orozco Calviño", club: "C.D. Villa de Luanco", foto: "img/jugadores/infantil-masculina/hugo-orozco-calvino.webp" },
      { nombre: "Raúl Heres Fernández", club: "C.D. Villa de Luanco", foto: "img/jugadores/infantil-masculina/raul-heres-fernandez.webp" },
      { nombre: "Daniel Fernández Álvarez", club: "C.D. Villa de Luanco", foto: "img/jugadores/infantil-masculina/daniel-fernandez-alvarez.webp" },
      { nombre: "Martín García-Rovés Álvarez", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/infantil-masculina/martin-garcia-roves-alvarez.webp" },
      { nombre: "Martín López Hervés", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/infantil-masculina/martin-lopez-herves.webp" },
      { nombre: "Lucas Novoa González", club: "Club Balonmano Vetusta", foto: "img/jugadores/infantil-masculina/lucas-novoa-gonzalez.webp" },
      { nombre: "Rodrigo Villapún Sánchez", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/infantil-masculina/rodrigo-villapun-sanchez.webp" },
      { nombre: "Adrián Álvarez Ancizu", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/infantil-masculina/adrian-alvarez-ancizu.webp" },
      { nombre: "Javier Suárez del Valle", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/infantil-masculina/javier-suarez-del-valle.webp" }
    ],
    partidos: [
      { id: "im-j1", fecha: "2027-01-03", hora: "15:45", fase: "Fase de grupos — J1",
        rival: "La Rioja", sede: "blanes-2",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "LyD-TAcKORI", galeria: "" },
      { id: "im-j2", fecha: "2027-01-04", hora: "09:30", fase: "Fase de grupos — J2",
        rival: "Melilla", sede: "blanes-roja",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "RlaFp1eT0nA", galeria: "" },
      { id: "im-j3", fecha: "2027-01-04", hora: "17:30", fase: "Fase de grupos — J3",
        rival: "Canarias", sede: "lloret",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "jxu-kFF7aWA", galeria: "" }
    ]
  },
  {
    id: "infantil-femenina",
    categoria: "Infantil",
    genero: "Femenina",
    escudo: "",
    portada: "",   // foto de ambiente propia para la cabecera (opcional): "img/ambiente/....webp"
    competicion: "Copa de España",
    grupos: [
      { letra: "A", equipos: ["Castilla-La Mancha", "La Rioja", "Navarra"] },
      { letra: "B", equipos: ["Euskadi", "Aragón", "Extremadura"] },
      { letra: "C", equipos: ["Asturias", "Baleares", "Región de Murcia", "Ceuta"] }
    ],
    staff: [
      { rol: "Director deportivo", nombre: "Jorge Martínez Martínez", foto: "" },
      { rol: "Director técnico", nombre: "Sergio Bao Nicieza", foto: "img/staff/sergio-bao-nicieza.webp" },
      { rol: "Entrenadora", nombre: "Lucía Parajón Fernández", foto: "img/staff/lucia-parajon-fernandez.webp" },
      { rol: "Entrenadora", nombre: "Nerea García González", foto: "img/staff/nerea-garcia-gonzalez.webp" },
      { rol: "Entrenador de porteras", nombre: "Antonio Suárez Crespo", foto: "img/staff/antonio-suarez-crespo.webp" },
      { rol: "Fisioterapeuta", nombre: "Patricia Tejero Álvarez", foto: "img/staff/patricia-tejero-alvarez.webp" },
      { rol: "Delegada", nombre: "Sandra Pascual Castedo", foto: "img/staff/sandra-pascual-castedo.webp" },
      { rol: "Responsable de selecciones", nombre: "Francisco Cimadevilla Pérez", foto: "img/staff/francisco-cimadevilla-perez.webp" }
    ],
    plantilla: [
      { nombre: "Paula Bustio Tejero", club: "Club Balonmano Gijón", foto: "img/jugadores/infantil-femenina/paula-bustio-tejero.webp" },
      { nombre: "Ana Fernández Fernández", club: "Club Balonmano Gijón", foto: "img/jugadores/infantil-femenina/ana-fernandez-fernandez.webp" },
      { nombre: "Daniella Fernández González", club: "Club Balonmano Gijón", foto: "img/jugadores/infantil-femenina/daniella-fernandez-gonzalez.webp" },
      { nombre: "Noah Díaz Braña", club: "Club Balonmano Gijón", foto: "img/jugadores/infantil-femenina/noah-diaz-brana.webp" },
      { nombre: "Paola Fernández Nedelcu", club: "Club Balonmano La Calzada", foto: "img/jugadores/infantil-femenina/paola-fernandez-nedelcu.webp" },
      { nombre: "Laura Junco Rodrígues", club: "Club Balonmano Ribadesella", foto: "img/jugadores/infantil-femenina/laura-junco-rodrigues.webp" },
      { nombre: "Leire Martínez Mier", club: "Club Balonmano Ribadesella", foto: "img/jugadores/infantil-femenina/leire-martinez-mier.webp" },
      { nombre: "Deva Fanjul Rodríguez", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/infantil-femenina/deva-fanjul-rodriguez.webp" },
      { nombre: "Llara Sanz Paredes", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/infantil-femenina/llara-sanz-paredes.webp" },
      { nombre: "Vera Rodríguez Suárez", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/infantil-femenina/vera-rodriguez-suarez.webp" },
      { nombre: "Victoria Mortera Nguyen", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/infantil-femenina/victoria-mortera-nguyen.webp" },
      { nombre: "Inés González Lucchelli", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/infantil-femenina/ines-gonzalez-lucchelli.webp" },
      { nombre: "Sara Cienfuegos González", club: "Siero Deportivo Balonmano", foto: "img/jugadores/infantil-femenina/sara-cienfuegos-gonzalez.webp" },
      { nombre: "Celia del Pozo Corrales", club: "Siero Deportivo Balonmano", foto: "img/jugadores/infantil-femenina/celia-del-pozo-corrales.webp" },
      { nombre: "Daniela Rodríguez Ramos", club: "Siero Deportivo Balonmano", foto: "img/jugadores/infantil-femenina/daniela-rodriguez-ramos.webp" },
      { nombre: "Sara Fernández García", club: "Siero Deportivo Balonmano", foto: "img/jugadores/infantil-femenina/sara-fernandez-garcia.webp" }
    ],
    partidos: [
      { id: "if-j1", fecha: "2027-01-03", hora: "11:15", fase: "Fase de grupos — J1",
        rival: "Región de Murcia", sede: "blanes-3",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "tta-hvK1yTw", galeria: "" },
      { id: "if-j2", fecha: "2027-01-04", hora: "09:30", fase: "Fase de grupos — J2",
        rival: "Baleares", sede: "blanes-4",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "XNWqtH0x-gw", galeria: "" },
      { id: "if-j3", fecha: "2027-01-04", hora: "19:15", fase: "Fase de grupos — J3",
        rival: "Ceuta", sede: "blanes-1",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "o4XKOfanGcI", galeria: "" }
    ]
  },
  {
    id: "cadete-masculina",
    categoria: "Cadete",
    genero: "Masculina",
    escudo: "",
    portada: "",   // foto de ambiente propia para la cabecera (opcional): "img/ambiente/....webp"
    competicion: "Copa de España",
    grupos: [
      { letra: "A", equipos: ["Euskadi", "Castilla-La Mancha", "Baleares"] },
      { letra: "B", equipos: ["Región de Murcia", "La Rioja", "Canarias"] },
      { letra: "C", equipos: ["Navarra", "Extremadura", "Asturias"] }
    ],
    staff: [
      { rol: "Director deportivo", nombre: "Jorge Martínez Martínez", foto: "" },
      { rol: "Director técnico", nombre: "Sergio Bao Nicieza", foto: "img/staff/sergio-bao-nicieza.webp" },
      { rol: "Entrenador", nombre: "Álex Cortina Gallegos", foto: "img/staff/alex-cortina-gallegos.webp" },
      { rol: "Entrenador", nombre: "José Arconada Ocariz", foto: "img/staff/jose-arconada-ocariz.webp" },
      { rol: "Entrenador de porteros", nombre: "Antonio Suárez Crespo", foto: "img/staff/antonio-suarez-crespo.webp" },
      { rol: "Fisioterapeuta", nombre: "Patricia Tejero Álvarez", foto: "img/staff/patricia-tejero-alvarez.webp" },
      { rol: "Delegado", nombre: "Eduardo Valdés Menéndez", foto: "" },
      { rol: "Responsable de selecciones", nombre: "Francisco Cimadevilla Pérez", foto: "img/staff/francisco-cimadevilla-perez.webp" }
    ],
    plantilla: [
      { nombre: "Yago Villa Suárez", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/cadete-masculina/yago-villa-suarez.webp" },
      { nombre: "Hugo Millán Berdiales", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/cadete-masculina/hugo-millan-berdiales.webp" },
      { nombre: "Arán Perianes Alonso", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/cadete-masculina/aran-perianes-alonso.webp" },
      { nombre: "Hugo García Fernández", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/cadete-masculina/hugo-garcia-fernandez.webp" },
      { nombre: "David Dorado Jiménez", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/cadete-masculina/david-dorado-jimenez.webp" },
      { nombre: "Nicolás Alonso Fernández", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/cadete-masculina/nicolas-alonso-fernandez.webp" },
      { nombre: "Guillermo Laca García", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/cadete-masculina/guillermo-laca-garcia.webp" },
      { nombre: "Pablo Fernández Velázquez", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/cadete-masculina/pablo-fernandez-velazquez.webp" },
      { nombre: "Mateo Muñiz Lombao", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/cadete-masculina/mateo-muniz-lombao.webp" },
      { nombre: "Itzan Díaz Canteli", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/cadete-masculina/itzan-diaz-canteli.webp" },
      { nombre: "Héctor Suárez Salas", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/cadete-masculina/hector-suarez-salas.webp" },
      { nombre: "Álvaro Olcina Tristán", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/cadete-masculina/alvaro-olcina-tristan.webp" },
      { nombre: "Pablo Tuset Pérez", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/cadete-masculina/pablo-tuset-perez.webp" },
      { nombre: "Ignacio Pastrana Trincado", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/cadete-masculina/ignacio-pastrana-trincado.webp" },
      { nombre: "Álvaro Arribas Noval", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/cadete-masculina/alvaro-arribas-noval.webp" },
      { nombre: "Héctor Muñiz Chimeno", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/cadete-masculina/hector-muniz-chimeno.webp" }
    ],
    partidos: [
      { id: "cm-j1", fecha: "2027-01-03", hora: "09:30", fase: "Fase de grupos — J1",
        rival: "Navarra", sede: "blanes-3",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "a4uw-2hu5rk", galeria: "" },
      { id: "cm-j2", fecha: "2027-01-04", hora: "15:45", fase: "Fase de grupos — J2",
        rival: "Extremadura", sede: "blanes-1",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "rGwfjEbMlMs", galeria: "" }
    ]
  },
  {
    id: "cadete-femenina",
    categoria: "Cadete",
    genero: "Femenina",
    escudo: "",
    portada: "",   // foto de ambiente propia para la cabecera (opcional): "img/ambiente/....webp"
    competicion: "Copa de España",
    grupos: [
      { letra: "A", equipos: ["Asturias", "La Rioja", "Cantabria"] },
      { letra: "B", equipos: ["Comunidad Valenciana", "Extremadura", "Baleares"] },
      { letra: "C", equipos: ["Canarias", "Castilla y León", "Ceuta", "Región de Murcia"] }
    ],
    staff: [
      { rol: "Director deportivo", nombre: "Jorge Martínez Martínez", foto: "" },
      { rol: "Director técnico", nombre: "Sergio Bao Nicieza", foto: "img/staff/sergio-bao-nicieza.webp" },
      { rol: "Entrenador", nombre: "Raúl Vallejo Martínez", foto: "img/staff/raul-vallejo-martinez.webp" },
      { rol: "Entrenadora", nombre: "Ana García Blanco", foto: "" },
      { rol: "Entrenador de porteras", nombre: "Antonio Suárez Crespo", foto: "img/staff/antonio-suarez-crespo.webp" },
      { rol: "Fisioterapeuta", nombre: "Patricia Tejero Álvarez", foto: "img/staff/patricia-tejero-alvarez.webp" },
      { rol: "Delegada", nombre: "Sandra Pascual Castedo", foto: "img/staff/sandra-pascual-castedo.webp" },
      { rol: "Responsable de selecciones", nombre: "Francisco Cimadevilla Pérez", foto: "img/staff/francisco-cimadevilla-perez.webp" }
    ],
    plantilla: [
      { nombre: "Teresa Álvarez Martínez", club: "Asociación Atlética Avilesina", foto: "img/jugadores/cadete-femenina/teresa-alvarez-martinez.webp" },
      { nombre: "Naia Centeno Pérez", club: "Club Balonmano Gijón", foto: "img/jugadores/cadete-femenina/naia-centeno-perez.webp" },
      { nombre: "Vera Estrada Zamarreño", club: "Club Balonmano Gijón", foto: "img/jugadores/cadete-femenina/vera-estrada-zamarreno.webp" },
      { nombre: "Sara Valdés Cadierno", club: "Club Balonmano Gijón", foto: "img/jugadores/cadete-femenina/sara-valdes-cadierno.webp" },
      { nombre: "Telva Fernández Fernández", club: "Club Balonmano Gijón", foto: "img/jugadores/cadete-femenina/telva-fernandez-fernandez.webp" },
      { nombre: "Rocío Castro Acevedo", club: "Club Balonmano Gijón", foto: "img/jugadores/cadete-femenina/rocio-castro-acevedo.webp" },
      { nombre: "Cristina Mía Gonta López", club: "Club Balonmano Vetusta", foto: "img/jugadores/cadete-femenina/cristina-mia-gonta-lopez.webp" },
      { nombre: "Daniela Martínez González", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/cadete-femenina/daniela-martinez-gonzalez.webp" },
      { nombre: "Alejandra Martínez González", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/cadete-femenina/alejandra-martinez-gonzalez.webp" },
      { nombre: "María García Calabozo", club: "Codema", foto: "img/jugadores/cadete-femenina/maria-garcia-calabozo.webp" },
      { nombre: "Sofía García Calabozo", club: "Codema", foto: "img/jugadores/cadete-femenina/sofia-garcia-calabozo.webp" },
      { nombre: "Nora Morán Manzano", club: "Codema", foto: "img/jugadores/cadete-femenina/nora-moran-manzano.webp" },
      { nombre: "María Barros Álvarez", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/cadete-femenina/maria-barros-alvarez.webp" },
      { nombre: "Carmen Hortal Palacios", club: "Siero Deportivo Balonmano", foto: "img/jugadores/cadete-femenina/carmen-hortal-palacios.webp" },
      { nombre: "Sofía Díaz Ordóñez", club: "Siero Deportivo Balonmano", foto: "img/jugadores/cadete-femenina/sofia-diaz-ordonez.webp" },
      { nombre: "Reyes Fernández Roces", club: "Siero Deportivo Balonmano", foto: "img/jugadores/cadete-femenina/reyes-fernandez-roces.webp" }
    ],
    partidos: [
      { id: "cf-j1", fecha: "2027-01-03", hora: "09:30", fase: "Fase de grupos — J1",
        rival: "Cantabria", sede: "malgrat",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "9oM-UVK7XMk", galeria: "" },
      { id: "cf-j2", fecha: "2027-01-03", hora: "19:15", fase: "Fase de grupos — J2",
        rival: "La Rioja", sede: "blanes-4",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "0uwi1vwcmWs", galeria: "" }
    ]
  },
  {
    id: "juvenil-masculina",
    categoria: "Juvenil",
    genero: "Masculina",
    escudo: "",
    portada: "",   // foto de ambiente propia para la cabecera (opcional): "img/ambiente/....webp"
    competicion: "Copa de España",
    grupos: [
      { letra: "A", equipos: ["Cantabria", "Canarias", "Asturias"] },
      { letra: "B", equipos: ["Euskadi", "Melilla", "Extremadura"] },
      { letra: "C", equipos: ["Castilla y León", "Región de Murcia", "La Rioja"] }
    ],
    staff: [
      { rol: "Director deportivo", nombre: "Jorge Martínez Martínez", foto: "" },
      { rol: "Director técnico", nombre: "Sergio Bao Nicieza", foto: "img/staff/sergio-bao-nicieza.webp" },
      { rol: "Entrenador", nombre: "Ángel C. Perianes Gutiérrez", foto: "img/staff/angel-c-perianes-gutierrez.webp" },
      { rol: "Entrenador", nombre: "Samuel Tang Martínez Igual", foto: "img/staff/samuel-tang-martinez-igual.webp" },
      { rol: "Entrenador de porteros", nombre: "Antonio Suárez Crespo", foto: "img/staff/antonio-suarez-crespo.webp" },
      { rol: "Fisioterapeuta", nombre: "Patricia Tejero Álvarez", foto: "img/staff/patricia-tejero-alvarez.webp" },
      { rol: "Delegado", nombre: "Eduardo Valdés Menéndez", foto: "" },
      { rol: "Responsable de selecciones", nombre: "Francisco Cimadevilla Pérez", foto: "img/staff/francisco-cimadevilla-perez.webp" }
    ],
    plantilla: [
      { nombre: "Lucas Arias Pérez", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/juvenil-masculina/lucas-arias-perez.webp" },
      { nombre: "Pablo Noval Pérez", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/juvenil-masculina/pablo-noval-perez.webp" },
      { nombre: "Saúl Quiñones Prieto", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/juvenil-masculina/saul-quinones-prieto.webp" },
      { nombre: "Pablo Menéndez Santurio", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/juvenil-masculina/pablo-menendez-santurio.webp" },
      { nombre: "Iker González Alonso", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/juvenil-masculina/iker-gonzalez-alonso.webp" },
      { nombre: "Marco García de Diego", club: "Agrupación Balonmano Gijón Jovellanos", foto: "img/jugadores/juvenil-masculina/marco-garcia-de-diego.webp" },
      { nombre: "Hugo González Suárez", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/juvenil-masculina/hugo-gonzalez-suarez.webp" },
      { nombre: "Sergio Joglar Suárez", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/juvenil-masculina/sergio-joglar-suarez.webp" },
      { nombre: "Pablo Rodríguez Crespo", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/juvenil-masculina/pablo-rodriguez-crespo.webp" },
      { nombre: "Alejandro García Gutiérrez", club: "C.D. Villa de Luanco", foto: "img/jugadores/juvenil-masculina/alejandro-garcia-gutierrez.webp" },
      { nombre: "Adrián Peláez Rosel", club: "G.D. Bosco – Asociación Atlética Avilesina", foto: "img/jugadores/juvenil-masculina/adrian-pelaez-rosel.webp" },
      { nombre: "Mauro Castaño Pérez", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/juvenil-masculina/mauro-castano-perez.webp" },
      { nombre: "Pelayo Dosil Rodríguez de la Flor", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/juvenil-masculina/pelayo-dosil-rodriguez-de-la-flor.webp" },
      { nombre: "Xabel Castrillón Rodríguez", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/juvenil-masculina/xabel-castrillon-rodriguez.webp" },
      { nombre: "Javier Pastrana Trincado", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/juvenil-masculina/javier-pastrana-trincado.webp" },
      { nombre: "Leo Cardeli Rodríguez", club: "Real Grupo de Cultura Covadonga", foto: "img/jugadores/juvenil-masculina/leo-cardeli-rodriguez.webp" }
    ],
    partidos: [
      { id: "jm-j1", fecha: "2027-01-03", hora: "17:30", fase: "Fase de grupos — J1",
        rival: "Cantabria", sede: "blanes-3",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "2rbW7jBkFgw", galeria: "" },
      { id: "jm-j2", fecha: "2027-01-04", hora: "19:15", fase: "Fase de grupos — J2",
        rival: "Canarias", sede: "lloret-2",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "KkTxrjGqNk8", galeria: "" }
    ]
  },
  {
    id: "juvenil-femenina",
    categoria: "Juvenil",
    genero: "Femenina",
    escudo: "",
    portada: "",   // foto de ambiente propia para la cabecera (opcional): "img/ambiente/....webp"
    competicion: "Copa de España",
    grupos: [
      { letra: "A", equipos: ["Canarias", "Región de Murcia", "Asturias", "Cantabria"] },
      { letra: "B", equipos: ["Andalucía", "Extremadura", "Aragón", "La Rioja"] }
    ],
    staff: [
      { rol: "Director deportivo", nombre: "Jorge Martínez Martínez", foto: "" },
      { rol: "Director técnico", nombre: "Sergio Bao Nicieza", foto: "img/staff/sergio-bao-nicieza.webp" },
      { rol: "Entrenadora", nombre: "Carmen García-Calvo López", foto: "img/staff/carmen-garcia-calvo-lopez.webp" },
      { rol: "Entrenadora", nombre: "Cristina Pevida Díaz", foto: "img/staff/cristina-pevida-diaz.webp" },
      { rol: "Entrenador de porteras", nombre: "Antonio Suárez Crespo", foto: "img/staff/antonio-suarez-crespo.webp" },
      { rol: "Fisioterapeuta", nombre: "Patricia Tejero Álvarez", foto: "img/staff/patricia-tejero-alvarez.webp" },
      { rol: "Delegada", nombre: "Sandra Pascual Castedo", foto: "img/staff/sandra-pascual-castedo.webp" },
      { rol: "Responsable de selecciones", nombre: "Francisco Cimadevilla Pérez", foto: "img/staff/francisco-cimadevilla-perez.webp" }
    ],
    plantilla: [
      { nombre: "Paula Fernández Morilla", club: "Club Balonmano Gijón", foto: "img/jugadores/juvenil-femenina/paula-fernandez-morilla.webp" },
      { nombre: "Ángela Granados González", club: "Club Balonmano Gijón", foto: "img/jugadores/juvenil-femenina/angela-granados-gonzalez.webp" },
      { nombre: "Martina Franco Pérez", club: "Club Balonmano Gijón", foto: "img/jugadores/juvenil-femenina/martina-franco-perez.webp" },
      { nombre: "Claudia Toledo Hueso", club: "Club Balonmano Gijón", foto: "img/jugadores/juvenil-femenina/claudia-toledo-hueso.webp" },
      { nombre: "Elena Peláez Carús", club: "Club Balonmano Gijón", foto: "img/jugadores/juvenil-femenina/elena-pelaez-carus.webp" },
      { nombre: "Nerea Trabanco Suárez", club: "Club Balonmano Gijón", foto: "img/jugadores/juvenil-femenina/nerea-trabanco-suarez.webp" },
      { nombre: "Ángela García García", club: "Club Balonmano La Calzada", foto: "img/jugadores/juvenil-femenina/angela-garcia-garcia.webp" },
      { nombre: "María Laina Villanueva González", club: "Club Balonmano Xuntura Base Oviedo", foto: "img/jugadores/juvenil-femenina/maria-laina-villanueva-gonzalez.webp" },
      { nombre: "Noa Crespo Castro", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/juvenil-femenina/noa-crespo-castro.webp" },
      { nombre: "Naia Fernández Álvarez", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/juvenil-femenina/naia-fernandez-alvarez.webp" },
      { nombre: "Ruth Pozuelo Capín", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/juvenil-femenina/ruth-pozuelo-capin.webp" },
      { nombre: "Daniela Berdasco Pérez", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/juvenil-femenina/daniela-berdasco-perez.webp" },
      { nombre: "Lucía del Corro Ibáñez", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/juvenil-femenina/lucia-del-corro-ibanez.webp" },
      { nombre: "Laura Ordóñez Rodríguez", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/juvenil-femenina/laura-ordonez-rodriguez.webp" },
      { nombre: "Elena García Prieto", club: "Club Deportivo Básico Oviedo Balonmano Femenino", foto: "img/jugadores/juvenil-femenina/elena-garcia-prieto.webp" },
      { nombre: "Sara García Alonso", club: "Siero Deportivo Balonmano", foto: "img/jugadores/juvenil-femenina/sara-garcia-alonso.webp" }
    ],
    partidos: [
      { id: "jf-j1", fecha: "2027-01-03", hora: "13:00", fase: "Fase de grupos — J1",
        rival: "Canarias", sede: "blanes-2",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "tERvN2NChQ0", galeria: "" },
      { id: "jf-j2", fecha: "2027-01-04", hora: "13:00", fase: "Fase de grupos — J2",
        rival: "Cantabria", sede: "blanes-1",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "cduiRfVd7yQ", galeria: "" },
      { id: "jf-j3", fecha: "2027-01-05", hora: "09:30", fase: "Fase de grupos — J3",
        rival: "Región de Murcia", sede: "blanes-1",
        estado: "programado", golesAsturias: null, golesRival: null, youtubeId: "ckc0wpDhlXE", galeria: "" }
    ]
  }
];
