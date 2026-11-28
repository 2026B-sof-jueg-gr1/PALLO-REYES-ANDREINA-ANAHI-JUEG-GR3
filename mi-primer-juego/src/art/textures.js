// =====================================================================
//  textures.js: todo el arte del juego se dibuja aquí, por código
//  (Canvas 2D), sin descargar imágenes. Así no hay licencias, pesa casi
//  nada y los colores salen de config.js (PALETA).
//
//  Más adelante se puede cambiar cualquier textura por una imagen real:
//  basta cargar la imagen en Boot con la misma clave.
// =====================================================================

import { PALETA, PANTALLA, RES } from '../config.js';

// ---------- utilidades ----------

// Dibuja a RES veces el tamaño lógico (más nitidez). El código de dibujo
// sigue usando las medidas normales: el lienzo ya viene escalado.
// res = 1 para texturas suaves (niebla, brillos) que no ganan nada con más píxeles.
function lienzo(w, h, res = RES) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * res);
  c.height = Math.round(h * res);
  const ctx = c.getContext('2d');
  ctx.scale(res, res);
  c.getContext = () => ctx;
  c._lw = w;
  c._lh = h;
  c._res = res;
  return c;
}

// Generador de números aleatorios con semilla (siempre dibuja lo mismo)
function aleatorio(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// Mezcla un color hex con blanco (k > 0) o con negro (k < 0)
function mezclar(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const t = k < 0 ? 0 : 255;
  const f = Math.abs(k);
  const ch = (v) => Math.round(v + (t - v) * f);
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

function registrar(scene, clave, c) {
  if (scene.textures.exists(clave)) scene.textures.remove(clave);
  const tex = scene.textures.addCanvas(clave, c);
  // La textura mide c.width px pero en el juego "mide" su tamaño lógico:
  // así todo (posiciones, colisiones, escalas) sigue igual con cualquier calidad.
  if (c._res !== 1) {
    tex.source[0].resolution = c._res;
    for (const f of Object.values(tex.frames)) {
      f.data.sourceSize.w = c._lw;   // realWidth/realHeight salen de aquí
      f.data.sourceSize.h = c._lh;
    }
  }
}

function rectRedondeado(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function brillo(ctx, x, y, r, color, alfa) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alfa));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- cielo ----------

function dibujarCielo(scene, clave, paleta, conRayos) {
  const { ancho, alto } = PANTALLA;
  const c = lienzo(ancho, alto);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, alto);
  paleta.cielo.forEach(([p, col]) => g.addColorStop(p, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ancho, alto);

  const r = aleatorio(conRayos ? 11 : 12);
  ctx.globalCompositeOperation = 'lighter';
  if (conRayos) {
    // resplandor del sol arriba a la derecha
    brillo(ctx, ancho * 0.72, -20, 460, '#ffe9a0', 0.45);
    // rayos de luz que bajan en diagonal entre las hojas
    for (let i = 0; i < 5; i++) {
      const x = 80 + i * 170 + r() * 40;
      const gr = ctx.createLinearGradient(x, 0, x - 200, alto);
      gr.addColorStop(0, 'rgba(255,236,160,0.36)');
      gr.addColorStop(1, 'rgba(255,243,190,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 70 + r() * 40, 0);
      ctx.lineTo(x - 170, alto);
      ctx.lineTo(x - 310, alto);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // estrellitas apagadas
    for (let i = 0; i < 70; i++) {
      const x = r() * ancho;
      const y = r() * alto * 0.6;
      ctx.fillStyle = `rgba(200,200,255,${0.15 + r() * 0.35})`;
      ctx.beginPath();
      ctx.arc(x, y, 0.5 + r() * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  registrar(scene, clave, c);
}

// ---------- capas de árboles (parallax) ----------

function dibujarCapa(scene, clave, ancho, alto, o) {
  const c = lienzo(ancho, alto);
  const ctx = c.getContext('2d');
  const r = aleatorio(o.semilla);
  const paso = ancho / o.cantidad;

  // Primero se decide cómo es cada árbol, para dibujarlo igual en las copias
  // de los lados (así la capa se repite sin cortes).
  const arboles = [];
  for (let i = 0; i < o.cantidad; i++) {
    const blobs = [];
    for (let j = 0; j < 7; j++) {
      blobs.push({ dx: (r() - 0.5) * 1.5, dy: (r() - 0.35) * 1.0, r: 0.5 + r() * 0.35 });
    }
    arboles.push({
      x: i * paso + paso * (0.15 + 0.7 * r()),
      alto: o.altoMin + (o.altoMax - o.altoMin) * r(),
      ancho: o.tronco * (0.7 + 0.6 * r()),
      copa: o.copa * (0.8 + 0.5 * r()),
      blobs,
    });
  }

  for (const a of arboles) {
    for (const dx of [-ancho, 0, ancho]) {
      const x = a.x + dx;
      const yCopa = o.base - a.alto;
      // Tronco con luz de un lado y sombra del otro (volumen)
      const gt = ctx.createLinearGradient(x - a.ancho * 0.7, 0, x + a.ancho * 0.7, 0);
      gt.addColorStop(0, mezclar(o.col.tronco, 0.28));
      gt.addColorStop(0.55, o.col.tronco);
      gt.addColorStop(1, mezclar(o.col.tronco, -0.35));
      ctx.fillStyle = gt;
      ctx.beginPath();
      ctx.moveTo(x - a.ancho * 0.7, o.base);
      ctx.quadraticCurveTo(x - a.ancho * 0.3, o.base - a.alto * 0.4, x - a.ancho * 0.35, yCopa + a.copa * 0.5);
      ctx.lineTo(x + a.ancho * 0.35, yCopa + a.copa * 0.5);
      ctx.quadraticCurveTo(x + a.ancho * 0.3, o.base - a.alto * 0.4, x + a.ancho * 0.7, o.base);
      ctx.closePath();
      ctx.fill();
      // raíces
      ctx.fillStyle = mezclar(o.col.tronco, -0.15);
      ctx.beginPath();
      ctx.moveTo(x - a.ancho * 1.3, o.base + 2);
      ctx.quadraticCurveTo(x - a.ancho * 0.8, o.base - 4, x - a.ancho * 0.5, o.base - a.alto * 0.12);
      ctx.lineTo(x + a.ancho * 0.5, o.base - a.alto * 0.12);
      ctx.quadraticCurveTo(x + a.ancho * 0.8, o.base - 4, x + a.ancho * 1.3, o.base + 2);
      ctx.closePath();
      ctx.fill();

      // Copa: base oscura, hojas medias y reflejos claros del lado de la luz (arriba a la derecha)
      const g = ctx.createLinearGradient(0, yCopa - a.copa, 0, yCopa + a.copa);
      g.addColorStop(0, o.col.copaArriba);
      g.addColorStop(1, o.col.copaAbajo);
      ctx.fillStyle = mezclar(o.col.copaAbajo, -0.18);
      for (const b of a.blobs) {
        ctx.beginPath();
        ctx.arc(x + b.dx * a.copa + a.copa * 0.05, yCopa + b.dy * a.copa + a.copa * 0.08, b.r * a.copa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = g;
      for (const b of a.blobs) {
        ctx.beginPath();
        ctx.arc(x + b.dx * a.copa, yCopa + b.dy * a.copa, b.r * a.copa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = mezclar(o.col.copaArriba, 0.3);
      ctx.globalAlpha = 0.65;
      for (const b of a.blobs) {
        ctx.beginPath();
        ctx.arc(x + b.dx * a.copa + b.r * a.copa * 0.3, yCopa + b.dy * a.copa - b.r * a.copa * 0.32, b.r * a.copa * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // Luces suaves flotando entre los árboles
  if (o.luces) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < o.luces.cantidad; i++) {
      brillo(ctx, r() * ancho, r() * (o.base - 80), 3 + r() * 8, o.luces.color, 0.35);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // Niebla en la base y relleno hacia abajo
  const alturaNiebla = o.niebla || 160;
  const gf = ctx.createLinearGradient(0, o.base - alturaNiebla, 0, o.base + 4);
  gf.addColorStop(0, rgba(o.col.niebla, 0));
  gf.addColorStop(1, rgba(o.col.niebla, o.nieblaAlfa || 0.75));
  ctx.fillStyle = gf;
  ctx.fillRect(0, o.base - alturaNiebla, ancho, alturaNiebla + 4);
  ctx.fillStyle = o.col.copaAbajo;
  ctx.fillRect(0, o.base, ancho, alto - o.base);

  registrar(scene, clave, c);
}

function dibujarCapas(scene, paleta, nombre, conLuces) {
  const W = 1024;
  const H = 560;
  const base = 470;
  const luzColor = nombre === 'claro' ? '#ffe9a0' : '#b8b0ff';
  const defs = [
    { k: 'far',  semilla: 21, cantidad: 10, altoMin: 190, altoMax: 290, tronco: 14, copa: 62, col: paleta.lejos, niebla: 240, nieblaAlfa: 0.9 },
    { k: 'mid',  semilla: 22, cantidad: 6,  altoMin: 250, altoMax: 330, tronco: 20, copa: 74, col: paleta.medio, niebla: 170, luces: conLuces && { cantidad: 16, color: luzColor } },
    // Cerca: troncos altos cuyas copas quedan casi fuera de la pantalla, para no tapar el cielo
    { k: 'near', semilla: 23, cantidad: 4,  altoMin: 470, altoMax: 560, tronco: 30, copa: 90, col: paleta.cerca, niebla: 120, luces: conLuces && { cantidad: 12, color: luzColor } },
  ];
  for (const d of defs) {
    dibujarCapa(scene, `capa_${nombre}_${d.k}`, W, H, { ...d, base });
  }
}

// ---------- niebla, viñeta, oscuridad, brillos ----------

function dibujarNiebla(scene) {
  const W = 1024;
  const H = 220;
  const c = lienzo(W, H, 1);
  const ctx = c.getContext('2d');
  const r = aleatorio(31);
  for (let i = 0; i < 16; i++) {
    const x = r() * W;
    const y = 60 + r() * 120;
    const rad = 70 + r() * 110;
    for (const dx of [-W, 0, W]) {
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, rad);
      g.addColorStop(0, 'rgba(255,255,255,0.20)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2);
    }
  }
  registrar(scene, 'niebla', c);
}

function dibujarVineta(scene) {
  const { ancho, alto } = PANTALLA;
  const c = lienzo(ancho, alto, 1);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(ancho / 2, alto / 2, alto * 0.35, ancho / 2, alto / 2, ancho * 0.62);
  g.addColorStop(0, 'rgba(2,12,18,0)');
  g.addColorStop(1, 'rgba(6,20,18,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ancho, alto);
  registrar(scene, 'vineta', c);
}

// Círculo de visión: transparente en el centro, oscuro hacia afuera.
// El radio exterior mide 256 px; Oscuridad.js lo escala al radio que haga falta.
function dibujarOscuridad(scene) {
  const c = lienzo(1024, 1024, 1);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(512, 512, 0, 512, 512, 256);
  g.addColorStop(0, 'rgba(5,4,15,0)');
  g.addColorStop(0.38, 'rgba(5,4,15,0)');
  g.addColorStop(1, 'rgba(5,4,15,1)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  registrar(scene, 'oscuridad', c);
}

function dibujarBrillos(scene) {
  const defs = {
    glow_dorado: ['#ffe9a0', '#ffc860'],
    glow_violeta: ['#d8d0ff', '#7a68e8'],
    glow_blanco: ['#ffffff', '#bfeee6'],
  };
  for (const [clave, [centro, borde]] of Object.entries(defs)) {
    const c = lienzo(96, 96, 1);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, rgba(centro, 0.95));
    g.addColorStop(0.35, rgba(borde, 0.45));
    g.addColorStop(1, rgba(borde, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
    registrar(scene, clave, c);
  }
  for (const [clave, color] of [['mota_dorada', '#ffe9a0'], ['mota_violeta', '#b9b0ff']]) {
    const c = lienzo(16, 16, 1);
    brillo(c.getContext('2d'), 8, 8, 8, color, 1);
    registrar(scene, clave, c);
  }
}

// ---------- iconos de los recuerdos ----------

function dibujarIconos(scene) {
  const crema = '#fffbe9';
  const borde = 'rgba(20,20,40,0.55)';
  const hacer = (clave, fn) => {
    const c = lienzo(32, 32);
    const ctx = c.getContext('2d');
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = borde;
    fn(ctx);
    registrar(scene, clave, c);
  };

  hacer('ic_farol', (ctx) => {
    ctx.strokeStyle = crema;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(16, 7, 4, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = borde;
    ctx.lineWidth = 1.5;
    ctx.fillStyle = crema;
    ctx.fillRect(9, 10, 14, 15);
    ctx.strokeRect(9, 10, 14, 15);
    ctx.fillStyle = '#ffc860';
    ctx.fillRect(12, 13, 8, 9);
    ctx.fillStyle = crema;
    ctx.fillRect(8, 25, 16, 3);
  });

  hacer('ic_botas', (ctx) => {
    ctx.fillStyle = crema;
    ctx.beginPath();
    ctx.moveTo(11, 5);
    ctx.lineTo(19, 5);
    ctx.lineTo(19, 17);
    ctx.lineTo(26, 21);
    ctx.lineTo(26, 27);
    ctx.lineTo(9, 27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a6a58';
    ctx.fillRect(9, 24, 17, 3);
  });

  hacer('ic_cuaderno', (ctx) => {
    ctx.fillStyle = crema;
    rectRedondeado(ctx, 8, 5, 17, 22, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8f86d4';
    ctx.lineWidth = 1.3;
    for (const y of [11, 15, 19, 23]) {
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(21, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#8f86d4';
    ctx.fillRect(8, 5, 3, 22);
  });

  hacer('ic_pieza', (ctx) => {
    // pieza de rompecabezas: cuadrado con dos pestañas (arriba y derecha) y una muesca a la izquierda
    ctx.fillStyle = crema;
    ctx.beginPath();
    ctx.rect(8, 11, 15, 15);
    ctx.moveTo(18.5, 11);
    ctx.arc(15.5, 9, 3.5, 0, Math.PI * 2);
    ctx.moveTo(26.5, 18.5);
    ctx.arc(23, 18.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(8, 18.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#8f86d4';
    ctx.beginPath();
    ctx.arc(16, 19, 1.6, 0, Math.PI * 2);
    ctx.fill();
  });

  hacer('ic_silbato', (ctx) => {
    ctx.strokeStyle = crema;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(7, 21);
    ctx.lineTo(22, 12);
    ctx.lineTo(26, 16);
    ctx.lineTo(11, 25);
    ctx.closePath();
    ctx.fillStyle = '#b9895f';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(18, 14, 3, 3);
    ctx.strokeStyle = '#ffe9a0';
    ctx.lineWidth = 1.2;
    for (const [x, y] of [[22, 8], [26, 6]]) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  hacer('ic_pelota', (ctx) => {
    ctx.fillStyle = '#e98b75';
    ctx.beginPath();
    ctx.arc(16, 16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff0d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(16, 16, 6, -0.8, 1.2);
    ctx.stroke();
    ctx.fillStyle = '#fff0d0';
    ctx.beginPath();
    ctx.arc(13, 12, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

// ---------- brotes de luz, puntos seguros, puntos del contador ----------

function dibujarDecorados(scene) {
  // Ave pequeña para el recuerdo del silbato
  {
    const c = lienzo(28, 20);
    const ctx = c.getContext('2d');
    ctx.strokeStyle = '#f6e8b0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(3, 12);
    ctx.quadraticCurveTo(8, 5, 14, 12);
    ctx.quadraticCurveTo(20, 5, 25, 12);
    ctx.stroke();
    ctx.fillStyle = '#f6e8b0';
    ctx.beginPath();
    ctx.arc(14, 12, 2.2, 0, Math.PI * 2);
    ctx.fill();
    registrar(scene, 'ave_recuerdo', c);
  }

  // Flor de luz
  {
    const c = lienzo(24, 36);
    const ctx = c.getContext('2d');
    ctx.strokeStyle = '#3f9e78';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 36);
    ctx.quadraticCurveTo(10, 26, 12, 16);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    brillo(ctx, 12, 13, 11, '#ffd36b', 0.6);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#fff3c4';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(12 + Math.cos(a) * 4, 13 + Math.sin(a) * 4, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(12, 13, 2.2, 0, Math.PI * 2);
    ctx.fill();
    registrar(scene, 'flor_luz', c);
  }

  // Arbolito que brota
  {
    const c = lienzo(56, 72);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5a4533';
    ctx.beginPath();
    ctx.moveTo(24, 72);
    ctx.lineTo(27, 34);
    ctx.lineTo(31, 34);
    ctx.lineTo(34, 72);
    ctx.closePath();
    ctx.fill();
    const g = ctx.createLinearGradient(0, 4, 0, 44);
    g.addColorStop(0, '#6fd6a4');
    g.addColorStop(1, '#2c8872');
    ctx.fillStyle = g;
    for (const [x, y, rr] of [[28, 22, 17], [17, 31, 13], [40, 31, 13], [28, 38, 12]]) {
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y] of [[22, 20], [34, 26], [18, 33], [38, 34], [28, 14]]) {
      brillo(ctx, x, y, 5, '#ffe9a0', 0.8);
    }
    registrar(scene, 'arbolito', c);
  }

  // Punto seguro: piedra con luz tenue
  {
    const c = lienzo(32, 44);
    const ctx = c.getContext('2d');
    ctx.globalCompositeOperation = 'lighter';
    brillo(ctx, 16, 14, 15, '#7fe8da', 0.55);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#3d5a66';
    rectRedondeado(ctx, 8, 18, 16, 26, 7);
    ctx.fill();
    ctx.fillStyle = '#8defe0';
    ctx.beginPath();
    ctx.arc(16, 12, 4, 0, Math.PI * 2);
    ctx.fill();
    registrar(scene, 'punto_seguro', c);
  }

  // Puntos del contador
  for (const [clave, color, relleno] of [
    ['punto_dorado', '#ffd36b', true],
    ['punto_violeta', '#9a8cf0', true],
    ['punto_vacio', '#8a9aa6', false],
  ]) {
    const c = lienzo(16, 16);
    const ctx = c.getContext('2d');
    if (relleno) {
      brillo(ctx, 8, 8, 8, color, 0.5);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(8, 8, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(8, 8, 4.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    registrar(scene, clave, c);
  }
}

// Piezas de la caja musical: tres piezas de perlado con borde dorado y una nota grabada.
// Cada una tiene su pestaña o muesca en el lado donde encajaría con la siguiente.
function dibujarPiezas(scene) {
  const T = 44;
  const x0 = 9, y0 = 9, L = 26;                  // cuadrado central
  const pestañas = [
    { derecha: 'pestaña' },                       // pieza 1 (SY): pestaña a la derecha
    { izquierda: 'muesca', derecha: 'pestaña' },  // pieza 2 (L)
    { izquierda: 'muesca' },                      // pieza 3 (VA): muesca a la izquierda
  ];
  pestañas.forEach((def, i) => {
    const c = lienzo(T, T);
    const ctx = c.getContext('2d');
    const mx = x0 + L / 2, my = y0 + L / 2;
    const forma = () => {
      ctx.beginPath();
      ctx.rect(x0, y0, L, L);
      if (def.derecha === 'pestaña') { ctx.moveTo(x0 + L + 5.5, my); ctx.arc(x0 + L + 2.5, my, 5, 0, Math.PI * 2); }
      if (def.izquierda === 'pestaña') { ctx.moveTo(x0 + 2.5, my); ctx.arc(x0 - 2.5, my, 5, 0, Math.PI * 2); }
    };
    // contorno oscuro suave (une cuadrado y pestaña sin línea intermedia)
    forma();
    ctx.lineWidth = 3.4; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(40,30,80,0.55)';
    ctx.stroke();
    // relleno perlado
    const g = ctx.createLinearGradient(x0, y0, x0 + L, y0 + L);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.6, '#efeaff');
    g.addColorStop(1, '#c9c0f2');
    ctx.fillStyle = g;
    forma();
    ctx.fill();
    // muesca a la izquierda
    if (def.izquierda === 'muesca') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(x0, my, 5, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(40,30,80,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x0, my, 5.8, -Math.PI / 2 + 0.25, Math.PI / 2 - 0.25); ctx.stroke();
    }
    // filo dorado y brillo superior
    ctx.strokeStyle = 'rgba(244,200,104,0.95)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.rect(x0 + 1.6, y0 + 1.6, L - 3.2, L - 3.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(x0 + 9, y0 + 5, 7, 2.2, -0.3, 0, Math.PI * 2); ctx.fill();
    // nota musical grabada (cada pieza con un poco distinta)
    ctx.fillStyle = '#7d70c8'; ctx.strokeStyle = '#7d70c8'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(mx - 2.5, my + 5, 3.4, 2.6, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx + 0.6, my + 4.2); ctx.lineTo(mx + 0.6, my - 6); ctx.stroke();
    if (i !== 1) { ctx.beginPath(); ctx.moveTo(mx + 0.6, my - 6); ctx.quadraticCurveTo(mx + 6, my - 4.5, mx + 4.6, my + 0.5); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(mx + 0.6, my - 6); ctx.lineTo(mx + 6, my - 8); ctx.lineTo(mx + 6, my - 1.5); ctx.stroke(); ctx.beginPath(); ctx.ellipse(mx + 3.4, my - 0.8, 3, 2.3, -0.4, 0, Math.PI * 2); ctx.fill(); }
    registrar(scene, `ic_pieza${i}`, c);
  });
}

// ---------- Sylva (dibujo suave, 32x48) ----------
// Se dibuja con curvas, degradados y luz, no con cuadritos. Mira hacia la derecha;
// el juego la voltea cuando camina a la izquierda.

const SYLVA_POSES = {
  //            balanceo de la capa, pies: [x, y, largo] de cada bota
  quieta: { capa: 0,  botas: [[12.5, 42.5, 6], [19.5, 42.5, 6]], cabeza: 0 },
  paso1:  { capa: -3, botas: [[9, 42.5, 6.5], [21.5, 41, 6.5]], cabeza: -0.6 },
  paso2:  { capa: 2,  botas: [[15, 42.5, 6.5], [16.5, 42, 6]],  cabeza: 0.4 },
  salto:  { capa: -4, botas: [[11.5, 40.5, 6], [19.5, 39.5, 6]], cabeza: -1 },
};

function dibujarSylvaPose(ctx, pose) {
  const { capa: sw, botas, cabeza: cb } = pose;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // botas
  for (const [bx, by, bl] of botas) {
    ctx.fillStyle = '#5b3f2e';
    rectRedondeado(ctx, bx - bl / 2, by, bl, 5, 2.3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,170,0.35)';
    rectRedondeado(ctx, bx - bl / 2 + 1, by + 0.6, bl - 2, 1.4, 0.7);
    ctx.fill();
  }

  // capa: cae desde los hombros y se abre hacia abajo, con balanceo en el borde
  const hem = 41;
  const gc = ctx.createLinearGradient(6, 20, 26, hem);
  gc.addColorStop(0, '#86dfb0');
  gc.addColorStop(0.55, '#4fb184');
  gc.addColorStop(1, '#2c7a59');
  ctx.fillStyle = gc;
  ctx.beginPath();
  ctx.moveTo(11, 21);
  ctx.quadraticCurveTo(5 + sw * 0.3, 30, 3.5 + sw, hem);
  ctx.quadraticCurveTo(16 + sw * 0.6, hem + 2.2, 28.5 + sw * 0.6, hem - 0.5);
  ctx.quadraticCurveTo(27 + sw * 0.3, 30, 21.5, 21);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,56,44,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // sombra interior (lado alejado de la luz) y pliegues
  ctx.fillStyle = 'rgba(15,60,45,0.28)';
  ctx.beginPath();
  ctx.moveTo(18.5, 22);
  ctx.quadraticCurveTo(24 + sw * 0.3, 31, 28 + sw * 0.6, hem - 1);
  ctx.quadraticCurveTo(22 + sw * 0.4, hem, 17 + sw * 0.4, hem + 1);
  ctx.quadraticCurveTo(19, 31, 18.5, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(15,60,45,0.3)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(12, 25);
  ctx.quadraticCurveTo(9 + sw * 0.3, 33, 8 + sw * 0.8, hem);
  ctx.stroke();

  // borde claro de la capa
  ctx.strokeStyle = 'rgba(200,255,240,0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(3.5 + sw, hem);
  ctx.quadraticCurveTo(16 + sw * 0.6, hem + 2.2, 28.5 + sw * 0.6, hem - 0.5);
  ctx.stroke();

  // broche dorado
  brillo(ctx, 16.5, 24, 5, '#ffe28a', 0.55);
  ctx.fillStyle = '#ffd868';
  ctx.beginPath();
  ctx.arc(16.5, 24, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // capucha: cola puntiaguda detrás y forma redonda
  const hy = 12.5 + cb;
  ctx.fillStyle = '#2f8460';
  ctx.beginPath();
  ctx.moveTo(8, hy + 3);
  ctx.quadraticCurveTo(1 + sw * 0.4, hy + 7, 3 + sw * 0.5, hy + 12);
  ctx.quadraticCurveTo(8, hy + 12, 10.5, hy + 8);
  ctx.closePath();
  ctx.fill();

  const gh = ctx.createRadialGradient(13, hy - 5, 1, 16, hy, 12);
  gh.addColorStop(0, '#8fe6b8');
  gh.addColorStop(0.55, '#4cb184');
  gh.addColorStop(1, '#2a7a58');
  ctx.fillStyle = gh;
  ctx.beginPath();
  ctx.ellipse(16, hy, 10.5, 10.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,56,44,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // cara
  ctx.fillStyle = '#f7dcc0';
  ctx.beginPath();
  ctx.ellipse(18, hy + 2, 6.3, 6.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // flequillo claro
  ctx.fillStyle = '#f6ebc0';
  ctx.beginPath();
  ctx.moveTo(11.2, hy + 1.5);
  ctx.quadraticCurveTo(13, hy - 5.2, 19.5, hy - 4);
  ctx.quadraticCurveTo(24.5, hy - 3, 24.3, hy + 1);
  ctx.quadraticCurveTo(20, hy - 1.5, 17, hy - 0.2);
  ctx.quadraticCurveTo(14, hy + 1.2, 11.2, hy + 1.5);
  ctx.fill();
  // ojos grandes con brillo
  for (const ex of [17.3, 22]) {
    ctx.fillStyle = '#2b2d44';
    ctx.beginPath();
    ctx.ellipse(ex, hy + 3, 1.35, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 0.45, hy + 2.3, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // mejillas
  ctx.fillStyle = 'rgba(255,140,140,0.35)';
  ctx.beginPath();
  ctx.ellipse(15.6, hy + 5.6, 1.5, 1, 0, 0, Math.PI * 2);
  ctx.ellipse(23.2, hy + 5.6, 1.5, 1, 0, 0, Math.PI * 2);
  ctx.fill();

  // luz cálida en el borde de la capucha (arriba a la derecha)
  ctx.strokeStyle = 'rgba(255,238,170,0.8)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(16, hy, 10.1, -Math.PI * 0.62, -Math.PI * 0.12);
  ctx.stroke();
}

function dibujarSylva(scene) {
  for (const [nombre, pose] of Object.entries(SYLVA_POSES)) {
    const c = lienzo(32, 48);
    dibujarSylvaPose(c.getContext('2d'), pose);
    registrar(scene, `sylva_${nombre}`, c);
  }
}

// ---------- plantas, sombra y primer plano (dan profundidad) ----------

function dibujarHelecho(ctx, x, y, largo, col, r) {
  // varias hojas curvas que salen desde un mismo punto
  const n = 7;
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42 + (r() - 0.5) * 0.15;
    const l = largo * (0.65 + r() * 0.5);
    const ex = x + Math.cos(ang) * l;
    const ey = y + Math.sin(ang) * l;
    const cx = x + Math.cos(ang) * l * 0.5 + (ang > -Math.PI / 2 ? 1 : -1) * l * 0.18;
    const cy = y + Math.sin(ang) * l * 0.55;
    ctx.fillStyle = i % 2 ? col : mezclar(col, 0.18);
    ctx.beginPath();
    ctx.moveTo(x - 2, y);
    ctx.quadraticCurveTo(cx - 5, cy, ex, ey);
    ctx.quadraticCurveTo(cx + 5, cy, x + 2, y);
    ctx.closePath();
    ctx.fill();
  }
}

function dibujarPlantas(scene) {
  // helecho claro y oscuro, y arbusto con florecitas
  for (const [nombre, col] of [['claro', '#43b86c'], ['oscuro', '#4a4396']]) {
    const c = lienzo(70, 56);
    const ctx = c.getContext('2d');
    const r = aleatorio(nombre === 'claro' ? 91 : 92);
    dibujarHelecho(ctx, 35, 55, 52, col, r);
    registrar(scene, `helecho_${nombre}`, c);
  }
  {
    const c = lienzo(90, 54);
    const ctx = c.getContext('2d');
    const r = aleatorio(95);
    for (const [bx, by, br, col] of [[28, 36, 20, '#2f9e5c'], [58, 36, 22, '#37ad64'], [43, 28, 22, '#46c474']]) {
      ctx.fillStyle = mezclar(col, -0.2);
      ctx.beginPath(); ctx.arc(bx + 2, by + 3, br, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = mezclar(col, 0.3);
      ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(bx + br * 0.25, by - br * 0.3, br * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#ffd0e0' : '#fff2a8';
      ctx.beginPath(); ctx.arc(16 + r() * 58, 14 + r() * 30, 2.1, 0, Math.PI * 2); ctx.fill();
    }
    registrar(scene, 'arbusto', c);
  }
  // sombra suave bajo Sylva
  {
    const c = lienzo(44, 14, 1);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(22, 7, 0, 22, 7, 22);
    g.addColorStop(0, 'rgba(10,30,20,0.55)');
    g.addColorStop(1, 'rgba(10,30,20,0)');
    ctx.save();
    ctx.translate(22, 7);
    ctx.scale(1, 0.32);
    ctx.translate(-22, -7);
    ctx.fillStyle = g;
    ctx.fillRect(0, -40, 44, 100);
    ctx.restore();
    registrar(scene, 'sombra', c);
  }
}

// Primer plano: hojas y pasto muy oscuros, pegados a la pantalla, que pasan por DELANTE de Sylva.
function dibujarPrimerPlano(scene) {
  const W = 1024;
  const H = 150;
  for (const [nombre, base, hoja, brilloCol] of [
    ['claro', '#0f4a38', '#1b6b49', '#7fd68a'],
    ['oscuro', '#0b0a2c', '#17164a', '#6a62c8'],
  ]) {
    // parte de abajo: pasto alto y helechos
    const c = lienzo(W, H);
    const ctx = c.getContext('2d');
    const r = aleatorio(nombre === 'claro' ? 61 : 62);
    ctx.fillStyle = base;
    ctx.fillRect(0, H - 22, W, 22);
    for (let i = 0; i < 150; i++) {
      const x = r() * W;
      const alto = 22 + r() * 62;
      const ladeo = (r() - 0.5) * 22;
      for (const dx of [-W, 0, W]) {
        ctx.fillStyle = r() > 0.55 ? hoja : base;
        ctx.beginPath();
        ctx.moveTo(x + dx - 3, H);
        ctx.quadraticCurveTo(x + dx + ladeo * 0.3, H - alto * 0.6, x + dx + ladeo, H - alto);
        ctx.quadraticCurveTo(x + dx + ladeo * 0.4 + 2, H - alto * 0.5, x + dx + 3, H);
        ctx.fill();
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = (i + r() * 0.6) * (W / 5);
      for (const dx of [-W, 0, W]) dibujarHelecho(ctx, x + dx, H + 2, 70 + r() * 30, i % 2 ? hoja : base, r);
    }
    // contraluz sobre las puntas
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 24; i++) brillo(ctx, r() * W, H - 20 - r() * 60, 3 + r() * 5, brilloCol, 0.35);
    ctx.globalCompositeOperation = 'source-over';
    registrar(scene, `primer_plano_${nombre}`, c);

    // parte de arriba: hojas colgando en las esquinas
    const t = lienzo(W, 90);
    const tc = t.getContext('2d');
    const r2 = aleatorio(nombre === 'claro' ? 71 : 72);
    for (let i = 0; i < 26; i++) {
      const x = r2() * W;
      const l = 24 + r2() * 56;
      const lad = (r2() - 0.5) * 30;
      for (const dx of [-W, 0, W]) {
        tc.fillStyle = r2() > 0.5 ? hoja : base;
        tc.beginPath();
        tc.moveTo(x + dx - 9, -2);
        tc.quadraticCurveTo(x + dx - 12 + lad, l * 0.6, x + dx + lad, l);
        tc.quadraticCurveTo(x + dx + 12 + lad, l * 0.5, x + dx + 9, -2);
        tc.fill();
      }
    }
    registrar(scene, `primer_plano_arriba_${nombre}`, t);
  }
}

// ---------- plataformas (se crean según el tamaño que pida el nivel) ----------

export function crearPlataforma(scene, w, h, tipo, paleta) {
  const clave = `plat_${tipo}_${paleta}_${w}x${h}`;
  if (scene.textures.exists(clave)) return clave;
  const p = PALETA[paleta];
  const c = lienzo(w, h);
  const ctx = c.getContext('2d');
  const r = aleatorio(w * 7 + h);

  if (tipo === 'suelo') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, p.suelo.cesped);
    g.addColorStop(Math.min(0.9, 16 / h), p.suelo.tierra);
    g.addColorStop(1, p.suelo.profundo);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // franja de tierra pisada (camino) justo bajo el pasto
    ctx.fillStyle = 'rgba(255,225,160,0.14)';
    ctx.fillRect(0, 16, w, 10);

    // piedras con reflejo y raíces oscuras
    for (let i = 0; i < w / 60; i++) {
      const px = r() * w;
      const py = 30 + r() * Math.max(10, h - 40);
      const rx = 6 + r() * 16;
      const ry = 3 + r() * 6;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.ellipse(px - rx * 0.15, py - ry * 0.35, rx * 0.65, ry * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < w / 120; i++) {
      const rx0 = r() * w;
      ctx.beginPath();
      ctx.moveTo(rx0, 18);
      ctx.quadraticCurveTo(rx0 + 12, 28 + r() * 12, rx0 + 6 + r() * 26, 40 + r() * 14);
      ctx.stroke();
    }

    // césped en dos capas: atrás más oscuro y bajo, adelante más claro y alto
    for (const [capa, paso, altoBase, col, base] of [[0, 4, 5, mezclar(p.suelo.cesped, -0.25), 11], [1, 5, 7, p.suelo.cesped, 10]]) {
      for (let x = -2; x < w; x += paso) {
        const alto = altoBase + r() * 8;
        const ladeo = (r() - 0.5) * 4;
        ctx.fillStyle = capa === 1 && r() > 0.7 ? p.suelo.brillo : col;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.quadraticCurveTo(x + ladeo, base - alto * 0.6, x + 2 + ladeo * 1.6, base - alto);
        ctx.lineTo(x + paso + 1, base);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.fillStyle = rgbaSeguro(p.suelo.brillo, 0.7);
    ctx.fillRect(0, 9, w, 1.6);
    // chispitas de luz
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < w / 40; i++) {
      brillo(ctx, r() * w, 10 + r() * Math.min(60, h - 12), 2 + r() * 3, p.suelo.chispa, 0.5);
    }
    ctx.globalCompositeOperation = 'source-over';
  } else {
    // rama: tronco redondeado con musgo encima
    ctx.fillStyle = p.rama.madera;
    rectRedondeado(ctx, 0, 4, w, h - 4, (h - 4) / 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(6, h - 7, w - 12, 3);
    ctx.fillStyle = p.rama.musgo;
    rectRedondeado(ctx, 2, 0, w - 4, 8, 4);
    ctx.fill();
    for (let x = 8; x < w - 8; x += 11 + r() * 8) {
      ctx.fillRect(x, 6, 3, 5 + r() * 6);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < w / 40; i++) {
      brillo(ctx, 8 + r() * (w - 16), 4, 3, p.suelo.chispa, 0.5);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  registrar(scene, clave, c);
  return clave;
}

function rgbaSeguro(hex, a) {
  return rgba(hex, a);
}

// ---------- punto de entrada ----------

export function generarTexturas(scene) {
  dibujarCielo(scene, 'cielo_claro', PALETA.claro, true);
  dibujarCielo(scene, 'cielo_oscuro', PALETA.oscuro, false);
  dibujarCapas(scene, PALETA.claro, 'claro', true);
  dibujarCapas(scene, PALETA.oscuro, 'oscuro', true);
  dibujarNiebla(scene);
  dibujarVineta(scene);
  dibujarOscuridad(scene);
  dibujarBrillos(scene);
  dibujarIconos(scene);
  dibujarDecorados(scene);
  dibujarSylva(scene);
  dibujarPiezas(scene);
  dibujarPlantas(scene);
  dibujarPrimerPlano(scene);
}
