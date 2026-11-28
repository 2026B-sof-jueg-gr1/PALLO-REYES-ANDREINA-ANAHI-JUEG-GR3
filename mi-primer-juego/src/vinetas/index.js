// =====================================================================
//  vinetas/index.js: lista de recuerdos que se pueden VIVIR como una
//  viñeta jugable. Si un recuerdo no está aquí, se cuenta solo con
//  diálogo (como antes). Para añadir otra viñeta: crea su archivo en
//  esta carpeta y regístrala aquí con el id del recuerdo.
// =====================================================================

import { crearSilbato } from './silbato.js';
import { crearFarol } from './farol.js';
import { crearBotas } from './botas.js';
import { crearCuaderno } from './cuaderno.js';
import { crearMascota } from './mascota.js';

export const VINETAS = {
  silbato: { crear: crearSilbato },
  farol: { crear: crearFarol },
  botas: { crear: crearBotas },
  cuaderno: { crear: crearCuaderno },
  mascota: { crear: crearMascota },
};
