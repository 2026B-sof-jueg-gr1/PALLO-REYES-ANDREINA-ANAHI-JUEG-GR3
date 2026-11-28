// =====================================================================
//  SylvaZona.js: el control de Sylva dentro de Las raíces y La copa.
//  Una física pequeña y simple (sin el motor de Phaser): camina, salta
//  con las botas y aterriza sobre plataformas. Todas las plataformas
//  se pisan desde arriba; las de tipo 'suelo' además bloquean de lado.
//
//  plataforma = { x, y, w, h, tipo: 'suelo' | 'rama', activa?: () => bool }
// =====================================================================

import { FISICA } from '../config.js';
import { direccion, toqueCentro } from '../vinetas/comun.js';
import { Elasticidad } from './SylvaViva.js';

const MEDIO_ANCHO = 9;
const ALTO = 40;

export function crearSylvaZona(escena, x, yPies, profundidad = 20) {
  const spr = escena.add.image(x, yPies, 'sylva_quieta').setOrigin(0.5, 1).setDepth(profundidad);
  const s = {
    spr, x, y: yPies, vx: 0, vy: 0,
    suelo: false, sobre: null, miraDer: true,
    coyote: 0, buffer: 0, fase: 0,
    seguro: { x, y: yPies },
    bloqueada: false,
    limites: [20, 780],
    saltos: 0,
    el: new Elasticidad(),
  };

  s.saltar = () => { s.buffer = FISICA.tiempoBufferSalto / 1000; };

  s.update = (dt, plataformas) => {
    const a = escena.actions;
    const dir = s.bloqueada ? 0 : direccion(escena);
    if (!s.bloqueada && (a.alPresionar.saltar || toqueCentro(escena))) s.saltar();

    // movimiento horizontal con un poco de inercia
    const meta = dir * FISICA.velocidad;
    const paso = (dir !== 0 ? FISICA.aceleracion : FISICA.friccion) * dt;
    s.vx = Math.abs(meta - s.vx) <= paso ? meta : s.vx + Math.sign(meta - s.vx) * paso;
    if (dir !== 0) s.miraDer = dir > 0;

    s.coyote = s.suelo ? FISICA.tiempoCoyote / 1000 : Math.max(0, s.coyote - dt);
    s.buffer = Math.max(0, s.buffer - dt);
    if (s.buffer > 0 && s.coyote > 0 && !s.bloqueada) {
      s.vy = FISICA.saltoBotas;
      s.buffer = 0;
      s.coyote = 0;
      s.suelo = false;
      s.saltos++;
      escena.sonido.tono(360, { duracion: 0.08, volumen: 0.04, tipo: 'triangle' });
    }
    s.vy = Math.min(FISICA.caidaMaxima, s.vy + FISICA.gravedad * dt);

    // ----- horizontal (los suelos bloquean de lado) -----
    let nx = Phaser.Math.Clamp(s.x + s.vx * dt, s.limites[0], s.limites[1]);
    for (const p of plataformas) {
      if (p.tipo !== 'suelo' || (p.activa && !p.activa())) continue;
      const dentroY = s.y > p.y + 8 && s.y - ALTO < p.y + p.h;
      if (!dentroY) continue;
      if (nx + MEDIO_ANCHO > p.x && nx - MEDIO_ANCHO < p.x + p.w) {
        nx = s.x < p.x + p.w / 2 ? p.x - MEDIO_ANCHO : p.x + p.w + MEDIO_ANCHO;
        s.vx = 0;
      }
    }
    s.x = nx;

    // ----- vertical (aterriza desde arriba) -----
    const yAntes = s.y;
    let ny = s.y + s.vy * dt;
    s.suelo = false;
    s.sobre = null;
    if (s.vy >= 0) {
      for (const p of plataformas) {
        if (p.activa && !p.activa()) continue;
        if (s.x + MEDIO_ANCHO <= p.x || s.x - MEDIO_ANCHO >= p.x + p.w) continue;
        if (yAntes <= p.y + 2 && ny >= p.y) {
          ny = p.y;
          s.vy = 0;
          s.suelo = true;
          s.sobre = p;
          if (p.tipo === 'suelo') s.seguro = { x: Phaser.Math.Clamp(s.x, p.x + 30, p.x + p.w - 30), y: p.y };
          break;
        }
      }
    } else {
      // al subir, un suelo grueso bloquea la cabeza
      for (const p of plataformas) {
        if (p.tipo !== 'suelo' || (p.activa && !p.activa())) continue;
        if (s.x + MEDIO_ANCHO <= p.x || s.x - MEDIO_ANCHO >= p.x + p.w) continue;
        if (yAntes - ALTO >= p.y + p.h && ny - ALTO < p.y + p.h) { ny = p.y + p.h + ALTO; s.vy = 0; }
      }
    }
    s.y = ny;

    // ----- dibujo -----
    s.fase += Math.abs(s.vx) > 20 && s.suelo ? dt * 9 : 0;
    let tex = 'sylva_quieta';
    if (!s.suelo) tex = 'sylva_salto';
    else if (Math.abs(s.vx) > 20) tex = ['sylva_paso1', 'sylva_quieta', 'sylva_paso2', 'sylva_quieta'][Math.floor(s.fase) % 4];
    s.el.actualizar(dt, escena.time.now, s.suelo, s.vx, s.vy, false);
    s.spr.setTexture(tex).setPosition(s.x, s.y).setFlipX(!s.miraDer).setScale(s.el.sx, s.el.sy).setRotation(s.el.rot);
  };

  s.colocar = (nx, ny) => { s.x = nx; s.y = ny; s.vx = 0; s.vy = 0; s.spr.setPosition(nx, ny); };
  return s;
}
