/* =============================================================================
   APP.JS — Asturias, rumbo al CESA
   Render de plantillas. Lee TODO de datos.js: este archivo no se toca durante
   el campeonato. Cada página declara qué es con <body data-pagina="...">
   (portada | seleccion | directo | tienda | patrocinadores) y, si es selección,
   data-seleccion="juvenil-masculina".
   ============================================================================= */

import { CONFIG, SEDES, PATROCINADORES, SELECCIONES, AMISTOSOS } from "./datos.js";

/* Modo estático: con ?static en la URL no se arranca ningún temporizador, para
   herramientas de revisión y captura que exigen la página en reposo. El render,
   los datos y los enlaces funcionan igual; solo se desactivan los relojes. */
const MODO_ESTATICO = new URLSearchParams(location.search).has("static");

/* Banda visual de la portada. Cambiar aquí para usar otra foto o otro claim.
   Cualquiera de las de img/ambiente/ sirve: la foto va bajo un velo azul. */
const BANDA = {
  foto: "img/ambiente/celebracion-equipo.webp",
  claim: "Toda Asturias, en una semana"
};

/* --- Utilidades ----------------------------------------------------------- */

const $ = (sel, ctx = document) => ctx.querySelector(sel);

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content;
}

/** Limpia una ruta antes de meterla en un url() de CSS inline. */
function rutaCss(r) {
  return String(r ?? "").replace(/["'()\\\s]/g, "");
}

/** Ruta de imagen para una variable CSS (--foto). Se pasa a dirección
    absoluta porque una url() relativa dentro de una variable se resuelve
    desde css/estilo.css y no desde la página (acabaría en css/img/...). */
function fotoCss(r) {
  return new URL(rutaCss(r), document.baseURI).href;
}

/** Estado vacío: dice "esto llegará", no "esto está roto".
    Titular breve arriba y una línea de explicación debajo. */
function vacio(titular, detalle = "") {
  return `<div class="vacio">
      <span class="vacio__simbolo" aria-hidden="true"></span>
      <p class="vacio__titular">${esc(titular)}</p>
      ${detalle ? `<p class="vacio__detalle">${esc(detalle)}</p>` : ""}
    </div>`;
}

/** Escapa texto que viene de datos.js antes de insertarlo en HTML. */
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function sedeDe(id) {
  return SEDES.find(s => s.id === id) || null;
}

function nombreSeleccion(sel) {
  return `${sel.categoria} ${sel.genero}`;
}

/** Grupo del sorteo en el que está Asturias (o null si aún no hay grupos). */
const ASTURIAS = "Asturias";
function grupoAsturias(sel) {
  return (sel.grupos ?? []).find(g => g.equipos.includes(ASTURIAS)) || null;
}

const FMT_FECHA = new Intl.DateTimeFormat("es-ES", {
  weekday: "long", day: "numeric", month: "long"
});

function fechaLarga(iso) {
  const f = FMT_FECHA.format(new Date(iso + "T12:00:00"));
  return f.charAt(0).toUpperCase() + f.slice(1);
}

/** Hora de un partido, o "Hora por confirmar" mientras no se publique. */
function horaTexto(p, corto = false) {
  return p.hora || (corto ? "Sin hora" : "Hora por confirmar");
}

/** Programado cuya hora ya pasó (ventana de 2h30). Sin hora, nunca. */
function enJuegoPorHorario(p) {
  if (p.estado !== "programado" || !p.hora) return false;
  const inicio = new Date(`${p.fecha}T${p.hora}:00`);
  const ms = Date.now() - inicio.getTime();
  return ms >= 0 && ms <= 150 * 60000;
}

/** Emisión activa: directo manual, o programado con youtubeId cuya hora llegó.
    Como los directos se programan en YouTube con días de antelación, el
    reproductor se enciende solo a la hora del partido sin tocar datos.js.
    El estado "directo" queda como interruptor manual para forzarlo. */
function emisionActiva(p) {
  return p.estado === "directo" ||
    (p.estado === "programado" && p.youtubeId && enJuegoPorHorario(p));
}

/** ¿Hay algún partido que justifique estar pendiente? Uno en emisión, uno
    cuya hora ya entró, o uno con youtubeId que empieza dentro de 2 h. */
function hayAlgoQueVigilar() {
  const ahora = Date.now();
  const margen = 120 * 60000;
  return SELECCIONES.some(s => s.partidos.some(p => {
    if (emisionActiva(p) || enJuegoPorHorario(p)) return true;
    if (p.estado !== "programado" || !p.youtubeId || !p.hora) return false;
    const faltan = new Date(`${p.fecha}T${p.hora}:00`).getTime() - ahora;
    return faltan > 0 && faltan <= margen;
  }));
}

function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* --- Cabecera y pie (comunes a todas las páginas) -------------------------- */

/** Con color de marca y logo claro, el patrocinador principal viste sus espacios
    con su identidad en lugar de salir como un logo suelto. */
function patroConMarca() {
  const p = CONFIG.patrocinadorPrincipal;
  return Boolean(p.activo && p.color && p.logoClaro);
}

function renderCabecera() {
  const p = CONFIG.patrocinadorPrincipal;
  if (patroConMarca()) {
    document.documentElement.style.setProperty("--patro", p.color);
    document.documentElement.style.setProperty("--patro-osc", p.colorOscuro || p.color);
    document.body.classList.add("con-patro-marca");
  }
  const franja = p.activo
    ? `<a class="franja-patro" href="${esc(p.url)}" rel="sponsored noopener" target="_blank">
         <span class="franja-patro__etq">Patrocinador principal</span>
         ${patroConMarca()
           ? `<img class="franja-patro__logo" src="${esc(p.logoClaro)}" alt="${esc(p.nombre)}">`
           : `<span class="patro-chip"><img src="${esc(p.logo)}" alt="${esc(p.nombre)}"></span>`}
       </a>`
    : `<a class="patro-placeholder--franja" href="${esc(mailtoPatrocinio())}">
         <b>Este espacio puede ser tuyo</b><span>· Patrocinador principal · ${esc(CONFIG.contactoPatrocinio)}</span>
       </a>`;

  const hayDirecto = SELECCIONES.some(s => s.partidos.some(p => emisionActiva(p)));

  const submenu = SELECCIONES.map(s =>
    `<li><a href="${s.id}.html">${esc(s.categoria)}<span>${esc(s.genero)}</span></a></li>`
  ).join("");

  document.body.prepend(el(`
    <div class="franja-principal"><div class="contenedor">${franja}</div></div>
    <header class="cabecera">
      <div class="contenedor">
        <a class="cabecera__marca" href="index.html" aria-label="${esc(CONFIG.nombreSitio)} — portada">
          <img src="img/marca/simbolo-amarillo.png" alt="FBMPA">
          <span class="cabecera__titulo">Rumbo al <span class="cabecera__titulo__cesa">CESA</span></span>
        </a>

        <button class="nav-hamburguesa" type="button" aria-label="Abrir menú"
                aria-expanded="false" aria-controls="nav-principal">
          <span aria-hidden="true"></span>
        </button>

        <nav class="nav" id="nav-principal" aria-label="Principal">
          <button class="nav__cerrar" type="button" aria-label="Cerrar menú">
            <span aria-hidden="true">&times;</span>
          </button>
          <ul class="nav__lista">
            <li><a href="index.html">Portada</a></li>
            <li class="nav__grupo">
              <button class="nav__disparador" type="button"
                      aria-expanded="false" aria-controls="nav-selecciones">
                Selecciones<span class="nav__flecha" aria-hidden="true"></span>
              </button>
              <ul class="nav__panel" id="nav-selecciones">${submenu}</ul>
            </li>
            <li><a class="${hayDirecto ? "nav__directo" : ""}" href="directo.html">${
              hayDirecto ? '<span class="punto" aria-hidden="true"></span>' : ""}Directo</a></li>
            <li><a href="tienda.html">Tienda</a></li>
            <li><a href="patrocinadores.html">Patrocinadores</a></li>
          </ul>
        </nav>
      </div>
    </header>
    <div class="nav-velo" hidden></div>
  `));

  // Marca la página actual en la navegación
  const aqui = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(a => {
    if (a.getAttribute("href") === aqui) a.setAttribute("aria-current", "page");
  });

  cablearNavegacion();
}

/* --- Comportamiento de la navegación ---------------------------------------
   Escritorio: "Selecciones" es un desplegable que abre con ratón, con clic y
   con teclado. Móvil (≤980px): la barra se pliega en un cajón lateral y
   "Selecciones" despliega las seis dentro del propio cajón.
---------------------------------------------------------------------------- */
function cablearNavegacion() {
  const cabecera = document.querySelector(".cabecera");
  const nav = document.getElementById("nav-principal");
  const hamburguesa = document.querySelector(".nav-hamburguesa");
  const cerrar = document.querySelector(".nav__cerrar");
  const grupo = document.querySelector(".nav__grupo");
  const disparador = document.querySelector(".nav__disparador");
  const velo = document.querySelector(".nav-velo");
  const movil = matchMedia("(max-width: 980px)");

  // Si estamos en una página de selección, el desplegable queda marcado
  if (grupo.querySelector('a[aria-current="page"]')) grupo.classList.add("nav__grupo--activo");

  const desplegar = abierto => {
    grupo.classList.toggle("nav__grupo--abierto", abierto);
    disparador.setAttribute("aria-expanded", String(abierto));
  };

  const abrirCajon = abierto => {
    cabecera.classList.toggle("cabecera--abierta", abierto);
    // En una página de selección, el cajón se abre con la lista ya desplegada
    if (abierto && movil.matches && grupo.classList.contains("nav__grupo--activo")) desplegar(true);
    hamburguesa.setAttribute("aria-expanded", String(abierto));
    velo.hidden = !abierto;
    document.body.classList.toggle("sin-scroll", abierto);
    if (!abierto) desplegar(false);
  };

  hamburguesa.addEventListener("click", () =>
    abrirCajon(hamburguesa.getAttribute("aria-expanded") !== "true"));
  cerrar.addEventListener("click", () => { abrirCajon(false); hamburguesa.focus(); });
  velo.addEventListener("click", () => abrirCajon(false));

  disparador.addEventListener("click", () =>
    desplegar(disparador.getAttribute("aria-expanded") !== "true"));

  // Ratón en escritorio
  grupo.addEventListener("mouseenter", () => { if (!movil.matches) desplegar(true); });
  grupo.addEventListener("mouseleave", () => { if (!movil.matches) desplegar(false); });

  // Al salir del grupo con Tab, se cierra
  grupo.addEventListener("focusout", e => {
    if (!movil.matches && !grupo.contains(e.relatedTarget)) desplegar(false);
  });

  // Escape: cierra primero el desplegable, luego el cajón
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (grupo.classList.contains("nav__grupo--abierto")) { desplegar(false); disparador.focus(); }
    else if (hamburguesa.getAttribute("aria-expanded") === "true") { abrirCajon(false); hamburguesa.focus(); }
  });

  // Elegir una opción cierra el cajón
  nav.addEventListener("click", e => { if (e.target.closest("a") && movil.matches) abrirCajon(false); });

  // Al pasar de móvil a escritorio, deshacer el estado del cajón
  movil.addEventListener("change", () => { if (!movil.matches) abrirCajon(false); });
}

const ICONOS_REDES = {
  twitter: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M18.9.9h3.68l-8.04 9.19L24 22.6h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 .9h7.59l5.25 6.93L18.9.9Zm-1.29 19.5h2.04L6.49 2.99H4.3l13.31 17.41Z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.8 3.8 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.8 3.8 0 0 1-1.38-.9 3.74 3.74 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.21 8.8 2.2 12 2.2M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.13 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.28.26 2.15.56 2.91.31.8.72 1.48 1.38 2.13a5.87 5.87 0 0 0 2.13 1.38c.77.3 1.64.5 2.91.56 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c1.28-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.86 5.86 0 0 0 1.38-2.13c.3-.77.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.28-.26-2.15-.56-2.91a5.89 5.89 0 0 0-1.38-2.13A5.85 5.85 0 0 0 19.86.63c-.77-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0m0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32M12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8m6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.45 18.63.07 12 .07S0 5.45 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.95.93-1.95 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.03 24 18.06 24 12.07z"/></svg>`
};
ICONOS_REDES.youtube = `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>`;
const NOMBRES_REDES = { twitter: "X (Twitter)", instagram: "Instagram", facebook: "Facebook", youtube: "YouTube" };

function redesHTML() {
  const redes = CONFIG.redes || {};
  const enlaces = ["instagram", "facebook", "twitter", "youtube"]
    .filter(k => redes[k])
    .map(k => `<a class="pie__red" href="${esc(redes[k])}" rel="noopener" target="_blank" aria-label="FBMPA en ${NOMBRES_REDES[k]}">${ICONOS_REDES[k]}</a>`)
    .join("");
  return enlaces ? `<div class="pie__redes">${enlaces}</div>` : "";
}

/** Contacto para patrocinar: correo ya preparado a marketing. */
function mailtoPatrocinio() {
  return `mailto:${CONFIG.contactoPatrocinio}?subject=${encodeURIComponent(`Patrocinio — ${CONFIG.nombreSitio}`)}`;
}
function contactoPatrocinioHTML() {
  return `<a class="patro-placeholder__contacto" href="${esc(mailtoPatrocinio())}">Escríbenos a ${esc(CONFIG.contactoPatrocinio)}</a>`;
}

/** Pieza de marca del patrocinador principal: su color, su logo en blanco, su
    lema y una llamada a conocerlo. Se usa en el cierre de cada página, en la
    página de patrocinadores y en los banners de la sala de directo. */
function tarjetaMarca({ etiqueta = "Patrocinador principal", compacta = false } = {}) {
  const p = CONFIG.patrocinadorPrincipal;
  return `
    <a class="marca-patro${compacta ? " marca-patro--compacta" : ""}" href="${esc(p.url)}" rel="sponsored noopener" target="_blank"
       aria-label="${esc(p.nombre)}, ${esc(etiqueta.toLowerCase())}">
      <span class="marca-patro__etq">${esc(etiqueta)}</span>
      <img class="marca-patro__logo" src="${esc(p.logoClaro)}" alt="${esc(p.nombre)}">
      ${p.lema ? `<span class="marca-patro__lema">${esc(p.lema)}</span>` : ""}
      <span class="marca-patro__cta">Conoce ${esc(p.nombre)}<span aria-hidden="true"> →</span></span>
    </a>`;
}

function renderPie() {
  const f = CONFIG.federacion;
  const p = CONFIG.patrocinadorPrincipal;
  const cierre = p.activo
    ? patroConMarca() ? tarjetaMarca({ etiqueta: "Patrocinador principal" })
    : `<a class="cierre-patro" href="${esc(p.url)}" rel="sponsored noopener" target="_blank">
         <span class="cierre-patro__etq">Patrocinador principal</span>
         <img src="${esc(p.logo)}" alt="${esc(p.nombre)}">
       </a>`
    : `<div class="patro-placeholder">
         <strong>Este espacio puede ser tuyo</strong>
         <span>Patrocinador principal de la cobertura — presencia en todas las páginas y junto a cada directo.</span>
         ${contactoPatrocinioHTML()}
       </div>`;

  document.body.append(el(`
    <div class="patro-cierre">
      <div class="contenedor" style="display:grid;place-items:center">${cierre}</div>
    </div>
    <footer class="pie">
      <div class="contenedor pie__rejilla">
        <div class="pie__col pie__col--marca">
          <a href="${esc(f.web)}" rel="noopener" target="_blank"
             aria-label="Federación de Balonmano del Principado de Asturias">
            <img src="img/marca/fbmpa-blanco.png" alt="FBMPA">
          </a>
          <p>Cobertura de las selecciones asturianas de balonmano en el ${esc(CONFIG.edicion)}.</p>
        </div>

        <nav class="pie__col" aria-label="Enlaces del pie">
          <h2 class="pie__titulo">Navegación</h2>
          <ul class="pie__enlaces">
            <li><a href="index.html">Portada</a></li>
            <li><a href="index.html#selecciones">Selecciones</a></li>
            <li><a href="directo.html">Directo</a></li>
            <li><a href="tienda.html">Tienda</a></li>
            <li><a href="patrocinadores.html">Patrocinadores</a></li>
          </ul>
        </nav>

        <div class="pie__col">
          <h2 class="pie__titulo">Federación</h2>
          <ul class="pie__enlaces">
            <li><a href="${esc(f.web)}" rel="noopener" target="_blank">fbmpa.es</a></li>
            <li><a href="mailto:${esc(f.email)}">${esc(f.email)}</a></li>
            <li><a href="tel:+34${f.telefono.replace(/\s/g, "")}">${esc(f.telefono)}</a></li>
            <li><a href="${esc(f.contacto)}" rel="noopener" target="_blank">Contacto</a></li>
          </ul>
          <p class="pie__direccion">${esc(f.direccion)}</p>
          ${redesHTML()}
        </div>
      </div>

      <div class="contenedor pie__legal">
        <span>Web de la Federación de Balonmano del Principado de Asturias dedicada al seguimiento del ${esc(CONFIG.edicion)}.</span>
        <nav class="pie__legales" aria-label="Textos legales">
          <a href="${esc(f.avisoLegal)}" rel="noopener" target="_blank">Aviso legal</a>
          <a href="${esc(f.privacidad)}" rel="noopener" target="_blank">Política de privacidad</a>
          <a href="${esc(f.cookies)}" rel="noopener" target="_blank">Política de cookies</a>
        </nav>
      </div>
      ${CONFIG.autor ? `
      <p class="contenedor pie__firma">
        Diseño y desarrollo:
        <a href="${esc(CONFIG.autor.web)}" rel="noopener" target="_blank">${esc(CONFIG.autor.nombre)}</a>
        <span aria-hidden="true">·</span>
        <a href="${esc(CONFIG.autor.instagram)}" rel="noopener" target="_blank"
           aria-label="${esc(CONFIG.autor.nombre)} en Instagram">${esc(CONFIG.autor.usuario)}</a>
      </p>` : ""}
    </footer>
  `));
}

/* --- Tarjeta de partido ----------------------------------------------------
   El campo `estado` manda:
   programado → fecha, hora, sede, rival
   directo    → distintivo EN DIRECTO + reproductor (fachada)
   finalizado → marcador + repetición + galería
---------------------------------------------------------------------------- */

/** Único sitio que decide a dónde va el directo de un partido:
    · con youtubeId                → el vídeo en YouTube, en pestaña nueva
    · sin youtubeId, en "directo"  → nuestra sala de directo (forzado a mano)
    Devuelve null si no hay nada que enseñar: sin vídeo y sin emisión. Así
    un partido solo anuncia directo cuando de verdad tiene enlace. */
function destinoDirecto(partido) {
  const acabado = partido.estado === "finalizado";
  if (!partido.youtubeId && partido.estado !== "directo") return null;
  return {
    acabado,
    href: partido.youtubeId
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(partido.youtubeId)}`
      : "directo.html",
    fuera: Boolean(partido.youtubeId)
  };
}

/** Botón de la ficha completa (página de selección y sala de directo). */
function botonDirecto(partido) {
  const d = destinoDirecto(partido);
  if (!d) return "";
  const punto = d.acabado ? "" : `<span class="punto" aria-hidden="true"></span>`;
  const texto = d.acabado ? "Ver repetición" : "Directo en YouTube";
  return `<a class="btn btn--ghost btn--directo" href="${d.href}"${
    d.fuera ? ' rel="noopener" target="_blank"' : ""}>${punto}${texto}</a>`;
}

/** Versión compacta para la fila de la agenda. Mismo destino, menos texto. */
function enlaceDirectoAgenda(partido, sel) {
  const d = destinoDirecto(partido);
  if (!d) return `<span></span>`;
  const punto = d.acabado ? "" : `<span class="punto" aria-hidden="true"></span>`;
  const texto = d.acabado ? "Repetición" : "Directo";
  const etiqueta = `${d.acabado ? "Ver la repetición" : "Ver el directo"} de ${
    nombreSeleccion(sel)} contra ${partido.rival}`;
  return `<a class="agenda-fila__directo" href="${d.href}" aria-label="${esc(etiqueta)}"${
    d.fuera ? ' rel="noopener" target="_blank"' : ""}>${punto}<span>${texto}</span></a>`;
}

function tarjetaPartido(partido, sel, { conSeleccion = false, sinReproductor = false } = {}) {
  const sede = sedeDe(partido.sede);
  const sedeHTML = sede
    ? `<span class="partido__sede">📍 ${sede.mapa
        ? `<a href="${esc(sede.mapa)}" rel="noopener" target="_blank">${esc(sede.nombre)}</a>`
        : esc(sede.nombre)}</span>`
    : partido.estado === "finalizado" ? ""
    : `<span class="partido__sede partido__sede--pendiente">📍 Sede por confirmar</span>`;

  const etiquetaSel = conSeleccion
    ? `<span class="partido__fase" style="color:var(--azul-800)">${esc(nombreSeleccion(sel))}</span>`
    : "";

  let cabecera = "";   // zona derecha: distintivo, marcador o sede
  let cruce = "";
  let media = "";
  let acciones = "";

  const asturias = `<span class="partido__equipo">Asturias</span>`;
  const rival = `<span class="partido__equipo">${esc(partido.rival)}</span>`;

  if (emisionActiva(partido)) {
    cabecera = partido.estado === "directo"
      ? `<span class="directo-badge"><span><span class="punto" aria-hidden="true"></span>En directo</span></span>`
      : `<span class="directo-badge"><span><span class="punto" aria-hidden="true"></span>En juego</span></span>`;
    cruce = `${asturias}<span class="vs">–</span>${rival}`;
    media = sinReproductor ? "" : reproductor(partido);
    // Fuera de la sala, el CTA principal lleva a ella. Solo se añade si el
    // botón de directo apunta a otro sitio (YouTube), para no duplicar destino.
    if (sinReproductor && partido.youtubeId) {
      acciones = `<a class="btn" href="directo.html">Ver el directo</a>`;
    }
    acciones += botonDirecto(partido);
  } else if (partido.estado === "finalizado") {
    // El marcador se va a la derecha: el cruce queda limpio en el centro
    cabecera = `<span class="marcador"><span>${partido.golesAsturias ?? "–"}</span><span>·</span><span>${partido.golesRival ?? "–"}</span></span>`;
    cruce = `${asturias}<span class="vs">–</span>${rival}`;
    const btns = [];
    const repeticion = botonDirecto(partido);
    if (repeticion) btns.push(repeticion);
    if (partido.galeria) {
      btns.push(`<a class="btn btn--ghost" href="${esc(partido.galeria)}" rel="noopener" target="_blank">Galería de fotos</a>`);
    }
    acciones = btns.join("");
  } else { // programado, aún sin emisión
    // Hora cumplida pero sin youtubeId: aviso honesto sin reproductor.
    // Si aún no ha llegado la hora, a la derecha va la sede.
    cabecera = enJuegoPorHorario(partido)
      ? `<span class="badge-enjuego">En juego</span>`
      : `<span class="partido__hora${partido.hora ? "" : " partido__hora--pendiente"}">${esc(horaTexto(partido))}</span>`;
    cruce = `${asturias}<span class="vs">vs</span>${rival}`;
    acciones = botonDirecto(partido);
  }

  return `
    <article class="partido ${partido.estado === "directo" ? "partido--directo" : ""}">
      ${media}
      <div class="partido__cuerpo">
        <div class="partido__meta">
          ${etiquetaSel}
          <span class="partido__fase">${esc(partido.fase)}</span>
          <span>${fechaLarga(partido.fecha)}${partido.hora ? ` · ${esc(partido.hora)}` : ""}</span>
          ${sedeHTML}
        </div>
        <div class="partido__cruce">${cruce}</div>
        <div class="partido__estado">${cabecera}</div>
        ${acciones ? `<div class="partido__acciones">${acciones}</div>` : ""}
      </div>
    </article>`;
}

/* Fachada del reproductor: el iframe de YouTube SOLO se carga al pulsar. */
/* conPatro:false deja solo el vídeo, para cuando quien llama pone debajo su
   propio espacio de patrocinio (la sala de directo usa la barra premium). */
function reproductor(partido, { conPatro = true } = {}) {
  const p = CONFIG.patrocinadorPrincipal;
  const patroBloque = p.activo
    ? `<div class="patro-reproductor${patroConMarca() ? " patro-reproductor--marca" : ""}"><span>Directo ofrecido por</span>
         <a href="${esc(p.url)}" rel="sponsored noopener" target="_blank"><img src="${esc(patroConMarca() ? p.logoClaro : p.logo)}" alt="${esc(p.nombre)}"></a>
       </div>`
    : `<div class="patro-reproductor">
         <span class="patro-placeholder--inline patro-placeholder">
           <strong>Tu marca junto a cada directo</strong>
         </span>
       </div>`;
  const patro = conPatro ? patroBloque : "";

  if (!partido.youtubeId) {
    return `<div class="reproductor" data-partido="${esc(partido.id)}">
        <div class="reproductor__fachada" style="cursor:default">
          <span style="position:relative;z-index:1;color:var(--azul-100);font-weight:700">El directo aparecerá aquí</span>
        </div>
      </div>${patro}`;
  }

  const miniatura = `https://i.ytimg.com/vi/${encodeURIComponent(partido.youtubeId)}/hqdefault.jpg`;
  return `
    <div class="reproductor" data-partido="${esc(partido.id)}" data-youtube="${esc(partido.youtubeId)}">
      <button class="reproductor__fachada" type="button" aria-label="Reproducir el directo: Asturias contra ${esc(partido.rival)}">
        <img src="${miniatura}" alt="" loading="lazy">
        <span class="reproductor__play" aria-hidden="true"></span>
      </button>
    </div>${patro}`;
}

/* Delegación: al pulsar una fachada, se sustituye por el iframe con autoplay. */
document.addEventListener("click", e => {
  const btn = e.target.closest(".reproductor__fachada");
  if (!btn) return;
  const caja = btn.closest(".reproductor");
  const id = caja?.dataset.youtube;
  if (!id) return;
  caja.innerHTML = `<iframe
    src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0"
    title="Directo en YouTube" allow="autoplay; encrypted-media; picture-in-picture"
    allowfullscreen></iframe>`;
});

/* --- Portada --------------------------------------------------------------- */

/** Días naturales desde hoy hasta una fecha ISO (0 = hoy). */
function diasHasta(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  const h = new Date();
  return Math.round((new Date(a, m - 1, d) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 86400000);
}
function textoFaltan(n) {
  return n <= 0 ? "Hoy" : n === 1 ? "Mañana" : `Faltan ${n} días`;
}
/** Partidos aún por jugar, de hoy en adelante, en orden. */
function porJugar(lista) {
  const hoy = hoyISO();
  return lista
    .filter(t => t.partido.estado !== "finalizado" && t.partido.fecha >= hoy)
    .sort((a, b) => (a.partido.fecha + a.partido.hora).localeCompare(b.partido.fecha + b.partido.hora));
}
/** Cuenta atrás en grande: número de días, o HOY / MAÑANA. */
function cuentaAtrasHTML(n) {
  return n <= 0 ? `<span class="proximo__num proximo__num--texto">Hoy</span>`
    : n === 1 ? `<span class="proximo__num proximo__num--texto">Mañana</span>`
    : `<span class="proximo__num">${n}</span><span class="proximo__unidad">días</span>`;
}

function todosLosPartidos() {
  return SELECCIONES.flatMap(sel =>
    sel.partidos.map(p => ({ partido: p, sel }))
  );
}

const FMT_DIA_CORTO = new Intl.DateTimeFormat("es-ES", {
  weekday: "short", day: "numeric", month: "short"
});
function diaCorto(iso) {
  return FMT_DIA_CORTO.format(new Date(iso + "T12:00:00")).replace(/\./g, "");
}

/* Fila compacta de la agenda: el estado decide la última columna */
function filaAgenda({ partido, sel }) {
  const sede = sedeDe(partido.sede);
  let estado;
  if (partido.estado === "finalizado") {
    estado = `<span class="marcador marcador--mini"><span>${partido.golesAsturias ?? "–"}</span><span>·</span><span>${partido.golesRival ?? "–"}</span></span>`;
  } else if (emisionActiva(partido)) {
    estado = `<span class="directo-badge directo-badge--mini"><span><span class="punto" aria-hidden="true"></span>Directo</span></span>`;
  } else if (enJuegoPorHorario(partido)) {
    estado = `<span class="badge-enjuego">En juego</span>`;
  } else {
    estado = sede
      ? `<span class="agenda-fila__sede"><span class="agenda-fila__sede-larga">${esc(sede.nombre)}</span><span class="agenda-fila__sede-corta">${esc(sede.municipio)}</span></span>`
      : `<span class="agenda-fila__sede agenda-fila__sede--pendiente">Sede por confirmar</span>`;
  }
  // La fila deja de ser un <a> envolvente: dentro va el botón de directo, y un
  // enlace dentro de otro es HTML inválido. El enlace a la selección se estira
  // sobre toda la fila con ::after, así se sigue pudiendo pulsar en cualquier
  // parte; el botón de directo va por encima con su propio z-index.
  return `
    <div class="agenda-fila ${emisionActiva(partido) ? "agenda-fila--directo" : ""}">
      <span class="agenda-fila__hora${partido.hora ? "" : " agenda-fila__hora--pendiente"}">${esc(horaTexto(partido, true))}</span>
      <span class="agenda-fila__sel">${esc(sel.categoria)} ${sel.genero === "Masculina" ? "M" : "F"}</span>
      <a class="agenda-fila__cruce" href="${sel.id}.html">Asturias <span class="vs">–</span> ${esc(partido.rival)}</a>
      ${estado}
      ${enlaceDirectoAgenda(partido, sel)}
    </div>`;
}

let AGENDA = new Map();

function renderAgendaDia(fecha) {
  const cont = document.querySelector("#agenda-cuerpo");
  if (!cont) return;
  const filas = (AGENDA.get(fecha) || []).map(filaAgenda).join("");
  cont.innerHTML = filas || vacio("Sin partidos este día", "Elige otra fecha en la agenda.");
  document.querySelectorAll(".agenda-dia").forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.fecha === fecha)));
}

document.addEventListener("click", e => {
  const b = e.target.closest(".agenda-dia");
  if (b) renderAgendaDia(b.dataset.fecha);
});

/** Amistosos de preparación, agrupados por día y localidad: los que quedan por
    jugar y los ya jugados que tienen resultado. Con idSeleccion, solo los de
    esa selección. Si no hay ninguno, o el campeonato ya empezó, devuelve "". */
function amistososHTML(idSeleccion = "") {
  const hoy = hoyISO();
  const jugado = a => a.golesAsturias != null && a.golesRival != null;
  const inicio = todosLosPartidos().map(t => t.partido.fecha).sort()[0];
  if (inicio && hoy >= inicio) return "";
  const lista = AMISTOSOS
    .filter(a => (a.fecha >= hoy || jugado(a)) && (!idSeleccion || a.seleccion === idSeleccion))
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  if (!lista.length) return "";
  const grupos = new Map();
  lista.forEach(a => {
    const k = a.fecha + "|" + a.municipio;
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(a);
  });
  // En tarjetas, lo que queda por jugar y lo recién jugado (el resultado se
  // queda a la vista 3 días). Los días más antiguos pasan a un desplegable
  // cerrado, en una lista compacta de resultados.
  const orden = [...grupos.values()];
  const antiguo = g => g.every(jugado) && diasHasta(g[0].fecha) < -3;
  const pasados = orden.filter(antiguo).flat();
  const diaMes = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
  const resultados = pasados.length ? `
    <details class="amistosos__jugados">
      <summary>Resultados de amistosos anteriores <span>(${pasados.length})</span></summary>
      <ul class="amistosos__res">
        ${pasados.map(a => {
          const sel = SELECCIONES.find(s => s.id === a.seleccion);
          const gA = `<b>${esc(a.golesAsturias)}</b>`, gR = `<b>${esc(a.golesRival)}</b>`;
          return `<li>
            <span class="amistosos__res-dia">${esc(diaMes.format(new Date(a.fecha + "T12:00:00")).replace(".", ""))}</span>
            <span class="amistosos__res-sel">${esc(sel ? nombreSeleccion(sel) : "")}</span>
            <span class="amistosos__res-cruce">${a.local ? `Asturias ${gA} – ${gR} ${esc(a.rival)}` : `${esc(a.rival)} ${gR} – ${gA} Asturias`}</span>
          </li>`;
        }).join("")}
      </ul>
    </details>` : "";
  const tarjetas = orden.filter(g => !antiguo(g)).map(g => {
    const unLugar = g.every(a => a.lugar === g[0].lugar);
    const torneo = g[0].torneo && g.every(a => a.torneo === g[0].torneo) ? g[0].torneo : "";
    return `
      <article class="amistoso">
        <header class="amistoso__cab">
          <p class="amistoso__dia">${fechaLarga(g[0].fecha)}${g[0].fecha >= hoy && !g.every(jugado) ? ` · ${esc(textoFaltan(diasHasta(g[0].fecha)))}` : ""}</p>
          <h3 class="amistoso__sitio">${esc(g[0].municipio)}</h3>
          ${torneo ? `<p class="amistoso__lugar amistoso__torneo">${esc(torneo)}</p>` : ""}
          ${unLugar ? `<p class="amistoso__lugar">${esc(g[0].lugar)}</p>` : ""}
        </header>
        <ul class="amistoso__lista">
          ${g.map(a => {
            const sel = SELECCIONES.find(s => s.id === a.seleccion);
            const gA = `<b class="amistoso__goles">${esc(a.golesAsturias)}</b>`;
            const gR = `<b class="amistoso__goles">${esc(a.golesRival)}</b>`;
            const cruce = jugado(a)
              ? (a.local ? `Asturias ${gA} – ${gR} ${esc(a.rival)}` : `${esc(a.rival)} ${gR} – ${gA} Asturias`)
              : (a.local ? `Asturias – ${esc(a.rival)}` : `${esc(a.rival)} – Asturias`);
            const dentro = `
              ${jugado(a) ? `<span class="amistoso__hora amistoso__hora--final">Final</span>` : `<span class="amistoso__hora">${esc(a.hora)}</span>`}
              <span class="amistoso__sel">${esc(sel ? nombreSeleccion(sel) : "")}</span>
              <span class="amistoso__cruce">${cruce}</span>
              ${unLugar ? "" : `<span class="amistoso__pab">${esc(a.lugar)}</span>`}`;
            return idSeleccion || !sel
              ? `<li><div class="amistoso__fila">${dentro}</div></li>`
              : `<li><a class="amistoso__fila" href="${sel.id}.html">${dentro}</a></li>`;
          }).join("")}
        </ul>
        ${g[0].nota && !g.every(jugado) && g.every(a => a.nota === g[0].nota) ? `<p class="amistoso__nota">${esc(g[0].nota)}</p>` : ""}
      </article>`;
  }).join("");
  return `${tarjetas ? `<div class="amistosos__rejilla">${tarjetas}</div>` : ""}${resultados}`;
}

function renderPortada() {
  const main = $("main");
  const hoy = hoyISO();
  const todos = todosLosPartidos();

  // --- En emisión: directos manuales + programados cuya hora llegó con enlace ---
  const enDirecto = todos.filter(t => emisionActiva(t.partido));
  const directoHTML = enDirecto.length ? `
    <section class="contenedor solapa" aria-labelledby="t-dir">
      <p class="eyebrow" id="t-dir">Ahora mismo</p>
      <div class="hoy-juegan__lista">
        ${enDirecto.map(({ partido, sel }) => tarjetaPartido(partido, sel, { conSeleccion: true, sinReproductor: true })).join("")}
      </div>
    </section>` : "";

  // --- Próxima jornada: el primer día con partidos por jugar, con cuenta atrás ---
  const pendientes = porJugar(todos);
  let proximaHTML = "";
  if (pendientes.length && !enDirecto.length) {
    const dia = pendientes[0].partido.fecha;
    const deEseDia = pendientes.filter(t => t.partido.fecha === dia);
    proximaHTML = `
    <section class="contenedor solapa proximo" aria-labelledby="t-prox">
      <div class="proximo__caja">
        <div class="proximo__cuenta" aria-hidden="true">${cuentaAtrasHTML(diasHasta(dia))}</div>
        <div class="proximo__texto">
          <p class="eyebrow eyebrow--claro" id="t-prox">Próxima jornada · ${esc(textoFaltan(diasHasta(dia)))}</p>
          <p class="proximo__fecha">${fechaLarga(dia)}</p>
          <ul class="proximo__lista">
            ${deEseDia.map(({ partido, sel }) => `
            <li><a class="${partido.hora ? "" : "proximo__sin-hora"}" href="${sel.id}.html">
              ${partido.hora ? `<span class="proximo__hora">${esc(partido.hora)}</span>` : ""}
              <span class="proximo__sel">${esc(nombreSeleccion(sel))}</span>
              <span class="proximo__cruce">Asturias – ${esc(partido.rival)}</span>
            </a></li>`).join("")}
          </ul>
        </div>
      </div>
    </section>`;
  }

  // --- Amistosos de preparación (aparte del calendario del campeonato) ---
  const amis = amistososHTML();
  const amistososPortada = amis ? `
    <section class="contenedor amistosos" id="amistosos" aria-labelledby="t-amis">
      <p class="eyebrow">Antes del campeonato</p>
      <h2 id="t-amis">Amistosos de preparación</h2>
      ${amis}
    </section>` : "";

  // --- Agenda: todos los partidos agrupados por día ---
  AGENDA = new Map();
  [...todos]
    .sort((a, b) => (a.partido.fecha + a.partido.hora).localeCompare(b.partido.fecha + b.partido.hora))
    .forEach(t => {
      if (!AGENDA.has(t.partido.fecha)) AGENDA.set(t.partido.fecha, []);
      AGENDA.get(t.partido.fecha).push(t);
    });
  const fechas = [...AGENDA.keys()];

  // Día inicial: el del directo > hoy > el próximo con partidos > el último jugado
  let fechaInicial = null;
  if (enDirecto.length) fechaInicial = enDirecto[0].partido.fecha;
  else if (AGENDA.has(hoy)) fechaInicial = hoy;
  else fechaInicial = fechas.find(f => f >= hoy) ?? fechas[fechas.length - 1] ?? null;

  const agendaHTML = `
    <section class="contenedor" id="agenda" aria-labelledby="t-agenda">
      <p class="eyebrow">Día a día</p>
      <h2 id="t-agenda">Agenda del campeonato</h2>
      ${fechas.length ? `
        <div class="agenda-dias" role="group" aria-label="Elegir día">
          ${fechas.map(f => `<button class="agenda-dia" type="button" data-fecha="${f}" aria-pressed="false">${diaCorto(f)}</button>`).join("")}
        </div>
        <div class="agenda-lista" id="agenda-cuerpo"></div>`
      : vacio("El calendario, muy pronto", "Cuando se publique el calendario, los partidos aparecerán aquí.")}
    </section>`;

  // --- Franja de selecciones ---
  const cintas = SELECCIONES.map(s => {
    const g = grupoAsturias(s);
    return `
    <a class="cinta-sel" href="${s.id}.html">
      <span class="cinta-sel__cat">${esc(s.categoria)}</span>
      <span class="cinta-sel__gen">${esc(s.genero)}</span>
      ${g ? `<span class="cinta-sel__grupo"><span>Grupo ${esc(g.letra)}</span></span>` : ""}
    </a>`;
  }).join("");

  main.append(el(`
    <div class="heroe">
      <div class="contenedor">
        <div class="heroe__texto anim-entrada">
          <h1 class="heroe__titular">
            <span class="heroe__titular__previa">Sigue a nuestras</span>
            <span class="heroe__titular__clave">Selecciones</span>
            <span class="heroe__titular__remate">Durante el ${esc(CONFIG.edicion)}</span>
          </h1>
          <p class="heroe__fechas"><span>${esc(CONFIG.fechas)}</span><span>${esc(CONFIG.lugar)}</span></p>
          <p>Toda la cobertura de las selecciones asturianas en el CESA: convocatorias, calendario, resultados y directos.</p>
          <div class="heroe__acciones">
            ${todos.some(t => emisionActiva(t.partido))
              ? `<a class="btn" href="directo.html">Ver directos</a>`
              : `<a class="btn" href="#agenda">Ver calendario</a>`}
            <a class="btn btn--fantasma" href="#selecciones">Las selecciones</a>
          </div>
        </div>
      </div>
    </div>

    ${directoHTML}
    ${proximaHTML}
    ${amistososPortada}

    <section class="seccion-selecciones" id="selecciones" aria-labelledby="t-sel">
      <div class="contenedor">
        <p class="eyebrow">Las seis selecciones</p>
        <h2 id="t-sel">Nuestros equipos</h2>
      </div>
      <div class="cintas-selecciones">${cintas}</div>
    </section>

    ${agendaHTML}

    <div class="banda-foto" style="--foto: url('${fotoCss(BANDA.foto)}')">
      <div class="contenedor"><p class="banda-foto__claim">${esc(BANDA.claim)}</p></div>
    </div>

    ${franjaPatrocinadores()}
  `));

  if (fechaInicial) renderAgendaDia(fechaInicial);

  // Al llegar desde otra página con index.html#selecciones, la sección aún no
  // existía cuando el navegador intentó saltar: se coloca ahora.
  if (location.hash === "#selecciones") {
    document.getElementById("selecciones")?.scrollIntoView({ block: "start" });
  }
}

/* --- Página de selección --------------------------------------------------- */

function renderSeleccion(id) {
  const sel = SELECCIONES.find(s => s.id === id);
  const main = $("main");
  if (!sel) {
    main.append(el(`<div class="contenedor">${vacio("Selección no encontrada", "Comprueba el enlace o vuelve a la portada.")}</div>`));
    return;
  }

  document.title = `${nombreSeleccion(sel)} — ${CONFIG.nombreSitio}`;

  const partidos = [...sel.partidos]
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));

  // Grupos del sorteo: el de Asturias destacado; el resto, discreto debajo.
  const nuestro = grupoAsturias(sel);

  // Sin calendario todavía: los rivales ya los dice el sorteo.
  const rivales = nuestro ? nuestro.equipos.filter(e => e !== ASTURIAS) : [];
  const listaRivales = rivales.length > 1
    ? `${rivales.slice(0, -1).join(", ")} y ${rivales[rivales.length - 1]}`
    : rivales.join("");
  const calendario = partidos.length
    ? partidos.map(p => tarjetaPartido(p, sel)).join("")
    : rivales.length
      ? vacio(`Contra ${listaRivales}`, "El orden de los partidos, las fechas y las horas, cuando se publique el calendario.")
      : vacio("El calendario, muy pronto", "Cuando se publique el calendario, los partidos aparecerán aquí.");
  // Próximo partido de esta selección, con cuenta atrás
  const sig = porJugar(sel.partidos.map(p => ({ partido: p, sel })))
    .find(t => !emisionActiva(t.partido));
  const amistososSel = amistososHTML(sel.id);
  const proximoSel = sig ? `
      <div class="proximo__caja proximo__caja--sel">
        <div class="proximo__cuenta" aria-hidden="true">${cuentaAtrasHTML(diasHasta(sig.partido.fecha))}</div>
        <div class="proximo__texto">
          <p class="eyebrow eyebrow--claro">Próximo partido · ${esc(textoFaltan(diasHasta(sig.partido.fecha)))}</p>
          <p class="proximo__fecha">Asturias – ${esc(sig.partido.rival)}</p>
          <p class="proximo__detalle">${fechaLarga(sig.partido.fecha)}${sig.partido.hora ? ` · ${esc(sig.partido.hora)}` : ""}</p>
        </div>
      </div>` : "";
  const otros = (sel.grupos ?? []).filter(g => g !== nuestro);
  const listaEquipos = (g, clase) => `
        <ol class="${clase}">
          ${g.equipos.map(e => e === ASTURIAS
            ? `<li class="${clase}__equipo ${clase}__equipo--asturias"><span>${esc(e)}</span></li>`
            : `<li class="${clase}__equipo"><span>${esc(e)}</span></li>`).join("")}
        </ol>`;
  const gruposHTML = nuestro ? `
    <section class="contenedor seccion-grupo" aria-labelledby="t-grupo">
      <p class="eyebrow">${esc(sel.competicion || "Sorteo")}</p>
      <h2 id="t-grupo">Nuestro grupo</h2>
      <div class="grupo-destacado grupo-destacado--${nuestro.equipos.length}">
        <div class="grupo-destacado__letra">
          <span class="grupo-destacado__etiqueta">Grupo</span>
          <span class="grupo-destacado__clave"><span>${esc(nuestro.letra)}</span></span>
        </div>
        <div class="grupo-destacado__cuerpo">
          <p class="grupo-destacado__rivales">${nuestro.equipos.length - 1} rivales en la fase de grupos</p>
          ${listaEquipos(nuestro, "grupo-equipos")}
        </div>
      </div>
      ${otros.length ? `
        <h3 class="grupos-resto__titulo">Resto de grupos · ${esc(nombreSeleccion(sel))}</h3>
        <div class="grupos-resto">
          ${otros.map(g => `
            <div class="grupo-mini">
              <p class="grupo-mini__letra">Grupo ${esc(g.letra)}</p>
              ${listaEquipos(g, "grupo-mini-equipos")}
            </div>`).join("")}
        </div>` : ""}
    </section>` : "";

  // Convocatoria: siempre 16 huecos. Los cubiertos, con ficha; el resto, en espera.
  // Dorsal y posición son opcionales: sin ellos la ficha sale con nombre y club,
  // en el orden de datos.js (el de la convocatoria oficial).
  const PLAZAS = 16;
  const convocados = [...sel.plantilla].sort((a, b) => (a.dorsal ?? 99) - (b.dorsal ?? 99));
  const huecos = Math.max(0, PLAZAS - convocados.length);

  const plantilla = convocados.map(j => `
      <article class="ficha${j.foto ? "" : " ficha--sin-foto"}">
        <div class="ficha__foto">
          ${j.foto ? `<img src="${esc(j.foto)}" alt="${esc(j.nombre)}${j.dorsal != null ? `, dorsal ${j.dorsal}` : ""}" loading="lazy">` : ""}
          ${j.dorsal != null ? `<span class="ficha__dorsal"><span>${j.dorsal}</span></span>` : ""}
        </div>
        <div class="ficha__datos">
          <div class="ficha__nombre">${esc(j.nombre)}</div>
          ${j.posicion ? `<div class="ficha__pos">${esc(j.posicion)}</div>` : ""}
          ${j.club ? `<div class="ficha__club">${esc(j.club)}</div>` : ""}
        </div>
      </article>`).join("")
    + Array.from({ length: huecos }, () => `
      <article class="ficha ficha--vacia" aria-label="Plaza pendiente de convocatoria">
        <div class="ficha__foto"></div>
        <div class="ficha__datos">
          <div class="ficha__nombre">Por convocar</div>
        </div>
      </article>`).join("");

  // Cuerpo técnico. Con el staff ya cargado en datos.js se muestra tal cual, en
  // su orden (el oficial de la federación). Mientras esté vacío, tres cargos
  // fijos en espera (Seleccionador/a, Entrenador/a, Delegado/a).
  const norm = s => String(s ?? "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const cargoDe = m => {
    const r = norm(m.rol);
    if (r.startsWith("seleccionador")) return "seleccionador";
    if (r.startsWith("delegad")) return "delegado";
    if (r.startsWith("entrenador") && !r.includes("segund")) return "entrenador";
    return null;
  };
  const CARGOS = [
    { clave: "seleccionador", etiqueta: "Seleccionador/a" },
    { clave: "entrenador",    etiqueta: "Entrenador/a" },
    { clave: "delegado",      etiqueta: "Delegado/a" }
  ];
  const asignados = new Set();
  const tarjetaStaff = m => `
      <div class="staff-item">
        ${m.foto
          ? `<img class="staff-item__foto" src="${esc(m.foto)}" alt="" loading="lazy">`
          : `<div class="staff-item__foto staff-item__foto--sin" aria-hidden="true"></div>`}
        <div class="staff-item__texto">
          <div class="staff-item__rol">${esc(m.rol)}</div>
          <div class="staff-item__nombre">${esc(m.nombre)}</div>
        </div>
      </div>`;

  const fijos = CARGOS.map(c => {
    const m = sel.staff.find(x => cargoDe(x) === c.clave && !asignados.has(x));
    if (m) { asignados.add(m); return tarjetaStaff(m); }
    return `
      <div class="staff-item staff-item--vacio">
        <div class="staff-item__foto staff-item__foto--hueco" aria-hidden="true"></div>
        <div class="staff-item__texto">
          <div class="staff-item__rol">${c.etiqueta}</div>
          <div class="staff-item__nombre">Por confirmar</div>
        </div>
      </div>`;
  }).join("");

  const staff = sel.staff.length ? sel.staff.map(tarjetaStaff).join("") : fijos;

  main.append(el(`
    <div class="seleccion-hero${sel.portada ? " seleccion-hero--foto" : ""}"${
      sel.portada ? ` style="--foto: url('${fotoCss(sel.portada)}')"` : ""}>
      <div class="contenedor anim-entrada">
        <img class="seleccion-hero__escudo"
             src="${sel.escudo ? esc(sel.escudo) : "img/marca/simbolo-amarillo.png"}" alt="">
        <div class="seleccion-hero__texto">
          <h1>${esc(sel.categoria)} <span class="genero">${esc(sel.genero)}</span></h1>
          ${convocados.length
            ? `<p class="seleccion-hero__dato">${convocados.length} convocad${sel.genero === "Femenina" ? "a" : "o"}${convocados.length === 1 ? "" : "s"}</p>`
            : ""}
          ${nuestro
            ? `<p class="seleccion-hero__competicion"><span>${esc(sel.competicion || "")}${sel.competicion ? " · " : ""}Grupo ${esc(nuestro.letra)}</span></p>`
            : ""}
        </div>
      </div>
    </div>

    ${gruposHTML}

    <section class="contenedor" aria-labelledby="t-cal">
      <p class="eyebrow">Calendario y directos</p>
      <h2 id="t-cal">Partidos</h2>
      ${proximoSel}
      <div style="display:grid;gap:var(--sp-3)">${calendario}</div>
      ${amistososSel ? `
      <div class="amistosos--sel">
        <p class="eyebrow">Antes del campeonato</p>
        <h3>Amistosos de preparación</h3>
        ${amistososSel}
      </div>` : ""}
    </section>

    <section class="contenedor" aria-labelledby="t-conv">
      <p class="eyebrow">La convocatoria</p>
      <h2 id="t-conv">${sel.genero === "Femenina" ? "Jugadoras" : "Jugadores"}</h2>
      <div class="plantilla-grid">${plantilla}</div>
    </section>

    <section class="contenedor" aria-labelledby="t-staff">
      <p class="eyebrow">Banquillo</p>
      <h2 id="t-staff">Cuerpo técnico</h2>
      <div class="staff-lista">${staff}</div>
    </section>

    ${franjaPatrocinadores()}
  `));
}

/* --- Sala del directo -------------------------------------------------------
   Página propia (directo.html): reproductor grande + banners del patrocinador
   principal arriba y abajo. Si hay varios partidos en emisión, chips para
   cambiar. Sin emisión, muestra los partidos del día.
---------------------------------------------------------------------------- */

/** Barra premium pegada bajo el vídeo: el espacio de más valor de la sala.
    Con patrocinador real muestra su logo; si no, el hueco en venta. */
function barraOfrecidoPor() {
  const p = CONFIG.patrocinadorPrincipal;
  const marca = p.activo
    ? `<a class="ofrecido__marca${patroConMarca() ? "" : " patro-chip"}" href="${esc(p.url)}" rel="sponsored noopener" target="_blank">
         <img src="${esc(patroConMarca() ? p.logoClaro : p.logo)}" alt="${esc(p.nombre)}">
       </a>`
    : `<span class="ofrecido__hueco">Tu logo aquí</span>`;
  return `
    <div class="ofrecido${patroConMarca() ? " ofrecido--marca" : ""}">
      <span class="ofrecido__etiqueta">Partido ofrecido por</span>
      ${marca}
    </div>`;
}

function bannerPatrocinador() {
  const p = CONFIG.patrocinadorPrincipal;
  if (patroConMarca() && !p.banner) return tarjetaMarca({ etiqueta: "Directo ofrecido por", compacta: true });
  if (p.activo) {
    const creatividad = p.banner || p.logo;
    return `
    <a class="banner-patro" href="${esc(p.url)}" rel="sponsored noopener" target="_blank">
      <img src="${esc(creatividad)}" alt="${esc(p.nombre)}">
    </a>`;
  }
  return `
    <div class="banner-patro banner-patro--hueco">
      <strong>Tu marca aquí</strong>
      <span>Banner del patrocinador principal durante cada directo</span>
    </div>`;
}

let SALA_ACTIVOS = [];
let salaIds = null;

/** Cabecera del partido que se está viendo. La usan la sala real y la demo,
    para que las dos se vean exactamente igual. */
function cruceSala({ rival, categoria, genero, fase, sede, enJuego = false }) {
  const meta = [`${categoria} ${genero}`, fase, sede].filter(Boolean).join(" · ");
  return `
    <span class="directo-badge"><span><span class="punto" aria-hidden="true"></span>${
      enJuego ? "En juego" : "En directo"}</span></span>
    <h2 class="sala-cruce__titulo">Asturias <span>vs</span> ${esc(rival)}</h2>
    <p class="sala-cruce__meta">${esc(meta)}</p>`;
}

/** Cambia el partido que se ve, sin recargar. Solo se sustituyen el vídeo y
    la cabecera: los banners del patrocinador no se tocan.
    Reescribir #sala-video destruye el iframe anterior, así que nunca puede
    haber dos vídeos sonando a la vez, y vuelve a salir la fachada. */
function pintarPartidoSala(id) {
  const t = SALA_ACTIVOS.find(x => x.partido.id === id) || SALA_ACTIVOS[0];
  const video = document.querySelector("#sala-video");
  if (!video || !t) return;

  video.innerHTML = reproductor(t.partido, { conPatro: false });

  const cabecera = document.querySelector("#sala-cabecera");
  const sede = sedeDe(t.partido.sede);
  if (cabecera) {
    cabecera.innerHTML = cruceSala({
      rival: t.partido.rival,
      categoria: t.sel.categoria,
      genero: t.sel.genero,
      fase: t.partido.fase,
      sede: sede ? `${sede.nombre}, ${sede.municipio}` : "",
      enJuego: t.partido.estado !== "directo"
    });
  }
  document.querySelectorAll(".sala-chip").forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.id === t.partido.id)));
}

document.addEventListener("click", e => {
  const b = e.target.closest(".sala-chip");
  if (b) pintarPartidoSala(b.dataset.id);
});

function renderSalaDirecto() {
  /* --- MODO DEMO ---------------------------------------------------------
     Simulación para enseñar la sala a responsables y patrocinadores.

     DEMO_POR_DEFECTO: mientras la web esté en preparación, la sala muestra
     la simulación sin necesidad de parámetro. ⚠️ PONER EN false ANTES DEL
     CAMPEONATO, o los visitantes verán un partido de ejemplo como si fuera
     un directo real.
       · ?real  → fuerza la sala de verdad (estado vacío) sin tocar el código
       · ?demo  → fuerza la simulación aunque DEMO_POR_DEFECTO sea false

     Un partido realmente en emisión SIEMPRE manda sobre la simulación.
     Cambiar los valores de DEMO para ajustar el partido de ejemplo. */
  const DEMO_POR_DEFECTO = false;
  const parametros = new URLSearchParams(location.search);
  const MODO_DEMO = parametros.has("demo") ||
                    (DEMO_POR_DEFECTO && !parametros.has("real"));
  const DEMO = {
    youtubeId: "RyMJQqWtAjs",       // vídeo real del año pasado, de ejemplo
    rival: "Selección de Madrid",
    categoria: "Juvenil",
    genero: "Masculina",
    fase: "Fase de grupos — Jornada 2"
  };

  const main = $("main");
  const todos = todosLosPartidos();
  SALA_ACTIVOS = todos
    .filter(t => emisionActiva(t.partido))
    .sort((a, b) => (b.partido.estado === "directo") - (a.partido.estado === "directo"));

  document.title = `En directo — ${CONFIG.nombreSitio}`;

  const hoy = hoyISO();
  const restoHoy = todos
    .filter(t => t.partido.fecha === hoy && !emisionActiva(t.partido))
    .sort((a, b) => a.partido.hora.localeCompare(b.partido.hora));

  // Con un solo partido no hay nada que elegir: no se pintan chips.
  const chips = SALA_ACTIVOS.length > 1 ? `
    <div class="agenda-dias sala-chips" role="group" aria-label="Elegir el partido que quieres ver">
      ${SALA_ACTIVOS.map(t => `
        <button class="agenda-dia sala-chip" type="button" data-id="${esc(t.partido.id)}" aria-pressed="false">
          <span class="sala-chip__sel">${esc(t.sel.categoria)} ${t.sel.genero === "Masculina" ? "M" : "F"}</span>
          <span class="sala-chip__rival">Asturias – ${esc(t.partido.rival)}</span>
        </button>`).join("")}
    </div>` : "";

  // La demo sustituye al estado vacío: banner, vídeo, barra premium, banner
  const salaDemo = () => {
    const partido = { id: "demo", rival: DEMO.rival, youtubeId: DEMO.youtubeId, estado: "directo" };
    return `
      <p class="sala-nota">Simulación — partido de ejemplo</p>
      <div class="sala-cruce">${cruceSala({
        rival: DEMO.rival, categoria: DEMO.categoria, genero: DEMO.genero, fase: DEMO.fase })}</div>
      ${bannerPatrocinador()}
      <div class="sala-emision">
        ${reproductor(partido, { conPatro: false })}
        ${barraOfrecidoPor()}
      </div>
      ${bannerPatrocinador()}`;
  };

  // Emisión real: los banners y la barra premium son fijos y envuelven siempre
  // al reproductor; solo cambian por dentro #sala-cabecera y #sala-video.
  const cuerpo = SALA_ACTIVOS.length ? `
      <div class="sala-cruce" id="sala-cabecera"></div>
      ${chips}
      ${bannerPatrocinador()}
      <div class="sala-emision">
        <div id="sala-video"></div>
        ${barraOfrecidoPor()}
      </div>
      ${bannerPatrocinador()}`
    : MODO_DEMO ? salaDemo()
    : vacio("Ahora mismo no hay ningún partido en emisión",
            "En cuanto empiece uno, aparecerá aquí sin recargar la página.");

  main.append(el(`
    <div class="seleccion-hero">
      <div class="contenedor anim-entrada">
        <h1>${SALA_ACTIVOS.length || MODO_DEMO ? `<span class="genero">En directo</span>` : "Directos"}</h1>
      </div>
    </div>
    <section class="contenedor sala">${cuerpo}</section>
    ${restoHoy.length ? `
    <section class="contenedor" aria-labelledby="t-mas">
      <p class="eyebrow">Hoy también</p>
      <h2 id="t-mas">Más partidos del día</h2>
      <div class="agenda-lista">${restoHoy.map(filaAgenda).join("")}</div>
    </section>` : ""}
    ${franjaPatrocinadores()}
  `));

  if (SALA_ACTIVOS.length) pintarPartidoSala(SALA_ACTIVOS[0].partido.id);
  salaIds = SALA_ACTIVOS.map(t => t.partido.id).join(",");
}

/* --- Franja de patrocinadores (portada y selecciones) ---------------------- */

/* Celda de patrocinador habitual: con logo → enlace a su web; vacía → reservada */
function huecoPatrocinador(p) {
  if (p && p.logo) {
    // Logo con fondo incrustado: la tarjeta se tiñe de ese color y el logo
    // llega a los bordes, para que no se lea como un recorte sobre blanco.
    // Logo casi cuadrado (alto: true): aprovecha el alto de la tarjeta para
    // no quedar diminuto junto a los logos apaisados.
    const propio = p.fondo
      ? ` class="patro-logo--propio" style="--fondo: ${rutaCss(p.fondo)}"`
      : p.alto ? ` class="patro-logo--alto"` : "";
    // Sin url todavía: misma tarjeta, pero sin enlace
    const enlace = p.url ? ` href="${esc(p.url)}" rel="sponsored noopener" target="_blank" aria-label="${esc(p.nombre)}"` : "";
    return `
    <a${propio}${enlace}>
      <img src="${esc(p.logo)}" alt="${esc(p.nombre)}" loading="lazy">
    </a>`;
  }
  return `<div class="patro-hueco" aria-hidden="true"></div>`;
}

function franjaPatrocinadores() {
  const nPatro = Math.max(6, PATROCINADORES.length);
  const celdas = Array.from({ length: nPatro }, (_, i) => huecoPatrocinador(PATROCINADORES[i])).join("");
  return `
    <section class="contenedor" aria-labelledby="t-patro">
      <p class="eyebrow">Nos apoyan</p>
      <h2 id="t-patro">Patrocinadores</h2>
      <div class="patro-grid patro-grid--seis" style="--n:${nPatro > 7 ? Math.ceil(nPatro / 2) : nPatro}">${celdas}</div>
    </section>`;
}

/* --- Página de patrocinadores ---------------------------------------------- */

function renderPatrocinadores() {
  const main = $("main");
  const p = CONFIG.patrocinadorPrincipal;

  const principal = p.activo
    ? patroConMarca() ? tarjetaMarca({ etiqueta: `Patrocinador principal · ${CONFIG.edicion}` })
    : `<a class="principal-patro" href="${esc(p.url)}" rel="sponsored noopener" target="_blank">
         <img src="${esc(p.logo)}" alt="${esc(p.nombre)}">
         <span>Patrocinador principal de la cobertura de las selecciones asturianas en el ${esc(CONFIG.edicion)}</span>
       </a>`
    : `<div class="patro-placeholder">
         <strong>Patrocinador principal — espacio disponible</strong>
         <span>Presencia en la cabecera de todas las páginas, junto al reproductor de cada
         directo y en el cierre de cada página. La máxima visibilidad de la cobertura.</span>
         ${contactoPatrocinioHTML()}
       </div>`;

  // Los patrocinadores habituales de la federación (mínimo 6 huecos)
  const nPatro = Math.max(6, PATROCINADORES.length);
  const celdas = Array.from({ length: nPatro }, (_, i) => huecoPatrocinador(PATROCINADORES[i])).join("");
  const resto = `
    <h2>Patrocinadores de la federación</h2>
    <div class="patro-grid patro-grid--seis" style="--n:${nPatro > 7 ? Math.ceil(nPatro / 2) : nPatro}">${celdas}</div>`;

  main.append(el(`
    <div class="seleccion-hero">
      <div class="contenedor anim-entrada">
        <h1>Patrocinadores</h1>
      </div>
    </div>
    <section class="contenedor">
      <p class="eyebrow">Principal</p>
      ${principal}
    </section>
    <section class="contenedor">
      ${resto}
    </section>
  `));
}

/* --- Actualización automática ----------------------------------------------
   Mientras hay partidos que vigilar se comprueba cada 60 s (solo con la
   pestaña visible) si datos.js cambió en el servidor. Si cambió y no hay
   ningún directo reproduciéndose, la página se recarga sola; si hay un
   reproductor abierto, no se corta la emisión: aparece un aviso para
   actualizar cuando el espectador quiera.

   Fuera de campeonato no se sondea: el temporizador pasa a mirar el reloj
   cada 5 min, solo para detectar cuándo entra el siguiente partido.
---------------------------------------------------------------------------- */

let ultimaVersionDatos = null;

async function comprobarNovedades() {
  try {
    const r = await fetch("js/datos.js?t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) return;
    const txt = await r.text();
    if (ultimaVersionDatos === null) { ultimaVersionDatos = txt; return; }
    if (txt === ultimaVersionDatos) return;
    ultimaVersionDatos = txt;
    if (document.querySelector(".reproductor iframe")) {
      mostrarAvisoNovedades();
    } else {
      location.reload();
    }
  } catch { /* sin red o vista local: se reintenta en el siguiente ciclo */ }
}

function mostrarAvisoNovedades() {
  if (document.querySelector(".aviso-novedades")) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "aviso-novedades";
  b.textContent = "Hay novedades — toca para actualizar";
  b.addEventListener("click", () => location.reload());
  document.body.append(b);
}

const MS_VIGILANDO = 60000;      // con partidos en juego: sondeo cada minuto
const MS_EN_ESPERA = 5 * 60000;  // sin nada que vigilar: solo se mira el reloj

let temporizadorSondeo = null;
let vigilando = null;

/** Ajusta el ritmo al estado del campeonato. Solo toca el temporizador
    cuando el estado cambia, así nunca se acumulan dos a la vez. */
function ajustarSondeo() {
  if (MODO_ESTATICO) return;
  const toca = hayAlgoQueVigilar();
  if (toca === vigilando) return;
  vigilando = toca;
  clearInterval(temporizadorSondeo);
  temporizadorSondeo = toca
    ? setInterval(cicloVigilando, MS_VIGILANDO)
    : setInterval(cicloEnEspera, MS_EN_ESPERA);
}

function cicloVigilando() {
  if (document.hidden) return;
  comprobarNovedades();
  ajustarSondeo();
}

function cicloEnEspera() {
  if (document.hidden) return;
  ajustarSondeo();
}

/* Congelado absoluto: con ?static no se registra el listener ni se hace la
   petición de arranque, así la página no toca la red tras pintarse. */
if (!MODO_ESTATICO) {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    comprobarNovedades();
    ajustarSondeo();
  });
  comprobarNovedades();
  ajustarSondeo();
}

/* La sala del directo vigila el reloj: si un partido entra o sale de emisión,
   se refresca sola — salvo que haya un reproductor abierto (entonces, aviso). */
if (!MODO_ESTATICO) setInterval(() => {
  if (document.body.dataset.pagina !== "directo" || document.hidden) return;
  const ids = SELECCIONES.flatMap(s => s.partidos).filter(p => emisionActiva(p)).map(p => p.id).join(",");
  if (salaIds !== null && ids !== salaIds) {
    salaIds = ids;
    if (document.querySelector(".reproductor iframe")) mostrarAvisoNovedades();
    else location.reload();
  }
}, 60000);

/* Los chips "En juego" dependen del reloj: se refrescan solos cada minuto
   re-renderizando la agenda visible (sin tocar reproductores). */
if (!MODO_ESTATICO) setInterval(() => {
  const activo = document.querySelector('.agenda-dia[aria-pressed="true"]');
  if (activo && !document.hidden) renderAgendaDia(activo.dataset.fecha);
}, 60000);

/* --- Arranque --------------------------------------------------------------- */

renderCabecera();

/* --- Página de error (404.html) -------------------------------------------- */
function renderError() {
  // Quien llegue con un enlace de la antigua vista previa va a la misma página en su sitio real
  const vieja = location.pathname.match(/^\/vista-previa-[^/]+\/(.*)$/);
  if (vieja) { location.replace("/" + vieja[1] + location.search + location.hash); return; }
  $("main").append(el(`
    <div class="seleccion-hero">
      <div class="contenedor anim-entrada"><h1>Página no encontrada</h1></div>
    </div>
    <section class="contenedor">
      ${vacio("Esta dirección no existe", "Puede que el enlace esté mal escrito o que la página haya cambiado de sitio.")}
      <p style="text-align:center;margin-top:var(--sp-3)"><a class="btn btn--azul" href="index.html">Ir a la portada</a></p>
    </section>`));
}

const pagina = document.body.dataset.pagina;
if (pagina === "portada") renderPortada();
else if (pagina === "seleccion") renderSeleccion(document.body.dataset.seleccion);
else if (pagina === "directo") renderSalaDirecto();
else if (pagina === "patrocinadores") renderPatrocinadores();
else if (pagina === "error") renderError();
else if (pagina === "tienda") {
  // La tienda vive en su propio módulo: solo se descarga en tienda.html
  const { renderTienda } = await import("./tienda.js");
  renderTienda($("main"));
}

renderPie();
