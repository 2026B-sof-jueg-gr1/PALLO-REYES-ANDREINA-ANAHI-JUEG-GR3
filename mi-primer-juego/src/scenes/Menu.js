// =====================================================================
//  Menu.js: pantalla de inicio con tres opciones: Jugar, Créditos y
//  Sonido. También sirve para "desbloquear" el audio del navegador (los
//  navegadores exigen un clic o una tecla antes de dejar sonar la
//  música), en computadora y en celular.
//
//  Los textos están en data/story.js (HISTORIA.menu) y los créditos en
//  config.js (AUDIO.creditos y CREDITOS).
// =====================================================================

import { PANTALLA, DIALOGO, AUDIO, CREDITOS, EFECTOS, NUCLEO, NUM } from '../config.js';
import { HISTORIA } from '../data/story.js';
import { Fondo } from '../systems/Fondo.js';
import { Motas } from '../systems/Motas.js';
import { camaraFija } from '../systems/Pantalla.js';
import { silencioGuardado, aplicarSilencio } from '../systems/Silencio.js';

const ANCHO_BOTON = 250;
const ALTO_BOTON = 38;

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const { ancho, alto } = PANTALLA;
    camaraFija(this);
    this.cameras.main.fadeIn(500, 0, 0, 0);   // al volver desde la pausa, entra suave
    this.iniciando = false;
    this.viendoCreditos = false;
    this.seleccion = 0;
    this.cargarSonido();

    this.fondo = new Fondo(this, { estatico: true });
    this.fondo.mezcla(0);
    this.motas = new Motas(this, 36);
    this.add.image(ancho / 2, alto / 2, 'vineta').setDepth(36).setScale(1.2);

    // ----- título -----
    const titulo = this.add
      .text(ancho / 2, 112, HISTORIA.titulo, {
        fontFamily: DIALOGO.fuente,
        fontSize: '84px',
        color: NUCLEO.crema,
        stroke: '#1b4a4c',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(40);
    this.brillarTitulo(titulo);

    this.add
      .text(ancho / 2, 180, HISTORIA.subtitulo, {
        fontFamily: DIALOGO.fuente,
        fontSize: '24px',
        color: '#f4f8ee',
        fontStyle: 'italic',
        stroke: '#1b4a4c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(40);

    // ----- botones -----
    this.botones = [
      this.crearBoton(250, () => HISTORIA.menu.jugar, () => this.jugar()),
      this.crearBoton(294, () => HISTORIA.menu.creditos, () => this.abrirCreditos()),
      this.crearBoton(338, () => (this.silencio ? HISTORIA.menu.sonidoNo : HISTORIA.menu.sonidoSi), () => this.alternarSonido()),
    ];
    this.pintarBotones();

    this.add
      .text(ancho / 2, alto - 38, HISTORIA.menu.ayuda, {
        fontFamily: DIALOGO.fuente,
        fontSize: '14px',
        color: '#f4f8ee',
        stroke: '#1b4a4c',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setDepth(40);
    this.add
      .text(ancho / 2, alto - 16, HISTORIA.controles, {
        fontFamily: DIALOGO.fuente,
        fontSize: '15px',
        color: '#f4f8ee',
        stroke: '#1b4a4c',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setDepth(40);

    this.crearPanelCreditos();
    this.input.keyboard.on('keydown', (e) => this.alTeclear(e));
    this.events.once('shutdown', () => this.input.keyboard.removeAllListeners('keydown'));
  }

  // ----- sonido (se recuerda entre visitas) -----
  cargarSonido() {
    this.silencio = silencioGuardado();
    this.sound.mute = this.silencio;
  }

  alternarSonido() {
    this.silencio = !this.silencio;       // se guarda aparte: leer sound.mute justo después de cambiarlo no es fiable
    aplicarSilencio(this.sound, this.silencio);
    this.pintarBotones();
  }

  // ----- botones -----
  crearBoton(y, etiqueta, accion) {
    const { ancho } = PANTALLA;
    const fondo = this.add.graphics().setDepth(40);
    const texto = this.add
      .text(ancho / 2, y, '', { fontFamily: DIALOGO.fuente, fontSize: '22px', color: NUCLEO.crema })
      .setOrigin(0.5)
      .setDepth(41);
    const zona = this.add.zone(ancho / 2, y, ANCHO_BOTON, ALTO_BOTON).setInteractive({ useHandCursor: true }).setDepth(42);
    const boton = { y, fondo, texto, zona, etiqueta, accion };
    zona.on('pointerover', () => {
      if (this.viendoCreditos) return;
      this.seleccion = this.botones.indexOf(boton);
      this.pintarBotones();
    });
    zona.on('pointerdown', () => {
      if (this.viendoCreditos || this.iniciando) return;
      this.seleccion = this.botones.indexOf(boton);
      this.pintarBotones();
      accion();
    });
    return boton;
  }

  pintarBotones() {
    this.botones.forEach((b, i) => {
      const activo = i === this.seleccion;
      b.texto.setText(b.etiqueta());
      b.texto.setColor(activo ? NUCLEO.dorado : NUCLEO.crema);
      b.fondo.clear();
      b.fondo.fillStyle(NUM.panel, activo ? 0.72 : 0.45);
      b.fondo.fillRoundedRect(PANTALLA.ancho / 2 - ANCHO_BOTON / 2, b.y - ALTO_BOTON / 2, ANCHO_BOTON, ALTO_BOTON, 10);
      b.fondo.lineStyle(activo ? 2.5 : 1.5, activo ? NUM.doradoProfundo : NUM.aqua, activo ? 1 : 0.55);
      b.fondo.strokeRoundedRect(PANTALLA.ancho / 2 - ANCHO_BOTON / 2, b.y - ALTO_BOTON / 2, ANCHO_BOTON, ALTO_BOTON, 10);
    });
  }

  // ----- teclado -----
  alTeclear(e) {
    if (this.iniciando) return;
    const c = e.code;
    if (this.viendoCreditos) {
      if (['Escape', 'Enter', 'Space', 'KeyE', 'Backspace'].includes(c)) this.cerrarCreditos();
      return;
    }
    if (c === 'ArrowUp' || c === 'KeyW') this.mover(-1);
    else if (c === 'ArrowDown' || c === 'KeyS') this.mover(1);
    else if (['Enter', 'Space', 'KeyE'].includes(c)) this.botones[this.seleccion].accion();
  }

  mover(paso) {
    this.seleccion = (this.seleccion + paso + this.botones.length) % this.botones.length;
    this.pintarBotones();
  }

  // ----- créditos -----
  crearPanelCreditos() {
    const { ancho, alto } = PANTALLA;
    const objetos = [];
    const velo = this.add.rectangle(ancho / 2, alto / 2, ancho, alto, NUM.noche, 0.55).setDepth(50).setInteractive();
    const caja = this.add.graphics().setDepth(51);
    caja.fillStyle(NUM.panel, 0.92);
    caja.fillRoundedRect(ancho / 2 - 310, 46, 620, 358, 14);
    caja.lineStyle(2, NUM.aqua, 0.8);
    caja.strokeRoundedRect(ancho / 2 - 310, 46, 620, 358, 14);
    objetos.push(velo, caja);

    const texto = (y, contenido, tam, color, extra = {}) =>
      this.add
        .text(ancho / 2, y, contenido, { fontFamily: DIALOGO.fuente, fontSize: `${tam}px`, color, align: 'center', ...extra })
        .setOrigin(0.5, 0)
        .setDepth(52);

    objetos.push(texto(62, HISTORIA.menu.tituloCreditos, 30, NUCLEO.dorado));
    objetos.push(texto(112, HISTORIA.menu.tituloMusica, 18, NUCLEO.aqua, { fontStyle: 'italic' }));
    objetos.push(texto(138, AUDIO.creditos.join('\n'), 15, NUCLEO.crema, { lineSpacing: 5 }));
    objetos.push(texto(230, HISTORIA.menu.tituloJuego, 18, NUCLEO.aqua, { fontStyle: 'italic' }));
    objetos.push(texto(256, `${CREDITOS.juego}\n${CREDITOS.autoria}\n${CREDITOS.herramientas}`, 15, NUCLEO.crema, { lineSpacing: 5 }));

    // botón Volver
    const volver = this.add.graphics().setDepth(52);
    volver.fillStyle(NUM.panel, 0.8);
    volver.fillRoundedRect(ancho / 2 - 90, 346, 180, 36, 10);
    volver.lineStyle(2.5, NUM.doradoProfundo, 1);
    volver.strokeRoundedRect(ancho / 2 - 90, 346, 180, 36, 10);
    const etiquetaVolver = this.add
      .text(ancho / 2, 364, HISTORIA.menu.volver, { fontFamily: DIALOGO.fuente, fontSize: '20px', color: NUCLEO.dorado })
      .setOrigin(0.5)
      .setDepth(53);
    const zona = this.add.zone(ancho / 2, 364, 180, 36).setInteractive({ useHandCursor: true }).setDepth(54);
    zona.on('pointerdown', () => this.cerrarCreditos());
    velo.on('pointerdown', () => {});
    objetos.push(volver, etiquetaVolver, zona);

    this.panel = objetos;
    this.panel.forEach((o) => o.setVisible(false));
    // las zonas invisibles siguen recibiendo clics: se apagan hasta abrir el panel
    zona.disableInteractive();
    velo.disableInteractive();
    this.zonaVolver = zona;
    this.veloPanel = velo;
  }

  abrirCreditos() {
    this.viendoCreditos = true;
    this.panel.forEach((o) => o.setVisible(true));
    this.zonaVolver.setInteractive({ useHandCursor: true });
    this.veloPanel.setInteractive();
  }

  cerrarCreditos() {
    this.viendoCreditos = false;
    this.panel.forEach((o) => o.setVisible(false));
    this.zonaVolver.disableInteractive();
    this.veloPanel.disableInteractive();
  }

  // ----- empezar -----
  jugar() {
    if (this.iniciando) return;
    this.iniciando = true;
    this.cameras.main.fadeOut(700, 0, 0, 0);
    this.time.delayedCall(760, () => this.scene.start('Game'));
  }

  // Un resplandor dorado suave detrás del título (filtro de Phaser 4, solo en calidad alta)
  brillarTitulo(titulo) {
    if (!EFECTOS.filtros || this.renderer.type !== Phaser.WEBGL) return;
    try {
      titulo.enableFilters();
      const brillo = titulo.filters.internal.addGlow(NUM.dorado, 3, 0, 1);
      this.tweens.add({ targets: brillo, outerStrength: 7, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } catch (e) { /* sin filtro, el título se ve igual */ }
  }

  update(tiempo, delta) {
    const dt = delta / 1000;
    this.fondo.moverSuave(dt);
    this.motas.update(tiempo, dt, 0, 0);
  }
}
