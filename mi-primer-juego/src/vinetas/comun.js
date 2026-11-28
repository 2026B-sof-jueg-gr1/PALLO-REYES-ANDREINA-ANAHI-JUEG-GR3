// =====================================================================
//  vinetas/comun.js: piezas que comparten todas las viñetas
//  (colores sepia, estilos de texto, el niño y el control táctil).
// =====================================================================

import { PANTALLA, DIALOGO, PALETA, RES } from '../config.js';

export const R = PALETA.recuerdo;
export const hex = (c) => parseInt(c.slice(1), 16);
export const { ancho: W, alto: H } = PANTALLA;

export function esTactil(escena) {
  const d = escena.sys.game.device;
  return !!(d && d.input && d.input.touch);
}

export function estilo(tam, color = R.sombra, extra = {}) {
  return { fontFamily: DIALOGO.fuente, fontSize: `${tam}px`, color, align: 'center', stroke: '#f6e9c9', strokeThickness: 3, ...extra };
}

// Cielo sepia en degradado
export function cielo(escena, arriba = '#f6e9c9', abajo = R.luz) {
  const g = escena.add.graphics().setDepth(0);
  g.fillGradientStyle(hex(arriba), hex(arriba), hex(abajo), hex(abajo), 1);
  g.fillRect(0, 0, W, H);
  return g;
}

// Suelo con pasto dibujado a rayitas
export function suelo(escena, y, profundidad = 2) {
  const g = escena.add.graphics().setDepth(profundidad);
  g.fillGradientStyle(hex(R.medio), hex(R.medio), hex(R.sombra), hex(R.sombra), 1);
  g.fillRect(0, y, W, H - y);
  g.lineStyle(2, hex(R.sombra), 0.55);
  for (let x = 6; x < W; x += 17) g.lineBetween(x, y, x + ((x * 7) % 5) - 2, y - 7 - ((x * 13) % 6));
  return g;
}

// Cuadro de texto final (arriba de la pantalla)
export function textoFinal(escena, texto, y = 118) {
  const caja = escena.add.rectangle(W / 2, y, 640, 110, hex(R.luz), 0.86).setDepth(60).setAlpha(0);
  caja.setStrokeStyle(2, hex(R.medio), 0.9);
  const t = escena.add.text(W / 2, y, texto, estilo(21, R.sombra, { lineSpacing: 8, wordWrap: { width: 600 } })).setOrigin(0.5).setDepth(61).setAlpha(0);
  escena.tweens.add({ targets: [caja, t], alpha: 1, duration: 800 });
  return [caja, t];
}

// El niño de los recuerdos: colores claros con borde crema para que se vea delante de cualquier fondo.
// Devuelve { c: contenedor, andar(dir, dt) }. Mira a la derecha por defecto.
export function crearNino(escena, x, y, profundidad = 10, farol = false) {
  const ROPA = hex('#b98d57');
  const BORDE = hex('#f6e9c9');
  const c = escena.add.container(x, y).setDepth(profundidad);
  const piernas = [0, 1].map((i) => {
    const p = escena.add.graphics().setPosition(i === 0 ? -3 : 3, -11);
    p.lineStyle(6, BORDE, 1);
    p.lineBetween(0, 0, 0, 11);
    p.lineStyle(4, ROPA, 1);
    p.lineBetween(0, 0, 0, 11);
    return p;
  });
  const cuerpo = escena.add.graphics();
  cuerpo.fillStyle(BORDE, 1);
  cuerpo.fillRoundedRect(-10, -38, 20, 30, 6);
  cuerpo.fillCircle(0, -44, 10);
  cuerpo.fillTriangle(-11, -46, 11, -46, 0, -61);
  cuerpo.fillStyle(ROPA, 1);
  cuerpo.fillRoundedRect(-8, -36, 16, 26, 5);
  cuerpo.fillStyle(hex('#ecd3a4'), 1);
  cuerpo.fillCircle(0, -44, 8);
  cuerpo.fillStyle(ROPA, 1);
  cuerpo.fillTriangle(-9, -46, 9, -46, 0, -58);
  c.add([...piernas, cuerpo]);
  if (farol) {
    const f = escena.add.graphics();
    f.lineStyle(2, hex('#7a5430'), 1);
    f.lineBetween(8, -28, 16, -22);
    f.fillStyle(hex('#ffe49a'), 1);
    f.fillRoundedRect(12, -22, 8, 11, 2);
    f.lineStyle(2, hex('#7a5430'), 1);
    f.strokeRoundedRect(12, -22, 8, 11, 2);
    c.add(f);
  }
  let fase = 0;
  return {
    c,
    andar(dir, dt) {
      fase += dir !== 0 ? dt * 11 : 0;
      const paso = dir !== 0 ? Math.sin(fase) * 0.55 : 0;
      piernas[0].setRotation(paso);
      piernas[1].setRotation(-paso);
      c.y = y - (dir !== 0 ? Math.abs(Math.sin(fase)) * 2 : 0);
      if (dir !== 0) c.setScale(dir, 1);
    },
  };
}

// Dirección pedida por teclado o tocando los lados (-1, 0, 1)
export function direccion(escena) {
  const a = escena.actions;
  let dir = (a.presionada.derecha ? 1 : 0) - (a.presionada.izquierda ? 1 : 0);
  const p = escena.input.activePointer;
  if (p.isDown) {
    if (p.x / RES < W * 0.3) dir = -1;
    else if (p.x / RES > W * 0.7) dir = 1;
  }
  return dir;
}

// ¿Se pidió la acción principal? (E / Enter, o tocar el centro de la pantalla)
export function accion(escena) {
  return escena.actions.alPresionar.interactuar || toqueCentro(escena);
}

// ¿Se acaba de tocar el centro de la pantalla? (una vez por toque)
export function toqueCentro(escena) {
  const p = escena.input.activePointer;
  const x = p.x / RES;
  if (p.isDown && !escena._puntero && x >= W * 0.3 && x <= W * 0.7) {
    escena._puntero = true;
    return true;
  }
  if (!p.isDown) escena._puntero = false;
  return false;
}

// ---------------------------------------------------------------------
//  Utilidades para las zonas nuevas (Las raíces y La copa)
// ---------------------------------------------------------------------

// Texturas de luz suaves (se crean una sola vez)
export function texturasLuz(escena) {
  if (!escena.textures.exists('halo_suave')) {
    const lienzo = escena.textures.createCanvas('halo_suave', 256, 256);
    const c = lienzo.getContext();
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,228,154,0.9)');
    g.addColorStop(0.5, 'rgba(255,228,154,0.3)');
    g.addColorStop(1, 'rgba(255,228,154,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    lienzo.refresh();
  }
  if (!escena.textures.exists('hueco_cueva')) {
    const lienzo = escena.textures.createCanvas('hueco_cueva', 1024, 1024);
    const c = lienzo.getContext();
    const g = c.createRadialGradient(512, 512, 30, 512, 512, 512);
    g.addColorStop(0, 'rgba(3,16,22,0)');
    g.addColorStop(0.4, 'rgba(3,16,22,0.35)');
    g.addColorStop(0.75, 'rgba(3,16,22,0.8)');
    g.addColorStop(1, 'rgba(3,16,22,0.9)');
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    lienzo.refresh();
  }
}

// Degradado vertical suave (una textura de canvas estirada). paradas: [[0,'#rrggbb'], [0.5,'#...'], [1,'#...']]
export function degradado(escena, paradas, profundidad = 0, alto = H) {
  const clave = 'deg_' + paradas.map((p) => p[1].slice(1)).join('');
  if (!escena.textures.exists(clave)) {
    const lienzo = escena.textures.createCanvas(clave, 4, 256);
    const c = lienzo.getContext();
    const g = c.createLinearGradient(0, 0, 0, 256);
    paradas.forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 256);
    lienzo.refresh();
  }
  return escena.add.image(0, 0, clave).setOrigin(0, 0).setDisplaySize(W, alto).setDepth(profundidad);
}

// Texto por páginas: se avanza con E, Enter, espacio o tocando. Cuando acaba llama a alFinal.
export function paginar(escena, paginas, alFinal, { color = '#0b1620', texto = '#f4f1e6', y = H - 96 } = {}) {
  let i = 0;
  const caja = escena.add.rectangle(W / 2, y, 660, 120, hex(color), 0.82).setScrollFactor(0).setDepth(70);
  caja.setStrokeStyle(2, hex('#f4f1e6'), 0.5);
  const t = escena.add.text(W / 2, y, '', estilo(20, texto, { stroke: color, strokeThickness: 0, lineSpacing: 7, wordWrap: { width: 620 } })).setOrigin(0.5).setScrollFactor(0).setDepth(71);
  const marca = escena.add.text(W / 2 + 310, y + 46, '▾', estilo(16, texto, { strokeThickness: 0 })).setOrigin(1, 1).setScrollFactor(0).setDepth(71);
  escena.tweens.add({ targets: marca, y: marca.y + 4, yoyo: true, repeat: -1, duration: 500 });
  const mostrar = () => t.setText(paginas[i]);
  let listo = false;
  const avanzar = () => {
    if (!listo) return;
    i++;
    if (i >= paginas.length) {
      listo = false;
      escena.input.keyboard.off('keydown-E', avanzar);
      escena.input.keyboard.off('keydown-ENTER', avanzar);
      escena.input.keyboard.off('keydown-SPACE', avanzar);
      escena.input.off('pointerdown', avanzar);
      escena.tweens.add({ targets: [caja, t, marca], alpha: 0, duration: 400, onComplete: () => { caja.destroy(); t.destroy(); marca.destroy(); alFinal(); } });
    } else mostrar();
  };
  mostrar();
  escena.input.keyboard.on('keydown-E', avanzar);
  escena.input.keyboard.on('keydown-ENTER', avanzar);
  escena.input.keyboard.on('keydown-SPACE', avanzar);
  escena.time.delayedCall(350, () => { listo = true; escena.input.on('pointerdown', avanzar); });
}

// Elección entre opciones (↑ ↓ + Enter, o tocando). Llama a alElegir(indice).
export function elegirOpcion(escena, pregunta, opciones, alElegir) {
  const objetos = [];
  const fondo = escena.add.rectangle(W / 2, H / 2, W, H, 0x0b1620, 0.55).setScrollFactor(0).setDepth(68);
  objetos.push(fondo);
  objetos.push(escena.add.text(W / 2, H / 2 - 100, pregunta, estilo(22, '#f4f1e6', { stroke: '#0b1620', strokeThickness: 4, wordWrap: { width: 640 } })).setOrigin(0.5).setScrollFactor(0).setDepth(71));
  let sel = 0;
  let activa = false;
  const botones = opciones.map((o, k) => {
    const y = H / 2 - 10 + k * 66;
    const caja = escena.add.rectangle(W / 2, y, 420, 52, 0x0b1620, 0.85).setScrollFactor(0).setDepth(70).setInteractive({ useHandCursor: true });
    const t = escena.add.text(W / 2, y, o.etiqueta, estilo(20, '#f4f1e6', { stroke: '#0b1620', strokeThickness: 0 })).setOrigin(0.5).setScrollFactor(0).setDepth(71);
    caja.on('pointerover', () => { sel = k; pintar(); });
    caja.on('pointerdown', () => { sel = k; pintar(); confirmar(); });
    objetos.push(caja, t);
    return caja;
  });
  const pintar = () => botones.forEach((b, k) => b.setStrokeStyle(k === sel ? 3 : 1, k === sel ? hex('#ffe49a') : hex('#f4f1e6'), k === sel ? 1 : 0.4));
  const mover = (d) => { if (!activa) return; sel = (sel + d + opciones.length) % opciones.length; pintar(); escena.sonido.tono(600, { duracion: 0.05, volumen: 0.04 }); };
  const arriba = () => mover(-1);
  const abajo = () => mover(1);
  const confirmar = () => {
    if (!activa) return;
    activa = false;
    ['keydown-UP', 'keydown-W', 'keydown-LEFT'].forEach((k) => escena.input.keyboard.off(k, arriba));
    ['keydown-DOWN', 'keydown-S', 'keydown-RIGHT'].forEach((k) => escena.input.keyboard.off(k, abajo));
    ['keydown-ENTER', 'keydown-E', 'keydown-SPACE'].forEach((k) => escena.input.keyboard.off(k, confirmar));
    escena.tweens.add({ targets: objetos, alpha: 0, duration: 500, onComplete: () => { objetos.forEach((o) => o.destroy()); alElegir(sel); } });
  };
  pintar();
  escena.time.delayedCall(500, () => {
    activa = true;
    ['keydown-UP', 'keydown-W', 'keydown-LEFT'].forEach((k) => escena.input.keyboard.on(k, arriba));
    ['keydown-DOWN', 'keydown-S', 'keydown-RIGHT'].forEach((k) => escena.input.keyboard.on(k, abajo));
    ['keydown-ENTER', 'keydown-E', 'keydown-SPACE'].forEach((k) => escena.input.keyboard.on(k, confirmar));
  });
}
