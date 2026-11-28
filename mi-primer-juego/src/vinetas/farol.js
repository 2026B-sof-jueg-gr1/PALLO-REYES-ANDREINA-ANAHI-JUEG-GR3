// =====================================================================
//  vinetas/farol.js: la noche en que le dieron el farol a un niño.
//  Todo está a oscuras y solo se ve lo que alumbra el farol. Hay tres
//  faroles apagados en el camino: acércate y enciéndelos con E. Cuando
//  los tres brillan, la casa se abre y alguien espera detrás de la luz.
// =====================================================================

import { HISTORIA } from '../data/story.js';
import { R, hex, W, H, esTactil, estilo, cielo, suelo, textoFinal, crearNino, direccion, accion } from './comun.js';

const SUELO = 392;
const POSTES = [230, 410, 590];
const CASA = 720;
const VEL = 120;

export function crearFarol(escena) {
  const T = HISTORIA.vinetas.farol;

  // ---------- el camino (se dibuja claro y luego se oscurece) ----------
  cielo(escena, '#e9d6a8', '#cdb185');
  const lejos = escena.add.graphics().setDepth(1);
  lejos.fillStyle(hex('#b89a6c'), 0.6);
  for (let i = 0; i < 9; i++) lejos.fillCircle(30 + i * 98, 356 + ((i * 37) % 30), 66 + ((i * 23) % 30));
  suelo(escena, SUELO);
  // el camino de tierra
  const camino = escena.add.graphics().setDepth(3);
  camino.fillStyle(hex('#a98756'), 0.8);
  camino.fillRect(0, SUELO + 6, W, 18);

  // resplandor suave (blanco que se desvanece) para los halos de luz
  if (!escena.textures.exists('halo_suave')) {
    const lienzo = escena.textures.createCanvas('halo_suave', 256, 256);
    const c = lienzo.getContext();
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,228,154,0.9)');
    g.addColorStop(0.5, 'rgba(255,228,154,0.3)');
    g.addColorStop(1, 'rgba(255,228,154,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    lienzo.refresh();
  }

  // faroles apagados
  const postes = POSTES.map((x) => {
    const g = escena.add.graphics().setDepth(5);
    g.lineStyle(5, hex(R.sombra), 1);
    g.lineBetween(x, SUELO + 4, x, SUELO - 78);
    g.fillStyle(hex(R.sombra), 1);
    g.fillRoundedRect(x - 9, SUELO - 100, 18, 24, 3);
    const llama = escena.add.graphics().setDepth(6);
    llama.fillStyle(hex('#ffe49a'), 1);
    llama.fillRoundedRect(x - 5, SUELO - 96, 10, 16, 3);
    llama.setAlpha(0);
    const halo = escena.add.image(x, SUELO - 88, 'halo_suave').setScale(1.1).setDepth(31).setAlpha(0).setBlendMode('ADD');
    return { x, encendido: false, llama, halo };
  });

  // la casa del final
  const casa = escena.add.graphics().setDepth(5);
  casa.fillStyle(hex(R.sombra), 1);
  casa.fillRect(CASA - 52, SUELO - 96, 104, 100);
  casa.fillTriangle(CASA - 66, SUELO - 94, CASA + 66, SUELO - 94, CASA, SUELO - 150);
  const puerta = escena.add.rectangle(CASA, SUELO - 28, 28, 52, hex('#ffe49a'), 1).setDepth(6).setAlpha(0);
  const luzPuerta = escena.add.image(CASA, SUELO - 28, 'halo_suave').setScale(1.4).setDepth(31).setAlpha(0).setBlendMode('ADD');

  // ---------- el niño con su farol ----------
  const nino = crearNino(escena, 70, SUELO, 10, true);

  // ---------- la oscuridad: una imagen con un hueco de luz que sigue al niño ----------
  if (!escena.textures.exists('hueco_luz')) {
    const lienzo = escena.textures.createCanvas('hueco_luz', 1024, 1024);
    const c = lienzo.getContext();
    const g = c.createRadialGradient(512, 512, 40, 512, 512, 512);
    g.addColorStop(0, 'rgba(24,14,10,0)');
    g.addColorStop(0.35, 'rgba(24,14,10,0.55)');
    g.addColorStop(0.7, 'rgba(24,14,10,0.93)');
    g.addColorStop(1, 'rgba(24,14,10,0.96)');
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    lienzo.refresh();
  }
  const oscuridad = escena.add.image(nino.c.x, SUELO - 40, 'hueco_luz').setDepth(30);
  let radio = 0.34;             // tamaño de la luz (1 = la imagen entera)
  const relleno = escena.add.graphics().setDepth(30);  // cubre lo que la imagen no alcanza

  // ---------- textos ----------
  const ayuda = escena.add.text(W / 2, H - 14, esTactil(escena) ? T.ayudaTactil : T.ayuda, estilo(14)).setOrigin(0.5, 1).setDepth(62);
  const marca = escena.add.text(W / 2, 26, T.titulo, estilo(26, R.sombra, { fontStyle: 'italic' })).setOrigin(0.5).setDepth(62).setAlpha(0);
  escena.tweens.add({ targets: marca, alpha: 1, duration: 900, hold: 2400, yoyo: true });
  const aviso = escena.add.text(W / 2, H - 46, '', estilo(18, R.sombra, { fontStyle: 'italic' })).setOrigin(0.5, 1).setDepth(62);

  let terminando = false;
  let encendidos = 0;
  let abierta = false;

  const encender = (p) => {
    if (p.encendido) return;
    p.encendido = true;
    encendidos++;
    escena.sonido.tono(660 + encendidos * 110, { duracion: 0.5, volumen: 0.07, tipo: 'sine' });
    escena.tweens.add({ targets: [p.llama, p.halo], alpha: 1, duration: 500 });
    escena.tweens.add({ targets: p.halo, scale: 1.25, yoyo: true, repeat: -1, duration: 1400, ease: 'Sine.easeInOut' });
    radio += 0.05;
    if (encendidos === POSTES.length) {
      escena.tweens.add({ targets: [puerta, luzPuerta], alpha: 1, duration: 1200 });
      abierta = true;
      aviso.setText(T.pista);
    }
  };

  const final = () => {
    if (terminando) return;
    terminando = true;
    ayuda.setVisible(false);
    aviso.setVisible(false);
    // detrás de la luz de la puerta, una silueta alta (sin cara)
    const sil = escena.add.graphics().setDepth(7).setAlpha(0);
    sil.fillStyle(hex('#3b2a1f'), 1);
    sil.fillRoundedRect(CASA - 9, SUELO - 80, 18, 56, 6);
    sil.fillCircle(CASA, SUELO - 90, 10);
    escena.tweens.add({ targets: sil, alpha: 1, duration: 900 });
    escena.tweens.add({ targets: oscuridad, scale: 6, duration: 1800 });
    escena.time.delayedCall(1200, () => textoFinal(escena, T.final));
    escena.time.delayedCall(5200, () => escena.terminar());
  };

  return {
    estado: () => ({ nino: nino.c, encendidos, abierta, postes }),
    probarEncender: () => postes.forEach(encender),
    saltar() {
      if (terminando) return;
      terminando = true;
      escena.terminar();
    },
    update(dt) {
      if (!terminando) {
        const dir = direccion(escena);
        nino.c.x = Phaser.Math.Clamp(nino.c.x + dir * VEL * dt, 40, W - 40);
        nino.andar(dir, dt);
        const cerca = postes.find((p) => !p.encendido && Math.abs(p.x - nino.c.x) < 55);
        if (cerca) aviso.setText(T.encender);
        else if (!abierta) aviso.setText('');
        if (accion(escena) && cerca) encender(cerca);
        if (abierta && nino.c.x > CASA - 40) final();
      }
      oscuridad.x = nino.c.x + 8;
      oscuridad.setScale(terminando ? oscuridad.scale : radio + Math.sin(escena.time.now * 0.004) * 0.008);
      // cuatro rectángulos oscuros alrededor del cuadrado de la imagen
      const m = (1024 * oscuridad.scale) / 2;
      const x0 = oscuridad.x - m;
      const x1 = oscuridad.x + m;
      const y0 = oscuridad.y - m;
      const y1 = oscuridad.y + m;
      relleno.clear();
      relleno.fillStyle(0x180e0a, 0.96);
      relleno.fillRect(-W, -H, W * 3, Math.max(0, y0 + H));          // arriba
      relleno.fillRect(-W, y1, W * 3, H * 2);                         // abajo
      relleno.fillRect(-W, y0, Math.max(0, x0 + W), y1 - y0);         // izquierda
      relleno.fillRect(x1, y0, W * 2, y1 - y0);                       // derecha
    },
  };
}
