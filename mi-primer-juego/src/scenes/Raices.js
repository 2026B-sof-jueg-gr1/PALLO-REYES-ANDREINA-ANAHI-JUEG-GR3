// =====================================================================
//  Raices.js: LAS RAÍCES (Acto II). Debajo del bosque hay una cueva
//  oscura. Sylva la recorre con su farol (solo se ve lo que alumbra) y
//  con su silbato (E): al silbar, las raíces dormidas cercanas se
//  despiertan y se vuelven puentes por unos segundos. Al fondo está la
//  raíz madre: el recuerdo más antiguo.
// =====================================================================

import { PANTALLA, PALETA, RES } from '../config.js';
import { HISTORIA } from '../data/story.js';
import { ZonaBase } from './ZonaBase.js';
import { crearSylvaZona } from '../systems/SylvaZona.js';
import { hex, W, H, esTactil, estilo, texturasLuz, degradado, paginar, accion } from '../vinetas/comun.js';

const P = PALETA.raices;
const MUNDO = 2400;
const SUELO_Y = 360;
const ALCANCE = 250;      // hasta dónde llega el silbido
const DURACION = 9;       // segundos que una raíz queda despierta

const SUELOS = [
  { x: -200, y: SUELO_Y, w: 680, h: 200 },
  { x: 700, y: SUELO_Y, w: 350, h: 200 },
  { x: 1400, y: SUELO_Y, w: 300, h: 200 },
  { x: 1950, y: SUELO_Y, w: 600, h: 200 },
];
const ALTA = { x: 1500, y: 250, w: 110, h: 14 };        // una repisa: hay que usar las botas
const RAICES = [
  { x: 535, y: 322, w: 110 },
  { x: 1088, y: 322, w: 92 },
  { x: 1215, y: 282, w: 92 },
  { x: 1320, y: 322, w: 80 },
  { x: 1742, y: 316, w: 92 },
  { x: 1860, y: 278, w: 92 },
];
const MADRE_X = 2200;

export class RaicesScene extends ZonaBase {
  constructor() {
    super('Raices');
  }

  construir() {
    const T = HISTORIA.zonas.raices;
    texturasLuz(this);
    const cam = this.cameras.main;

    // ---------- fondo ----------
    degradado(this, [[0, '#0d3a46'], [1, '#04141a']], 0).setScrollFactor(0);
    const lejos = this.add.graphics().setScrollFactor(0.25).setDepth(1);
    const medio = this.add.graphics().setScrollFactor(0.55).setDepth(2);
    const colgar = (g, x, largo, grosor, color, alfa) => {
      g.lineStyle(grosor, hex(color), alfa);
      g.beginPath();
      g.moveTo(x, -10);
      for (let t = 1; t <= 6; t++) g.lineTo(x + Math.sin(t * 1.3 + x) * 10, -10 + (largo * t) / 6);
      g.strokePath();
    };
    for (let x = 0; x < 1500; x += 46) colgar(lejos, x, 90 + ((x * 37) % 140), 6 + ((x * 11) % 6), P.medio, 0.28);
    for (let x = 0; x < 1900; x += 83) colgar(medio, x, 120 + ((x * 53) % 160), 11 + ((x * 7) % 8), '#124a55', 0.6);

    // ---------- suelos ----------
    this.plataformas = SUELOS.map((s) => ({ ...s, tipo: 'suelo' }));
    this.plataformas.push({ ...ALTA, tipo: 'rama' });
    const tierra = this.add.graphics().setDepth(5);
    for (const s of SUELOS) {
      tierra.fillGradientStyle(hex('#1f5a60'), hex('#1f5a60'), hex('#06222a'), hex('#06222a'), 1);
      tierra.fillRect(s.x, s.y, s.w, 200);
      tierra.lineStyle(3, hex(P.brillo), 0.55);
      tierra.lineBetween(s.x, s.y, s.x + s.w, s.y);
      tierra.fillStyle(hex(P.brillo), 0.25);
      for (let x = s.x + 20; x < s.x + s.w; x += 47) tierra.fillCircle(x, s.y + 3, 2 + ((x * 3) % 3));
    }
    tierra.lineStyle(12, hex('#2a6f6c'), 1);
    tierra.lineBetween(ALTA.x, ALTA.y + 6, ALTA.x + ALTA.w, ALTA.y + 6);
    tierra.lineStyle(2, hex(P.brillo), 0.7);
    tierra.lineBetween(ALTA.x, ALTA.y + 1, ALTA.x + ALTA.w, ALTA.y + 1);

    // ---------- raíces dormidas ----------
    this.raices = RAICES.map((r) => {
      const g = this.add.graphics().setDepth(6);
      const halo = this.add.image(r.x + r.w / 2, r.y, 'halo_suave').setTint(hex(P.brillo)).setDepth(7).setAlpha(0).setScale(0.9).setBlendMode('ADD');
      const obj = { ...r, tipo: 'rama', h: 14, g, halo, t: 0 };
      obj.activa = () => obj.t > 0;
      this.plataformas.push(obj);
      return obj;
    });

    // ---------- esporas ----------
    for (let i = 0; i < 34; i++) {
      const e = this.add.circle(Phaser.Math.Between(0, 1900), Phaser.Math.Between(40, 340), Phaser.Math.Between(1, 3), hex(P.brillo), 0.5).setScrollFactor(0.8).setDepth(4).setBlendMode('ADD');
      this.tweens.add({ targets: e, y: e.y - Phaser.Math.Between(20, 50), alpha: 0.12, duration: Phaser.Math.Between(2200, 4200), yoyo: true, repeat: -1, delay: i * 90, ease: 'Sine.easeInOut' });
    }

    // ---------- la raíz madre ----------
    const madre = this.add.graphics().setDepth(5);
    madre.lineStyle(26, hex('#2a6f6c'), 1);
    for (let i = -3; i <= 3; i++) {
      madre.beginPath();
      madre.moveTo(MADRE_X + i * 8, SUELO_Y + 4);
      madre.lineTo(MADRE_X + i * 14, SUELO_Y - 60);
      madre.lineTo(MADRE_X + i * 30, SUELO_Y - 150 - Math.abs(i) * 14);
      madre.strokePath();
    }
    madre.lineStyle(5, hex(P.brillo), 0.9);
    madre.beginPath();
    madre.moveTo(MADRE_X, SUELO_Y);
    madre.lineTo(MADRE_X, SUELO_Y - 170);
    madre.strokePath();
    this.haloMadre = this.add.image(MADRE_X, SUELO_Y - 80, 'halo_suave').setTint(hex(P.brillo)).setDepth(6).setScale(3.2).setAlpha(0.7).setBlendMode('ADD');
    this.tweens.add({ targets: this.haloMadre, alpha: 1, scale: 3.8, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // ---------- Sylva ----------
    this.sylva = crearSylvaZona(this, 110, SUELO_Y);
    this.sylva.limites = [20, MUNDO - 30];
    this.camX = 0;

    // ---------- oscuridad con el hueco de luz del farol ----------
    this.oscuridad = this.add.image(0, 0, 'hueco_cueva').setScrollFactor(0).setDepth(30).setScale(0.62);
    this.relleno = this.add.graphics().setScrollFactor(0).setDepth(30);
    this.radio = 0.62;

    // ---------- textos ----------
    const tactil = esTactil(this);
    this.ayuda = this.add.text(W / 2, H - 14, tactil ? T.ayudaTactil : T.ayuda, estilo(14, '#f4f1e6', { stroke: '#04141a' })).setOrigin(0.5, 1).setScrollFactor(0).setDepth(62);
    this.pista = this.add.text(W / 2, H - 42, T.pista, estilo(17, '#bfe9e0', { stroke: '#04141a', fontStyle: 'italic' })).setOrigin(0.5, 1).setScrollFactor(0).setDepth(62).setAlpha(0);
    const marca = this.add.text(W / 2, 40, T.titulo, estilo(28, '#bfe9e0', { stroke: '#04141a', fontStyle: 'italic' })).setOrigin(0.5).setScrollFactor(0).setDepth(62).setAlpha(0);
    this.tweens.add({ targets: marca, alpha: 1, duration: 1100, hold: 2600, yoyo: true });
    const sub = this.add.text(W / 2, 74, T.subtitulo, estilo(17, '#bfe9e0', { stroke: '#04141a', fontStyle: 'italic' })).setOrigin(0.5).setScrollFactor(0).setDepth(62).setAlpha(0);
    this.tweens.add({ targets: sub, alpha: 1, duration: 1100, delay: 500, hold: 2400, yoyo: true });

    // botón de silbar para el celular
    const btn = this.add.text(W - 40, H - 44, '♪', estilo(30, '#f4f1e6', { stroke: '#04141a', strokeThickness: 4 })).setOrigin(0.5).setScrollFactor(0).setDepth(63).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => this.silbar());
    this.input.keyboard.on('keydown-Q', () => this.silbar());

    this.terminando = false;
  }

  // Despierta las raíces que quedan cerca. Las que están a la vista se ven; las demás no se ven pero también despiertan.
  silbar() {
    if (this.terminando || this.sylva.bloqueada) return;
    const s = this.sylva;
    this.sonido.silbido(1100, { duracion: 0.5, volumen: 0.09 });
    const onda = this.add.graphics().setDepth(40);
    const e = { r: 8, a: 0.7 };
    this.tweens.add({
      targets: e, r: ALCANCE, a: 0, duration: 700, ease: 'Sine.easeOut',
      onUpdate: () => { onda.clear(); onda.lineStyle(3, hex(P.brillo), e.a); onda.strokeCircle(s.x, s.y - 24, e.r); },
      onComplete: () => onda.destroy(),
    });
    let alguna = false;
    for (const r of this.raices) {
      if (Math.abs(r.x + r.w / 2 - s.x) < ALCANCE && Math.abs(r.y - s.y) < 200) {
        if (r.t <= 0) this.sonido.tono(500 + r.x % 400, { inicio: 0.25, duracion: 0.35, volumen: 0.05, tipo: 'sine' });
        r.t = DURACION;
        alguna = true;
      }
    }
    return alguna;
  }

  saltarZona() {
    this.final(true);
  }

  final(rapido = false) {
    if (this.terminando) return;
    this.terminando = true;
    this.sylva.bloqueada = true;
    this.ayuda.setVisible(false);
    this.pista.setVisible(false);
    this.tweens.add({ targets: this.haloMadre, scale: 7, alpha: 1, duration: 2000 });
    this.tweens.add({ targets: this, radio: 2.4, duration: 2200 });
    if (rapido) { this.time.delayedCall(300, () => this.terminar()); return; }
    this.sonido.cajaCompleta && this.sonido.tono(392, { duracion: 1.6, volumen: 0.06 });
    this.time.delayedCall(1500, () => paginar(this, HISTORIA.zonas.raices.final, () => this.terminar(), { color: '#0f3d4a' }));
  }

  actualizar(dt, t) {
    const cam = this.cameras.main;
    const s = this.sylva;
    s.update(dt, this.plataformas);

    // una raíz no se duerme mientras Sylva está encima
    for (const r of this.raices) {
      if (s.sobre === r) r.t = Math.max(r.t, 1.2);
      else r.t = Math.max(0, r.t - dt);
    }
    if (this.actions.alPresionar.interactuar) this.silbar();

    // si cae, vuelve al último suelo firme
    if (s.y > 560) {
      s.colocar(s.seguro.x, s.seguro.y);
      this.sonido.tono(220, { duracion: 0.2, volumen: 0.04, tipo: 'triangle' });
    }

    // cámara que sigue a Sylva
    const meta = Phaser.Math.Clamp(s.x - W / 2 + (s.miraDer ? 60 : -60), 0, MUNDO - W);
    this.camX += (meta - this.camX) * Math.min(1, dt * 4);
    cam.setScroll(this.camX, 0);

    // ---------- dibujar las raíces según su estado ----------
    let hayAsleepCerca = false;
    for (const r of this.raices) {
      const dist = Math.abs(r.x + r.w / 2 - s.x);
      const visible = Math.max(0, 1 - dist / 230);          // el farol solo alumbra lo cercano
      const despierta = r.t > 0;
      const parpadeo = despierta && r.t < 2 ? 0.55 + 0.45 * Math.sin(t * 0.03) : 1;
      const alfa = despierta ? parpadeo : visible * 0.45;
      r.g.clear();
      r.g.lineStyle(despierta ? 11 : 8, hex(despierta ? P.brillo : P.medio), alfa);
      r.g.beginPath();
      r.g.moveTo(r.x, r.y + 4);
      r.g.lineTo(r.x + r.w * 0.25, r.y + 9);
      r.g.lineTo(r.x + r.w * 0.75, r.y + 9);
      r.g.lineTo(r.x + r.w, r.y + 4);
      r.g.strokePath();
      if (despierta) {
        r.g.lineStyle(2, 0xffffff, 0.7 * parpadeo);
        r.g.lineBetween(r.x + 4, r.y + 3, r.x + r.w - 4, r.y + 3);
      }
      r.halo.setAlpha(despierta ? 0.55 * parpadeo : 0);
      if (!despierta && dist < ALCANCE && Math.abs(r.y - s.y) < 200) hayAsleepCerca = true;
    }
    // la pista solo aparece si hay raíces dormidas cerca (y no se ha silbado aún)
    this.pista.setAlpha(Phaser.Math.Linear(this.pista.alpha, hayAsleepCerca && !this.terminando ? 1 : 0, Math.min(1, dt * 6)));

    // ---------- oscuridad que sigue a Sylva ----------
    const px = s.x - cam.scrollX;
    const py = s.y - 26;
    this.oscuridad.setPosition(px, py).setScale(this.radio + Math.sin(t * 0.004) * 0.01);
    const m = (1024 * this.oscuridad.scale) / 2;
    this.relleno.clear();
    this.relleno.fillStyle(0x031016, 0.9);
    this.relleno.fillRect(-W, -H, W * 3, Math.max(0, py - m + H));
    this.relleno.fillRect(-W, py + m, W * 3, H * 2);
    this.relleno.fillRect(-W, py - m, Math.max(0, px - m + W), 2 * m);
    this.relleno.fillRect(px + m, py - m, W * 2, 2 * m);

    // llegar a la raíz madre
    if (!this.terminando && s.suelo && s.x > MADRE_X - 90) this.final();
  }
}
