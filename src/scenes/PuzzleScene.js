import Phaser from 'phaser';
import { AIAssistant } from '../systems/AIAssistant.js';

// Puzle de movimientos abstractos: no te mueves con flechas, sino invocando
// "glifos" cuyo desplazamiento hay que deducir. La IA-RACIONADA da la jugada
// óptima, pero solo 3 veces en toda la misión.
const COLS = 7;
const ROWS = 7;
const CELDA = 62;
const GLIFOS = [
  { simbolo: 'Ω', nombre: 'Espiral', dx: 2, dy: 1 },
  { simbolo: 'Ψ', nombre: 'Eco', dx: 0, dy: 2 },
  { simbolo: 'Δ', nombre: 'Reflejo', dx: -2, dy: 1 },
  { simbolo: 'Ξ', nombre: 'Vacío', dx: 1, dy: -2 },
];
const INICIO = { x: 1, y: 1 };
const META = { x: 5, y: 5 };
const MUROS = new Set(['3,3', '2,4', '4,1', '1,4', '5,1', '0,6']);
const MAX_MOVIMIENTOS = 7;

export class PuzzleScene extends Phaser.Scene {
  constructor() { super('PuzzleScene'); }

  init(data) { this.mundo = data.mundo; }

  create() {
    const { height: h } = this.scale;
    this.jugador = { ...INICIO };
    this.movimientos = 0;
    this.terminado = false;

    this.origenX = 70;
    this.origenY = (h - ROWS * CELDA) / 2;

    this.add.text(this.origenX, 20, 'TEMPLO DE ZENIT — el sello de los glifos', {
      fontSize: '22px', color: '#9b59b6', fontStyle: 'bold',
    });
    this.add.text(this.origenX, 50,
      'Lleva el núcleo ⚙ hasta el sello ◎. Cada glifo desplaza de forma abstracta: dedúcelo… o gasta una consulta.', {
      fontSize: '13px', color: '#c9d7e8',
    });

    this.dibujarTablero();
    this.piezaJugador = this.add.text(0, 0, '⚙', { fontSize: '36px' }).setOrigin(0.5).setDepth(10);
    this.colocarJugador();

    this.estado = this.add.text(this.origenX, this.origenY + ROWS * CELDA + 12, '', {
      fontSize: '15px', color: '#f1c40f',
    });
    this.actualizarEstado();

    this.crearBotonesGlifo();

    this.ia = new AIAssistant(this, this.mundo.variante, () => this.pistaOptima());
    this.input.keyboard.on('keydown-A', () => this.ia.consultar());
    this.input.keyboard.on('keydown-M', () => this.scene.start('WorldMapScene'));
  }

  dibujarTablero() {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = this.origenX + x * CELDA + CELDA / 2;
        const py = this.origenY + y * CELDA + CELDA / 2;
        const esMuro = MUROS.has(`${x},${y}`);
        this.add.rectangle(px, py, CELDA - 4, CELDA - 4, esMuro ? 0x2c3e50 : 0x1a2436)
          .setStrokeStyle(1, 0x3a4a63);
        if (esMuro) this.add.text(px, py, '▦', { fontSize: '24px', color: '#5a6b80' }).setOrigin(0.5);
      }
    }
    const meta = this.add.text(
      this.origenX + META.x * CELDA + CELDA / 2,
      this.origenY + META.y * CELDA + CELDA / 2,
      '◎', { fontSize: '34px', color: '#f1c40f' }
    ).setOrigin(0.5);
    this.tweens.add({ targets: meta, scale: 1.25, duration: 600, yoyo: true, repeat: -1 });
  }

  crearBotonesGlifo() {
    const baseX = this.origenX + COLS * CELDA + 60;
    const baseY = this.origenY + 60;
    this.add.text(baseX, baseY - 45, 'GLIFOS (clic o teclas 1-4):', { fontSize: '14px', color: '#c9d7e8' });

    GLIFOS.forEach((g, i) => {
      const y = baseY + i * 70;
      const boton = this.add.rectangle(baseX + 30, y, 60, 56, 0x9b59b6, 0.85)
        .setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
      this.add.text(baseX + 30, y, g.simbolo, { fontSize: '28px', color: '#ffffff' }).setOrigin(0.5);
      // El nombre se muestra; el desplazamiento (dx,dy) NO: es el misterio del puzle.
      this.add.text(baseX + 75, y, `${i + 1}. ${g.nombre}`, { fontSize: '14px', color: '#c9d7e8' }).setOrigin(0, 0.5);
      boton.on('pointerdown', () => this.usarGlifo(i));
      this.input.keyboard.on(`keydown-${['ONE', 'TWO', 'THREE', 'FOUR'][i]}`, () => this.usarGlifo(i));
    });
  }

  usarGlifo(i) {
    if (this.terminado) return;
    const g = GLIFOS[i];
    const nx = this.jugador.x + g.dx;
    const ny = this.jugador.y + g.dy;

    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || MUROS.has(`${nx},${ny}`)) {
      this.cameras.main.shake(120, 0.004);
      this.estado.setText(`El glifo ${g.simbolo} rebota contra el sello. (movimiento no gastado)`);
      return;
    }

    this.jugador = { x: nx, y: ny };
    this.movimientos += 1;
    this.colocarJugador(true);

    if (nx === META.x && ny === META.y) return this.victoria();
    if (this.movimientos >= MAX_MOVIMIENTOS) return this.derrota();
    this.actualizarEstado();
  }

  colocarJugador(animar = false) {
    const px = this.origenX + this.jugador.x * CELDA + CELDA / 2;
    const py = this.origenY + this.jugador.y * CELDA + CELDA / 2;
    if (animar) {
      this.tweens.add({ targets: this.piezaJugador, x: px, y: py, duration: 180, ease: 'Cubic.out' });
    } else {
      this.piezaJugador.setPosition(px, py);
    }
  }

  actualizarEstado() {
    this.estado.setText(`Movimientos: ${this.movimientos}/${MAX_MOVIMIENTOS}   |   [A] consultar IA   [M] volver al mapa`);
  }

  // BFS desde la posición actual: la IA-RACIONADA siempre responde con el glifo óptimo.
  pistaOptima() {
    const clave = (p) => `${p.x},${p.y}`;
    const visitado = new Set([clave(this.jugador)]);
    const cola = [{ pos: this.jugador, primero: null }];
    while (cola.length) {
      const { pos, primero } = cola.shift();
      for (let i = 0; i < GLIFOS.length; i++) {
        const g = GLIFOS[i];
        const sig = { x: pos.x + g.dx, y: pos.y + g.dy };
        if (sig.x < 0 || sig.x >= COLS || sig.y < 0 || sig.y >= ROWS) continue;
        if (MUROS.has(clave(sig)) || visitado.has(clave(sig))) continue;
        const primerGlifo = primero ?? i;
        if (sig.x === META.x && sig.y === META.y) {
          const g0 = GLIFOS[primerGlifo];
          return { correcta: `Cálculo exacto: invoca ${g0.simbolo} ${g0.nombre}.`, señuelos: [] };
        }
        visitado.add(clave(sig));
        cola.push({ pos: sig, primero: primerGlifo });
      }
    }
    return { correcta: 'No existe ruta desde aquí. Reinicia con [M].', señuelos: [] };
  }

  victoria() {
    this.terminado = true;
    const completados = this.registry.get('completados') || {};
    completados[this.mundo.id] = true;
    this.registry.set('completados', completados);
    this.mensajeFinal('¡SELLO ABIERTO!', `Resuelto en ${this.movimientos} movimientos.\n*Darío hace una reverencia de 90° a una puerta de piedra*`, 0x27ae60);
  }

  derrota() {
    this.terminado = true;
    this.mensajeFinal('EL SELLO SE REINICIA', 'Agotaste los movimientos.\nPulsa para reintentar.', 0xe74c3c);
  }

  mensajeFinal(titulo, cuerpo, color) {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.7).setDepth(90);
    this.add.rectangle(w / 2, h / 2, 520, 200, 0x111a2b).setStrokeStyle(3, color).setDepth(91);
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
