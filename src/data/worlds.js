// Definición de los mundos del pasado y la versión "extrema" de IA disponible en cada país.
// La premisa: la IA existe en todas las épocas, pero cada país la adoptó de forma exagerada
// y distinta — desde la omnipresencia ruidosa hasta la prohibición absoluta.

export const VARIANTES_IA = {
  ORACULO_TOTAL: {
    nombre: 'ORÁCULO-TOTAL',
    pais: 'Federación del Oráculo',
    regla: 'IA omnipresente y sin límite de consultas… pero responde TODO a la vez. ' +
      'Cada consulta devuelve una avalancha de datos: solo una parte es útil.',
    consultas: Infinity,
    ruido: true,
  },
  IA_RACIONADA: {
    nombre: 'IA-RACIONADA',
    pais: 'República del Racionamiento',
    regla: 'La IA es precisa y siempre dice la verdad, pero el Estado raciona su uso: ' +
      '3 consultas por misión. Ni una más.',
    consultas: 3,
    ruido: false,
  },
  IA_PROPAGANDA: {
    nombre: 'IA-PROPAGANDA',
    pais: 'Imperio de la Verdad Única',
    regla: 'La IA responde siempre… lo que le conviene al Imperio. Sobre los distritos con ' +
      'corona 👑 jamás admite un problema. Debes verificar cada dato.',
    consultas: Infinity,
    ruido: false,
  },
  SILENCIO_TOTAL: {
    nombre: 'SILENCIO-TOTAL',
    pais: 'Cantones del Silencio',
    regla: 'La IA está prohibida bajo pena de destierro. Solo queda tu ingenio.',
    consultas: 0,
    ruido: false,
  },
};

export const WORLDS = [
  {
    id: 'crisis',
    nombre: 'Aqualia, año 1348',
    variante: 'ORACULO_TOTAL',
    desc: 'La Gran Inundación llegará en segundos. Salva la aldea levantando barreras — ' +
      'el Oráculo te ayudará… con demasiada información.',
    escena: 'CrisisScene',
    color: 0xe74c3c,
    desbloqueado: true,
  },
  {
    id: 'puzzle',
    nombre: 'Templo de Zenit, año 902',
    variante: 'IA_RACIONADA',
    desc: 'El sello del templo solo se abre con movimientos abstractos. ' +
      'Tienes 3 consultas de IA para todo el puzle.',
    escena: 'PuzzleScene',
    color: 0x9b59b6,
    desbloqueado: true,
  },
  {
    id: 'plaga',
    nombre: 'Puerto de Miasma, año 1665',
    variante: 'IA_PROPAGANDA',
    desc: 'Una plaga incuba en los distritos y la IA imperial jura que todo está limpio… ' +
      'sobre todo donde hay corona. Inspecciona, desconfía y pon cordones sanitarios.',
    escena: 'PropagandaScene',
    color: 0x27ae60,
    desbloqueado: true,
  },
  {
    id: 'silencio',
    nombre: 'Valle Mudo, año 1120',
    variante: 'SILENCIO_TOTAL',
    desc: 'Reconstruye el acueducto girando sus tuberías. Aquí la IA está prohibida: ' +
      'susurrarle a tu muñeca tiene consecuencias.',
    escena: 'SilenceScene',
    color: 0x95a5a6,
    desbloqueado: true,
  },
];
