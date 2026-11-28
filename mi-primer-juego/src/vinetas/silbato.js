// =====================================================================
//  vinetas/silbato.js: el recuerdo del niño del silbato.
//  Controlas al niño: caminas bajo un árbol enorme, silbas, y las aves
//  que están cerca contestan y se van contigo. Cada una recibe un nombre.
//  Todo está dibujado con código (sepia, como una foto vieja).
// =====================================================================

import { PANTALLA, NUCLEO, DIALOGO, PALETA } from '../config.js';
import { HISTORIA } from '../data/story.js';

const R = PALETA.recuerdo;
const hex = (c) => parseInt(c.slice(1), 16);
const SUELO = 392;
const RANGO = 150;          // a qué distancia (px) oye un ave el silbido
const VELOCIDAD = 150;

// Cada ave: dónde está posada y con qué tono contesta
const AVES = [
  { x: 95, y: 172, f: 1500 },
  { x: 230, y: 228, f: 1760 },
  { x: 400, y: 112, f: 1320 },
  { x: 570, y: 232, f: 1900 },
  { x: 705, y: 168, f: 1620 },
];

export function crearSilbato(escena) {
  const { ancho, alto } = PANTALLA;
  const T = HISTORIA.vinetas.silbato;
  const tactil = !!(escena.sys.game.device && escena.sys.game.device.input && escena.sys.game.device.input.touch);

  // ---------- paisaje ----------
  const fondo = escena.add.graphics().setDepth(0);
  fondo.fillGradientStyle(hex('#f6e9c9'), hex('#f6e9c9'), hex(R.luz), hex(R.luz), 1);
  fondo.fillRect(0, 0, ancho, alto);

  const lejos = escena.add.graphics().setDepth(1);
  lejos.fillStyle(hex('#cdb185'), 0.5);
  for (let i = 0; i < 9; i++) lejos.fillCircle(30 + i * 98, 350 + ((i * 37) % 34), 74 + ((i * 23) % 34));
  lejos.fillStyle(hex('#b89a6c'), 0.45);
  for (let i = 0; i < 7; i++) lejos.fillCircle(70 + i * 125, 392 + ((i * 29) % 20), 52 + ((i * 17) % 24));

  const suelo = escena.add.graphics().setDepth(2);
  suelo.fillGradientStyle(hex(R.medio), hex(R.medio), hex(R.sombra), hex(R.sombra), 1);
  suelo.fillRect(0, SUELO, ancho, alto - SUELO);
  suelo.lineStyle(2, hex(R.sombra), 0.55);
  for (let x = 6; x < ancho; x += 17) suelo.lineBetween(x, SUELO, x + ((x * 7) % 5) - 2, SUELO - 7 - ((x * 13) % 6));

  // ---------- el árbol enorme ----------
  const arbol = escena.add.graphics().setDepth(3);
  const rama = (a, grosor) => {
    // curva suave del tronco hasta donde está posada el ave
    const p0 = { x: 400, y: 292 };
    const p2 = { x: a.x, y: a.y + 12 };
    const p1 = { x: (p0.x + p2.x) / 2, y: Math.min(p0.y, p2.y) - 34 };
    arbol.lineStyle(grosor, hex(R.sombra), 1);
    arbol.beginPath();
    for (let t = 0; t <= 1.001; t += 0.05) {
      const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
      const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
      if (t === 0) arbol.moveTo(x, y);
      else arbol.lineTo(x, y);
    }
    arbol.strokePath();
  };
  arbol.fillStyle(hex(R.sombra), 1);
  arbol.fillPoints([{ x: 354, y: SUELO + 4 }, { x: 378, y: 250 }, { x: 424, y: 250 }, { x: 450, y: SUELO + 4 }], true);
  AVES.forEach((a) => {
    rama(a, 15);
    rama(a, 10);
  });
  const follaje = escena.add.graphics().setDepth(4);
  follaje.fillStyle(hex(R.medio), 0.24);
  AVES.forEach((a, i) => {
    follaje.fillCircle(a.x, a.y - 8, 58 + (i % 2) * 10);
    follaje.fillCircle(a.x + 34, a.y + 20, 36);
  });
  follaje.fillCircle(400, 150, 110);

  // ---------- el niño ----------
  // Colores claros con borde crema, para que se vea también delante del tronco oscuro
  const ROPA = hex('#b98d57');
  const BORDE = hex('#f6e9c9');
  const nino = escena.add.container(110, SUELO).setDepth(10);
  const piernaI = escena.add.graphics();
  const piernaD = escena.add.graphics();
  [piernaI, piernaD].forEach((p, i) => {
    p.setPosition(i === 0 ? -3 : 3, -11);
    p.lineStyle(6, BORDE, 1);
    p.lineBetween(0, 0, 0, 11);
    p.lineStyle(4, ROPA, 1);
    p.lineBetween(0, 0, 0, 11);
  });
  const torso = escena.add.graphics();
  torso.fillStyle(BORDE, 1);
  torso.fillRoundedRect(-10, -38, 20, 30, 6);
  torso.fillCircle(0, -44, 10);
  torso.fillTriangle(-11, -46, 11, -46, 0, -61);
  torso.fillStyle(ROPA, 1);
  torso.fillRoundedRect(-8, -36, 16, 26, 5);
  torso.fillStyle(hex('#ecd3a4'), 1);
  torso.fillCircle(0, -44, 8);            // cabeza
  torso.fillStyle(ROPA, 1);
  torso.fillTriangle(-9, -46, 9, -46, 0, -58);     // capucha
  torso.fillStyle(hex('#7a5430'), 1);
  torso.fillRect(5, -41, 5, 2);           // el silbato
  nino.add([piernaI, piernaD, torso]);

  // ---------- las aves ----------
  const aves = AVES.map((def, i) => {
    const c = escena.add.container(def.x, def.y).setDepth(8);
    const cuerpo = escena.add.graphics();
    cuerpo.fillStyle(hex(R.sombra), 0.95);
    cuerpo.fillEllipse(0, 0, 18, 11);
    cuerpo.fillCircle(8, -4, 5);
    cuerpo.fillTriangle(-8, -1, -19, -6, -17, 3);
    cuerpo.fillStyle(hex('#c58b3a'), 1);
    cuerpo.fillTriangle(12, -5, 19, -3, 12, -1);
    const ala = escena.add.graphics();
    ala.fillStyle(hex(R.medio), 1);
    ala.fillTriangle(-3, -1, -13, -13, 7, -3);
    c.add([cuerpo, ala]);
    escena.tweens.add({ targets: c, y: def.y - 2.5, duration: 1300 + i * 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return { c, ala, def, estado: 'posada' };
  });
  const bandada = [];

  // ---------- marcador de nombres ----------
  const puntos = AVES.map((_, i) => {
    const p = escena.add.graphics().setDepth(40);
    p.lineStyle(2, hex(R.sombra), 0.8);
    p.strokeCircle(30 + i * 22, 30, 7);
    return p;
  });

  // ---------- textos ----------
  const estilo = (tam, color, extra = {}) => ({ fontFamily: DIALOGO.fuente, fontSize: `${tam}px`, color, align: 'center', ...extra });
  const titulo = escena.add.text(ancho / 2, 26, T.titulo, estilo(26, R.sombra, { fontStyle: 'italic' })).setOrigin(0.5).setDepth(40).setAlpha(0);
  escena.tweens.add({ targets: titulo, alpha: 1, duration: 900, hold: 2400, yoyo: true });
  const ayuda = escena.add
    .text(ancho / 2, alto - 14, tactil ? T.ayudaTactil : T.ayuda, estilo(14, R.sombra, { stroke: '#f6e9c9', strokeThickness: 3 }))
    .setOrigin(0.5, 1)
    .setDepth(40);
  const pista = escena.add
    .text(ancho / 2, alto - 44, T.pista, estilo(17, R.sombra, { fontStyle: 'italic', stroke: '#f6e9c9', strokeThickness: 3 }))
    .setOrigin(0.5, 1)
    .setDepth(40)
    .setAlpha(0);

  // ---------- lógica ----------
  let fallos = 0;
  let terminando = false;
  let caminando = 0;
  let cadencia = 0;

  const dirigirA = (a) => {
    // el ave deja su rama y se une a la bandada
    escena.tweens.killTweensOf(a.c);
    a.estado = 'vuela';
    escena.tweens.add({ targets: a.ala, scaleY: 0.3, duration: 110, yoyo: true, repeat: -1 });
    const n = bandada.length;
    bandada.push(a);
    puntos[n].fillStyle(hex('#c8962e'), 1);
    puntos[n].fillCircle(30 + n * 22, 30, 7);

    const nombre = escena.add.text(a.c.x, a.c.y - 20, T.nombres[n], estilo(20, R.sombra, { fontStyle: 'italic', stroke: '#f6e9c9', strokeThickness: 4 })).setOrigin(0.5).setDepth(41);
    escena.tweens.add({ targets: nombre, y: nombre.y - 46, alpha: 0, duration: 2200, delay: 400, onComplete: () => nombre.destroy() });
    if (bandada.length === AVES.length) escena.time.delayedCall(1500, final);
  };

  const llamar = (a) => {
    a.estado = 'responde';
    escena.tweens.killTweensOf(a.c);
    escena.time.delayedCall(260, () => escena.sonido.silbido(a.def.f, { duracion: 0.42, volumen: 0.09 }));
    escena.tweens.add({ targets: a.c, scale: 1.3, duration: 200, yoyo: true, delay: 260 });
    escena.time.delayedCall(780, () => dirigirA(a));
  };

  const silbar = () => {
    if (terminando) return;
    escena.sonido.silbido(1400);
    // la onda muestra hasta dónde llega el silbido
    const onda = escena.add.graphics().setDepth(9).setPosition(nino.x, nino.y - 44);
    const estadoOnda = { r: 8, a: 0.55 };
    escena.tweens.add({
      targets: estadoOnda,
      r: RANGO,
      a: 0,
      duration: 650,
      ease: 'Sine.easeOut',
      onUpdate: () => {
        onda.clear();
        onda.lineStyle(3, hex(R.sombra), estadoOnda.a);
        onda.strokeCircle(0, 0, estadoOnda.r);
      },
      onComplete: () => onda.destroy(),
    });
    const nota = escena.add.text(nino.x + 12, nino.y - 62, '♪', estilo(22, R.sombra)).setOrigin(0.5).setDepth(41);
    escena.tweens.add({ targets: nota, y: nota.y - 34, alpha: 0, duration: 900, onComplete: () => nota.destroy() });

    const cerca = aves
      .filter((a) => a.estado === 'posada' && Math.abs(a.def.x - nino.x) < RANGO)
      .sort((a, b) => Math.abs(a.def.x - nino.x) - Math.abs(b.def.x - nino.x))[0];
    if (cerca) {
      llamar(cerca);
    } else if (++fallos >= 2 && pista.alpha === 0) {
      escena.tweens.add({ targets: pista, alpha: 1, duration: 600 });
    }
  };

  const final = () => {
    if (terminando) return;
    terminando = true;
    ayuda.setVisible(false);
    pista.setVisible(false);
    const caja = escena.add.rectangle(ancho / 2, 118, 640, 110, hex(R.luz), 0.82).setDepth(40).setAlpha(0);
    caja.setStrokeStyle(2, hex(R.medio), 0.9);
    const texto = escena.add.text(ancho / 2, 118, T.final, estilo(21, R.sombra, { lineSpacing: 8, wordWrap: { width: 600 } })).setOrigin(0.5).setDepth(41).setAlpha(0);
    escena.tweens.add({ targets: [caja, texto], alpha: 1, duration: 800 });
    // las aves se dispersan hacia arriba
    bandada.forEach((a, i) => {
      escena.tweens.add({ targets: a.c, x: a.c.x + (i - 2) * 90, y: -40, duration: 2200, delay: 900 + i * 120, ease: 'Sine.easeIn' });
    });
    escena.time.delayedCall(4200, () => escena.terminar());
  };

  return {
    silbar,
    // para pruebas
    estado: () => ({ nino, aves, bandada }),

    saltar() {
      if (terminando) return;
      terminando = true;
      escena.terminar();
    },

    update(dt, t) {
      const a = escena.actions;
      if (!terminando) {
        // caminar con teclado o tocando los lados de la pantalla
        let dir = (a.presionada.derecha ? 1 : 0) - (a.presionada.izquierda ? 1 : 0);
        const p = escena.input.activePointer;
        if (p.isDown) {
          if (p.worldX < 250) dir = -1;
          else if (p.worldX > 550) dir = 1;
        }
        caminando = dir;
        nino.x = Phaser.Math.Clamp(nino.x + dir * VELOCIDAD * dt, 40, ancho - 40);
        if (dir !== 0) nino.setScale(dir, 1);
        if (a.alPresionar.interactuar) silbar();
      } else {
        caminando = 0;
      }

      // pasitos
      cadencia += caminando !== 0 ? dt * 11 : 0;
      const paso = caminando !== 0 ? Math.sin(cadencia) * 0.55 : 0;
      piernaI.setRotation(paso);
      piernaD.setRotation(-paso);
      nino.y = SUELO - (caminando !== 0 ? Math.abs(Math.sin(cadencia)) * 2 : 0);

      // la bandada gira alrededor del niño
      bandada.forEach((ave, i) => {
        const ang = t * 0.0016 + (i * Math.PI * 2) / AVES.length;
        const objetivoX = nino.x + Math.cos(ang) * (48 + (i % 2) * 16);
        const objetivoY = nino.y - 78 + Math.sin(ang) * 18;
        if (!terminando) {
          const k = Math.min(1, dt * 3.4);
          const dx = objetivoX - ave.c.x;
          ave.c.x += dx * k;
          ave.c.y += (objetivoY - ave.c.y) * k;
          if (Math.abs(dx) > 1) ave.c.setScale(dx > 0 ? 1 : -1, 1);
        }
      });
    },
  };
}
