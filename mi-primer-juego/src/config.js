// =====================================================================
//  config.js: TODOS los valores que podrías querer cambiar están aquí.
//  Cambia un número y recarga la página; no hace falta tocar nada más.
// =====================================================================

// ---- Pantalla -------------------------------------------------------
export const PANTALLA = {
  ancho: 800,          // tamaño base del juego (16:9). Cámbialo aquí si hace falta.
  alto: 450,
  zoomCamara: 1.1,     // 1 = normal; más alto = bosque más íntimo (no bajar de 1)
};

// ---- Calidad de imagen ----------------------------------------------
// El juego siempre piensa en 800x450 (posiciones, física, todo). La calidad solo
// decide con cuántos píxeles reales se dibuja: 2 = nítido (computadora),
// 1 = normal (celular o equipo modesto, gasta menos batería y memoria).
// Para probar: añade ?calidad=alta o ?calidad=normal al final de la dirección.
function elegirResolucion() {
  const nivel = { alta: 2, normal: 1 };
  try {
    const pedido = new URLSearchParams(window.location.search).get('calidad');
    if (pedido && nivel[pedido]) return nivel[pedido];
    const tactil = navigator.maxTouchPoints > 0 && window.matchMedia('(pointer: coarse)').matches;
    const modesto = (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
    if (tactil || modesto) return 1;
  } catch (e) { /* sin navegador: calidad normal */ }
  return 2;
}
export const RES = elegirResolucion();

// ---- Mundo ----------------------------------------------------------
export const MUNDO = {
  ancho: 4800,         // 6 pantallas de ancho: 3 de bosque claro y 3 de bosque oscuro
  alto: 720,
  zonaOscuraDesde: 2400,   // dónde empieza el bosque oscuro
};

// ---- Movimiento de Sylva -------------------------------------------
export const FISICA = {
  gravedad: 1100,
  velocidad: 230,          // velocidad al caminar (px/s)
  aceleracion: 1800,
  friccion: 2200,
  saltoBase: -430,         // alcanza ~84 px de altura
  saltoBotas: -620,        // con las botas alcanza ~175 px
  cortarSalto: 1,          // 1 = el salto siempre es completo; 0.5 = si sueltas el botón en el aire, el salto se acorta
  tiempoCoyote: 110,       // ms para poder saltar justo después de salir de un borde
  tiempoBufferSalto: 110,  // ms que se recuerda un salto presionado un poco antes
  caidaMaxima: 900,
};

// ---- Cámara ---------------------------------------------------------
export const CAMARA = {
  suavizado: 0.08,         // 0 a 1: más bajo = cámara más lenta y tranquila
  adelanto: 70,            // cuánto mira hacia donde camina (px)
  suavizadoAdelanto: 0.04,
  zoomRecuerdo: 1.28,      // zoom al recoger un recuerdo
  velocidadZoom: 0.05,
};

// ---- Paleta núcleo (la identidad de Sylva) --------------------------
// Cada color significa algo y se usa SIEMPRE para eso:
//   dorado = calidez y recuerdo feliz   violeta = tristeza y despedida
//   verde  = vida del bosque            aqua   = la voz de Sylva (interfaz)
//   noche  = olvido y silencio          crema  = texto
// Nada de negro ni blanco puros: las sombras llevan violeta-azul y las luces, dorado.
export const NUCLEO = {
  verde: '#3fa97a',
  dorado: '#ffe49a',
  doradoProfundo: '#f6c85f',
  violeta: '#6a5fc0',
  violetaClaro: '#9a8cf0',
  noche: '#070a1f',
  aqua: '#bfe9e0',
  crema: '#f4f1e6',
  panel: '#0b1620',        // fondo de cajas de texto y botones
};
// El mismo color como número (0xRRGGBB), para formas y filtros de Phaser
export const NUM = Object.fromEntries(
  Object.entries(NUCLEO).map(([k, v]) => [k, parseInt(v.slice(1), 16)])
);

// ---- Luz y oscuridad ------------------------------------------------
export const LUZ = {
  radioSinFarol: 110,      // visibilidad en la oscuridad sin el farol (px)
  radioConFarol: 240,      // visibilidad con el farol
  opacidadMaxima: 0.94,    // qué tan oscura es la oscuridad (1 = negro total)
  suavizado: 0.06,
  mezclaBorde: 160,        // ancho de la transición entre zonas (px)
  colorOscuridad: 0x05040f,
  colorSereno: 0x6a5fc0,   // tinte azul violeta de las zonas serenas (= NUCLEO.violeta)
  opacidadSereno: 0.2,
};

// ---- Recuerdos ------------------------------------------------------
export const RECUERDOS = {
  radioInteraccion: 72,    // qué tan cerca hay que estar para recoger
};

// ---- Diálogos -------------------------------------------------------
export const DIALOGO = {
  msPorLetra: 24,
  fuente: 'Georgia, "Times New Roman", serif',
  tamano: 21,
};

// ---- Burbujas de pensamiento ----------------------------------------
export const BURBUJAS = {
  primera: 2500,       // ms caminando antes de la primera burbuja
  minimo: 7000,        // tiempo entre burbujas (ms de caminata)
  maximo: 11000,
  duracion: 4200,      // cuánto se queda cada burbuja (ms)
};

// ---- Audio ----------------------------------------------------------
// Pon los archivos mp3 en assets/audio/ con estos nombres exactos
// (en GitHub Pages las mayúsculas importan). Si un archivo no existe,
// el juego simplemente funciona sin esa pista.
export const AUDIO = {
  carpeta: 'assets/audio/',
  archivos: {
    mus_claro: 'another-august.mp3',
    mus_oscuro: 'sirens-in-darkness.mp3',
    mus_final: 'first-light-particles.mp3',
    amb_bosque: 'forest-ambience.mp3',
  },
  volumen: { mus_claro: 0.55, mus_oscuro: 0.55, mus_final: 0.6, amb_bosque: 0.25 },
  efectos: 0.9,            // volumen general de los sonidos generados por código
  creditos: [
    'Another August y Sirens in Darkness: cynicmusic (CC0)',
    'First Light Particles: Yoiyami (CC0)',
    'Forest Ambience: TinyWorlds (CC0)',
  ],
};

// ---- Melodía de la caja musical (La menor, lenta) ------------------
// Cada pieza toca un fragmento; al juntar las tres suena completa.
export const CAJA_MUSICAL = {
  //        Mi5     Do5     Si4     La4     Sol#4   La4     Si4     Do5     Mi5
  notas: [659.25, 523.25, 493.88, 440.0, 415.3, 440.0, 493.88, 523.25, 659.25],
  fragmentos: [[0, 3], [3, 6], [6, 9]],
  separacion: 0.62,        // segundos entre notas
  separacionFinal: 0.8,
};

// ---- Colores --------------------------------------------------------
export const PALETA = {
  claro: {
    // Colores más cálidos y vivos. Lo lejano es claro y neblinoso; lo cercano, más oscuro y saturado.
    cielo: [[0, '#4fb3c8'], [0.45, '#8fd9b8'], [0.8, '#d9f0a8'], [1, '#ffe49a']],
    lejos: { copaArriba: '#a6e3c8', copaAbajo: '#7fcfb0', tronco: '#6fbfa8', niebla: '#f0f8d2' },
    medio: { copaArriba: '#5fc98a', copaAbajo: '#3fa97a', tronco: '#3a8f78', niebla: '#c8eeb4' },
    cerca: { copaArriba: '#2f9a5e', copaAbajo: '#1d7550', tronco: '#17604a', niebla: '#8fd79c' },
    suelo: { brillo: '#d6ff9e', cesped: '#6fcf6a', tierra: '#6b5a3e', profundo: '#2f3a2c', chispa: '#fff2b0' },
    rama: { madera: '#8a6540', musgo: '#8be07a' },
  },
  oscuro: {
    cielo: [[0, '#070a1f'], [0.55, '#171447'], [1, '#3a2b6e']],
    lejos: { copaArriba: '#33337a', copaAbajo: '#2a2a68', tronco: '#26265c', niebla: '#6a62b8' },
    medio: { copaArriba: '#242258', copaAbajo: '#1a1948', tronco: '#171642', niebla: '#4a42a0' },
    cerca: { copaArriba: '#12113a', copaAbajo: '#0b0b2a', tronco: '#09091f', niebla: '#2e2a78' },
    suelo: { brillo: '#8d86e0', cesped: '#5b53b0', tierra: '#272357', profundo: '#0a0a26', chispa: '#b8b0ff' },
    rama: { madera: '#2e2748', musgo: '#7c74d0' },
  },
  // ---- Zonas y momentos nuevos (se usan en las próximas fases) ----
  // Viñetas de recuerdo: "foto vieja". Tinte dorado si el recuerdo es feliz, violeta si es triste.
  recuerdo: { luz: '#e8d2a6', medio: '#8a6a4a', sombra: '#3b2a1f', marco: '#f4f1e6' },
  // Las raíces (Acto II): agua y profundidad
  raices: { profundo: '#0f3d4a', medio: '#1f7a80', brillo: '#7fe0d0' },
  // La copa (Acto III): amanecer
  amanecer: { cielo: [[0, '#2a2f6b'], [0.55, '#ff9e7a'], [1, '#ffd9a0']] },
};

// ---- Efectos visuales -----------------------------------------------
// Los filtros (brillos) usan WebGL y cuestan más en celulares: solo se activan en calidad alta.
// Las partículas son baratas y se dejan siempre, pero con menos cantidad en calidad normal.
export const EFECTOS = {
  filtros: RES >= 2,
  particulas: RES >= 2 ? 1 : 0.5,       // multiplica la cantidad de partículas
  brilloRecuerdo: 5,                    // fuerza del contorno luminoso de los recuerdos
};

// ---- Créditos (se ven en el menú) -----------------------------------
export const CREDITOS = {
  juego: 'Sylva · ISWD823',
  autoria: 'Andreina, Estudiante de Desarrollo de Juegos',
  herramientas: 'Hecho con Phaser 4.2.1',
};

// ---- Sylva (pixel art dibujado por código) -------------------------
export const SYLVA = {
  escalaPixel: 2,          // cada "pixel" del dibujo mide 2x2 pantallas px
  cuerpo: { ancho: 18, alto: 40, desplazamientoX: 7, desplazamientoY: 8 },
};

// ---- Depuración -----------------------------------------------------
export const DEBUG = false;  // true muestra las cajas de colisión
