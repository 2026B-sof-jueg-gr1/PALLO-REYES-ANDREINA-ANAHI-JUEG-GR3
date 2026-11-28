// =====================================================================
//  Silencio.js: recuerda si la persona apagó el sonido (menú principal y
//  menú de pausa comparten la misma opción). Se guarda en el navegador.
// =====================================================================

const CLAVE = 'sylva_sonido';

export function silencioGuardado() {
  try {
    return window.localStorage.getItem(CLAVE) === 'no';
  } catch (e) {
    return false;       // sin almacenamiento: sonido activado
  }
}

// sound = this.sound de cualquier escena
export function aplicarSilencio(sound, silencio) {
  sound.mute = silencio;
  try {
    window.localStorage.setItem(CLAVE, silencio ? 'no' : 'si');
  } catch (e) { /* no pasa nada si no se puede guardar */ }
}
