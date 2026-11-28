// =====================================================================
//  Copa.js: LA COPA (Acto III). Sylva sube por las ramas del árbol más
//  alto (aquí sí hacen falta las botas) mientras el cielo pasa de la
//  noche al amanecer. Arriba, con la primera luz, ocurre la elección
//  final: qué hacer con todo lo que guarda.
// =====================================================================

import { PALETA } from '../config.js';
import { HISTORIA } from '../data/story.js';
import { ZonaBase } from './ZonaBase.js';
import { crearSylvaZona } from '../systems/SylvaZona.js';
import { texturaHoja } from '../systems/Ambiente.js';
import { hex, W, H, esTactil, estilo, texturasLuz, degradado, paginar, elegirOpcion } from '../vinetas/comun.js';

const MUNDO_H = 1750;
const BASE_Y = 1650;
const PASO = 115;
const RAMAS_N = 12;
const CIMA_Y = BASE_Y - PASO * (RAMAS_N + 1);   // la rama de arriba

// Las ramas suben alternando de lado, con un poco de variación
function generarRamas() {
  const ramas = [];
  for (let i = 1; i <= RAMAS_N; i++) {
    const izq = i % 2 === 1;
    const var_ = ((i * 37) % 60) - 30;
    ramas.push({ x: (izq ? 250 : 470) + var_ * 0.5, y: BASE_Y - PASO * i, w: 190, h: 14, tipo: 'rama' });
  }
  ramas.push({ x: 200, y: CIMA_Y, w: 400, h: 16, tipo: 'rama' });
  return ramas;
}

export class CopaScene extends ZonaBase {
  constructor() {
    super('Copa');
  }

  construir() {
    const T = HISTORIA.zonas.copa;
    texturasLuz(this);

    // ---------- cielo: noche abajo del todo y amanecer cuando subes ----------
    degradado(this, PALETA.amanecer.cielo, 0).setScrollFactor(0);
    this.noche = degradado(this, PALETA.oscuro.cielo, 1).setScrollFactor(0);
    this.estrellas = [];
    for (let i = 0; i < 40; i++) {
      const e = this.add.circle(Phaser.Math.Between(10, W - 10), Phaser.Math.Between(10, H - 80), Phaser.Math.Between(1, 2), 0xf4f1e6, 0.8).setScrollFactor(0).setDepth(2);
      this.tweens.add({ targets: e, alpha: 0.2, duration: Phaser.Math.Between(900, 2200), yoyo: true, repeat: -1, delay: i * 70 });
      this.estrellas.push(e);
    }
    this.sol = this.add.image(W * 0.88, H + 80, 'halo_suave').setScrollFactor(0).setDepth(3).setScale(5).setAlpha(0).setBlendMode('ADD');
    this.discoSol = this.add.circle(W * 0.88, H + 80, 34, 0xffe49a, 1).setScrollFactor(0).setDepth(3).setAlpha(0);

    // ---------- el tronco y las ramas ----------
    this.ramas = generarRamas();
    const arbol = this.add.graphics().setDepth(5);
    arbol.fillStyle(hex('#2a1d3a'), 1);
    arbol.fillPoints([{ x: 360, y: MUNDO_H }, { x: 372, y: CIMA_Y - 40 }, { x: 428, y: CIMA_Y - 40 }, { x: 440, y: MUNDO_H }], true);
    this.ramas.forEach((r, i) => {
      const lado = r.x + r.w / 2 < 400 ? -1 : 1;
      arbol.lineStyle(16, hex('#2a1d3a'), 1);
      arbol.beginPath();
      arbol.moveTo(400, r.y + 40);
      arbol.lineTo(400 + lado * 40, r.y + 14);
      arbol.lineTo(lado < 0 ? r.x + r.w : r.x, r.y + 6);
      arbol.strokePath();
      arbol.lineStyle(14, hex('#3f2d52'), 1);
      arbol.lineBetween(r.x, r.y + 6, r.x + r.w, r.y + 6);
      arbol.lineStyle(2, hex('#8be07a'), 0.7);
      arbol.lineBetween(r.x + 4, r.y, r.x + r.w - 4, r.y);
      // hojas en la punta
      const px = lado < 0 ? r.x : r.x + r.w;
      arbol.fillStyle(hex(i % 2 ? '#2f9a5e' : '#5fc98a'), 0.85);
      arbol.fillCircle(px, r.y - 6, 22);
      arbol.fillCircle(px + lado * 16, r.y + 4, 14);
    });
    arbol.fillStyle(hex('#2f9a5e'), 0.9);
    for (let x = 180; x <= 620; x += 44) arbol.fillCircle(x, CIMA_Y - 6 - ((x * 13) % 18), 26);

    // ---------- Sylva ----------
    this.sylva = crearSylvaZona(this, 400, BASE_Y);
    this.sylva.limites = [30, W - 30];
    this.plataformas = [{ x: 0, y: BASE_Y, w: W, h: 200, tipo: 'suelo' }, ...this.ramas];
    // el suelo de abajo
    arbol.fillStyle(hex('#1a1230'), 1);
    arbol.fillRect(0, BASE_Y, W, 200);
    arbol.lineStyle(3, hex('#8d86e0'), 0.5);
    arbol.lineBetween(0, BASE_Y, W, BASE_Y);
    this.camY = MUNDO_H - H;

    // ---------- textos ----------
    const tactil = esTactil(this);
    this.ayuda = this.add.text(W / 2, H - 14, tactil ? T.ayudaTactil : T.ayuda, estilo(14, '#f4f1e6', { stroke: '#0b1620' })).setOrigin(0.5, 1).setScrollFactor(0).setDepth(62);
    const marca = this.add.text(W / 2, 40, T.titulo, estilo(28, '#f4f1e6', { stroke: '#0b1620', fontStyle: 'italic' })).setOrigin(0.5).setScrollFactor(0).setDepth(62).setAlpha(0);
    this.tweens.add({ targets: marca, alpha: 1, duration: 1100, hold: 2600, yoyo: true });
    const sub = this.add.text(W / 2, 74, T.subtitulo, estilo(17, '#f4f1e6', { stroke: '#04141a', fontStyle: 'italic' })).setOrigin(0.5).setScrollFactor(0).setDepth(62).setAlpha(0);
    this.tweens.add({ targets: sub, alpha: 1, duration: 1100, delay: 500, hold: 2400, yoyo: true });

    // hojas y pétalos que caen con la luz del amanecer
    texturaHoja(this);
    this.add.particles(0, 0, 'hoja', {
      x: { min: 0, max: W }, y: -10,
      speedX: { min: -30, max: 20 }, speedY: { min: 25, max: 55 },
      lifespan: { min: 7000, max: 11000 }, rotate: { min: 0, max: 360 },
      scale: { min: 0.8, max: 1.5 }, alpha: { start: 0.9, end: 0 },
      tint: [0xffd9a0, 0xff9e7a, 0x8be07a, 0xffe49a], frequency: 600,
    }).setScrollFactor(0).setDepth(45);

    this.progreso = 0;
    this.terminando = false;
    this.pajaros = [];
  }

  saltarZona() {
    if (this.terminando) return;
    // salta directo a la cima
    this.sylva.colocar(400, CIMA_Y);
    this.llegarArriba();
  }

  llegarArriba() {
    if (this.terminando) return;
    this.terminando = true;
    this.sylva.bloqueada = true;
    this.sylva.vx = 0;
    this.ayuda.setVisible(false);
    this.progreso = 1;
    this.sonido.tono(523, { duracion: 1.4, volumen: 0.05 });
    this.sonido.tono(659, { inicio: 0.2, duracion: 1.4, volumen: 0.05 });
    this.sonido.tono(784, { inicio: 0.4, duracion: 1.6, volumen: 0.05 });
    this.tweens.add({ targets: this.sol, scale: 8, duration: 3000, ease: 'Sine.easeOut' });

    // las aves del niño vuelan por el cielo
    for (let i = 0; i < 6; i++) {
      const a = this.add.image(-30, 80 + i * 36, 'ave_recuerdo').setScrollFactor(0).setDepth(40).setAlpha(0.9);
      this.tweens.add({ targets: a, x: W + 40, y: a.y - 40 + (i % 3) * 22, duration: 5200 + i * 300, delay: 600 + i * 250, ease: 'Sine.easeInOut' });
    }

    this.time.delayedCall(1800, () => {
      paginar(this, HISTORIA.zonas.copa.paginas, () => {
        elegirOpcion(this, HISTORIA.eleccion.pregunta, HISTORIA.eleccion.opciones, (indice) => {
          const o = HISTORIA.eleccion.opciones[indice];
          paginar(this, [o.texto, o.resultado], () => this.terminar(indice), { color: '#2a2f6b' });
        });
      }, { color: '#2a2f6b' });
    });
  }

  actualizar(dt, t) {
    const s = this.sylva;
    s.update(dt, this.plataformas);

    // cámara vertical
    const meta = Phaser.Math.Clamp(s.y - H * 0.62, 0, MUNDO_H - H);
    this.camY += (meta - this.camY) * Math.min(1, dt * 5);
    this.cameras.main.setScroll(0, this.camY);

    // el cielo cambia según la altura
    if (!this.terminando) this.progreso = Phaser.Math.Clamp((BASE_Y - s.y) / (BASE_Y - CIMA_Y), 0, 1);
    const p = this.progreso;
    this.noche.setAlpha(1 - Math.pow(p, 1.3));
    this.estrellas.forEach((e) => e.setVisible(p < 0.8));
    const sube = Phaser.Math.Clamp((p - 0.3) / 0.7, 0, 1);
    this.sol.setAlpha(sube * 0.9);
    this.discoSol.setAlpha(sube);
    const yS = H + 80 - sube * (H * 0.7);
    this.sol.y = yS;
    this.discoSol.y = yS;

    if (!this.terminando && s.suelo && s.sobre === this.plataformas[this.plataformas.length - 1]) this.llegarArriba();
  }
}
