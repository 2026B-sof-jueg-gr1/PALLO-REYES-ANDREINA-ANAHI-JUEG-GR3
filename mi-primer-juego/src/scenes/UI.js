// =====================================================================
//  UI.js: todo lo que va fijo sobre la pantalla: contador, cuadros de
//  diálogo, la elección final, mensajes cortos y el fundido a negro.
//  Está en su propia escena para que el zoom de la cámara del juego
//  no la mueva ni la agrande.
//
//  Zona segura para celular: los textos importantes van arriba o al
//  centro; las esquinas de abajo quedan libres para los botones.
// =====================================================================

import { PANTALLA, DIALOGO, NUCLEO, NUM } from '../config.js';
import { HISTORIA } from '../data/story.js';
import { camaraFija } from '../systems/Pantalla.js';
import { silencioGuardado, aplicarSilencio } from '../systems/Silencio.js';

// Colores de la paleta núcleo: dorado = feliz, violeta = triste, aqua = la voz de Sylva
const TONOS = { feliz: NUM.doradoProfundo, triste: NUM.violetaClaro, neutro: NUM.aqua };
const TOTAL_FELICES = 3;
const TOTAL_TRISTES = 3;

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  init(datos) {
    this.juego = datos.juego;
  }

  create() {
    const { ancho, alto } = PANTALLA;
    camaraFija(this);
    this.dialogoActivo = false;
    this.eleccionActiva = false;
    this.toque = false;
    this.pistaMeta = 0;

    this.crearContador();
    this.crearDialogo();

    // Pista corta (por ejemplo, "Es demasiado alto...")
    this.textoPista = this.add
      .text(ancho / 2, alto - 70, '', {
        fontFamily: DIALOGO.fuente,
        fontSize: '18px',
        color: '#e8f4ef',
        backgroundColor: 'rgba(8,16,24,0.55)',
        padding: { x: 12, y: 6 },
        align: 'center',
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(20);

    // Controles: se ven un rato al empezar
    this.textoControles = this.add
      .text(ancho / 2, alto - 14, HISTORIA.controles, {
        fontFamily: DIALOGO.fuente,
        fontSize: '15px',
        color: '#d8efe8',
      })
      .setOrigin(0.5, 1)
      .setAlpha(0.85)
      .setDepth(20);
    this.tweens.add({ targets: this.textoControles, alpha: 0, delay: 9000, duration: 1500 });

    // Fundido a negro
    this.velo = this.add.rectangle(ancho / 2, alto / 2, ancho + 4, alto + 4, 0x000000).setAlpha(1).setDepth(100);
    this.fundido(0, 1200);

    this.input.on('pointerdown', () => {
      this.toque = true;
    });

    this.crearPausa();

    this.juego.events.emit('ui-listo');
  }

  // ---------- contador ----------

  crearContador() {
    const { ancho } = PANTALLA;
    const estiloEtiqueta = { fontFamily: DIALOGO.fuente, fontSize: '15px', color: '#e8f4ef' };
    const fila = (y, etiqueta, total, claveActiva) => {
      const puntos = [];
      for (let i = 0; i < total; i++) {
        const x = ancho - 18 - (total - 1 - i) * 20;
        puntos.push(this.add.image(x, y, 'punto_vacio').setDepth(20));
      }
      this.add
        .text(ancho - 18 - total * 20 - 4, y, etiqueta, estiloEtiqueta)
        .setOrigin(1, 0.5)
        .setDepth(20);
      return { puntos, claveActiva };
    };
    this.filaBrillo = fila(20, 'Brillo', TOTAL_FELICES, 'punto_dorado');
    this.filaPenumbra = fila(42, 'Penumbra', TOTAL_TRISTES, 'punto_violeta');

    this.textoNombre = this.add
      .text(ancho - 18, 66, '', { fontFamily: DIALOGO.fuente, fontSize: '16px', color: '#cfc8ff' })
      .setOrigin(1, 0.5)
      .setAlpha(0)
      .setDepth(20);
  }

  actualizarContador(e) {
    const felices = (e.farol ? 1 : 0) + (e.botas ? 1 : 0) + (e.silbato ? 1 : 0);
    const tristes = (e.cuaderno ? 1 : 0) + (e.caja ? 1 : 0) + (e.mascota ? 1 : 0);
    const pintar = (fila, cuantos) => {
      fila.puntos.forEach((p, i) => p.setTexture(i < cuantos ? fila.claveActiva : 'punto_vacio'));
    };
    pintar(this.filaBrillo, felices);
    pintar(this.filaPenumbra, tristes);

    if (e.caja) {
      this.textoNombre.setText('Sylva');
    } else {
      const partes = HISTORIA.nombrePartes.map((p, i) => (e.partes[i] ? p : '?'));
      this.textoNombre.setText(partes.join(' · '));
    }
    if (e.piezas > 0) this.textoNombre.setAlpha(1);
  }

  // ---------- diálogo ----------

  crearDialogo() {
    this.caja = this.add.graphics().setDepth(40).setVisible(false);
    this.textoDialogo = this.add
      .text(0, 0, '', {
        fontFamily: DIALOGO.fuente,
        fontSize: `${DIALOGO.tamano}px`,
        color: NUCLEO.crema,
        wordWrap: { width: 676 },
        lineSpacing: 6,
      })
      .setDepth(41)
      .setVisible(false);

    const tactil = !!(this.sys.game.device && this.sys.game.device.input && this.sys.game.device.input.touch);
    this.indicador = this.add
      .text(0, 0, tactil ? 'toca' : 'E', { fontFamily: DIALOGO.fuente, fontSize: '14px', color: '#cfeee6' })
      .setOrigin(1, 1)
      .setDepth(41)
      .setVisible(false);
    this.tweens.add({ targets: this.indicador, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
  }

  mostrarDialogo(paginas, tono, alTerminar) {
    this.dialogoActivo = true;
    this.paginas = paginas;
    this.indice = 0;
    this.colorTono = TONOS[tono] || TONOS.neutro;
    this.alTerminar = alTerminar;
    this.abiertoEn = this.time.now;
    this.mostrarPagina();
  }

  mostrarPagina() {
    const texto = this.paginas[this.indice];
    this.textoActual = texto;

    // Se mide el texto completo para dibujar la caja del tamaño justo
    this.textoDialogo.setText(texto);
    const alto = Math.ceil(this.textoDialogo.height) + 36;
    const x = 40;
    const y = 16;
    const w = 720;

    this.caja.clear();
    this.caja.fillStyle(NUM.panel, 0.86);
    this.caja.fillRoundedRect(x, y, w, alto, 14);
    this.caja.lineStyle(2, this.colorTono, 0.9);
    this.caja.strokeRoundedRect(x, y, w, alto, 14);
    this.caja.setVisible(true);

    this.textoDialogo.setPosition(x + 22, y + 18).setVisible(true);
    this.indicador.setPosition(x + w - 14, y + alto - 8).setVisible(false);

    // Máquina de escribir
    this.textoDialogo.setText('');
    this.letras = 0;
    this.escribiendo = true;
    if (this.evento) this.evento.remove(false);
    this.evento = this.time.addEvent({
      delay: DIALOGO.msPorLetra,
      loop: true,
      callback: () => {
        this.letras++;
        this.textoDialogo.setText(texto.slice(0, this.letras));
        if (this.letras >= texto.length) this.terminarEscritura();
      },
    });
  }

  terminarEscritura() {
    if (this.evento) this.evento.remove(false);
    this.evento = null;
    this.escribiendo = false;
    this.textoDialogo.setText(this.textoActual);
    this.indicador.setVisible(true);
  }

  avanzar() {
    if (this.escribiendo) {
      this.terminarEscritura();
      return;
    }
    this.juego.sonido.avanzar();
    this.indice++;
    if (this.indice >= this.paginas.length) {
      this.cerrarDialogo();
    } else {
      this.mostrarPagina();
    }
  }

  cerrarDialogo() {
    this.dialogoActivo = false;
    this.caja.setVisible(false);
    this.textoDialogo.setVisible(false);
    this.indicador.setVisible(false);
    const cb = this.alTerminar;
    this.alTerminar = null;
    if (cb) cb();
  }

  // ---------- elección final ----------

  elegir(pregunta, opciones, alElegir) {
    const { ancho, alto } = PANTALLA;
    this.eleccionActiva = true;
    this.opciones = opciones;
    this.seleccion = 0;
    this.alElegir = alElegir;
    this.eleccionAbiertaEn = this.time.now;

    this.eleccionObjetos = [];
    const objetos = this.eleccionObjetos;

    objetos.push(
      this.add
        .text(ancho / 2, 120, pregunta, {
          fontFamily: DIALOGO.fuente,
          fontSize: '26px',
          color: NUCLEO.crema,
          stroke: '#1b4a4c',
          strokeThickness: 5,
        })
        .setOrigin(0.5)
        .setDepth(41),
    );

    this.cajasOpcion = this.add.graphics().setDepth(40);
    objetos.push(this.cajasOpcion);

    const w = 290;
    const h = 84;
    this.rectOpcion = [
      { x: ancho / 2 - 20 - w, y: alto / 2 - 10, w, h },
      { x: ancho / 2 + 20, y: alto / 2 - 10, w, h },
    ];
    opciones.forEach((op, i) => {
      const r = this.rectOpcion[i];
      objetos.push(
        this.add
          .text(r.x + w / 2, r.y + h / 2, op.etiqueta, {
            fontFamily: DIALOGO.fuente,
            fontSize: '22px',
            color: NUCLEO.crema,
            align: 'center',
            wordWrap: { width: w - 24 },
          })
          .setOrigin(0.5)
          .setDepth(41),
      );
      const zona = this.add.zone(r.x, r.y, w, h).setOrigin(0).setInteractive().setDepth(42);
      zona.on('pointerdown', () => {
        this.seleccion = i;
        this.confirmarEleccion();
      });
      objetos.push(zona);
    });
    this.dibujarOpciones();
  }

  dibujarOpciones() {
    const g = this.cajasOpcion;
    g.clear();
    this.rectOpcion.forEach((r, i) => {
      const activa = i === this.seleccion;
      g.fillStyle(NUM.panel, activa ? 0.92 : 0.7);
      g.fillRoundedRect(r.x, r.y, r.w, r.h, 14);
      g.lineStyle(activa ? 3 : 1.5, activa ? NUM.doradoProfundo : 0x8aa3ad, activa ? 1 : 0.7);
      g.strokeRoundedRect(r.x, r.y, r.w, r.h, 14);
    });
  }

  confirmarEleccion() {
    if (!this.eleccionActiva) return;
    this.eleccionActiva = false;
    this.eleccionObjetos.forEach((o) => o.destroy());
    this.eleccionObjetos = [];
    const cb = this.alElegir;
    this.alElegir = null;
    if (cb) cb(this.seleccion);
  }

  // ---------- pistas y fundido ----------

  mostrarPista(texto) {
    if (texto) this.textoPista.setText(texto);
    this.pistaMeta = texto ? 1 : 0;
  }

  fundido(alfa, duracion, alTerminar) {
    if (alfa === 1) this.sinPausa = true;      // ya se está saliendo de la escena: no se puede pausar
    this.tweens.add({
      targets: this.velo,
      alpha: alfa,
      duration: duracion,
      onComplete: () => {
        if (alTerminar) alTerminar();
      },
    });
  }

  // ---------- pausa ----------
  // Esc o P (o el botón de la esquina) congelan el juego y abren un menú con tres opciones:
  // continuar, sonido y volver al menú principal (pide confirmar, porque se pierde el avance).

  crearPausa() {
    const { ancho, alto } = PANTALLA;
    const T = HISTORIA.pausa;
    this.pausado = false;
    this.sinPausa = false;        // se activa al terminar el juego o al salir al menú
    this.selPausa = 0;
    this.confirmando = false;
    this.silencio = silencioGuardado();

    // Botón de pausa (esquina superior izquierda; las de abajo quedan libres para los controles táctiles)
    this.botonPausa = this.add.graphics().setDepth(30);
    this.botonPausa.fillStyle(NUM.panel, 0.6);
    this.botonPausa.fillCircle(30, 28, 17);
    this.botonPausa.lineStyle(1.5, NUM.aqua, 0.7);
    this.botonPausa.strokeCircle(30, 28, 17);
    this.botonPausa.fillStyle(NUM.crema, 0.95);
    this.botonPausa.fillRect(24, 21, 4.5, 14);
    this.botonPausa.fillRect(32, 21, 4.5, 14);
    this.zonaPausa = this.add.zone(30, 28, 46, 46).setInteractive({ useHandCursor: true }).setDepth(31);
    this.zonaPausa.on('pointerdown', (pointer, x, y, evento) => {
      if (evento && evento.stopPropagation) evento.stopPropagation();
      this.alternarPausa(true);
    });

    // Panel de pausa (oculto hasta que se necesita)
    const objetos = [];
    this.veloPausa = this.add.rectangle(ancho / 2, alto / 2, ancho, alto, NUM.noche, 0.6).setDepth(90).setInteractive();
    const caja = this.add.graphics().setDepth(91);
    caja.fillStyle(NUM.panel, 0.94);
    caja.fillRoundedRect(ancho / 2 - 190, 86, 380, 270, 14);
    caja.lineStyle(2, NUM.aqua, 0.8);
    caja.strokeRoundedRect(ancho / 2 - 190, 86, 380, 270, 14);
    const titulo = this.add
      .text(ancho / 2, 102, T.titulo, { fontFamily: DIALOGO.fuente, fontSize: '30px', color: NUCLEO.dorado })
      .setOrigin(0.5, 0)
      .setDepth(92);
    const ayuda = this.add
      .text(ancho / 2, 326, T.ayuda, { fontFamily: DIALOGO.fuente, fontSize: '13px', color: NUCLEO.aqua })
      .setOrigin(0.5, 0)
      .setDepth(92);
    objetos.push(this.veloPausa, caja, titulo, ayuda);

    this.botonesPausa = [
      this.crearBotonPausa(174, () => T.continuar, () => this.alternarPausa(false), objetos),
      this.crearBotonPausa(220, () => (this.silencio ? HISTORIA.menu.sonidoNo : HISTORIA.menu.sonidoSi), () => this.alternarSonido(), objetos),
      this.crearBotonPausa(266, () => (this.confirmando ? T.confirmar : T.menu), () => this.pedirSalida(), objetos),
    ];
    this.objetosPausa = objetos;
    this.mostrarPanelPausa(false);

    this.input.keyboard.on('keydown', (e) => this.alTeclearPausa(e));
    this.events.once('shutdown', () => this.input.keyboard.removeAllListeners('keydown'));
  }

  crearBotonPausa(y, etiqueta, accion, objetos) {
    const { ancho } = PANTALLA;
    const fondo = this.add.graphics().setDepth(92);
    const texto = this.add
      .text(ancho / 2, y, '', { fontFamily: DIALOGO.fuente, fontSize: '20px', color: NUCLEO.crema, align: 'center' })
      .setOrigin(0.5)
      .setDepth(93);
    const zona = this.add.zone(ancho / 2, y, 300, 38).setInteractive({ useHandCursor: true }).setDepth(94);
    const boton = { y, fondo, texto, zona, etiqueta, accion };
    zona.on('pointerover', () => {
      if (!this.pausado) return;
      this.cambiarSeleccion(this.botonesPausa.indexOf(boton));
    });
    zona.on('pointerdown', () => {
      if (!this.pausado) return;
      this.cambiarSeleccion(this.botonesPausa.indexOf(boton));
      accion();
    });
    objetos.push(fondo, texto, zona);
    return boton;
  }

  pintarPausa() {
    const { ancho } = PANTALLA;
    this.botonesPausa.forEach((b, i) => {
      const activo = i === this.selPausa;
      const aviso = this.confirmando && i === 2;
      b.texto.setText(b.etiqueta());
      b.texto.setColor(aviso ? '#ffb3a8' : activo ? NUCLEO.dorado : NUCLEO.crema);
      b.fondo.clear();
      b.fondo.fillStyle(NUM.noche, activo ? 0.6 : 0.3);
      b.fondo.fillRoundedRect(ancho / 2 - 150, b.y - 19, 300, 38, 10);
      b.fondo.lineStyle(activo ? 2.5 : 1.5, aviso ? 0xe58a7c : activo ? NUM.doradoProfundo : NUM.aqua, activo ? 1 : 0.5);
      b.fondo.strokeRoundedRect(ancho / 2 - 150, b.y - 19, 300, 38, 10);
    });
  }

  mostrarPanelPausa(visible) {
    this.objetosPausa.forEach((o) => {
      o.setVisible(visible);
      if (o.input) o.input.enabled = visible;   // las zonas invisibles no deben recibir clics
    });
    if (visible) this.pintarPausa();
  }

  cambiarSeleccion(i) {
    if (i === this.selPausa) return;
    this.selPausa = i;
    this.confirmando = false;       // al cambiar de opción se cancela la confirmación de salir
    this.pintarPausa();
  }

  alTeclearPausa(e) {
    const c = e.code;
    const esPausa = c === 'Escape' || c === 'KeyP';
    if (!this.pausado) {
      if (esPausa && !e.repeat) this.alternarPausa(true);
      return;
    }
    if (esPausa) {
      if (!e.repeat) this.alternarPausa(false);
    } else if (c === 'ArrowUp' || c === 'KeyW') {
      this.cambiarSeleccion((this.selPausa + this.botonesPausa.length - 1) % this.botonesPausa.length);
    } else if (c === 'ArrowDown' || c === 'KeyS') {
      this.cambiarSeleccion((this.selPausa + 1) % this.botonesPausa.length);
    } else if (['Enter', 'Space', 'KeyE'].includes(c) && !e.repeat) {
      this.botonesPausa[this.selPausa].accion();
    }
  }

  alternarPausa(pausar = !this.pausado) {
    if (pausar === this.pausado) return;
    if (pausar) {
      if (this.sinPausa) return;
      this.pausado = true;
      this.confirmando = false;
      this.selPausa = 0;
      this.toque = false;
      this.juego.scene.pause();     // congela el mundo (física, temporizadores y animaciones)
      this.time.paused = true;      // y el texto que se estaba escribiendo
      this.botonPausa.setVisible(false);
      this.zonaPausa.input.enabled = false;
      this.mostrarPanelPausa(true);
    } else {
      this.mostrarPanelPausa(false);
      this.pausado = false;
      this.confirmando = false;
      this.time.paused = false;
      this.toque = false;
      this.sincronizarControles();
      this.juego.scene.resume();
    }
  }

  // Al reanudar, la tecla con la que se eligió "Continuar" no debe contar como una pulsación nueva en el juego
  // (por ejemplo, Enter = interactuar con un recuerdo).
  sincronizarControles() {
    const a = this.juego.actions;
    try {
      this.juego.input.keyboard.update();   // procesa las teclas que llegaron mientras el juego estaba en pausa
    } catch (e) { /* si no existe, se sigue sin sincronizar */ }
    for (const k of Object.keys(a.teclas)) {
      a.antes[k] = a.teclas[k].some((t) => t.isDown) || a.virtual[k];
    }
    a.limpiar();
  }

  alternarSonido() {
    this.silencio = !this.silencio;
    aplicarSilencio(this.sound, this.silencio);
    this.confirmando = false;
    this.pintarPausa();
  }

  pedirSalida() {
    if (!this.confirmando) {
      this.confirmando = true;
      this.pintarPausa();
      return;
    }
    // Segunda pulsación: volver al menú principal
    this.sinPausa = true;
    this.time.paused = false;
    this.fundido(1, 450, () => {
      this.scene.stop('Game');
      this.scene.start('Menu');         // al iniciar el menú, esta escena de interfaz se cierra sola
    });
  }

  // ---------- cada cuadro ----------

  update() {
    if (this.pausado) return;      // en pausa, solo responde el menú (por eventos de teclado y ratón)

    // El botón de pausa solo se ve cuando no hay un diálogo o una elección encima
    const mostrarBoton = !this.dialogoActivo && !this.eleccionActiva && !this.sinPausa;
    if (this.botonPausa.visible !== mostrarBoton) {
      this.botonPausa.setVisible(mostrarBoton);
      this.zonaPausa.input.enabled = mostrarBoton;
    }

    const a = this.juego.actions;

    if (this.eleccionActiva) {
      if (this.time.now - this.eleccionAbiertaEn > 300) {
        if (a.alPresionar.izquierda) {
          this.seleccion = 0;
          this.dibujarOpciones();
        } else if (a.alPresionar.derecha) {
          this.seleccion = 1;
          this.dibujarOpciones();
        } else if (a.alPresionar.interactuar) {
          this.confirmarEleccion();
        }
      }
    } else if (this.dialogoActivo && this.time.now - this.abiertoEn > 180) {
      if (a.alPresionar.interactuar || this.toque) this.avanzar();
    }
    this.toque = false;

    const alfa = this.textoPista.alpha;
    this.textoPista.setAlpha(alfa + (this.pistaMeta - alfa) * 0.12);
  }
}
