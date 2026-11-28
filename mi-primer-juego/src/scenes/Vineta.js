// =====================================================================
//  Vineta.js: la escena donde se VIVE un recuerdo. Se abre encima del
//  juego (que queda en pausa), tiene look de foto vieja, y al terminar
//  (o al saltarla con Esc) devuelve el control al juego.
//
//  Cada recuerdo tiene su viñeta en la carpeta vinetas/ (ver index.js).
// =====================================================================

import { PANTALLA, PALETA, DIALOGO, NUCLEO } from '../config.js';
import { HISTORIA } from '../data/story.js';
import { camaraFija } from '../systems/Pantalla.js';
import { Actions } from '../systems/Actions.js';
import { Sonido } from '../systems/Sonido.js';
import { VINETAS } from '../vinetas/index.js';

const hex = (c) => parseInt(c.slice(1), 16);

export class VinetaScene extends Phaser.Scene {
  constructor() {
    super('Vineta');
  }

  init(datos) {
    this.idVineta = datos.id;
    this.alTerminar = datos.alTerminar;
    this.termino = false;
  }

  create() {
    const { ancho, alto } = PANTALLA;
    camaraFija(this);
    this.cameras.main.fadeIn(700, 0, 0, 0);
    this.actions = new Actions(this);
    this.sonido = new Sonido(this);

    this.vineta = VINETAS[this.idVineta].crear(this);

    // Look de foto vieja: tinte según el tono del recuerdo, viñeta oscura en los bordes y marco crema
    const tono = HISTORIA.recuerdos[this.idVineta].tono;
    this.add
      .rectangle(ancho / 2, alto / 2, ancho, alto, tono === 'triste' ? hex(NUCLEO.violeta) : hex(NUCLEO.doradoProfundo))
      .setDepth(30)
      .setAlpha(tono === 'triste' ? 0.12 : 0.09)
      .setBlendMode('MULTIPLY');
    this.add.image(ancho / 2, alto / 2, 'vineta').setDepth(36).setScale(1.2).setAlpha(0.8);
    const marco = this.add.rectangle(ancho / 2, alto / 2, ancho - 14, alto - 14).setDepth(37);
    marco.setStrokeStyle(4, hex(PALETA.recuerdo.marco), 0.9);

    // Polvo flotando en la luz y un leve parpadeo, como una película vieja
    for (let i = 0; i < 26; i++) {
      const p = this.add.circle(Phaser.Math.Between(0, ancho), Phaser.Math.Between(0, alto), Phaser.Math.Between(1, 2), 0xfff2d0, 0.5).setDepth(33).setBlendMode('ADD');
      this.tweens.add({ targets: p, y: p.y - Phaser.Math.Between(30, 80), x: p.x + Phaser.Math.Between(-30, 30), alpha: 0.1, duration: Phaser.Math.Between(3000, 6000), yoyo: true, repeat: -1, delay: i * 120, ease: 'Sine.easeInOut' });
    }
    const parpadeo = this.add.rectangle(ancho / 2, alto / 2, ancho, alto, 0xfff2d0, 0).setDepth(35).setBlendMode('ADD');
    this.time.addEvent({ delay: 420, loop: true, callback: () => parpadeo.setAlpha(Math.random() < 0.25 ? 0.05 : 0) });

    // Saltar: con Esc o tocando el botón
    this.input.keyboard.on('keydown-ESC', () => this.saltar());
    const boton = this.add
      .text(ancho - 22, 24, `${HISTORIA.vinetas.saltar} ›`, {
        fontFamily: DIALOGO.fuente,
        fontSize: '16px',
        color: PALETA.recuerdo.sombra,
        stroke: '#f6e9c9',
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5)
      .setDepth(45)
      .setInteractive({ useHandCursor: true });
    boton.on('pointerdown', () => this.saltar());
    this.events.once('shutdown', () => this.input.keyboard.removeAllListeners('keydown-ESC'));
  }

  saltar() {
    if (this.termino) return;
    if (this.vineta && this.vineta.saltar) this.vineta.saltar();
    else this.terminar();
  }

  // Se llama cuando la viñeta acaba: fundido a negro y vuelta al juego
  terminar() {
    if (this.termino) return;
    this.termino = true;
    this.cameras.main.fadeOut(700, 0, 0, 0);
    this.time.delayedCall(760, () => this.alTerminar());
  }

  update(tiempo, delta) {
    this.actions.update();
    if (this.vineta && this.vineta.update) this.vineta.update(delta / 1000, tiempo);
  }
}
