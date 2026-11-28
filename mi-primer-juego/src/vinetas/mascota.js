// =====================================================================
//  vinetas/mascota.js: el perro que corría tras la pelota.
//  Alguien lanza la pelota desde la izquierda. Tú eres el perro: corre
//  con ← → (o toca los lados) para llegar a donde va a caer y atrápala.
//  Tres veces. Cada vez que vuelve, alguien le sonríe.
// =====================================================================

import { HISTORIA } from '../data/story.js';
import { R, hex, W, H, esTactil, estilo, cielo, suelo, textoFinal, direccion } from './comun.js';

const SUELO = 392;
const ATRAPAR = 3;

export function crearMascota(escena) {
  const T = HISTORIA.vinetas.mascota;
  cielo(escena, '#f6e9c9', '#e8d2a6');
  const lejos = escena.add.graphics().setDepth(1);
  lejos.fillStyle(hex('#cdb185'), 0.55);
  for (let i = 0; i < 9; i++) lejos.fillCircle(30 + i * 98, 350 + ((i * 37) % 34), 74 + ((i * 23) % 34));
  // unos cuantos árboles
  const arboles = escena.add.graphics().setDepth(2);
  [150, 420, 640].forEach((x, i) => {
    arboles.fillStyle(hex('#6a4a33'), 0.8);
    arboles.fillRect(x - 8, SUELO - 130 - i * 14, 16, 134 + i * 14);
    arboles.fillStyle(hex('#a98756'), 0.7);
    arboles.fillCircle(x, SUELO - 140 - i * 14, 50);
  });
  suelo(escena, SUELO, 3);

  // la persona que lanza (solo una silueta a la izquierda; nunca se le ve la cara)
  const persona = escena.add.graphics().setDepth(5);
  persona.fillStyle(hex(R.sombra), 1);
  persona.fillRoundedRect(22, SUELO - 78, 22, 70, 8);
  persona.fillCircle(33, SUELO - 90, 12);
  const brazo = escena.add.graphics().setDepth(5).setPosition(40, SUELO - 66);
  brazo.lineStyle(6, hex(R.sombra), 1);
  brazo.lineBetween(0, 0, 18, -4);

  // el perro
  const perro = escena.add.container(300, SUELO).setDepth(10);
  const colorPerro = hex('#b98d57');
  const borde = hex('#f6e9c9');
  const patas = [0, 1].map((i) => {
    const p = escena.add.graphics().setPosition(i === 0 ? -9 : 9, -10);
    p.lineStyle(7, borde, 1); p.lineBetween(0, 0, 0, 10);
    p.lineStyle(5, colorPerro, 1); p.lineBetween(0, 0, 0, 10);
    return p;
  });
  const cola = escena.add.graphics().setPosition(-18, -22);
  cola.lineStyle(6, borde, 1); cola.lineBetween(0, 0, -10, -10);
  cola.lineStyle(4, colorPerro, 1); cola.lineBetween(0, 0, -10, -10);
  const cuerpo = escena.add.graphics();
  cuerpo.fillStyle(borde, 1);
  cuerpo.fillEllipse(0, -20, 44, 22);
  cuerpo.fillCircle(24, -28, 12);
  cuerpo.fillStyle(colorPerro, 1);
  cuerpo.fillEllipse(0, -20, 40, 18);
  cuerpo.fillCircle(24, -28, 10);
  cuerpo.fillStyle(hex('#7a5430'), 1);
  cuerpo.fillTriangle(20, -36, 28, -36, 24, -22);   // oreja
  cuerpo.fillCircle(30, -29, 2);                      // nariz
  perro.add([cola, ...patas, cuerpo]);

  // la pelota
  const pelota = escena.add.circle(60, SUELO - 66, 8, hex('#c8962e'), 1).setDepth(11);
  pelota.setStrokeStyle(2, hex(R.sombra), 1);
  let vuelo = null;     // {x0, y0, vx, vy, t}
  let estado = 'espera';
  let atrapadas = 0;
  let terminando = false;

  const puntos = [0, 1, 2].map((i) => {
    const g = escena.add.graphics().setDepth(62);
    g.lineStyle(2, hex(R.sombra), 0.8);
    g.strokeCircle(30 + i * 22, 30, 7);
    return g;
  });
  const marca = escena.add.text(W / 2, 26, T.titulo, estilo(24, R.sombra, { fontStyle: 'italic' })).setOrigin(0.5).setDepth(62).setAlpha(0);
  escena.tweens.add({ targets: marca, alpha: 1, duration: 900, hold: 2200, yoyo: true });
  const ayuda = escena.add.text(W / 2, H - 14, esTactil(escena) ? T.ayudaTactil : T.ayuda, estilo(14)).setOrigin(0.5, 1).setDepth(62);

  const lanzar = () => {
    estado = 'vuela';
    const destino = Phaser.Math.Between(300, 720);
    const dur = 1.9;
    pelota.setPosition(60, SUELO - 66);
    // física simple de tiro: llega al suelo (SUELO - 8) justo en 'dur' segundos
    const g = 520;
    const x0 = 60;
    const y0 = SUELO - 66;
    vuelo = { x0, y0, vx: (destino - x0) / dur, vy: ((SUELO - 8) - y0 - 0.5 * g * dur * dur) / dur, g, t: 0, rebotes: 0 };
    escena.tweens.add({ targets: brazo, rotation: -0.9, duration: 120, yoyo: true });
    escena.sonido.tono(420, { duracion: 0.12, volumen: 0.05, tipo: 'triangle' });
  };

  const atrapar = () => {
    estado = 'trae';
    vuelo = null;
    atrapadas++;
    puntos[atrapadas - 1].fillStyle(hex('#c8962e'), 1);
    puntos[atrapadas - 1].fillCircle(30 + (atrapadas - 1) * 22, 30, 7);
    escena.sonido.tono(660, { duracion: 0.1, volumen: 0.07, tipo: 'square' });
    escena.sonido.tono(880, { inicio: 0.12, duracion: 0.12, volumen: 0.07, tipo: 'square' });
    const corazon = escena.add.text(perro.x, perro.y - 62, '♥', estilo(22, '#b4533c')).setOrigin(0.5).setDepth(41);
    escena.tweens.add({ targets: corazon, y: corazon.y - 36, alpha: 0, duration: 1100, onComplete: () => corazon.destroy() });
    escena.tweens.add({ targets: perro, y: SUELO - 14, yoyo: true, duration: 140, repeat: 2 });
    escena.time.delayedCall(900, () => {
      if (atrapadas >= ATRAPAR) return final();
      estado = 'espera';
      pelota.setPosition(60, SUELO - 66);
      escena.time.delayedCall(700, lanzar);
    });
  };

  const final = () => {
    if (terminando) return;
    terminando = true;
    ayuda.setVisible(false);
    textoFinal(escena, T.final);
    escena.time.delayedCall(4600, () => escena.terminar());
  };
  escena.time.delayedCall(1800, lanzar);

  let fase = 0;
  return {
    estado: () => ({ atrapadas, estado, perro, pelota }),
    probar() { perro.x = Phaser.Math.Clamp(pelota.x - 26, 70, W - 40); },
    saltar() { if (!terminando) { terminando = true; escena.terminar(); } },
    update(dt, t) {
      const dir = terminando ? 0 : direccion(escena);
      perro.x = Phaser.Math.Clamp(perro.x + dir * 190 * dt, 70, W - 70);
      if (dir !== 0) perro.setScale(dir, 1);
      fase += dir !== 0 ? dt * 16 : 0;
      patas[0].setRotation(dir !== 0 ? Math.sin(fase) * 0.7 : 0);
      patas[1].setRotation(dir !== 0 ? -Math.sin(fase) * 0.7 : 0);
      cola.setRotation(Math.sin(t * 0.016) * 0.5);   // la cola siempre se mueve

      if (estado === 'vuela' && vuelo) {
        vuelo.t += dt;
        pelota.x = vuelo.x0 + vuelo.vx * vuelo.t;
        pelota.y = vuelo.y0 + vuelo.vy * vuelo.t + 0.5 * vuelo.g * vuelo.t * vuelo.t;
        // se atrapa al pasar cerca de la boca del perro, ya bajando
        const bocaX = perro.x + 26 * perro.scaleX;
        if (vuelo.vy + vuelo.g * vuelo.t > 0 && Math.abs(pelota.x - bocaX) < 36 && pelota.y > SUELO - 60) {
          pelota.setVisible(false);
          atrapar();
        } else if (pelota.y >= SUELO - 8) {
          // no llegó: rebota (sin salirse de la pantalla) y al tercer bote se queda quieta en el suelo
          const rebotes = vuelo.rebotes + 1;
          let vx = vuelo.vx * 0.5;
          let x = pelota.x;
          if (x > W - 60) { x = W - 60; vx = -Math.abs(vx); }
          if (x < 90) { x = 90; vx = Math.abs(vx); }
          if (rebotes >= 3) {
            estado = 'suelo';
            vuelo = null;
            pelota.setPosition(x, SUELO - 8);
          } else {
            vuelo = { x0: x, y0: SUELO - 8, vx, vy: -230 / rebotes, g: vuelo.g, t: 0, rebotes };
          }
        }
      } else if (estado === 'suelo') {
        // la pelota quedó en el suelo: basta con llegar hasta ella
        if (Math.abs(pelota.x - (perro.x + 26 * perro.scaleX)) < 40) {
          pelota.setVisible(false);
          atrapar();
        }
      } else if (estado === 'trae') {
        pelota.setVisible(true).setPosition(perro.x + 26 * perro.scaleX, perro.y - 28);
      }
      if (estado === 'espera') pelota.setVisible(true);
    },
  };
}
