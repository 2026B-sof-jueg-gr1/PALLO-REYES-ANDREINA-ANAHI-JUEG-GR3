// =====================================================================
//  vinetas/botas.js: el niño que corría todos los días.
//  Alterna ← y → (o toca los lados) para correr. Mientras más rápido
//  vas, más rápido corre el bosque contigo. Un día, el niño deja de venir.
// =====================================================================

import { HISTORIA } from '../data/story.js';
import { R, hex, W, H, esTactil, estilo, cielo, suelo, textoFinal, crearNino } from './comun.js';

const SUELO = 392;
const META = 100;       // metros que hay que correr

export function crearBotas(escena) {
  const T = HISTORIA.vinetas.botas;
  cielo(escena, '#f6e9c9', '#e8d2a6');

  // tres capas de árboles que pasan a distinta velocidad
  const capas = [
    { color: '#cdb185', alfa: 0.55, vel: 0.25, y: 345, tam: 70, sep: 120 },
    { color: '#a98756', alfa: 0.7, vel: 0.55, y: 380, tam: 90, sep: 170 },
    { color: '#6a4a33', alfa: 0.95, vel: 1.1, y: 400, tam: 120, sep: 260 },
  ].map((def, i) => {
    const g = escena.add.graphics().setDepth(1 + i);
    const ancho = W + def.sep * 2;
    for (let x = 0; x < ancho; x += def.sep) {
      const alto = def.tam + ((x * 31) % 40);
      g.fillStyle(hex(def.color), def.alfa);
      g.fillRect(x - 7, def.y - alto, 14, alto);
      g.fillCircle(x, def.y - alto, def.tam * 0.45);
      g.fillCircle(x + 24, def.y - alto + 14, def.tam * 0.3);
    }
    g.x = 0;
    return { g, def, ancho };
  });
  suelo(escena, SUELO, 4);
  const camino = escena.add.graphics().setDepth(5);
  camino.fillStyle(hex('#a98756'), 0.85);
  camino.fillRect(0, SUELO + 4, W, 22);

  const marcas = escena.add.graphics().setDepth(5);   // rayitas del suelo que pasan rápido
  let fase = 0;

  const nino = crearNino(escena, 220, SUELO + 6, 10);

  // medidor de distancia
  const barra = escena.add.graphics().setDepth(62);
  const dibujarBarra = (p) => {
    barra.clear();
    barra.fillStyle(hex(R.sombra), 0.25);
    barra.fillRoundedRect(W / 2 - 150, 30, 300, 10, 5);
    barra.fillStyle(hex('#c8962e'), 1);
    barra.fillRoundedRect(W / 2 - 150, 30, 300 * p, 10, 5);
  };
  dibujarBarra(0);
  const ayuda = escena.add.text(W / 2, H - 14, esTactil(escena) ? T.ayudaTactil : T.ayuda, estilo(14)).setOrigin(0.5, 1).setDepth(62);
  const marca = escena.add.text(W / 2, 64, T.titulo, estilo(24, R.sombra, { fontStyle: 'italic' })).setOrigin(0.5).setDepth(62).setAlpha(0);
  escena.tweens.add({ targets: marca, alpha: 1, duration: 900, hold: 2200, yoyo: true });

  let velocidad = 0;        // 0..1
  let distancia = 0;
  let ultimo = 0;           // último lado pisado (-1 izq, 1 der)
  let estado = 'corre';     // corre -> se_va -> fin
  let pasoSonado = 0;

  const paso = (lado) => {
    if (estado !== 'corre' || lado === ultimo) return;     // hay que ALTERNAR los lados
    ultimo = lado;
    velocidad = Math.min(1, velocidad + 0.13);
    escena.sonido.tono(120 + velocidad * 60, { duracion: 0.05, volumen: 0.05, tipo: 'triangle' });
  };
  escena.input.on('pointerdown', (p) => {
    if (p.worldX < W / 2) paso(-1);
    else paso(1);
  });

  const irse = () => {
    estado = 'se_va';
    ayuda.setVisible(false);
    // el niño se desvanece mientras el bosque sigue corriendo un rato
    escena.tweens.add({ targets: nino.c, alpha: 0, duration: 2200, ease: 'Sine.easeIn' });
    escena.time.delayedCall(1800, () => textoFinal(escena, T.final));
    escena.time.delayedCall(6200, () => escena.terminar());
  };

  return {
    estado: () => ({ velocidad, distancia, estado }),
    probar() { distancia = META - 1; velocidad = 1; },
    saltar() { if (estado !== 'fin') { estado = 'fin'; escena.terminar(); } },
    update(dt) {
      const a = escena.actions;
      if (a.alPresionar.izquierda) paso(-1);
      if (a.alPresionar.derecha) paso(1);

      if (estado === 'corre') {
        velocidad = Math.max(0, velocidad - dt * 0.45);   // si dejas de correr, frenas
        distancia += velocidad * dt * 14;
        dibujarBarra(Math.min(1, distancia / META));
        if (distancia >= META) irse();
      } else if (estado === 'se_va') {
        velocidad = Math.max(0.25, velocidad - dt * 0.05);  // el bosque sigue, ahora sin él
      }

      const v = velocidad;
      capas.forEach((c) => {
        c.g.x -= v * c.def.vel * 380 * dt;
        if (c.g.x <= -c.def.sep * 2) c.g.x += c.def.sep * 2;
      });
      fase = (fase + v * 520 * dt) % 60;
      marcas.clear();
      marcas.lineStyle(3, hex(R.sombra), 0.5);
      for (let x = -fase; x < W; x += 60) marcas.lineBetween(x, SUELO + 16, x + 22, SUELO + 16);

      // el niño corre más inclinado y con pasos más rápidos
      nino.c.setScale(1, 1);
      nino.c.rotation = 0.08 + v * 0.14;
      nino.andar(v > 0.05 ? 1 : 0, dt * (0.5 + v * 1.6));
      nino.c.setScale(1, 1);
      pasoSonado += v * dt;
    },
  };
}
