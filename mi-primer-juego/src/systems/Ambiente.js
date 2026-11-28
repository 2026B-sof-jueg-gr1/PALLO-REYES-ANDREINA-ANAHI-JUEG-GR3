// =====================================================================
//  Ambiente.js: detalles de luz y de aire del bosque.
//  - Rayos de sol que entran entre los árboles (solo en el claro).
//  - Hojas que caen (claro) y brasas violetas que suben (oscuro).
//  Todo se apaga o enciende solo según dónde esté Sylva.
// =====================================================================

import { PANTALLA, EFECTOS, NUM } from '../config.js';
import { grupoFijo } from './Pantalla.js';

// Una hojita dibujada por código (se comparte con La copa)
export function texturaHoja(escena) {
  if (escena.textures.exists('hoja')) return;
  const lienzo = escena.textures.createCanvas('hoja', 12, 8);
  const c = lienzo.getContext();
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(6, 4, 5.5, 3, -0.4, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.25)';
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(1.5, 6);
  c.lineTo(10.5, 2);
  c.stroke();
  lienzo.refresh();
}

export class Ambiente {
  constructor(escena) {
    const { ancho, alto } = PANTALLA;
    texturaHoja(escena);
    this.k = EFECTOS.particulas;

    // ---------- rayos de sol (pegados a la pantalla) ----------
    const g = escena.add.graphics().setBlendMode('ADD');
    const rayos = [
      { x: 90, w: 60, a: 0.1 }, { x: 250, w: 90, a: 0.07 }, { x: 430, w: 50, a: 0.11 },
      { x: 590, w: 100, a: 0.07 }, { x: 740, w: 55, a: 0.09 },
    ];
    for (const r of rayos) {
      g.fillStyle(0xfff2b0, r.a);
      g.fillPoints(
        [{ x: r.x, y: -20 }, { x: r.x + r.w, y: -20 }, { x: r.x + r.w - 170, y: alto + 20 }, { x: r.x - 170 - r.w * 0.2, y: alto + 20 }],
        true,
      );
    }
    this.rayos = grupoFijo(escena, 9, [g]);

    // ---------- hojas que caen y brasas que suben ----------
    this.hojas = escena.add.particles(0, 0, 'hoja', {
      emitting: false,
      x: { min: 0, max: ancho / 1.1 },
      speedX: { min: -22, max: 16 },
      speedY: { min: 16, max: 40 },
      lifespan: { min: 7000, max: 10000 },
      rotate: { min: 0, max: 360 },
      scale: { min: 0.7, max: 1.3 },
      alpha: { start: 0.9, end: 0 },
      tint: [0x6fcf6a, 0xd6ff9e, 0xffe49a, 0x3fa97a],
      frequency: 700 / this.k,
    }).setDepth(15);
    this.brasas = escena.add.particles(0, 0, 'mota_violeta', {
      emitting: false,
      x: { min: 0, max: ancho / 1.1 },
      speedX: { min: -10, max: 10 },
      speedY: { min: -26, max: -8 },
      lifespan: { min: 5000, max: 8000 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.8, end: 0 },
      blendMode: 'ADD',
      frequency: 520 / this.k,
    }).setDepth(15);
  }

  // oscuro/sereno: 0..1 (de Game.ambienteEn)
  update(tiempo, cam, oscuro, sereno) {
    const claro = 1 - Math.max(oscuro, sereno * 0.7);
    this.rayos.setAlpha(claro * (0.75 + 0.25 * Math.sin(tiempo * 0.0007)));
    this.rayos.x = Math.sin(tiempo * 0.0004) * 14;

    const cx = cam.scrollX;
    const cy = cam.scrollY;
    this.hojas.setPosition(cx, cy - 12);
    this.brasas.setPosition(cx, cy + 460);
    this.hojas.emitting = claro > 0.6;
    this.brasas.emitting = oscuro > 0.5;
  }
}
