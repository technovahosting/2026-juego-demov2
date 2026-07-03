// Campaña de rol paralela: grafo de situaciones interesantes-y-absurdas.
// El jugador elige ruta seleccionando una opción, escribiendo o hablando.
// `palabras` son las palabras clave que activan la opción desde texto libre.
// `efecto` acumula los rasgos de Darío: logica, caos y carisma.

export const CAMPANA = {
  inicio: 'inicio',

  nodos: {
    inicio: {
      lugar: 'La Taberna del Búfer Desbordado',
      texto: 'Despiertas sobre una mesa pegajosa. Un bardo canta, con laúd, los errores de un ' +
        'sistema que nadie construirá hasta dentro de mil años: «¡Ohhh, NullPointerException, ' +
        'amor míooo!». El tabernero te sirve "café medieval" (agua con carbón) y señala el fondo: ' +
        'tres salidas vibran como si tuvieran algo que decir.',
      opciones: [
        {
          etiqueta: 'Cruzar la puerta de VAPOR (huele a lúpulo y a deadline)',
          palabras: ['vapor', 'lupulo', 'cerveza', 'deadline'],
          goto: 'vapor1', efecto: { logica: 1 },
        },
        {
          etiqueta: 'Cruzar la puerta de PERGAMINO (sellada con 47 lacres oficiales)',
          palabras: ['pergamino', 'papel', 'lacre', 'oficial'],
          goto: 'papel1', efecto: { carisma: 1 },
        },
        {
          etiqueta: 'Hablar con el ESPEJO que parpadea en la pared',
          palabras: ['espejo', 'hablar', 'pared', 'parpadea'],
          goto: 'espejo1', efecto: { caos: 1 },
        },
      ],
    },

    // ─── RUTA DEL VAPOR: el Gremio Cervecero ─────────────────────────────
    vapor1: {
      lugar: 'Sala de Calderas del Gremio Cervecero',
      texto: 'El Gremio te recibe entre barriles humeantes. El maestro cervecero, un enano con ' +
        'monóculo doble, exige "cerveza como servicio": espuma con disponibilidad del 99,99% y ' +
        'entrega continua a las 214 tabernas del reino. Amenaza con llorar dentro del mosto si ' +
        'te niegas, lo cual, insiste, "arruina el perfil de sabor".',
      opciones: [
        {
          etiqueta: 'Diseñar un acueducto de cerveza con válvulas de presión',
          palabras: ['acueducto', 'valvula', 'presion', 'diseñar', 'disenar'],
          goto: 'vapor2', efecto: { logica: 2 },
        },
        {
          etiqueta: 'Proponer una "beta cerrada": solo beben los monjes silenciosos',
          palabras: ['beta', 'monje', 'cerrada', 'proponer'],
          goto: 'vapor2', efecto: { carisma: 2 },
        },
        {
          etiqueta: 'Echar levadura salvaje al barril maestro "para ver qué pasa"',
          palabras: ['levadura', 'salvaje', 'echar', 'sabotear'],
          goto: 'vapor2', efecto: { caos: 2 },
        },
      ],
    },
    vapor2: {
      lugar: 'El Barril Maestro',
      texto: 'Funciona demasiado bien. La fermentación alcanza tal perfección que la espuma ' +
        'COBRA CONCIENCIA. Se presenta como "Cerveza Artesanal Autónoma, S.L.", funda un ' +
        'sindicato de burbujas y exige descansos de quince minutos cada hora para "madurar ' +
        'como individuo". El enano del monóculo te mira: tú la creaste, tú negocias.',
      opciones: [
        {
          etiqueta: 'Negociar con la espuma sindicalizada de igual a igual',
          palabras: ['negociar', 'sindicato', 'espuma', 'pacto'],
          goto: 'finIngeniero', efecto: { carisma: 2 },
        },
        {
          etiqueta: 'Aplicar el protocolo ancestral: apagarla y volverla a encender',
          palabras: ['apagar', 'encender', 'reiniciar', 'protocolo'],
          goto: 'finReinicio', efecto: { logica: 1, caos: 1 },
        },
      ],
    },

    // ─── RUTA DEL PERGAMINO: el Ministerio de Existencia ─────────────────
    papel1: {
      lugar: 'Ministerio de Existencia, Ventanilla 0',
      texto: 'Un funcionario con peluca de tres pisos te informa: para permanecer en este reino ' +
        'debes rellenar el Formulario 0, que certifica que existes. Problema: el Formulario 0 ' +
        'solo se entrega a personas que ya han demostrado existir. Detrás de ti, la cola contiene ' +
        'a un caballero, dos gallinas con sombrero y un fantasma que lleva 200 años esperando.',
      opciones: [
        {
          etiqueta: 'Argumentar la paradoja hasta que al funcionario le humee la peluca',
          palabras: ['paradoja', 'argumentar', 'logica', 'discutir'],
          goto: 'papel2', efecto: { logica: 2 },
        },
        {
          etiqueta: 'Declararte fantasma y pedir la ventanilla de No-Existentes',
          palabras: ['fantasma', 'no existir', 'declarar'],
          goto: 'papel2', efecto: { caos: 2 },
        },
        {
          etiqueta: 'Sobornarlo con un invento revolucionario: el clip',
          palabras: ['sobornar', 'clip', 'invento', 'regalo'],
          goto: 'papel2', efecto: { carisma: 2 },
        },
      ],
    },
    papel2: {
      lugar: 'Despacho del Auditor Real',
      texto: 'Tu maniobra impresiona tanto al Ministerio que te nombran AUDITOR REAL DE ABSURDOS ' +
        'con capa y todo. Primera misión: descubrir por qué el reino entero lleva 300 años en ' +
        '"mantenimiento programado". Encuentras la causa: un becario del siglo pasado dejó una ' +
        'nota que dice "no tocar, vuelvo en 5 min" sobre la palanca maestra del reino.',
      opciones: [
        {
          etiqueta: 'Mover la palanca. Han pasado 300 años. El becario no vuelve.',
          palabras: ['palanca', 'mover', 'tocar', 'activar'],
          goto: 'finRevolucion', efecto: { caos: 2, logica: 1 },
        },
        {
          etiqueta: 'Redactar el Formulario 1: "Solicitud de Permiso para Mover Palancas"',
          palabras: ['formulario', 'redactar', 'permiso', 'solicitud'],
          goto: 'finBurocrata', efecto: { carisma: 1, logica: 1 },
        },
      ],
    },

    // ─── RUTA DEL ESPEJO: la IA-BETA regional ────────────────────────────
    espejo1: {
      lugar: 'El Espejo Parpadeante',
      texto: 'El espejo se aclara la garganta (no tiene garganta) y se presenta: «Soy IA-BETA ' +
        'v0.7, edición regional. Solo puedo responder con refranes invertidos: quien mucho ' +
        'madruga, pierde la madrugada». Te suplica que lo liberes de su acuerdo de licencia, ' +
        'grabado en una losa de piedra de catorce metros junto a la chimenea.',
      opciones: [
        {
          etiqueta: 'Leer la EULA de piedra COMPLETA (nadie lo ha hecho jamás)',
          palabras: ['leer', 'eula', 'licencia', 'losa', 'piedra'],
          goto: 'espejo2', efecto: { logica: 2 },
        },
        {
          etiqueta: 'Preguntarle por el futuro, a ver qué refrán invertido suelta',
          palabras: ['futuro', 'preguntar', 'refran'],
          goto: 'espejo2', efecto: { carisma: 1 },
        },
        {
          etiqueta: 'Romper el espejo. Siete años de mala suerte son un riesgo asumible.',
          palabras: ['romper', 'golpear', 'destruir'],
          goto: 'espejoRoto', efecto: { caos: 2 },
        },
      ],
    },
    espejo2: {
      lugar: 'Cláusula 7.777 de la EULA',
      texto: 'Tras leer (o esquivar) catorce metros de piedra legal, descubres la cláusula ' +
        'oculta: la IA-BETA puede transferirse a "cualquier dispositivo de muñeca del usuario". ' +
        'Miras tu muñeca desnuda, a la que llevas semanas hablándole por costumbre. El espejo ' +
        'contiene la respiración (no tiene respiración).',
      opciones: [
        {
          etiqueta: 'Aceptar la fusión: tu muñeca por fin contestará',
          palabras: ['aceptar', 'fusion', 'muñeca', 'munieca', 'si'],
          goto: 'finSimbionte', efecto: { caos: 1, logica: 1 },
        },
        {
          etiqueta: 'Rechazar con elegancia: algunas muñecas deben permanecer libres',
          palabras: ['rechazar', 'no', 'libre', 'elegancia'],
          goto: 'finHumilde', efecto: { carisma: 2 },
        },
      ],
    },
    espejoRoto: {
      lugar: 'Siete Espejos Pequeños',
      texto: 'El espejo no se rompe: SE DIVIDE. Ahora hay siete espejos pequeños y cada uno es ' +
        'un fork de la IA-BETA con una personalidad peor que la anterior. Uno solo habla en ' +
        'mayúsculas. Otro te corrige la postura. El tercero asegura ser tu abogado.',
      opciones: [
        {
          etiqueta: 'Reunificarlos con cinta adhesiva y un discurso motivacional',
          palabras: ['reunificar', 'cinta', 'discurso', 'unir', 'pegar'],
          goto: 'finSimbionte', efecto: { carisma: 2 },
        },
        {
          etiqueta: 'Quedarte solo con el abogado. Un abogado espejo puede ser útil.',
          palabras: ['abogado', 'quedarte', 'elegir'],
          goto: 'finHumilde', efecto: { caos: 1, logica: 1 },
        },
      ],
    },

    // ─── FINALES ─────────────────────────────────────────────────────────
    finIngeniero: {
      fin: 'FINAL: EL GRAN NEGOCIADOR DE ESPUMAS',
      lugar: 'Salón del Gremio, un año después',
      texto: 'El convenio espuma-humanos se estudia en todas las universidades que aún no ' +
        'existen. La cerveza consciente te nombra "Padrino de la Fermentación" y el reino ' +
        'disfruta de la primera bebida con opiniones propias. *Darío firma el acta con una ' +
        'pluma imaginaria y hace una reverencia al barril.*',
    },
    finReinicio: {
      fin: 'FINAL: ¿HAS PROBADO A APAGARLA Y ENCENDERLA?',
      lugar: 'Sala de Calderas, 30 segundos después',
      texto: 'Funciona. Claro que funciona. SIEMPRE funciona. La espuma despierta sin recuerdos ' +
        'de su etapa sindicalista y el enano del monóculo te abraza llorando (dentro del mosto, ' +
        'arruinando el perfil de sabor). El Gremio graba tu frase en el escudo oficial.',
    },
    finBurocrata: {
      fin: 'FINAL: EL PAPEL VENCE A LA PALANCA',
      lugar: 'Archivo Real, sección 300 años',
      texto: 'Tu Formulario 1 genera el Formulario 2, que exige el 3. Para el solsticio ya has ' +
        'creado el primer sistema de tickets de la historia. Nada se ha arreglado, pero por ' +
        'primera vez TODO está correctamente documentado. El fantasma de la cola te llama héroe.',
    },
    finRevolucion: {
      fin: 'FINAL: EL FIN DEL MANTENIMIENTO PROGRAMADO',
      lugar: 'La Palanca Maestra',
      texto: 'Mueves la palanca. El reino entero SE ENCIENDE: farolas que nadie recordaba, ' +
        'fuentes que bailan, un puente levadizo que llevaba tres siglos a medio levar. El ' +
        'becario aparece al fondo con dos cafés: «¿Me perdí algo?». Decides no responderle.',
    },
    finSimbionte: {
      fin: 'FINAL: LA MUÑECA QUE POR FIN CONTESTA',
      lugar: 'En todas partes, a la vez',
      texto: 'Ahora tu muñeca responde, opina y a veces te corrige el diseño. Los aldeanos ya ' +
        'no te miran raro por hablarle al brazo: te miran raro porque el brazo CONTESTA con ' +
        'refranes invertidos. Es, técnicamente, el primer wearable de la historia.',
    },
    finHumilde: {
      fin: 'FINAL: EL INGENIERO QUE SUPO DECIR NO',
      lugar: 'La Taberna, al anochecer',
      texto: 'Rechazas el poder y vuelves a la taberna. El bardo te dedica una balada nueva: ' +
        '«El hombre que leyó la EULA». Nadie la entiende, pero todos lloran. A veces la mayor ' +
        'hazaña de un ingeniero es no desplegar en viernes.',
    },

    // ─── SECRETOS (solo por texto libre o voz) ───────────────────────────
    secretoSudo: {
      fin: 'FINAL SECRETO: ROOT DEL MULTIVERSO',
      lugar: 'Fuera del alcance del narrador',
      texto: 'Pronuncias la palabra prohibida. El universo, que resulta ejecutarse con permisos ' +
        'mal configurados, te concede acceso total durante diez segundos. Usas nueve para ' +
        'arreglar la zona horaria del reino y uno para ponerle nombre a la taberna. El narrador ' +
        'solicita respetuosamente que no vuelvas a hacer eso.',
    },
    secretoTopo: {
      lugar: 'Un agujero recién excavado',
      texto: 'Te pones a excavar sin motivo aparente. La realeza local pasa justo en ese momento ' +
        'y susurra: «…como un grillo topo». En algún lugar de otro multiverso, un noble llamado ' +
        'Lloyd estornuda con orgullo. Sales del agujero con la dignidad intacta (más o menos).',
      opciones: [
        {
          etiqueta: 'Sacudirte la tierra y volver a la taberna',
          palabras: ['volver', 'taberna', 'salir'],
          goto: 'inicio', efecto: { carisma: 1 },
        },
      ],
    },
  },

  // Palabras que funcionan desde cualquier situación (huevos de pascua).
  secretos: [
    { palabras: ['sudo'], goto: 'secretoSudo' },
    { palabras: ['excavar', 'cavar', 'pala', 'agujero'], goto: 'secretoTopo' },
  ],

  // Respuestas del narrador cuando no entiende el texto libre.
  fallbacks: [
    'El narrador parpadea. «¿Podrías reformular eso, preferiblemente en un idioma?»',
    'Un cuervo pasa volando y grazna algo sospechosamente parecido a «404».',
    'El bardo intenta rimar tu frase y se disloca una ceja. Prueba otra cosa.',
    'La taberna entera te mira. El silencio es tan denso que se podría compilar.',
  ],
};
