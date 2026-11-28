// =====================================================================
//  SylvaViva.js: que Sylva se sienta viva.
//  - Elasticidad: respira quieta, se estira al saltar, se aplasta un
//    poquito al aterrizar y se inclina al correr.
//  - SylvaViva: en el juego principal dibuja a Sylva con esos efectos
//    (el cuerpo de física no se toca) y le añade un halo de luz suave
//    que cambia con el ambiente: dorado en el claro, violeta en lo oscuro.
// =====================================================================

import { FISICA, EFECTOS, NUM } from '../config.js';
import { texturasLuz } from '../vinetas/comun.js';

const SQUASH = 0.16;      // segundos que dura el aplastón al aterrizar
const STRETCH = 0.14;     // segundos del estirón al despegar

// Calcula escala e inclinación a partir del estado (sin depender de Phaser)
export class Elasticidad {
  constructor() {
    this.sx = 1;
    this.sy = 1;
    this.rot = 0;
    this.suelo = true;
    this.vyAntes = 0;
    this.aplastar = 0;
    this.amplitud = 0;
    this.estirar = 0;
  }

  // suelo: ¿pisa?  vx, vy: velocidades (px/s)  pulso: 1 = recordando (late despacio)
  actualizar(dt, t, suelo, vx, vy, pulso = false) {
    if (suelo && !this.suelo && this.vyAntes > 150) {
      this.aplastar = SQUASH;
      this.amplitud = Math.min(1, 0.4 + this.vyAntes / 600);
    }
    if (!suelo && this.suelo && vy < -100) this.estirar = STRETCH;
    this.suelo = suelo;
    this.vyAntes = vy;
    this.aplastar = Math.max(0, this.aplastar - dt);
    this.estirar = Math.max(0, this.estirar - dt);

    let sx = 1;
    let sy = 1;
    let rot = 0;
    const corre = Math.abs(vx) > 20;
    if (suelo) {
      if (corre) rot = (vx / FISICA.velocidad) * 0.07;
      else {
        const r = Math.sin(t * 0.0028);          // respiración
        sy = 1 + 0.018 * r;
        sx = 1 - 0.01 * r;
      }
    } else {
      const v = Math.min(1, Math.abs(vy) / 600);
      sy = 1 + 0.07 * v;
      sx = 1 - 0.05 * v;
      rot = (vx / FISICA.velocidad) * 0.05;
    }
    if (this.aplastar > 0) {
      const k = (this.aplastar / SQUASH) * this.amplitud;
      sy *= 1 - 0.14 * k;
      sx *= 1 + 0.12 * k;
    }
    if (this.estirar > 0) {
      const k = this.estirar / STRETCH;
      sy *= 1 + 0.08 * k;
      sx *= 1 - 0.06 * k;
    }
    if (pulso) {
      const p = 1 + 0.03 * Math.sin(t * 0.008);
      sx *= p;
      sy *= p;
    }
    const f = Math.min(1, dt * 18);
    this.sx += (sx - this.sx) * f;
    this.sy += (sy - this.sy) * f;
    this.rot += (rot - this.rot) * f;
  }
}

export class SylvaViva {
  constructor(escena, jugadora, profundidad) {
    this.e = escena;
    this.j = jugadora;
    texturasLuz(escena);
    this.el = new Elasticidad();

    // la física sigue en "jugadora" (invisible); esta imagen es la que se ve
    jugadora.setAlpha(0);
    this.vis = escena.add.image(jugadora.x, jugadora.y, 'sylva_quieta').setOrigin(0.5, 1).setDepth(profundidad);
    this.halo = escena.add
      .image(jugadora.x, jugadora.y, 'halo_suave')
      .setDepth(profundidad - 1)
      .setBlendMode('ADD')
      .setAlpha(0.2);

    // contorno luminoso suave (solo calidad alta)
    if (EFECTOS.filtros && escena.renderer.type === Phaser.WEBGL) {
      try {
        this.vis.enableFilters();
        this.vis.filters.internal.addGlow(NUM.dorado, 1.6, 0, 1);
      } catch (err) { /* sin filtro se ve igual */ }
    }
  }

  update(dt, t, textura, miraDerecha, oscuro, farol, recordando) {
    const j = this.j;
    const b = j.body;
    const suelo = b.blocked.down || b.touching.down;
    this.el.actualizar(dt, t, suelo, b.velocity.x, b.velocity.y, recordando);

    if (this.vis.texture.key !== textura) this.vis.setTexture(textura);
    this.vis.setFlipX(!miraDerecha);
    this.vis.setPosition(j.x, b.bottom);
    this.vis.setScale(this.el.sx, this.el.sy);
    this.vis.setRotation(this.el.rot);

    // halo: dorado con el farol o en el claro, violeta claro en lo oscuro; late suavemente
    const latido = 1 + 0.06 * Math.sin(t * 0.003);
    this.halo.setPosition(j.x, j.y - 6);
    this.halo.setScale((farol ? 1.25 : 0.9) * latido * (recordando ? 1.3 : 1));
    this.halo.setTint(oscuro > 0.5 && !farol ? NUM.violetaClaro : NUM.dorado);
    this.halo.setAlpha((0.14 + 0.2 * oscuro + (farol ? 0.1 : 0)) * (recordando ? 1.5 : 1));
  }
}
