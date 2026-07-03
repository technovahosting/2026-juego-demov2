# CLAUDE.md

## Qué es este proyecto

**"El Mejor Ingeniero de Sistemas"** — juego web 2D (demo) inspirado en el manhwa
*The Greatest Estate Developer*: un ingeniero de sistemas (Darío Vega) muere depurando en
producción y despierta en el pasado, donde cada país adoptó la IA en una versión extrema.
El estudio del manhwa y el documento de diseño completo están en `docs/ESTUDIO-Y-DISENO.md`.

## Comandos

```bash
npm run dev       # servidor de desarrollo (http://localhost:5173)
npm run build     # build de producción a dist/
npm run preview   # servir el build
```

No hay tests automatizados; la validación del grafo de la campaña se hace con un one-liner
de Node (ver "Verificaciones" abajo).

## Stack y convenciones

- **Phaser 3.90 + Vite 7**, JavaScript puro con módulos ES (sin TypeScript).
- **Sin assets externos**: todo se dibuja con primitivas de Phaser y emoji. No añadir
  imágenes/sonidos sin decidirlo explícitamente.
- Código, nombres de variables y textos **en español** (con la excepción de los términos de
  Phaser). El tono de los textos del juego es humor absurdo estilo manhwa.
- **Datos separados de la lógica**: `src/data/` contiene solo definiciones (mundos, variantes
  de IA, grafo narrativo); las escenas no deben incrustar contenido narrativo largo.

## Arquitectura

```
src/main.js                 Config de Phaser (1100×680, dom.createContainer: true) y registro de escenas
src/data/worlds.js          Los 4 mundos y las 4 variantes extremas de IA (VARIANTES_IA)
src/data/campaign.js        Grafo de la campaña de rol (nodos, secretos, fallbacks del narrador)
src/systems/AIAssistant.js  Panel de IA reutilizable: consultas, ración, ruido (tecla [A])
src/scenes/MenuScene.js     Título
src/scenes/IntroScene.js    Narrativa de introducción
src/scenes/WorldMapScene.js Selección de mundo + botón de la campaña; progreso en registry 'completados'
src/scenes/CrisisScene.js   Aqualia (ORÁCULO-TOTAL): inundación contrarreloj
src/scenes/PuzzleScene.js   Templo de Zenit (IA-RACIONADA): glifos de movimiento abstracto, pista por BFS
src/scenes/PropagandaScene.js Puerto de Miasma (IA-PROPAGANDA): plaga oculta; la IA miente sobre distritos 👑
src/scenes/SilenceScene.js  Valle Mudo (SILENCIO-TOTAL): tuberías rotables; pulsar [A] 3 veces = destierro
src/scenes/CampaignScene.js Campaña de rol: decisiones por clic, texto libre o voz (Web Speech API es-ES)
```

Puntos que no son obvios leyendo un archivo suelto:

- El progreso entre escenas vive en `this.registry` (clave `completados`), no en localStorage
  (guardado persistente está en la hoja de ruta, aún no implementado).
- `CampaignScene` usa un elemento DOM de Phaser (requiere `dom: { createContainer: true }` en
  `main.js`); dentro de esa escena NO registrar atajos de teclado de Phaser, porque el jugador
  escribe en un `<input>` real (se hace `stopPropagation` en el input).
- Cada variante de IA cambia el comportamiento de la MISMA tecla `[A]`: esa es la identidad
  del juego. `SilenceScene` no instancia `AIAssistant` a propósito (la IA está prohibida ahí).
- Los puzles garantizan solución: PuzzleScene y SilenceScene tienen camino diseñado a mano y
  la pista de la IA se calcula por BFS sobre el estado actual.

## Verificaciones antes de commitear

1. `npm run build` debe pasar (detecta errores de sintaxis/imports en todos los módulos).
2. Si se tocó `src/data/campaign.js`, validar el grafo (goto rotos, nodos sin salida,
   inalcanzables):
   ```bash
   node --input-type=module -e "import { CAMPANA } from './src/data/campaign.js'; const n=CAMPANA.nodos; let e=0; for (const [id,x] of Object.entries(n)) { if(!x.fin && !(x.opciones||[]).length){console.log('sin salida',id);e++;} for(const o of x.opciones||[]) if(!n[o.goto]){console.log('goto roto',id,o.goto);e++;} } console.log(e?'ERRORES':'OK');"
   ```
3. El aviso de Vite sobre chunks >500 kB es esperado (Phaser es grande); no "arreglarlo" salvo
   que se pida optimizar.

## Git

- Remoto: `https://github.com/technovahosting/2026-juego-demov2` (org `technovahosting`,
  repo público). Rama única: `main`.
- `node_modules/` y `dist/` están ignorados (el primer commit remoto los incluía; se
  retiraron del tracking después).
