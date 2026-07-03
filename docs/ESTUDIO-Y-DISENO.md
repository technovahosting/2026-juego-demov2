# Estudio del manga + Documento de diseño del juego

## Parte 1 — Estudio: "El mejor ingeniero" (The Greatest Estate Developer)

**Identificación.** El manga descrito (ingeniero civil que reencarna en el pasado, con carácter
y gestos raros) es el manhwa coreano **The Greatest Estate Developer** (역대급 영지 설계사,
*Yeokdaegeup Yeongji Seolgyesa*). "The World's Best Engineer" es el título alternativo con el
que lo republican los agregadores en inglés.

**Ficha técnica**
- Novela web original de **BK_Moon** (Naver, 2019–2020, completa).
- Webtoon adaptado por **Lee Hyun-min**, dibujo de **Kim Hyun-soo** (Naver/LINE Webtoon, desde 2021).
  Temporada 2 cerró en marzo de 2025 (ep. 182); la temporada 3 es la final. Rating ~9,92 y más de
  1,1 millones de suscriptores.

**Premisa.** Kim Suho, estudiante de ingeniería civil que se paga la carrera trabajando en obras,
despierta dentro de una novela de fantasía en el cuerpo de **Lloyd Frontera**, un noble vago y
endeudado condenado a la ruina. No recibe magia ni "sistema": su única arma es la **ingeniería
moderna** (estructuras, hidráulica, materiales, gestión de obra) combinada con los recursos del
mundo (magia como energía, golems como maquinaria, alquimia como química de materiales).

**El protagonista y sus gestos raros.** Lloyd es codicioso, teatral y adicto al trabajo, con
**deformaciones faciales grotescas** constantes (existen recopilaciones de "las 100 caras de
Lloyd") y gags físicos: todos lo confunden con un sirviente, y por su manía de excavar la reina
lo apoda **grillo topo**. La gente del pasado pasa del desprecio al estupor y de ahí a la
veneración: ese arco de reacción es el motor cómico y emocional de la obra.

**Estructura narrativa (lo gamificable)**
1. **Deuda como reloj de presión**: el arranque es pagar las deudas familiares → primer negocio
   (suelo radiante *ondol* en una taberna).
2. **Proyectos encadenados como misiones**: renovación de la finca, aguas termales, túneles y
   minería, el gran puente "Lloy-Javi" sobre el río Mageno.
3. **Escalada de escala**: de arreglar una taberna → obras del reino → guerra contra el propio
   Infierno. Del gesto pequeño a salvar el mundo.
4. **Bucle central**: problema → diagnóstico técnico → solución ingeniosa con restricciones de
   época → **momento "wow"** → reputación y capital que desbloquean el siguiente proyecto.

**Temas**: conocimiento fuera de contexto, choque cultural, dignidad del trabajo, crisis
resueltas con técnica en vez de magia, y la parodia del isekai (el "héroe" original acaba de
escolta del verdadero motor del cambio: un ingeniero).

## Parte 2 — Diseño del juego: "El Mejor Ingeniero de Sistemas"

### Traducción de la fórmula del manhwa al juego

| Manhwa (ing. civil)                    | Juego (ing. de sistemas)                                  |
|----------------------------------------|-----------------------------------------------------------|
| Reencarna en un mundo de fantasía      | Darío Vega muere depurando en producción y despierta en el pasado |
| Magia/golems como sustituto tecnológico| **La IA existe en el pasado**, en versiones extremas por país |
| Gestos grotescos, "grillo topo"        | Darío teclea sobre piedras, dibuja diagramas de flujo en el aire, habla a su muñeca |
| Deuda → proyectos → reputación         | Mapa de mundos: cada misión completada desbloquea la siguiente |
| De taberna a guerra contra el Infierno | **De un simple puzle abstracto a salvar al mundo de catástrofes** |

### La mecánica diferencial: IA extrema según el país

Cada mundo/país del pasado adoptó la IA de forma exagerada y distinta. La **misma tecla [A]**
(consultar IA) se comporta radicalmente diferente en cada mundo — esa es la identidad del juego:

| Variante        | País                        | Regla extrema                                              | Efecto jugable |
|-----------------|-----------------------------|-------------------------------------------------------------|----------------|
| ORÁCULO-TOTAL   | Federación del Oráculo      | Omnipresente, sin límite, pero responde TODO a la vez      | Cada consulta mezcla 1 verdad con 4 absurdos: hay que filtrar |
| IA-RACIONADA    | República del Racionamiento | Precisa y veraz, pero el Estado la raciona                 | 3 consultas por misión: gastarlas es una decisión estratégica |
| IA-PROPAGANDA   | Imperio de la Verdad Única  | Responde lo que conviene al Imperio                        | (Próx.) Hay que contrastar cada dato con el mundo |
| SILENCIO-TOTAL  | Cantones del Silencio       | IA prohibida bajo pena de destierro                        | (Próx.) Puro ingenio, cero ayudas |

### Espectro de misiones (del apocalipsis al puzle)

- **Aqualia, 1348 (catastrófico)** — La Gran Inundación: contrarreloj, colocar barreras en las
  columnas vulnerables antes de que el agua llegue a las casas. La IA ORÁCULO-TOTAL sabe qué
  columnas tienen roca natural… pero lo dice enterrado en ruido ("recomiendo migrar la aldea a
  la nube").
- **Templo de Zenit, 902 (puzle abstracto)** — El sello solo se abre con **glifos de movimiento
  abstracto** (desplazamientos no evidentes tipo salto de caballo, eco vertical, reflejo):
  hay que deducir qué hace cada glifo o gastar una de las 3 consultas de la IA-RACIONADA, que
  calcula la jugada óptima por BFS.
- **Puerto de Miasma, 1665** y **Valle Mudo, 1120** — diseñados en datos, pendientes de escena
  (plaga negada por la IA-PROPAGANDA; acueducto sin IA).

### Herramientas instaladas

- **Node.js 24 + npm 11** (ya presentes en el equipo).
- **Phaser 3.90** — motor de juego 2D (escenas, tweens, input, sin assets externos: todo con
  primitivas y emoji).
- **Vite 7** — servidor de desarrollo con recarga instantánea y build de producción.

### Estructura del código

```
index.html                  Punto de entrada
src/main.js                 Configuración de Phaser y registro de escenas
src/data/worlds.js          Mundos y variantes extremas de IA (datos, no lógica)
src/systems/AIAssistant.js  Panel de IA reutilizable: consultas, ración, ruido
src/scenes/MenuScene.js     Título
src/scenes/IntroScene.js    Narrativa con los gestos raros del protagonista
src/scenes/WorldMapScene.js Selección de mundo, progreso con estrellas
src/scenes/CrisisScene.js   Misión catastrófica (inundación contrarreloj)
src/scenes/PuzzleScene.js   Puzle de movimientos abstractos con glifos
```

### Hoja de ruta

1. Implementar IA-PROPAGANDA (Puerto de Miasma): minijuego de verificación de afirmaciones.
2. Implementar SILENCIO-TOTAL (Valle Mudo): puzle de acueducto sin ayudas.
3. Economía tipo manhwa: cada misión da "reputación" que desbloquea mundos en orden.
4. Retratos y "100 caras de Darío": reacciones exageradas al ganar/perder.
5. Sonido (Web Audio) y guardado en localStorage.
