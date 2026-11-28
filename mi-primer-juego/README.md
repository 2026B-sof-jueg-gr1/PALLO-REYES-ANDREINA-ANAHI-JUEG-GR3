# Sylva (ISWD823)

Juego narrativo de exploración en Phaser 4. Sylva despierta en un bosque sin saber quién es y recoge
recuerdos que no son suyos. No hay villano ni vidas: el conflicto es el olvido.

## Cómo probarlo

Hace falta internet, porque Phaser 4.2.1 se descarga del CDN.

Controles: flechas o A / D para moverse, espacio para saltar, E para recoger y avanzar el texto
(también sirve tocar la pantalla para avanzar el texto).

## Calidad de imagen

El juego se dibuja con el doble de píxeles en computadora (nítido) y con el tamaño normal en celular o
equipos modestos (gasta menos batería y memoria). Se elige solo, pero se puede forzar añadiendo
`?calidad=alta` o `?calidad=normal` al final de la dirección. La física, el mapa y los controles son
idénticos en ambas. El valor automático se calcula en `RES`, dentro de `src/config.js`.

## Cómo se ve el proyecto

```
index.html          carga Phaser (CDN) y src/main.js
src/
  config.js         TODOS los valores ajustables (tamaño de pantalla, física, cámara, luz, audio, colores,
                    paleta núcleo NUCLEO/NUM, efectos EFECTOS y créditos CREDITOS)
  main.js           crea el juego
  data/
    story.js        todos los textos de la historia
    level.js        el mapa: plataformas, recuerdos, puntos seguros, zonas
  scenes/           Boot, Menu, Game, UI, End
  systems/          Actions (controles), Sonido, Musica, Fondo, Oscuridad, Motas (luciérnagas en dos planos),
                    Particulas (polvo y estallidos de luz), Silencio (sonido sí/no compartido), Pantalla (calidad de imagen)
  art/textures.js   todo el arte, dibujado por código
assets/audio/       aquí van los mp3 de la música (ver abajo)
```

## Historia

Sylva es el bosque recordando (*silva* = bosque en latín). Los recuerdos son de las personas que pasaron por ahí; el más antiguo,
que se descubre al final, es el del niño del silbato, que fue quien le puso nombre al bosque. Todos los textos están en
`src/data/story.js`: recuerdos, revelación (`descubrimiento`), recuerdo origen (`origen`), elección final y epílogo (`epilogo`).
La pantalla final (`scenes/End.js`) muestra el epílogo por etapas: llega alguien nuevo al bosque y la última página del
cuaderno se llena con un árbol que cambia según lo que elegiste.

## Pausa

Durante el juego, **Esc** o **P** (o el botón de la esquina superior izquierda, pensado para celular) abren el menú de pausa:
Continuar, Sonido y Volver al menú (pide confirmar, porque no hay guardado de partida). Está en `scenes/UI.js` y sus textos en `HISTORIA.pausa`.

## Paleta de colores

Cada color significa algo y vive en `NUCLEO` (texto `'#rrggbb'`) y `NUM` (número `0xrrggbb`), en `config.js`:

| Color | Hex | Significa |
| --- | --- | --- |
| Verde Sylva | `#3fa97a` | La vida del bosque |
| Dorado recuerdo | `#ffe49a` / `#f6c85f` | Calidez, recuerdo feliz |
| Violeta duelo | `#6a5fc0` / `#9a8cf0` | Tristeza, despedida |
| Noche | `#070a1f` | Olvido, silencio |
| Aqua voz | `#bfe9e0` | La voz de Sylva (interfaz) |
| Crema | `#f4f1e6` | Texto |

Nada de negro ni blanco puros. En `PALETA` también están ya definidas las zonas que vendrán
(`recuerdo`, `raices`, `amanecer`).

## Efectos visuales

Los brillos (filtro `Glow` de Phaser 4) solo se activan en calidad alta (`EFECTOS.filtros`), porque cuestan
más en celulares. Las partículas se dejan siempre, con menos cantidad en calidad normal. Todo se ajusta en `EFECTOS`.

## Música

| Archivo | Pista (OpenGameArt, CC0) | Dónde suena |
| --- | --- | --- |
| `another-august.mp3` | Another August (cynicmusic) | Bosque claro |
| `sirens-in-darkness.mp3` | Sirens in Darkness (cynicmusic) | Bosque oscuro y sereno |
| `first-light-particles.mp3` | First Light Particles (Yoiyami) | Final |
| `forest-ambience.mp3` | Forest Ambience (TinyWorlds) | Ambiente de fondo |

Los efectos (campanitas y la caja musical) se generan por código y no necesitan archivos.
Los créditos aparecen en el menú principal, opción **Créditos** (editables en `AUDIO.creditos` y `CREDITOS` de `config.js`).
La opción **Sonido** del menú silencia todo y se recuerda entre visitas.

## GitHub Pages

El repositorio incluye el workflow
[`deploy-pages.yml`](../.github/workflows/deploy-pages.yml), que publica
automáticamente el contenido de `mi-primer-juego/` cada vez que hay cambios en
la rama `main`.
