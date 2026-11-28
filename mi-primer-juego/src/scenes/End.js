// =====================================================================
//  End.js: el final. Muestra lo que Sylva decidió y luego el epílogo:
//  alguien nuevo entra al bosque y la última página del cuaderno, que
//  estaba en blanco, se llena con un árbol (distinto según lo que
//  elegiste). Se avanza sola o con una tecla / toque.
//
//  Los textos están en data/story.js (HISTORIA.eleccion y HISTORIA.epilogo).
// =====================================================================

import { PANTALLA, DIALOGO, LUZ, NUCLEO, NUM, PALETA } from '../config.js';
import { HISTORIA } from '../data/story.js';
import { Fondo } from '../systems/Fondo.js';
import { Motas } from '../systems/Motas.js';
import { camaraFija } from '../systems/Pantalla.js';
import { Musica } from '../systems/Musica.js';

export class EndScene extends Phaser.Scene {
  constructor() {
    super('End');
  }

  init(datos) {
    this.final = datos && typeof datos.final === 'number' ? datos.final : 0;
    this.mascotaConservada = !!(datos && datos.mascotaConservada);
  }

  create() {
    const { ancho, alto } = PANTALLA;
    camaraFija(this);
    this.volviendo = false;

    // Cuidar todo: luz y penumbra juntas. Dejar ir: un bosque más claro.
    this.fondo = new Fondo(this, { estatico: true });
    this.fondo.mezcla((this.final === 0 ? 0.55 : 0) + (this.mascotaConservada ? 0.2 : 0));
    this.motas = new Motas(this, 36);
    this.add
      .rectangle(ancho / 2, alto / 2, ancho, alto, LUZ.colorSereno)
      .setDepth(29)
      .setAlpha((this.final === 0 ? 0.14 : 0.04) + (this.mascotaConservada ? 0.08 : 0))
      .setBlendMode('ADD');
    this.add.image(ancho / 2, alto / 2, 'vineta').setDepth(36).setScale(1.2);

    this.cameras.main.fadeIn(1600, 0, 0, 0);

    // Música final (si existe la pista)
    this.musica = new Musica(this);
    this.musica.pasarAFinal();
    this.musica.iniciar();
    this.events.once('shutdown', () => this.musica && this.musica.detener());

    this.armarEtapas();
    this.etapa = -1;
    this.actuales = [];
    this.iniciaEn = 0;
    this.time.delayedCall(1500, () => {
      this.siguiente();
      // una tecla o un toque adelantan la etapa; en la última, vuelven al menú
      const alPulsar = () => this.pulsar();
      this.input.keyboard.on('keydown', alPulsar);
      this.input.on('pointerdown', alPulsar);
      this.events.once('shutdown', () => this.input.keyboard.off('keydown', alPulsar));
    });
  }

  // ---------- utilidades de texto ----------

  estilo(tamano, color, extra = {}) {
    return { fontFamily: DIALOGO.fuente, fontSize: `${tamano}px`, color, align: 'center', wordWrap: { width: 640 }, ...extra };
  }

  // Un cuadro con texto centrado; aparece con un fundido suave
  cuadro(lineas, { y = 150, alto = 190 } = {}) {
    const { ancho } = PANTALLA;
    const objetos = [];
    const caja = this.add.rectangle(ancho / 2, y, 700, alto, NUM.panel, 0.6).setDepth(38);
    caja.setStrokeStyle(2, NUM.aqua, 0.7);
    objetos.push(caja);
    let cursor = y - alto / 2 + 22;
    for (const l of lineas) {
      const t = this.add.text(ancho / 2, cursor, l.texto, this.estilo(l.tamano, l.color, { lineSpacing: 6, ...(l.extra || {}) })).setOrigin(0.5, 0).setDepth(40);
      objetos.push(t);
      cursor += t.height + (l.espacio || 16);
    }
    this.aparecer(objetos);
    return objetos;
  }

  aparecer(objetos) {
    objetos.forEach((o) => o.setAlpha(0));
    this.tweens.add({ targets: objetos, alpha: 1, duration: 700 });
    this.actuales.push(...objetos);
  }

  // ---------- etapas ----------

  armarEtapas() {
    const { ancho, alto } = PANTALLA;
    const opcion = HISTORIA.eleccion.opciones[this.final];
    const epi = HISTORIA.epilogo;
    this.etapas = [];

    // 1. Lo que Sylva decidió
    this.etapas.push({
      ms: 7500,
      mostrar: () => this.cuadro([
        { texto: opcion.texto, tamano: 21, color: NUCLEO.crema },
        { texto: opcion.resultado, tamano: 18, color: NUCLEO.aqua, extra: { fontStyle: 'italic' } },
      ]),
    });

    // 2. Epílogo: alguien nuevo llega. Una página por etapa.
    const paginas = [...epi.llegada, ...epi.variantes[this.final]];
    if (this.mascotaConservada) paginas.push(epi.mascota);
    paginas.push(epi.bienvenida);
    paginas.forEach((texto, i) => {
      this.etapas.push({
        ms: 5200,
        mostrar: () => {
          if (i === 0) this.entraVisitante();
          this.cuadro([{ texto, tamano: 20, color: NUCLEO.crema }], { alto: 120, y: 100 });
        },
      });
    });

    // 3. La última página del cuaderno
    this.etapas.push({
      ms: 9000,
      mostrar: () => {
        this.dibujarPagina();
        const objetos = [];
        const panel = this.add.rectangle(ancho / 2 + 195, 175, 350, 150, NUM.panel, 0.62).setDepth(38);
        panel.setStrokeStyle(2, NUM.aqua, 0.7);
        objetos.push(panel);
        epi.pagina.forEach((t, i) => {
          objetos.push(this.add.text(ancho / 2 + 40, 125 + i * 62, t, this.estilo(i === 0 ? 22 : 20, i === 0 ? NUCLEO.crema : NUCLEO.aqua, { align: 'left', wordWrap: { width: 300 }, fontStyle: i === 0 ? 'normal' : 'italic' })).setOrigin(0, 0).setDepth(40));
        });
        this.aparecer(objetos);
      },
    });

    // 4. Cierre (espera a que la persona pulse algo)
    this.etapas.push({
      ms: null,
      mostrar: () => {
        this.cuadro([
          { texto: epi.cierre, tamano: 23, color: NUCLEO.crema, espacio: 22 },
          { texto: HISTORIA.fin, tamano: 34, color: '#ffffff', espacio: 20 },
          { texto: HISTORIA.menu.notaCreditos, tamano: 14, color: NUCLEO.aqua, extra: { fontStyle: 'italic' } },
        ], { y: 150, alto: 200 });
        const pista = this.add.text(ancho / 2, alto - 14, HISTORIA.reiniciar, this.estilo(14, '#ffffff', { stroke: '#1b4a4c', strokeThickness: 3 })).setOrigin(0.5, 1).setDepth(40);
        this.aparecer([pista]);
      },
    });
  }

  siguiente() {
    if (this.volviendo) return;
    if (this.temporizador) this.temporizador.remove(false);
    // lo anterior se desvanece
    const viejos = this.actuales;
    this.actuales = [];
    if (viejos.length) {
      this.tweens.add({ targets: viejos, alpha: 0, duration: 400, onComplete: () => viejos.forEach((o) => o.destroy()) });
    }
    this.etapa++;
    const e = this.etapas[this.etapa];
    if (!e) return;
    this.iniciaEn = this.time.now;
    this.time.delayedCall(viejos.length ? 450 : 0, () => {
      e.mostrar();
      if (e.ms) this.temporizador = this.time.delayedCall(e.ms, () => this.siguiente());
    });
  }

  pulsar() {
    if (this.volviendo || this.time.now - this.iniciaEn < 700) return;
    if (this.etapa >= this.etapas.length - 1) {
      this.volviendo = true;
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.time.delayedCall(650, () => this.scene.start('Menu'));
    } else {
      this.siguiente();
    }
  }

  // ---------- el visitante nuevo ----------

  entraVisitante() {
    const { ancho, alto } = PANTALLA;
    if (!this.textures.exists('visitante')) {
      // Una silueta sencilla con una lucecita en la mano (la del farol)
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(NUM.noche, 0.92);
      g.fillCircle(14, 9, 7);                       // cabeza
      g.fillTriangle(14, 14, 3, 46, 25, 46);        // abrigo
      g.fillRect(8, 46, 4, 8);                      // piernas
      g.fillRect(16, 46, 4, 8);
      g.fillStyle(NUM.doradoProfundo, 1);
      g.fillCircle(29, 32, 3);                      // la luz
      g.generateTexture('visitante', 34, 56);
      g.destroy();
    }
    const y = alto - 112;
    const figura = this.add.image(ancho + 30, y, 'visitante').setOrigin(0.5, 1).setDepth(34);
    const luz = this.add.image(ancho + 30 + 12, y - 24, 'glow_dorado').setDepth(35).setScale(0.45).setAlpha(0.7).setBlendMode('ADD');
    this.tweens.add({ targets: luz, alpha: 0.4, scale: 0.55, duration: 900, yoyo: true, repeat: -1 });
    this.tweens.add({
      targets: [figura, luz],
      x: (o) => (o === figura ? ancho - 210 : ancho - 198),
      duration: 5200,
      ease: 'Sine.easeOut',
    });
    // un pequeño balanceo al caminar
    this.tweens.add({ targets: figura, y: y - 3, duration: 330, yoyo: true, repeat: 15 });
  }

  // ---------- la última página del cuaderno ----------

  dibujarPagina() {
    const { ancho } = PANTALLA;
    const R = PALETA.recuerdo;
    const hex = (c) => parseInt(c.slice(1), 16);
    const x0 = ancho / 2 - 215;   // esquina izquierda de la hoja
    const y0 = 56;
    const w = 220;
    const h = 290;

    const hoja = this.add.graphics().setDepth(38);
    hoja.fillStyle(hex(R.luz), 0.96);
    hoja.fillRoundedRect(x0, y0, w, h, 8);
    hoja.lineStyle(2, hex(R.medio), 0.9);
    hoja.strokeRoundedRect(x0, y0, w, h, 8);

    // El árbol crece (progreso 0 → 1): primero el tronco, luego las ramas y las hojas
    const dibujo = this.add.graphics().setDepth(39);
    const base = { x: x0 + w / 2, y: y0 + h - 34 };
    const hojas = [];
    let semilla = 7 + this.final * 13;
    const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 46; i++) {
      const ang = azar() * Math.PI * 2;
      const dist = Math.sqrt(azar()) * 74;
      hojas.push({ x: base.x + Math.cos(ang) * dist, y: base.y - 140 + Math.sin(ang) * dist * 0.82, r: 5 + azar() * 6, c: azar() });
    }
    const estado = { p: 0 };
    const pintar = () => {
      dibujo.clear();
      const tronco = Math.min(1, estado.p / 0.4);
      dibujo.lineStyle(7, hex(R.medio), 1);
      dibujo.lineBetween(base.x, base.y, base.x, base.y - 112 * tronco);
      if (estado.p > 0.25) {
        const ramas = Math.min(1, (estado.p - 0.25) / 0.25);
        dibujo.lineStyle(4, hex(R.medio), 1);
        dibujo.lineBetween(base.x, base.y - 70, base.x - 40 * ramas, base.y - 70 - 44 * ramas);
        dibujo.lineBetween(base.x, base.y - 82, base.x + 44 * ramas, base.y - 82 - 46 * ramas);
        dibujo.lineBetween(base.x, base.y - 108, base.x - 4 * ramas, base.y - 108 - 34 * ramas);
      }
      if (estado.p > 0.5) {
        const n = Math.floor(hojas.length * ((estado.p - 0.5) / 0.5));
        for (let i = 0; i < n; i++) {
          const f = hojas[i];
          const hueco = this.final === 1 && i % 4 === 0;                 // dejar ir: quedan huecos
          const triste = this.final === 0 && f.c < 0.3;                  // cuidar todo: también hay hojas violetas
          const color = triste ? NUM.violeta : NUM.doradoProfundo;
          if (hueco) {
            dibujo.lineStyle(1.5, hex(R.medio), 0.7);
            dibujo.strokeCircle(f.x, f.y, f.r);
          } else {
            dibujo.fillStyle(color, 0.92);
            dibujo.fillCircle(f.x, f.y, f.r);
          }
        }
      }
      // La pelota conservada, al pie del árbol
      if (this.mascotaConservada && estado.p > 0.9) {
        dibujo.fillStyle(NUM.violeta, 1);
        dibujo.fillCircle(base.x + 22, base.y - 4, 5);
      }
    };
    pintar();
    this.aparecer([hoja]);
    this.actuales.push(dibujo);
    this.tweens.add({ targets: estado, p: 1, duration: 5200, delay: 700, ease: 'Sine.easeInOut', onUpdate: pintar });
  }

  update(tiempo, delta) {
    const dt = delta / 1000;
    this.fondo.moverSuave(dt);
    this.motas.update(tiempo, dt, 0, this.final === 0 ? 0.6 : 0);
    this.musica.mezclar(0, 0, dt);
  }
}
