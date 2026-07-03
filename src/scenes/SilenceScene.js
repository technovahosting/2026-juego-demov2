import Phaser from 'phaser';

// Valle Mudo: reconstruir el acueducto girando tuberías (clic = rotar 90°).
// Aquí NO hay panel de IA: está prohibida. Pulsar [A] tiene consecuencias
// crecientes… hasta el destierro. Puro ingenio, como exige SILENCIO-TOTAL.
const COLS = 6;
const ROWS = 4;
const CELDA = 86;
const ENTRADA = { x: 0, y: 1 };  // el agua entra por el Oeste de esta celda
const SALIDA = { x: 5, y: 1 };   // y debe salir por el Este de esta otra
const DIRS = ['N', 'E', 'S', 'W'];
const OPUESTO = { N: 'S', S: 'N', E: 'W', W: 'E' };
const DELTA = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

// Tipos de pieza del camino solución (las rotaciones iniciales son aleatorias;
// recto cubre W-E/N-S y codo las cuatro esquinas, así que siempre es resoluble):
// (0,1)→(1,1)→(1,2)→(2,2)→(3,2)→(3,1)→(4,1)→(5,1)
const SOLUCION = {
  '0,1': { tipo: 'recto' },
  '1,1': { tipo: 'codo' },
  '1,2': { tipo: 'codo' },
  '2,2': { tipo: 'recto' },
  '3,2': { tipo: 'codo' },
  '3,1': { tipo: 'codo' },
  '4,1': { tipo: 'recto' },
  '5,1': { tipo: 'recto' },
};

// Conexiones base por tipo (rot 0); rotar suma 90° en sentido horario.
const BASES = { recto: ['W', 'E'], codo: ['N', 'E'] };

const AVISOS_IA = [
  'Susurras a tu muñeca. Un guardia gira la cabeza MUY lentamente hacia ti.',
  'El Consejo de Ancianos aparece de la nada, frunciendo el ceño en perfecta sincronía. Última advertencia.',
];

export class SilenceScene extends Phaser.Scene {
  constructor() { super('SilenceScene'); }

  init(data) { this.mundo = data.mundo; }

  create() {
    const { height: h } = this.scale;
    this.origenX = 90;
    this.origenY = (h - ROWS * CELDA) / 2 + 20;
    this.terminado = false;
    this.giros = 0;
    this.avisosIA = 0;

    this.add.text(this.origenX, 16, 'VALLE MUDO — EL ACUEDUCTO ROTO', {
      fontSize: '22px', color: '#95a5a6', fontStyle: 'bold',
    });
    this.add.text(this.origenX, 46,
      'Gira las tuberías (clic) para llevar el agua 💧 del manantial hasta la aldea 🏠.\n' +
      'La IA está PROHIBIDA en los Cantones. Pulsa [A] bajo tu propia responsabilidad.', {
      fontSize: '13px', color: '#c9d7e8', lineSpacing: 3,
    });

    this.generarTuberias();
    this.dibujarMarcos();
    this.redibujar();

    this.estado = this.add.text(this.origenX, this.origenY + ROWS * CELDA + 14, '', {
      fontSize: '15px', color: '#f1c40f',
    });
    this.aviso = this.add.text(this.origenX, this.origenY + ROWS * CELDA + 42, '', {
      fontSize: '13px', color: '#e74c3c', wordWrap: { width: 800 },
    });
    this.actualizarEstado();

    this.input.keyboard.on('keydown-A', () => this.intentarIA());
    this.input.keyboard.on('keydown-M', () => this.scene.start('WorldMapScene'));
  }

  generarTuberias() {
    this.tubos = [];
    for (let y = 0; y < ROWS; y++) {
      this.tubos[y] = [];
      for (let x = 0; x < COLS; x++) {
        const sol = SOLUCION[`${x},${y}`];
        this.tubos[y][x] = {
          tipo: sol ? sol.tipo : Phaser.Utils.Array.GetRandom(['recto', 'codo', 'codo']),
          rot: Phaser.Math.Between(0, 3),
        };
      }
    }
    // Garantiza que no empiece ya resuelto: gira una pieza del camino si hace falta.
    if (this.hayFlujoCompleto().completo) this.tubos[ENTRADA.y][ENTRADA.x].rot += 1;
  }

  conexiones(tubo) {
    return BASES[tubo.tipo].map((d) => DIRS[(DIRS.indexOf(d) + tubo.rot) % 4]);
  }

  // BFS del agua desde la entrada; devuelve el conjunto mojado y si llega a la salida.
  hayFlujoCompleto() {
    const mojadas = new Set();
    const entrada = this.tubos[ENTRADA.y][ENTRADA.x];
    if (!this.conexiones(entrada).includes('W')) return { mojadas, completo: false };
    const clave = (x, y) => `${x},${y}`;
    mojadas.add(clave(ENTRADA.x, ENTRADA.y));
    const cola = [{ x: ENTRADA.x, y: ENTRADA.y }];
    while (cola.length) {
      const { x, y } = cola.shift();
      for (const dir of this.conexiones(this.tubos[y][x])) {
        const [dx, dy] = DELTA[dir];
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        if (mojadas.has(clave(nx, ny))) continue;
        if (this.conexiones(this.tubos[ny][nx]).includes(OPUESTO[dir])) {
          mojadas.add(clave(nx, ny));
          cola.push({ x: nx, y: ny });
        }
      }
    }
    const salidaMojada = mojadas.has(clave(SALIDA.x, SALIDA.y));
    const completo = salidaMojada && this.conexiones(this.tubos[SALIDA.y][SALIDA.x]).includes('E');
    return { mojadas, completo };
  }

  dibujarMarcos() {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = this.origenX + x * CELDA + CELDA / 2;
        const py = this.origenY + y * CELDA + CELDA / 2;
        const rect = this.add.rectangle(px, py, CELDA - 6, CELDA - 6, 0x1a2436)
          .setStrokeStyle(1, 0x3a4a63)
          .setInteractive({ useHandCursor: true });
        rect.on('pointerdown', () => this.girar(x, y));
      }
    }
    const eyY = this.origenY + ENTRADA.y * CELDA + CELDA / 2;
    const syY = this.origenY + SALIDA.y * CELDA + CELDA / 2;
    this.add.text(this.origenX - 34, eyY, '💧', { fontSize: '28px' }).setOrigin(0.5);
    this.add.text(this.origenX + COLS * CELDA + 34, syY, '🏠', { fontSize: '28px' }).setOrigin(0.5);
    this.gTubos = this.add.graphics().setDepth(3);
  }

  redibujar() {
    const { mojadas } = this.hayFlujoCompleto();
    const g = this.gTubos;
    g.clear();
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cx = this.origenX + x * CELDA + CELDA / 2;
        const cy = this.origenY + y * CELDA + CELDA / 2;
        const mojada = mojadas.has(`${x},${y}`);
        g.lineStyle(12, mojada ? 0x3fa7ff : 0x5a6b80, 1);
        for (const dir of this.conexiones(this.tubos[y][x])) {
          const [dx, dy] = DELTA[dir];
          g.beginPath();
          g.moveTo(cx, cy);
          g.lineTo(cx + dx * (CELDA / 2 - 3), cy + dy * (CELDA / 2 - 3));
          g.strokePath();
        }
        g.fillStyle(mojada ? 0x3fa7ff : 0x7f8fa6, 1).fillCircle(cx, cy, 9);
      }
    }
  }

  girar(x, y) {
    if (this.terminado) return;
    this.tubos[y][x].rot = (this.tubos[y][x].rot + 1) % 4;
    this.giros += 1;
    this.redibujar();
    this.actualizarEstado();
    if (this.hayFlujoCompleto().completo) this.victoria();
  }

  actualizarEstado() {
    this.estado.setText(`Giros: ${this.giros}   |   [M] volver al mapa   |   IA disponible: NINGUNA (y mejor así)`);
  }

  intentarIA() {
    if (this.terminado) return;
    if (this.avisosIA < AVISOS_IA.length) {
      this.aviso.setText(`⚠ ${AVISOS_IA[this.avisosIA]}`);
      this.avisosIA += 1;
      this.cameras.main.shake(150, 0.004);
      return;
    }
    this.terminado = true;
    this.mensajeFinal('¡DESTIERRO!',
      'Tercera infracción: los Cantones del Silencio no perdonan.\n' +
      'Te escoltan fuera del valle mientras tu muñeca guarda un silencio culpable.\nPulsa para volver al mapa.',
      0xe74c3c);
  }

  victoria() {
    this.terminado = true;
    this.redibujar();
    const completados = this.registry.get('completados') || {};
    completados[this.mundo.id] = true;
    this.registry.set('completados', completados);
    this.mensajeFinal('¡EL AGUA VUELVE A LA ALDEA!',
      `Acueducto restaurado en ${this.giros} giros y CERO consultas.\n` +
      '*Darío se seca una lágrima con un plano enrollado: lo logró a la antigua*',
      0x27ae60);
  }

  mensajeFinal(titulo, cuerpo, color) {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.7).setDepth(90);
    this.add.rectangle(w / 2, h / 2, 620, 210, 0x111a2b).setStrokeStyle(3, color).setDepth(91);
    this.add.text(w / 2, h / 2 - 50, titulo, { fontSize: '30px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5).setDepth(92);
    this.add.text(w / 2, h / 2 + 15, cuerpo, { fontSize: '14px', color: '#c9d7e8', align: 'center', lineSpacing: 5, wordWrap: { width: 580 } })
      .setOrigin(0.5).setDepth(92);
    this.time.delayedCall(400, () => {
      this.input.once('pointerdown', () => this.scene.start('WorldMapScene'));
      this.input.keyboard.once('keydown-SPACE', () => this.scene.start('WorldMapScene'));
    });
  }
}
