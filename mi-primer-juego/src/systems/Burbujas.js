// =====================================================================
//  Burbujas.js: burbujas de pensamiento sobre la cabeza de Sylva mientras
//  camina ("¿quién soy?", "¿qué hago aquí?"). Cerca de la caja musical,
//  los pensamientos se vuelven pistas: una melodía que señala hacia
//  la pieza que falta. Los textos están en data/story.js (pensamientos).
// =====================================================================

import { BURBUJAS, DIALOGO } from '../config.js';

const TONOS = {
  neutro: { relleno: 0xf6fff9, borde: 0x7fd0b8, texto: '#2b5a52' },
  triste: { relleno: 0xece8ff, borde: 0x9a90e0, texto: '#3c3478' },
};

export class Burbujas {
  constructor(scene) {
    this.scene = scene;
    this.actual = null;
    this.espera = BURBUJAS.primera;   // ms de caminata antes de la próxima burbuja
  }

  // Muestra un pensamiento ahora (por ejemplo, al recoger una pieza)
  pensar(texto, tono = 'neutro') {
    this.quitar();
    const s = this.scene;
    const estilo = TONOS[tono] || TONOS.neutro;

    const t = s.add
      .text(0, 0, texto, {
        fontFamily: DIALOGO.fuente,
        fontStyle: 'italic',
        fontSize: '15px',
        color: estilo.texto,
        align: 'center',
        wordWrap: { width: 270 },
      })
      .setOrigin(0.5);
    const w = t.width + 28;
    const h = t.height + 16;

    const g = s.add.graphics();
    g.lineStyle(1.6, estilo.borde, 0.95);
    g.fillStyle(estilo.relleno, 0.92);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(h / 2, 18));
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, Math.min(h / 2, 18));
    // los circulitos que unen la burbuja con su cabeza
    for (const [cx, cy, r] of [[-w * 0.08, h / 2 + 8, 5], [-w * 0.08 - 6, h / 2 + 19, 3.2]]) {
      g.fillCircle(cx, cy, r);
      g.strokeCircle(cx, cy, r);
    }

    const cont = s.add.container(0, 0, [g, t]).setDepth(40).setAlpha(0).setScale(0.6);
    const j = s.jugadora;
    cont.setPosition(j.x + 18, j.y - 74);

    s.tweens.add({ targets: cont, alpha: 1, scale: 1, duration: 450, ease: 'Back.easeOut' });
    this.actual = { cont, tiempo: 0, vida: BURBUJAS.duracion, saliendo: false };
  }

  quitar() {
    if (!this.actual) return;
    const { cont } = this.actual;
    this.scene.tweens.killTweensOf(cont);
    cont.destroy();
    this.actual = null;
  }

  // dt en segundos. caminando: Sylva se mueve. libre: no hay diálogo ni recuerdo en curso.
  // elegir: función que devuelve { texto, tono } o null
  update(dt, caminando, libre, elegir) {
    const s = this.scene;

    if (!libre) {
      // un diálogo o un recuerdo: la burbuja se va y la cuenta se detiene
      if (this.actual) this.quitar();
      return;
    }

    if (this.actual) {
      const a = this.actual;
      a.tiempo += dt * 1000;
      const j = s.jugadora;
      // flota y sigue a Sylva con un poquito de retraso, como un pensamiento
      const subida = Math.min(a.tiempo / a.vida, 1) * 14;
      const metaX = j.x + (s.miraDerecha ? 18 : -18);
      const metaY = j.y - 74 - subida + Math.sin(a.tiempo * 0.003) * 2;
      a.cont.x += (metaX - a.cont.x) * Math.min(1, dt * 4);
      a.cont.y += (metaY - a.cont.y) * Math.min(1, dt * 6);

      if (!a.saliendo && a.tiempo > a.vida) {
        a.saliendo = true;
        s.tweens.add({
          targets: a.cont,
          alpha: 0,
          scale: 0.8,
          duration: 600,
          onComplete: () => {
            if (this.actual === a) {
              a.cont.destroy();
              this.actual = null;
            }
          },
        });
      }
      return;
    }

    if (caminando) {
      this.espera -= dt * 1000;
      if (this.espera <= 0) {
        const p = elegir();
        if (p) this.pensar(p.texto, p.tono);
        this.espera = BURBUJAS.minimo + Math.random() * (BURBUJAS.maximo - BURBUJAS.minimo);
      }
    }
  }
}
