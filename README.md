# El Mejor Ingeniero de Sistemas (demo v0.1)

Juego 2D inspirado en el manhwa **The Greatest Estate Developer** ("El mejor ingeniero"):
un ingeniero de sistemas muere depurando en producción y despierta en el pasado, donde cada
país desarrolló su propia versión **extrema** de la IA. Las misiones van desde salvar al mundo
de catástrofes hasta resolver un simple puzle de movimientos abstractos.

Estudio del manga y documento de diseño completo: [`docs/ESTUDIO-Y-DISENO.md`](docs/ESTUDIO-Y-DISENO.md).

## Requisitos

- Node.js ≥ 20

## Cómo jugar

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (por defecto http://localhost:5173).

**Controles**: clic / ESPACIO para avanzar · `A` consultar a la IA · `M` volver al mapa ·
`1-4` glifos en el puzle.

## Misiones jugables

- **Aqualia, 1348** — catástrofe: frena la Gran Inundación colocando barreras; la IA
  ORÁCULO-TOTAL ayuda… enterrando la verdad en ruido.
- **Templo de Zenit, 902** — puzle: abre el sello con glifos de movimiento abstracto; la
  IA-RACIONADA solo permite 3 consultas.

## Build de producción

```bash
npm run build
npm run preview
```

## Stack

Phaser 3.90 · Vite 7 · JavaScript (ES modules) · sin assets externos (primitivas + emoji).
