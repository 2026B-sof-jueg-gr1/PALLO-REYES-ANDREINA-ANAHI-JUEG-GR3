// =====================================================================
//  ZonaBase.js: lo que comparten Las raíces y La copa. Se abren encima
//  del juego (que queda en pausa), vuelven con alTerminar(resultado).
//  Cada zona define construir() y actualizar(dt, tiempo).
// =====================================================================

import { PANTALLA, DIALOGO } from '../config.js';
import { camaraFija } from '../systems/Pantalla.js';
import { Actions } from '../systems/Actions.js';
import { Sonido } from '../systems/Sonido.js';
import { HISTORIA } from '../data/story.js';

export class ZonaBase extends Phaser.Scene {
  init(datos) {
    this.alTerminar = datos.alTerminar;
    this.cerrada = false;
  }

  create() {
    camaraFija(this);
    this.cameras.main.fadeIn(900, 0, 0, 0);
    this.actions = new Actions(this);
    this.sonido = new Sonido(this);
    this.construir();

    const boton = this.add
      .text(PANTALLA.ancho - 22, 24, `${HISTORIA.vinetas.saltar} ›`, {
        fontFamily: DIALOGO.fuente,
        fontSize: '16px',
        color: '#f4f1e6',
        stroke: '#0b1620',
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5)
      .setScrollFactor(0)
      .setDepth(80)
      .setInteractive({ useHandCursor: true });
    boton.on('pointerdown', () => this.saltar());
    this.input.keyboard.on('keydown-ESC', () => this.saltar());
    this.events.once('shutdown', () => this.input.keyboard.removeAllListeners('keydown-ESC'));
  }

  saltar() {
    if (this.cerrada) return;
    if (this.saltarZona) this.saltarZona();
    else this.terminar();
  }

  terminar(resultado) {
    if (this.cerrada) return;
    this.cerrada = true;
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.time.delayedCall(850, () => this.alTerminar(resultado));
  }

  update(tiempo, delta) {
    const dt = Math.min(delta / 1000, 1 / 30);
    this.actions.update();
    this.actualizar(dt, tiempo);
  }
}
