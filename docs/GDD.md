# Sylva: un bosque que recuerda
### Documento de Diseño de Juego (GDD)

| | |
|---|---|
| **Autora** | Andreina Anahí Pallo Reyes (proyecto individual) |
| **Asignatura** | Desarrollo de Juegos Interactivos (ISWD823) |
| **Motor / tecnología** | Phaser 4.2.1 (WebGL), JavaScript (módulos ES) |
| **Plataforma** | Navegador web (teclado) |
| **Jugar** | [Itch.io](https://andreina-pallo.itch.io/sylva) · [GitHub Pages](https://2026b-sof-jueg-gr1.github.io/PALLO-REYES-ANDREINA-ANAHI-JUEG-GR3/) |
| **Duración estimada** | 12 a 15 minutos |
| **Clasificación creativa** | E (Everyone) / PEGI 3 |

---

## 1. High Concept

**Logline.** Una guardiana sin nombre despierta en un bosque que se desvanece. Para descubrir quién es, tendrá que vivir los recuerdos de quienes lo recorrieron… hasta entender que ella misma es el bosque.

**Género.** Plataformas 2D narrativo y contemplativo, con pequeñas escenas jugables (viñetas) que no se parecen entre sí.

**Pitch en una frase.** *Sylva* es un juego de plataformas sobre aprender a recordar: cada recuerdo recuperado cambia la luz, la música y la forma de jugar.

**Público objetivo.**

- Jugadores casuales y de narrativa breve (14 años en adelante, aunque es apto para todo público).
- Quien busca una experiencia corta, tranquila y sin presión de fracaso.
- Jugadores de títulos como *Gris*, *Journey* o *Ori*, que valoran la atmósfera por encima del reto.

**Plataforma y control.** Navegador de escritorio, con teclado. Se juega con flechas o A/D, Espacio para saltar, E para interactuar y Esc para pausar.

**Referentes y qué se toma de cada uno.**

| Referente | Qué se toma | Qué se hace distinto |
|---|---|---|
| *Gris* | El color como emoción y la narrativa sin diálogo pesado | Aquí sí hay texto breve en primera persona |
| *Journey* | Ritmo contemplativo y música como guía | El mundo es 2D y se centra en la memoria |
| *To the Moon* | Vivir recuerdos ajenos para entender a una persona | Los recuerdos son escenas jugables, no cinemáticas |

**Elementos que lo hacen único.**

1. **El bosque es la protagonista.** El giro final cambia el significado de todo lo jugado.

2. **Cada recuerdo es una mecánica distinta** (encender faroles, correr, silbar, dibujar, atrapar una pelota).

3. **La música y la luz comunican el estado emocional:** dorado para lo feliz, violeta para lo triste, oscuridad para el olvido.

---

## 2. Pilares de diseño (MDA)

El diseño se pensó con el marco **MDA** (Mecánicas, Dinámicas, Estética): se parte de la emoción que se quiere provocar y se baja hasta las reglas.

### Estética (lo que siente el jugador)
- **Narrativa y descubrimiento:** averiguar quién es Sylva y por qué conoce el lugar.

- **Expresión y sensación:** la atmósfera, la música, la luz y las partículas.

- **Calma (sumisión):** jugar sin miedo a perder, a un ritmo pausado.

- **Melancolía con esperanza:** el juego acepta la tristeza, pero termina con cuidado y compañía.

### Dinámicas (lo que ocurre al jugar)
- Explorar de izquierda a derecha y volver sobre lo andado cuando se gana una habilidad.
- Ser frenada por una barrera y entender que falta un recuerdo (la cima necesita las botas; la oscuridad necesita el farol).
- Pasar de una escena jugable breve a una pausa de diálogo, y de ahí de nuevo a caminar.
- Tomar una decisión emocional al final (conservar o dejar ir).

### Mecánicas (las reglas)
Caminar, saltar, interactuar, habilidades por recuerdo (luz y salto alto), silbar, viñetas jugables, puntos seguros y una elección final con dos variantes de epílogo.

### Cómo se conectan los pilares

| Pilar | Estética que busca | Dinámica | Mecánica que lo sostiene |
|---|---|---|---|
| **1. Recordar es jugar** | Descubrimiento, narrativa | Cada recuerdo cambia cómo se juega | Viñetas con reglas propias |
| **2. La luz cuenta la emoción** | Sensación, melancolía | La oscuridad frena y la luz abre camino | Farol, radio de visión, tinte por zona |
| **3. Sin castigo** | Calma | Caer no cuesta nada | Puntos seguros, sin vidas ni tiempo |
| **4. Todo tiene un porqué** | Descubrimiento | Las habilidades se ganan por la historia | El recuerdo concede la habilidad |

---

## 3. Bucle central y mecánicas

### 3.1 Bucle central (core loop)

```mermaid
flowchart TD
    A[Explorar el bosque] --> B[Encontrar un recuerdo]
    A --> G[Chocar con una barrera]
    G --> P[Pista: falta un recuerdo]
    P --> A
    B --> C[Pulsar E: viñeta jugable]
    C --> D[Diálogo: qué significa]
    D --> E[Ganar habilidad o abrir zona]
    E --> A
    E --> H{¿Están todos los recuerdos?}
    H -- Sí --> I[Descubrir el nombre y la verdad]
    I --> J[Elección final]
    J --> K[Epílogo]
```

**Lectura del bucle.** El jugador explora, encuentra una barrera que no puede pasar, busca el recuerdo que le da la habilidad, lo vive como mini-escena, entiende la historia y regresa más capaz. Cada vuelta del bucle dura entre 1 y 3 minutos.

### 3.2 Mecánicas

| Mecánica | Entrada | Descripción | Parámetros clave (`config.js`) |
|---|---|---|---|
| **Caminar** | ← → o A / D | Movimiento horizontal con aceleración y fricción | velocidad 230 px/s |
| **Saltar** | Espacio o ↑ | Salto completo con *coyote time* y *jump buffer* | salto base 84 px; 110 ms de tolerancia |
| **Salto alto (botas)** | Espacio | Habilidad ganada con el recuerdo de las botas | salto de unos 175 px |
| **Interactuar** | E (Enter para avanzar texto) | Recoger un recuerdo y avanzar el diálogo | radio de interacción 72 px |
| **Luz (farol)** | automática | Amplía la visibilidad en la oscuridad | radio 110 px sin farol; 240 con farol |
| **Silbar** | E | En Las raíces despierta raíces que se vuelven puentes durante unos segundos | alcance 250 px; duración 9 s |
| **Viñetas** | según la escena | Mini-juegos cortos: encender faroles, correr, llamar aves, dibujar árboles, atrapar una pelota | ver 3.3 |
| **Punto seguro** | automático | Al caer al vacío, Sylva reaparece en el último punto seguro | 6 puntos en el mapa |
| **Pausa** | Esc o P | Continuar o volver al menú | confirma antes de perder el avance |
| **Elección** | ↑ ↓ y Enter | Decide el destino de la pelota y el final | 2 decisiones |
| **Sonido** | botón / menú | Activa o silencia la música (se recuerda la preferencia) | |

### 3.3 Las viñetas (recuerdos jugables)

| Recuerdo | Escena | Qué se hace | Qué significa |
|---|---|---|---|
| **El farol** | La luz para volver a casa | Caminar y encender faroles hasta llegar a una casa | Alguien cuidaba a un niño; habilidad: **luz** |
| **Las botas** | El niño que corría | Alternar ← → para correr, con el bosque corriendo al lado | La alegría de moverse; habilidad: **salto alto** |
| **El silbato** | El niño del silbato | Silbar para atraer aves y ponerles nombre | La infancia que convierte el bosque en un reino |
| **El cuaderno** | El cuaderno de árboles | Mover el lápiz y dibujar un árbol | Alguien quiso guardar el bosque antes de irse |
| **La caja musical** (3 piezas) | Melodía en tres notas | Hallar tres piezas, una de ellas en una rama alta | Revela el nombre: **SY-L-VA** |
| **La pelota** | El perro y la pelota | Correr hacia la pelota y atraparla | La compañía y la pérdida; lleva a la elección de conservar o soltar |

### 3.4 Condiciones de victoria y derrota

**Victoria (completar el juego).**

1. Recuperar los recuerdos y las habilidades que abren cada zona.
2. Armar la caja musical y descubrir el nombre.
3. Descender a Las raíces y encontrar el recuerdo más antiguo.
4. Subir a La copa y tomar la decisión final.

**Derrota.** No existe la derrota clásica: Sylva no muere ni se acaba el tiempo. Los únicos "fallos" son:

- **Caer al vacío:** reaparece en el último punto seguro sin penalización.

- **Quedarse bloqueada:** el juego muestra una pista (por ejemplo, "Es demasiado alto para saltarlo así") que orienta hacia el recuerdo que falta.

**Resultado.** El jugador no pierde: elige qué tipo de bosque deja. La variante del final depende de dos decisiones: conservar o soltar la pelota, y cuidar todo o dejar ir lo que pesa. Hay dos finales principales y una variante extra si se conservó la pelota.

---

## 4. Narrativa y personajes

### 4.1 Sinopsis
Sylva despierta entre árboles sin saber quién es. El bosque le resulta conocido. Camina y encuentra objetos que guardan recuerdos de otras personas (un farol, unas botas, un silbato, un cuaderno, una caja musical, una pelota). Al vivirlos entiende que no son suyos: son de quienes pasaron por allí, y el bosque los guardó. Al armar la caja musical conoce su nombre. Bajo las raíces halla el recuerdo más antiguo: un niño solitario le habló al bosque y lo llamó Sylva. Por eso ella existe. Al final decide qué hacer con todo lo que guarda.

### 4.2 Estructura en actos

| Acto | Zona | Qué ocurre | Emoción |
|---|---|---|---|
| **I. Despertar** | Bosque claro | Introducción, farol, silbato y botas | Curiosidad, calidez |
| **II. Penumbra** | Bosque oscuro | Cuaderno, caja musical (3 piezas), la pelota | Tristeza y duda |
| **III. Origen** | Las raíces | Descubrimiento y recuerdo más antiguo | Revelación |
| **IV. Amanecer** | La copa | Elección final y epílogo | Aceptación |

### 4.3 Personajes

| Personaje | Rol | Descripción |
|---|---|---|
| **Sylva** | Protagonista | Una guardiana sin nombre, cálida y curiosa. Habla en primera persona y en tono sereno. Sus dudas ("¿Quién soy?") se transforman en certeza a lo largo del juego. |
| **El niño del silbato** | Origen | Un niño solitario que le habló al bosque y le dio nombre. Aparece de fondo en varios recuerdos. |
| **Quien cuidaba el farol** | Figura protectora | Una voz que nunca se ve ("siempre estaba detrás de la luz"). Simboliza el hogar. |
| **El niño que corría** | Recuerdo feliz | Alguien que dejó de venir y que el bosque sigue esperando. |
| **El perro** | Recuerdo triste | Representa la compañía y la pérdida. Su pelota abre la elección de conservar o soltar. |
| **La visita nueva** | Epílogo | Alguien que entra al bosque al final con una luz pequeña, la señal de que el ciclo continúa. |

### 4.4 Tono y voz
Texto breve, poético y en primera persona. Los colores indican el tono de cada recuerdo: **dorado** para lo feliz, **violeta** para lo triste y **verde agua** para la voz de Sylva.

### 4.5 Resonancia ludonarrativa
La mecánica expresa el tema. Sylva no *gana* los recuerdos por combate, sino que los *acepta*; los saltos y la luz son consecuencia de recordar; y la oscuridad es literalmente el olvido, que se aclara al aceptar la tristeza. La última decisión (cuidar todo o dejar ir) es el mismo dilema que vive cualquiera que recuerda.

---

## 5. Diseño de niveles

### 5.1 Estructura general
El mundo principal mide **4800 × 720 px** (seis pantallas de ancho): tres de bosque claro y tres de bosque oscuro. Después hay dos zonas independientes que se juegan como escenas aparte: **Las raíces** y **La copa**.

```mermaid
flowchart LR
    M[Menú] --> Z1[Bosque claro<br/>0 a 2400 px]
    Z1 -- farol abre la niebla --> Z2[Bosque oscuro<br/>2400 a 4800 px]
    Z2 -- caja musical armada y pelota --> R[Las raíces<br/>cueva]
    R -- recuerdo más antiguo --> C[La copa<br/>amanecer]
    C --> F[Final y epílogo]
```

### 5.2 Boceto del mundo principal (vista lateral)

Cada columna equivale a unos 100 px de ancho del mundo. `█` es suelo, `▬` es rama (se atraviesa desde abajo) y `░` es la niebla que bloquea la entrada a la zona oscura. Las letras marcan los recuerdos.

```
                                         2                 (alto)
                                         ▬▬
                       ░                     3
                  ▬▬   ░   ▬▬  ▬▬            ▬▬
                       ░      C       1        M
               ████████████████████  ███████████
         S
     F  ▬▬  B
███████████████
0    5    0    5    0    5    0    5    0    5     x (×100 px)
```

Leyenda: **F** farol · **S** silbato · **B** botas · **C** cuaderno · **1, 2, 3** piezas de la caja musical · **M** pelota · **░** niebla (se abre con el farol). A la izquierda de la columna 15 está el suelo bajo y, a partir de ahí, la cima elevada, que solo se sube con las botas. Entre las columnas 35 y 36 hay un hueco de 150 px.

> Nota: es un boceto de proporciones. Las posiciones exactas están en `mi-primer-juego/src/data/level.js`.

### 5.3 Tabla del recorrido

| Tramo (px) | Zona | Elementos | Obstáculo o enseñanza |
|---|---|---|---|
| 0 a 1500 | Bosque claro, suelo bajo | Farol (560), silbato (940), botas (1260) | Tutorial: caminar, saltar, recoger y subir a una rama baja |
| 1500 a 2400 | La cima | Plataforma elevada 140 px, rama alta | Solo se sube con las **botas**; pista si falta la habilidad |
| 2380 | Umbral | Niebla | Se abre con el **farol** |
| 2400 a 3500 | Zona oscura A | Cuaderno (3020), ramas a 415 y 405 | Visibilidad reducida; al aceptar el cuaderno se vuelve serena |
| 3500 a 3650 | Hueco | Vacío de 150 px | Se salta o se cae a un punto seguro |
| 3650 a 4800 | Zona oscura B | Piezas 1, 2 y 3 de la caja, pelota (4700) | La pieza 2 está en una rama alta (necesita las botas) |
| Escena aparte | Las raíces | Raíces dormidas, silbato | Silbar despierta puentes; hay una repisa que exige las botas |
| Escena aparte | La copa | Ramas ascendentes, sol | Subir al amanecer y decidir |

### 5.4 Ritmo y dificultad
- **Curva suave:** cada habilidad se enseña en un espacio seguro antes de exigirse.

- **Alternancia:** exploración (1 a 3 min), viñeta (30 a 60 s), diálogo y descanso.

- **Sin frustración:** hay puntos seguros cada pocos cientos de píxeles y pistas contextuales.

- **Orden recomendado, no obligatorio:** farol → silbato → botas → cuaderno → caja → pelota. Las barreras fuerzan el orden clave.

---

## 6. Arte, audio e interfaz

### 6.1 Dirección de arte
- **Estilo:** 2D en capas con parallax, hecho **por código** (texturas generadas con canvas), sin sprites externos. Siluetas suaves, bruma y luz cálida.

- **Paleta con significado:** cada color se usa siempre para lo mismo.

| Color | Valor | Significado |
|---|---|---|
| Verde | `#3fa97a` | Vida del bosque |
| Dorado | `#ffe49a` | Calidez y recuerdo feliz |
| Violeta | `#6a5fc0` | Tristeza y despedida |
| Aqua | `#bfe9e0` | Voz de Sylva e interfaz |
| Noche | `#070a1f` | Olvido y silencio |
| Crema | `#f4f1e6` | Texto |

- **Sin negro ni blanco puros:** las sombras llevan violeta-azul y las luces, dorado.

- **Sylva:** figura pequeña con halo luminoso, con animación de respiración y *squash & stretch* al saltar.

- **Efectos:** luciérnagas, hojas, motas de polvo, bruma, rayos de luz y brillo (*glow*) suave.

### 6.2 Audio
| Pista | Uso | Autor / licencia |
|---|---|---|
| *Another August* | Bosque claro | cynicmusic (CC0) |
| *Sirens in Darkness* | Bosque oscuro | cynicmusic (CC0) |
| *First Light Particles* | Final | Yoiyami (CC0) |
| *Forest Ambience* | Sonido ambiente | TinyWorlds (CC0) |

- **Efectos:** generados por código con WebAudio (recuerdo feliz y triste, notas de la caja musical, silbido, avance de texto), para no depender de archivos.

- **Caja musical:** melodía en La menor, lenta, de nueve notas. Cada pieza toca un fragmento y las tres juntas suenan completas.

- **Mezcla:** la música cambia entre zonas con fundido; la preferencia de silencio se guarda.

### 6.3 Interfaz (UI / UX)
- **Diálogos:** cajas de texto con efecto de escritura, color según el tono (dorado, violeta o aqua).

- **Burbujas de pensamiento:** preguntas de Sylva mientras camina ("¿Quién soy?"), que dan pistas sin interrumpir.

- **Menú principal:** noche con estrellas, árboles con parallax y luciérnagas; botones **Jugar** (destacado), **Sonido** y **Créditos**.

- **Pausa:** Esc o P, con confirmación antes de salir.

- **Ayuda contextual:** cada escena indica sus controles en pantalla.

- **Accesibilidad:** sin límites de tiempo ni castigo por caer, opción de silencio y calidad de imagen ajustable (`?calidad=normal`).

- **Landing y créditos:** la landing page y el menú incluyen el "Muro de Honor" con las licencias del audio y de Phaser.

---

## 7. Alcance y priorización (MoSCoW)

### Must have (imprescindible, ya hecho)
- Plataformas con movimiento fluido (coyote time y jump buffer).
- Mundo en dos zonas (claro y oscuro) con farol y botas como habilidades.
- Recuerdos con diálogo y la caja musical que revela el nombre.
- Menú, pausa, créditos y opción de sonido.
- Dos finales según la elección y epílogo.
- Publicación web (GitHub Pages) y página en Itch.io.

### Should have (importante, ya hecho)
- Cinco viñetas jugables con mecánicas distintas.
- Zonas Las raíces y La copa.
- Sylva viva (halo, respiración, squash & stretch) y efectos de ambiente.
- Música por zona y ambiente.
- Landing page, clasificación creativa, créditos y despliegue automático (CI/CD).

### Could have (deseable, si hay tiempo)
- Controles táctiles en el juego principal (hoy solo las escenas aparte los tienen).
- Más recuerdos y viñetas (por ejemplo, un recuerdo con dibujo libre).
- Logros o un álbum de recuerdos recogidos.
- Selector de idioma (español e inglés).
- Música dinámica que reaccione a las decisiones.

### Won't have (fuera de alcance en esta versión)
- Combate, enemigos o muerte.
- Multijugador.
- Inventario complejo o árbol de habilidades.
- Gráficos 3D.
- Compras o monetización.

### Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Los jugadores no entienden por qué no pasan | Pistas contextuales y burbujas de pensamiento |
| El juego se siente corto | Se prioriza densidad y emoción por encima de duración |
| Rendimiento en equipos modestos | Calidad automática (`?calidad=normal`) |
| Licencias del audio | Todas las pistas son CC0, acreditadas en el juego y en la landing |
| Dependencia de un solo desarrollador | Contenido separado en `story.js`, `level.js` y `config.js` para editar sin tocar el código |

---

### Anexo: estructura técnica del proyecto

```
mi-primer-juego/
├── index.html
├── assets/audio/            # música y ambiente (CC0)
└── src/
    ├── main.js              # arranque de Phaser
    ├── config.js            # valores ajustables (física, luz, audio, paleta)
    ├── data/                # story.js (textos), level.js (mapa)
    ├── scenes/              # Boot, Menu, Game, UI, End, Vineta, Raices, Copa
    ├── systems/             # Actions, Musica, Sonido, SylvaViva, SylvaZona, Ambiente...
    └── vinetas/             # silbato, farol, botas, cuaderno, mascota
```
