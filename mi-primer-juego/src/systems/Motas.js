// =====================================================================
//  Motas.js: motas de luz flotando por la pantalla. Doradas en el
//  bosque claro y violetas (luciérnagas) en el bosque sereno.
//
//  Hay dos planos: las LEJANAS (pequeñas, tenues, casi quietas) y las
//  CERCANAS (grandes, más brillantes). Al moverse la cámara se desplazan
//  distinto (parallax), lo que da profundidad. Además, cuantos más
//  recuerdos recoge Sylva, más motas despiertan: el bosque revive.
// =====================================================================

import { PANTALLA } from '../config.js';
import { grupoFijo } from './Pantalla.js';

const PLANOS = {
  lejos: { escala: [0.35, 0.7], alfa: 0.55, velocidad: 0.5, parallax: 0.12 },
  cerca: { escala: [1.3, 2.1], alfa: 1, velocidad: 1.4, parallax: 0.45 },
};

export class Motas {
  constructor(scene, cantidad = 28) {
    this.lista = [];
    this.textura = 'mota_dorada';
    const imagenes = [];
    for (let i = 0; i < cantidad; i++) {
      const plano = i % 3 === 0 ? 'cerca' : 'lejos';
      const def = PLANOS[plano];
      const img = scene.add
        .image(0, 0, 'mota_dorada')
        .setBlendMode('ADD');
      imagenes.push(img);
      this.lista.push({
        img,
        plano: def,
        x: Math.random() * PANTALLA.ancho,
        y: Math.random() * PANTALLA.alto,
        vx: (Math.random() - 0.5) * 14 * def.velocidad,
        vy: (-2 - Math.random() * 8) * def.velocidad,
        fase: Math.random() * Math.PI * 2,
        escala: def.escala[0] + Math.random() * (def.escala[1] - def.escala[0]),
        orden: i / cantidad,     // 0..1: las primeras despiertan antes
        vis: 1,
      });
    }
    grupoFijo(scene, 25, imagenes);
  }

  // oscuro y sereno van de 0 a 1.
  // camaraX: desplazamiento de la cámara (para el parallax). progreso: 0..1, recuerdos recogidos.
  update(tiempoMs, dt, oscuro, sereno, camaraX = 0, progreso = 1) {
    const queTextura = sereno > 0.5 ? 'mota_violeta' : 'mota_dorada';
    const cambiar = queTextura !== this.textura;
    if (cambiar) this.textura = queTextura;

    const visibilidad = 1 - 0.85 * oscuro;
    const despiertas = 0.45 + 0.55 * progreso;   // fracción de motas activas
    const ancho = PANTALLA.ancho + 20;
    for (const m of this.lista) {
      m.x += m.vx * dt + Math.sin(tiempoMs * 0.0006 + m.fase) * 0.15;
      m.y += m.vy * dt;
      if (m.y < -10) m.y = PANTALLA.alto + 10;

      // posición en pantalla: se desplaza con la cámara según su plano y da la vuelta por los bordes
      const px = (((m.x - camaraX * m.plano.parallax) % ancho) + ancho) % ancho - 10;
      m.img.setPosition(px, m.y);

      m.vis += ((m.orden < despiertas ? 1 : 0) - m.vis) * Math.min(1, dt * 1.5);

      if (cambiar) m.img.setTexture(this.textura);
      const parpadeo = 0.5 + 0.5 * Math.sin(tiempoMs * 0.0015 + m.fase);
      m.img.setAlpha((0.2 + 0.5 * parpadeo) * visibilidad * m.plano.alfa * m.vis);
      m.img.setScale(m.escala * (0.8 + 0.3 * parpadeo));
    }
  }
}
