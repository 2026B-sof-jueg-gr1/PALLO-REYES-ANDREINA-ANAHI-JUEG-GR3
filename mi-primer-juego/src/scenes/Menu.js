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
import { degradado, texturasLuz } from '../vinetas/comun.js';
import { Motas } from '../systems/Motas.js';
import { camaraFija } from '../systems/Pantalla.js';
import { silencioGuardado, aplicarSilencio } from '../systems/Silencio.js';

const ANCHO_BOTON = 250;
const ALTO_BOTON = 38;
// "Jugar" es el botón principal: más grande para que no se pierda entre los otros dos
const ANCHO_JUGAR = 340;
const ALTO_JUGAR = 58;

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

    this.crearNoche();
    this.motas = new Motas(this, 42);
    this.add.image(ancho / 2, alto / 2, 'vineta').setDepth(36).setScale(1.2);

    // ----- título -----
    const titulo = this.add
      .text(ancho / 2, 112, HISTORIA.titulo.toUpperCase(), {
        fontFamily: DIALOGO.fuente,
        fontSize: '96px',
        color: NUCLEO.crema,
        letterSpacing: 12,
      })
      .setOrigin(0.5)
      .setDepth(40);
    // sin contorno: solo un resplandor suave, como el título de la página web
    titulo.setShadow(0, 0, 'rgba(255,228,154,0.6)', 22, false, true);
    this.brillarTitulo(titulo);

    this.add
      .text(ancho / 2, 180, HISTORIA.subtitulo, {
        fontFamily: DIALOGO.fuente,
        fontSize: '24px',
        color: NUCLEO.aqua,
        fontStyle: 'italic',
        stroke: '#0b1620',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(40);

    // ----- botones -----
    this.botones = [
      this.crearBoton(252, () => HISTORIA.menu.jugar, () => this.jugar(), true),
      this.crearBoton(318, () => HISTORIA.menu.creditos, () => this.abrirCreditos()),
      this.crearBoton(362, () => (this.silencio ? HISTORIA.menu.sonidoNo : HISTORIA.menu.sonidoSi), () => this.alternarSonido()),
    ];
    this.pintarBotones();

    this.add
      .text(ancho / 2, alto - 38, HISTORIA.menu.ayuda, {
        fontFamily: DIALOGO.fuente,
        fontSize: '14px',
        color: NUCLEO.aqua,
        stroke: '#0b1620',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setDepth(40);
    this.add
      .text(ancho / 2, alto - 16, HISTORIA.controles, {
        fontFamily: DIALOGO.fuente,
        fontSize: '15px',
        color: NUCLEO.aqua,
        stroke: '#0b1620',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setDepth(40);

    this.crearPanelCreditos();
    this.input.keyboard.on('keydown', (e) => this.alTeclear(e));
    this.events.once('shutdown', () => this.input.keyboard.removeAllListeners('keydown'));
  }

  // ----- fondo: noche de bosque con tres capas de árboles (como la página web) -----
  crearNoche() {
    const { ancho, alto } = PANTALLA;
    degradado(this, [[0, '#04061a'], [0.4, '#0f0d36'], [0.72, '#143a56'], [1, '#2a6464']], 0);
    // estrellitas arriba
    for (let i = 0; i < 26; i++) {
      const e = this.add.circle(Phaser.Math.Between(6, ancho - 6), Phaser.Math.Between(6, alto * 0.45), Phaser.Math.Between(1, 2), 0xf4f1e6, 0.8).setDepth(1);
      this.tweens.add({ targets: e, alpha: 0.15, duration: Phaser.Math.Between(900, 2400), yoyo: true, repeat: -1, delay: i * 90 });
    }
    // capas de árboles: lejos, medio y cerca
    this.capasArboles = [
      { color: 0x143b4a, alto: 0.34, paso: 70, par: 6 },
      { color: 0x0d2a36, alto: 0.26, paso: 110, par: 14 },
      { color: 0x06141c, alto: 0.18, paso: 170, par: 26 },
    ].map((def, k) => {
      const g = this.add.graphics().setDepth(2 + k);
      g.fillStyle(def.color, 1);
      g.fillRect(-60, alto - 6, ancho + 120, 6);
      let x = -40;
      let n = 0;
      while (x < ancho + 80) {
        const a = def.paso * (0.5 + ((n * 37) % 30) / 100);
        const h = alto * def.alto * (0.7 + ((n * 53) % 70) / 100);
        g.fillRect(x - 4, alto - h, 8, h);
        g.fillCircle(x, alto - h, a * 0.55);
        g.fillCircle(x + a * 0.35, alto - h + 14, a * 0.38);
        g.fillCircle(x - a * 0.35, alto - h + 18, a * 0.36);
        x += def.paso * (0.7 + ((n * 29) % 60) / 100);
        n++;
      }
      return { g, par: def.par };
    });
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
  crearBoton(y, etiqueta, accion, grande = false) {
    const ancho_b = grande ? ANCHO_JUGAR : ANCHO_BOTON;
    const alto_b = grande ? ALTO_JUGAR : ALTO_BOTON;
    const { ancho } = PANTALLA;
    const fondo = this.add.graphics().setDepth(40);
    const texto = this.add
      .text(ancho / 2, y, '', { fontFamily: DIALOGO.fuente, fontSize: grande ? '34px' : '22px', color: NUCLEO.crema, letterSpacing: grande ? 4 : 0 })
      .setOrigin(0.5)
      .setDepth(41);
    const zona = this.add.zone(ancho / 2, y, ancho_b, alto_b).setInteractive({ useHandCursor: true }).setDepth(42);
    const boton = { y, fondo, texto, zona, etiqueta, accion, ancho: ancho_b, alto: alto_b };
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
      if (i === 0) b.texto.setX(PANTALLA.ancho / 2 + 22);   // deja sitio al símbolo de play
      const principal = i === 0;            // "Jugar" es el botón grande y dorado
      b.texto.setColor(principal ? '#2a1d0a' : activo ? NUCLEO.dorado : NUCLEO.crema);
      b.fondo.clear();
      const x = PANTALLA.ancho / 2 - b.ancho / 2;
      const radio = b.alto / 2;
      if (principal) {
        b.fondo.fillStyle(activo ? NUM.dorado : NUM.doradoProfundo, 1);
        b.fondo.fillRoundedRect(x, b.y - b.alto / 2, b.ancho, b.alto, radio);
        b.fondo.lineStyle(2.5, 0xfff3c4, 1);
        b.fondo.strokeRoundedRect(x, b.y - b.alto / 2, b.ancho, b.alto, radio);
        // símbolo de play ▶ (triángulo) a la izquierda de la palabra
        const tx = PANTALLA.ancho / 2 + 22 - b.texto.width / 2 - 30;
        b.fondo.fillStyle(0x2a1d0a, 1);
        b.fondo.fillTriangle(tx, b.y - 13, tx, b.y + 13, tx + 22, b.y);
      } else {
        b.fondo.fillStyle(NUM.panel, activo ? 0.8 : 0.5);
        b.fondo.fillRoundedRect(x, b.y - b.alto / 2, b.ancho, b.alto, radio);
        b.fondo.lineStyle(activo ? 2.5 : 1.5, activo ? NUM.doradoProfundo : NUM.aqua, activo ? 1 : 0.55);
        b.fondo.strokeRoundedRect(x, b.y - b.alto / 2, b.ancho, b.alto, radio);
      }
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

  // Un resplandor suave detrás del título (sin contorno): una luz difusa que respira despacio
  brillarTitulo(titulo) {
    texturasLuz(this);
    const halo = this.add.image(titulo.x, titulo.y, 'halo_suave').setDepth(39).setBlendMode('ADD').setScale(3.4, 1.3).setAlpha(0.16);
    this.tweens.add({ targets: halo, alpha: 0.28, scaleX: 3.8, scaleY: 1.5, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  update(tiempo, delta) {
    const dt = delta / 1000;
    // las capas de árboles se desplazan un poco con el puntero (efecto de profundidad)
    const mx = (this.input.activePointer.x / (this.scale.width || 1) - 0.5) * 2;
    this.capasArboles.forEach((c) => { c.g.x += (-mx * c.par - c.g.x) * Math.min(1, dt * 3); });
    this.motas.update(tiempo, dt, 0, 0);
  }
}
