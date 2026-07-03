import Phaser from 'phaser';
import { AIAssistant } from '../systems/AIAssistant.js';

// Mundo catastrófico: la Gran Inundación de Aqualia. El agua baja fila a fila;
// hay que amurallar las columnas vulnerables antes de que llegue a las casas.
// Algunas columnas están protegidas por roca natural — el ORÁCULO-TOTAL lo sabe,
// pero lo cuenta enterrado en ruido.
const COLS = 10;
const ROWS = 8;
const CELDA = 58;
const FILA_CASAS = ROWS - 1;
const BARRERAS_DISPONIBLES = 6;
const MS_POR_FILA = 3000;

export class CrisisScene extends Phaser.Scene {
  constructor() { super('CrisisScene'); }

  init(data) { this.mundo = data.mundo; }

  create() {
    const { height: h } = this.scale;
    this.origenX = 60;
    this.origenY = (h - ROWS * CELDA) / 2 + 20;
    this.terminado = false;
    this.filaAgua = 0;
    this.barreras = BARRERAS_DISPONIBLES;
    this.barreraEnCol = new Array(COLS).fill(false);

    // 4 columnas con roca natural (no necesitan barrera).
    this.rocaEnCol = new Array(COLS).fill(false);
    Phaser.Utils.Array.Shuffle([...Array(COLS).keys()]).slice(0, 4)
      .forEach((c) => { this.rocaEnCol[c] = true; });

    this.add.text(this.origenX, 16, 'AQUALIA — LA GRAN INUNDACIÓN', {
      fontSize: '22px', color: '#e74c3c', fontStyle: 'bold',
    });
    this.add.text(this.origenX, 46,
      'Clic en una columna para levantar una barrera. Las rocas ocultas ya protegen 4 columnas: no las desperdicies.', {
      fontSize: '13px', color: '#c9d7e8',
    });

    this.dibujarTablero();

    this.estado = this.add.text(this.origenX, this.origenY + ROWS * CELDA + 10, '', {
      fontSize: '15px', color: '#f1c40f',
    });
    this.actualizarEstado();

    this.ia = new AIAssistant(this, this.mundo.variante, () => this.pistaOraculo());
    this.input.keyboard.on('keydown-A', () => this.ia.consultar());
    this.input.keyboard.on('keydown-M', () => this.scene.start('WorldMapScene'));

    this.temporizador = this.time.addEvent({
      delay: MS_POR_FILA, loop: true, callback: () => this.avanzarAgua(),
    });
  }

  dibujarTablero() {
    this.celdas = [];
    for (let y = 0; y < ROWS; y++) {
      this.celdas[y] = [];
      for (let x = 0; x < COLS; x++) {
        const px = this.origenX + x * CELDA + CELDA / 2;
        const py = this.origenY + y * CELDA + CELDA / 2;
        const esCasa = y === FILA_CASAS;
        const rect = this.add.rectangle(px, py, CELDA - 4, CELDA - 4, esCasa ? 0x8d6e3f : 0x1a2436)
          .setStrokeStyle(1, 0x3a4a63)
          .setInteractive({ useHandCursor: true });
        if (esCasa) this.add.text(px, py, '🏠', { fontSize: '24px' }).setOrigin(0.5);
        rect.on('pointerdown', () => this.colocarBarrera(x));
        this.celdas[y][x] = rect;
      }
    }
    // Marcadores de barrera/roca por columna (fila fija sobre las casas).
    this.marcadores = [];
    for (let x = 0; x < COLS; x++) {
      const px = this.origenX + x * CELDA + CELDA / 2;
      const py = this.origenY + (FILA_CASAS - 1) * CELDA + CELDA / 2;
      this.marcadores[x] = this.add.text(px, py, '', { fontSize: '24px' }).setOrigin(0.5).setDepth(5);
    }
  }

  colocarBarrera(col) {
    if (this.terminado || this.barreraEnCol[col]) return;
    if (this.barreras <= 0) {
      this.estado.setText('¡Sin barreras! Consulta a la IA… si te atreves. [A]');
      return;
    }
    this.barreras -= 1;
    this.barreraEnCol[col] = true;
    this.marcadores[col].setText('🧱');
    this.actualizarEstado();
  }

  avanzarAgua() {
    if (this.terminado) return;
    // El agua inunda la fila alcanzada; en la fila de barreras (justo sobre las
    // casas) las columnas protegidas quedan secas.
    for (let x = 0; x < COLS; x++) {
      const protegida = this.rocaEnCol[x] || this.barreraEnCol[x];
      const filaBarrera = this.filaAgua >= FILA_CASAS - 1;
      if (!(protegida && filaBarrera)) {
        this.celdas[this.filaAgua][x].setFillStyle(0x2471a3);
      }
    }
    this.filaAgua += 1;

    if (this.filaAgua >= FILA_CASAS) {
      const desprotegidas = [...Array(COLS).keys()]
        .filter((x) => !this.rocaEnCol[x] && !this.barreraEnCol[x]);
      if (desprotegidas.length === 0) return this.victoria();
      desprotegidas.forEach((x) => this.celdas[FILA_CASAS][x].setFillStyle(0x2471a3));
      return this.derrota(desprotegidas.length);
    }
    this.actualizarEstado();
  }

  actualizarEstado() {
    const seg = Math.max(0, Math.ceil(((FILA_CASAS - this.filaAgua) * MS_POR_FILA) / 1000));
    this.estado.setText(
      `Barreras: ${this.barreras}   |   Agua llega a las casas en ~${seg}s   |   [A] IA   [M] mapa`
    );
  }

  // El ORÁCULO-TOTAL: una verdad enterrada entre afirmaciones absurdas.
  pistaOraculo() {
    const rocosas = [...Array(COLS).keys()].filter((x) => this.rocaEnCol[x]).map((x) => x + 1);
    return {
      correcta: `Columnas con roca natural (no gastes barrera): ${rocosas.join(', ')}.`,
      señuelos: [
        'La inundación es un holograma del rey pez.',
        `Sacrifica ${Phaser.Math.Between(2, 9)} sandías al río y se calmará.`,
        'Todas las columnas pares son de queso estructural.',
        'Recomiendo migrar la aldea a la nube.',
      ],
    };
  }

  victoria() {
    this.terminado = true;
    this.temporizador.remove();
    const completados = this.registry.get('completados') || {};
    completados[this.mundo.id] = true;
    this.registry.set('completados', completados);
    this.mensajeFinal('¡ALDEA SALVADA!',
      '*Darío saluda al río con una llave inglesa imaginaria*\nLa presión del agua se disipa por las columnas rocosas.', 0x27ae60);
  }

  derrota(casasPerdidas) {
    this.terminado = true;
    this.temporizador.remove();
    this.mensajeFinal('LA ALDEA SE INUNDÓ',
      `${casasPerdidas} casa(s) bajo el agua.\nPulsa para reintentar desde el mapa.`, 0xe74c3c);
  }

  mensajeFinal(titulo, cuerpo, color) {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.7).setDepth(90);
    this.add.rectangle(w / 2, h / 2, 560, 200, 0x111a2b).setStrokeStyle(3, color).setDepth(91);
    this.add.text(w / 2, h / 2 - 45, titulo, { fontSize: '30px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5).setDepth(92);
    this.add.text(w / 2, h / 2 + 15, cuerpo, { fontSize: '15px', color: '#c9d7e8', align: 'center', lineSpacing: 5 })
      .setOrigin(0.5).setDepth(92);
    this.time.delayedCall(400, () => {
      this.input.once('pointerdown', () => this.scene.start('WorldMapScene'));
      this.input.keyboard.once('keydown-SPACE', () => this.scene.start('WorldMapScene'));
    });
  }
}
