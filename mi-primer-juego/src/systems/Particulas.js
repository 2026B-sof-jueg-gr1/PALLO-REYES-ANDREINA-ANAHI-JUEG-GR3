// =====================================================================
//  Particulas.js: pequeños efectos de partículas (polvo al pisar, estallido
//  de luz al recoger un recuerdo). Usa las motas de luz que ya se dibujan
//  en textures.js, así que no hace falta ningún archivo nuevo.
//  La cantidad se ajusta con EFECTOS.particulas en config.js.
// =====================================================================

import { EFECTOS, NUM } from '../config.js';

const PROFUNDIDAD = 21;   // delante de Sylva (20) y detrás de la oscuridad (30)

export class Particulas {
  constructor(scene) {
    this.k = EFECTOS.particulas;

    // Estallido de luz: dorado (recuerdo feliz) y violeta (triste)
    const estallido = (textura) =>
      scene.add
        .particles(0, 0, textura, {
          emitting: false,
          speed: { min: 40, max: 170 },
          lifespan: { min: 800, max: 1500 },
          scale: { start: 1.5, end: 0 },
          alpha: { start: 0.95, end: 0 },
          gravityY: -35,
          blendMode: 'ADD',
        })
        .setDepth(PROFUNDIDAD);
    this.luzDorada = estallido('mota_dorada');
    this.luzVioleta = estallido('mota_violeta');

    // Polvo al pisar: verde claro en el bosque claro, violeta en el oscuro
    const polvo = (tinte) =>
      scene.add
        .particles(0, 0, 'mota_dorada', {
          emitting: false,
          speedX: { min: -60, max: 60 },
          speedY: { min: -40, max: -8 },
          lifespan: { min: 320, max: 560 },
          scale: { start: 0.65, end: 0 },
          alpha: { start: 0.5, end: 0 },
          tint: tinte,
        })
        .setDepth(PROFUNDIDAD);
    this.polvoClaro = polvo(0xd6ff9e);
    this.polvoOscuro = polvo(NUM.violetaClaro);
  }

  cantidad(n) {
    return Math.max(1, Math.round(n * this.k));
  }

  // tipo: 'feliz' | 'triste' | 'pieza'
  recuerdo(x, y, tipo) {
    const emisor = tipo === 'feliz' ? this.luzDorada : this.luzVioleta;
    emisor.explode(this.cantidad(28), x, y);
  }

  // Una ráfaga suave de luz (por ejemplo, cuando brotan flores)
  brote(x, y) {
    this.luzDorada.explode(this.cantidad(12), x, y);
  }

  aterrizar(x, y, oscuro) {
    (oscuro > 0.5 ? this.polvoOscuro : this.polvoClaro).explode(this.cantidad(8), x, y);
  }

  paso(x, y, oscuro) {
    (oscuro > 0.5 ? this.polvoOscuro : this.polvoClaro).explode(this.cantidad(2), x, y);
  }
}
