// =====================================================================
//  story.js: todos los textos del juego. Para cambiar la historia,
//  edita solo este archivo. Cada elemento de "paginas" es una caja de
//  diálogo; usa \n para saltos de línea.
//  tono: 'feliz' (dorado), 'triste' (violeta) o 'neutro' (verde agua)
// =====================================================================

export const HISTORIA = {
  titulo: 'Sylva',
  subtitulo: 'un bosque que recuerda',

  introduccion: {
    tono: 'neutro',
    paginas: [
      'Despierto entre árboles. La luz llega despacio, como si no quisiera molestar.\n' +
      'No sé quién soy. Pero este lugar me resulta conocido.\n' +
      'Algo me dice que debo caminar.',
    ],
  },

  // Los recuerdos son de las personas que pasaron por el bosque. Sylva no los vivió:
  // los siente porque el bosque guarda todo lo que pasó en él.
  recuerdos: {
    farol: {
      tono: 'feliz',
      paginas: [
        'Una tarde que se hacía noche, alguien le puso esto en las manos a un niño.\n' +
        '"Para que siempre encuentres el camino a casa", le dijo.\n' +
        'Su voz era suave y olía a pan. Nunca le vi la cara: siempre estaba detrás de la luz.',
      ],
    },
    botas: {
      tono: 'feliz',
      paginas: [
        'Alguien corría por este sendero todos los días, aunque nadie se lo pedía.\n' +
        'Sentía que, si corría lo bastante rápido, el bosque entero corría con él.\n' +
        'Un día dejó de venir. El bosque siguió esperándolo.',
      ],
    },
    silbato: {
      tono: 'feliz',
      paginas: [
        'Un silbato de madera, pequeño y gastado.\n' +
        'Un niño lo usaba para convertir el bosque en un reino.',
        'Miraba las aves entre las ramas y les inventaba nombres.\n' +
        'Cuando los pájaros silbaban, él respondía con una sonrisa.',
        'A los árboles y a las piedras también les ponía nombre.\n' +
        'Al bosque entero, todavía no. Decía que ese nombre lo estaba pensando.',
        'Después reía, tranquilo, porque por un momento todo el bosque\n' +
        'parecía jugar con él.',
      ],
    },
    cuaderno: {
      tono: 'triste',
      paginas: [
        'Hojas llenas de árboles dibujados, uno por uno, todos distintos.\n' +
        'Alguien quiso guardar este lugar antes de irse.\n' +
        'La última página está en blanco.',
      ],
    },
    pieza1: {
      tono: 'triste',
      paginas: ['Una nota. Después otra. Conozco esta melodía, pero me duele escucharla.'],
    },
    pieza2: {
      tono: 'triste',
      paginas: ['Alguien la tarareaba en voz baja cuando creía que nadie lo oía.'],
    },
    pieza3: {
      tono: 'triste',
      paginas: ['La última vez que sonó, alguien se estaba despidiendo.'],
    },
    mascota: {
      tono: 'triste',
      paginas: [
        'Una pelota de juguete, cubierta de tierra y hojas.\n' +
        'Todavía conserva las marcas de unos dientes pequeños.',
        'Alguien lanzaba la pelota y un perro corría tras ella entre los árboles.\n' +
        'Era feliz. Yo también lo era cada vez que lo veía volver.',
        'No recuerdo su nombre, pero recuerdo sus patas sobre la tierra\n' +
        'y la alegría con la que esperaba que la pelota volviera a volar.',
      ],
      eleccion: {
        pregunta: '¿Quieres conservar este recuerdo?',
        opciones: [
          {
            etiqueta: 'Conservarlo',
            texto: 'No quiero olvidarlo.\nConservaré este recuerdo y la alegría que dejó aquí.',
            resultado: 'La pelota queda bajo una luz tenue, como una pequeña señal de que todavía es recordado.',
          },
          {
            etiqueta: 'Dejarlo ir',
            texto: 'Puede descansar entre los árboles.\nLo dejo ir con cariño.',
            resultado: 'La pelota desaparece entre las hojas y el bosque vuelve a quedar en silencio.',
          },
        ],
      },
    },
  },

  // Pensamientos que aparecen en burbujas mientras Sylva camina.
  // Salen en orden dentro de cada grupo, para que las primeras preguntas sean las de siempre.
  pensamientos: {
    claro: ['¿Quién soy?', '¿Qué hago aquí?', '¿Por qué conozco este lugar?', '¿Adónde lleva este sendero?'],
    conFarol: ['Esta luz es tibia. Ya la había sostenido.'],
    conBotas: ['Alguien corría por aquí, y no era la primera vez.'],
    oscuro: ['Aquí el silencio pesa.', '¿Quién dejó todo esto?', '¿Por qué me duele recordar?'],
    // Pistas cerca de la caja musical: la flecha apunta hacia la pieza que falta
    pista: ['♪ Una melodía… ¿de dónde viene?', '♪ Algo suena, muy bajito.', '♪ Faltan notas. ¿Dónde están?'],
    // Al recoger cada pieza (la primera y la segunda)
    pieza: ['Una nota… «SY»', 'Otra más… «L»'],
    nombre: '¿Sylva…? Sí. Sylva.',
  },

  // Partes del nombre que revela cada pieza de la caja musical
  nombrePartes: ['SY', 'L', 'VA'],

  cajaArmada: {
    tono: 'triste',
    paginas: [
      'SY-L-VA.',
      'Sylva. Un nombre que alguien me dio hace mucho tiempo.\n' +
      'Cuando ya nadie lo decía, el bosque siguió repitiéndolo.',
    ],
  },

  descubrimiento: {
    tono: 'neutro',
    paginas: [
      'Los recuerdos no son míos.\n' +
      'Son de todos los que pasaron por aquí, y yo los guardé.\n' +
      'El bosque respira cuando yo respiro.',
      'Soy el bosque.\n' +
      'Pero, si es así… ¿quién fue el primero en llamarme Sylva?',
    ],
  },

  // El recuerdo más antiguo: el niño del silbato le pone nombre al bosque
  origen: {
    tono: 'feliz',
    paginas: [
      'Hay un recuerdo más. Es el más antiguo, y estaba debajo de todos los demás.',
      'Un niño, solo, sentado bajo el primer árbol.\n' +
      'Nadie respondía a sus preguntas, así que se las hizo al bosque.',
      '"¿Tú también estás solo?", dijo.\n' +
      'Y el bosque, por primera vez, escuchó.',
      '"Te voy a llamar Sylva."\n' +
      'Sonrió. En la mano tenía un silbato de madera.',
      'Por eso existo. No desperté sola:\n' +
      'alguien me habló, y yo le contesté volviéndome alguien.',
    ],
  },

  // La elección final
  eleccion: {
    pregunta: 'Ahora sé por qué existo. ¿Qué hago con lo que guardo?',
    opciones: [
      {
        etiqueta: 'Cuidar todo',
        texto:
          'Voy a guardar todo, lo luminoso y lo que duele.\n' +
          'Un bosque que recuerda solo lo bonito no es un bosque, es un decorado.',
        resultado: 'El bosque queda con luz y penumbra, juntas.',
      },
      {
        etiqueta: 'Dejar ir lo que pesa',
        texto:
          'Hay recuerdos que ya cumplieron su trabajo.\n' +
          'Los dejo ir con cariño, para que el bosque pueda seguir creciendo.',
        resultado: 'El bosque queda más claro, pero con huecos.',
      },
    ],
  },

  // El epílogo (pantalla final): alguien nuevo entra al bosque y la última página del cuaderno se llena.
  // variantes[0] = «Cuidar todo», variantes[1] = «Dejar ir». "mascota" solo sale si se conservó la pelota.
  epilogo: {
    llegada: [
      'Una tarde cualquiera, alguien nuevo cruza el borde del bosque.\n' +
      'Lleva una luz pequeña en la mano y no sabe adónde va.',
    ],
    variantes: [
      ['Los árboles guardan luz y penumbra, y la visita camina entre las dos sin miedo.'],
      ['El bosque se ve claro y abierto, con huecos por donde entra el cielo. La visita los cruza despacio.'],
    ],
    mascota: 'Entre las raíces, una pelota todavía brilla bajito.',
    bienvenida: 'Sylva no dice nada. Hace lo que sabe hacer: recordar. Y esta vez, alguien también la recuerda a ella.',
    pagina: [
      'La última página del cuaderno ya no está en blanco.',
      'Alguien la llenó con un árbol.',
    ],
    cierre: 'El bosque recuerda. Ahora, alguien lo recuerda a él.',
  },

  // Zonas nuevas: Las raíces (cueva bajo el bosque) y La copa (la cima, al amanecer)
  zonas: {
    raices: {
      titulo: 'Las raíces',
      subtitulo: 'Lo más antiguo siempre está debajo.',
      ayuda: 'Caminar: ← →   ·   Saltar: Espacio   ·   Silbar: E',
      ayudaTactil: 'Lados: caminar   ·   Centro: saltar   ·   ♪ para silbar',
      pista: 'Las raíces duermen. Silba para despertarlas.',
      final: [
        'Aquí abajo todo empieza. Las raíces guardan lo que el bosque olvida\ny lo devuelven cuando alguien lo necesita.',
        'Está muy cerca. El recuerdo más antiguo.',
      ],
    },
    copa: {
      titulo: 'La copa',
      subtitulo: 'Lo que viene está arriba.',
      ayuda: 'Caminar: ← →   ·   Saltar: Espacio   ·   Sube por las ramas',
      ayudaTactil: 'Lados: caminar   ·   Centro: saltar',
      paginas: [
        'Desde aquí arriba se ve todo el bosque: los claros, la penumbra, las raíces.\nTodo lo que recuerdo cabe bajo este mismo cielo.',
        'Amanece. Es la primera luz que veo desde que alguien me puso nombre.',
      ],
    },
  },

  // Viñetas jugables: al recoger un recuerdo, Sylva entra en él y lo vive.
  vinetas: {
    silbato: {
      titulo: 'El niño del silbato',
      ayuda: 'Caminar: ← →   ·   Silbar: E   ·   Saltar: Esc',
      ayudaTactil: 'Toca los lados para caminar y el centro para silbar',
      pista: 'Acércate a un ave y vuelve a silbar.',
      nombres: ['Nube', 'Pico', 'Luna', 'Canela', 'Trébol'],
      final: '"Nube, Pico, Luna, Canela, Trébol…"\nLos llamaba uno por uno, como quien pasa lista a sus amigos.',
    },
    farol: {
      titulo: 'La luz para volver a casa',
      ayuda: 'Caminar: ← →   ·   Encender: E   ·   Saltar: Esc',
      ayudaTactil: 'Toca los lados para caminar y el centro para encender',
      encender: 'Pulsa E para encender el farol',
      pista: 'Sigue la luz hasta la casa.',
      final: 'En la puerta alguien lo esperaba, siempre detrás de la luz.\n"Ya llegaste", dijo. Y el camino a casa quedó encendido.',
    },
    botas: {
      titulo: 'El niño que corría',
      ayuda: 'Alterna ←  → para correr   ·   Saltar: Esc',
      ayudaTactil: 'Toca un lado y luego el otro, una y otra vez',
      final: 'Un día dejó de venir.\nEl bosque siguió corriendo, por si volvía.',
    },
    cuaderno: {
      titulo: 'El cuaderno de árboles',
      ayuda: 'Mover el lápiz: ← →   ·   Dibujar un árbol: E   ·   Saltar: Esc',
      ayudaTactil: 'Toca los lados para mover el lápiz y el centro para dibujar',
      final: 'La última página quedó en blanco.\nAlguien quiso guardar este lugar… y no alcanzó a terminar.',
    },
    mascota: {
      titulo: 'La pelota',
      ayuda: 'Correr: ← →   ·   Atrapa la pelota con el perro   ·   Saltar: Esc',
      ayudaTactil: 'Toca los lados para correr hacia la pelota',
      final: 'Cada vez que volvía con la pelota, alguien le sonreía.\nEse era todo su mundo.',
    },
    saltar: 'Saltar',
  },

  pistas: {
    cima: 'Es demasiado alto para saltarlo así. Quizá algo en este sendero me ayude.',
    umbral: 'Está demasiado oscuro para avanzar sin luz.',
  },

  // Textos del menú principal
  menu: {
    jugar: 'Jugar',
    creditos: 'Créditos',
    sonidoSi: 'Sonido: sí',
    sonidoNo: 'Sonido: no',
    volver: 'Volver',
    tituloCreditos: 'Créditos',
    tituloMusica: 'Música',
    tituloJuego: 'El juego',
    ayuda: 'Elegir: ↑ ↓   ·   Aceptar: Enter, espacio o tocar',
    notaCreditos: 'La música y los créditos están en el menú principal.',
  },

  // Textos del menú de pausa
  pausa: {
    titulo: 'Pausa',
    continuar: 'Continuar',
    menu: 'Volver al menú',
    confirmar: '¿Seguro? Se pierde el avance',
    ayuda: 'Esc o P: continuar',
  },

  controles: 'Moverse: flechas o A / D  ·  Saltar: espacio  ·  Interactuar: E  ·  Pausa: Esc',
  iniciar: 'Presiona una tecla o toca la pantalla',
  fin: 'Gracias por jugar',
  reiniciar: 'Presiona una tecla o toca la pantalla para volver al inicio',
};
