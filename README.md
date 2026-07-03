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
- **Puerto de Miasma, 1665** — verificación: la plaga incuba oculta y la **IA-PROPAGANDA**
  responde siempre… pero sobre los distritos con corona 👑 jamás admite un problema.
  Inspecciona 🔍 antes de gastar los cordones 🚧 y protege el palacio.
- **Valle Mudo, 1120** — ingenio puro: gira las tuberías para restaurar el acueducto.
  Con **SILENCIO-TOTAL** la IA está prohibida: pulsar `A` tres veces acaba en destierro.

## Campaña de rol paralela

Desde el mapa, el botón **📜 CAMPAÑA DE ROL** abre una aventura de decisiones con situaciones
interesantes y absurdas (la espuma de cerveza que se sindicaliza, el Ministerio de Existencia,
la IA-BETA atrapada en un espejo). Eliges ruta de tres maneras:

- **Seleccionando** una opción con clic.
- **Escribiendo** lo que quieres hacer (busca palabras clave; también valen "1", "dos"…).
- **Hablando** con el botón 🎤 (Web Speech API, requiere Chrome/Edge y micrófono).

Tus decisiones acumulan 🧠 Lógica, 🌀 Caos y 🎭 Carisma, y hay 7 finales + 2 secretos que solo
se descubren escribiendo o diciendo la palabra justa.

## Build de producción

```bash
npm run build
npm run preview
```

## Stack

Phaser 3.90 · Vite 7 · JavaScript (ES modules) · sin assets externos (primitivas + emoji).
