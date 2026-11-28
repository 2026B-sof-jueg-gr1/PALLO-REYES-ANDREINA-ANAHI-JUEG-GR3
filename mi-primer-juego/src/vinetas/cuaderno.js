// =====================================================================
//  vinetas/cuaderno.js: alguien dibujaba cada árbol del bosque.
//  Mueve el lápiz con ← → y pulsa E (o toca el centro) para dibujar un
//  árbol. Cada uno sale distinto. Cuando llegas a la última página,
//  está en blanco y ya no puedes dibujar.
// =====================================================================

import { HISTORIA } from '../data/story.js';
import { R, hex, W, H, esTactil, estilo, cielo, textoFinal, direccion, accion } from './comun.js';

const PAPEL = { x: 90, y: 70, w: W - 180, h: H - 130 };
const TOTAL = 5;

export function crearCuaderno(escena) {
  const T = HISTORIA.vinetas.cuaderno;
  cielo(escena, '#d9c7a0', '#b89a6c');

  // la mesa y el cuaderno
  const hoja = escena.add.graphics().setDepth(3);
  hoja.fillStyle(0x000000, 0.18);
  hoja.fillRoundedRect(PAPEL.x + 6, PAPEL.y + 8, PAPEL.w, PAPEL.h, 6);
  hoja.fillStyle(hex('#f6efdc'), 1);
  hoja.fillRoundedRect(PAPEL.x, PAPEL.y, PAPEL.w, PAPEL.h, 6);
  hoja.lineStyle(1, hex('#cdb185'), 0.7);
  for (let y = PAPEL.y + 34; y < PAPEL.y + PAPEL.h - 10; y += 26) hoja.lineBetween(PAPEL.x + 18, y, PAPEL.x + PAPEL.w - 18, y);
  hoja.lineStyle(2, hex('#c58b8b'), 0.6);
  hoja.lineBetween(PAPEL.x + 44, PAPEL.y + 8, PAPEL.x + 44, PAPEL.y + PAPEL.h - 8);

  const dibujos = escena.add.graphics().setDepth(4);
  const lapiz = escena.add.graphics().setDepth(20);
  lapiz.lineStyle(5, hex('#c8962e'), 1);
  lapiz.lineBetween(0, 0, 22, -28);
  lapiz.fillStyle(hex('#3b2a1f'), 1);
  lapiz.fillTriangle(-5, 6, 4, 0, 0, -3);
  lapiz.setPosition(PAPEL.x + 140, PAPEL.y + PAPEL.h - 60);

  const marca = escena.add.text(W / 2, 30, T.titulo, estilo(26, R.sombra, { fontStyle: 'italic' })).setOrigin(0.5).setDepth(62).setAlpha(0);
  escena.tweens.add({ targets: marca, alpha: 1, duration: 900, hold: 2400, yoyo: true });
  const ayuda = escena.add.text(W / 2, H - 14, esTactil(escena) ? T.ayudaTactil : T.ayuda, estilo(14)).setOrigin(0.5, 1).setDepth(62);
  const cuenta = escena.add.text(PAPEL.x + PAPEL.w - 14, PAPEL.y + 14, `0 / ${TOTAL}`, estilo(16, R.medio, { strokeThickness: 0 })).setOrigin(1, 0).setDepth(21);

  let hechos = 0;
  let animando = false;
  let blanca = false;
  let terminando = false;
  const sitios = [];

  // Dibuja un árbol que crece poco a poco. Cada uno cambia de altura, ramas y copa.
  const dibujarArbol = (x, n) => {
    animando = true;
    const base = PAPEL.y + PAPEL.h - 40;
    const alto = 90 + ((n * 47) % 60);
    const forma = n % 3;                       // 0 redondo, 1 triangular, 2 con ramas
    const prog = { t: 0 };
    const anterior = dibujos;
    escena.tweens.add({
      targets: prog,
      t: 1,
      duration: 1500,
      onUpdate: () => {
        const g = escena.add.graphics().setDepth(4);   // se redibuja entero cada cuadro
        if (prog.last) prog.last.destroy();
        prog.last = g;
        g.lineStyle(3, hex('#3b2a1f'), 0.95);
        const tronco = Math.min(1, prog.t * 1.8);
        g.lineBetween(x, base, x, base - alto * tronco);
        const copa = Math.max(0, (prog.t - 0.4) / 0.6);
        if (copa > 0) {
          const cy = base - alto;
          if (forma === 0) {
            g.fillStyle(hex('#6f8f5a'), 0.35 * copa);
            g.fillCircle(x, cy - 10, 36 * copa);
            g.strokeCircle(x, cy - 10, 36 * copa);
          } else if (forma === 1) {
            g.fillStyle(hex('#6f8f5a'), 0.35 * copa);
            g.fillTriangle(x - 32 * copa, cy + 20, x + 32 * copa, cy + 20, x, cy - 46 * copa);
            g.strokeTriangle(x - 32 * copa, cy + 20, x + 32 * copa, cy + 20, x, cy - 46 * copa);
          } else {
            g.lineBetween(x, cy + 20, x - 30 * copa, cy - 14 * copa);
            g.lineBetween(x, cy + 6, x + 34 * copa, cy - 22 * copa);
            g.lineBetween(x, cy - 8, x - 18 * copa, cy - 40 * copa);
            g.fillStyle(hex('#6f8f5a'), 0.4 * copa);
            g.fillCircle(x - 30 * copa, cy - 16 * copa, 13 * copa);
            g.fillCircle(x + 34 * copa, cy - 24 * copa, 15 * copa);
            g.fillCircle(x - 18 * copa, cy - 44 * copa, 12 * copa);
          }
        }
        lapiz.setPosition(x + 6, base - alto * tronco);
      },
      onComplete: () => {
        // lo dibujado queda fijo en la hoja
        if (prog.last) { dibujos.fillStyle(0, 0); prog.last.setDepth(4); prog.last.__x = x; sitios.push(prog.last); }
        animando = false;
        hechos++;
        cuenta.setText(`${hechos} / ${TOTAL}`);
        if (hechos === TOTAL) pasarPagina();
      },
    });
  };

  const pasarPagina = () => {
    animando = true;
    escena.time.delayedCall(900, () => {
      // pasa la página: se borra el dibujo y queda en blanco
      escena.sonido.tono(300, { duracion: 0.25, volumen: 0.05, tipo: 'triangle' });
      escena.tweens.add({
        targets: sitios,
        alpha: 0,
        duration: 900,
        onComplete: () => {
          blanca = true;
          animando = false;
          cuenta.setText('');
          ayuda.setVisible(false);
          lapiz.setPosition(PAPEL.x + PAPEL.w / 2, PAPEL.y + PAPEL.h / 2);
          escena.tweens.add({ targets: lapiz, x: lapiz.x + 3, yoyo: true, repeat: -1, duration: 90 });   // el lápiz duda
          escena.time.delayedCall(1400, () => textoFinal(escena, T.final, H - 70));
          escena.time.delayedCall(6000, () => escena.terminar());
        },
      });
    });
  };

  return {
    estado: () => ({ hechos, blanca }),
    probar: () => {
      let i = 0;
      const siguiente = () => { if (i < TOTAL) { dibujarArbol(PAPEL.x + 90 + i * 120, i); i++; escena.time.delayedCall(1700, siguiente); } };
      siguiente();
    },
    saltar() { if (!terminando) { terminando = true; escena.terminar(); } },
    update(dt) {
      if (blanca || animando) return;
      const dir = direccion(escena);
      lapiz.x = Phaser.Math.Clamp(lapiz.x + dir * 170 * dt, PAPEL.x + 70, PAPEL.x + PAPEL.w - 60);
      if (accion(escena)) {
        // no se dibuja encima de otro árbol
        if (sitios.some((s) => s.__x !== undefined && Math.abs(s.__x - lapiz.x) < 60)) return;
        const x = lapiz.x;
        dibujarArbol(x, hechos);
        escena.sonido.tono(520, { duracion: 0.12, volumen: 0.05, tipo: 'triangle' });
      }
    },
  };
}
