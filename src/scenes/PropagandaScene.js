import Phaser from 'phaser';
import { AIAssistant } from '../systems/AIAssistant.js';

// Puerto de Miasma: una plaga incuba en los distritos. La IA-PROPAGANDA responde
// siempre, pero sobre los distritos con corona 👑 (que pagan impuestos al Imperio)
// JAMÁS admite un problema. La mecánica es desconfiar: inspeccionar con tus propios
// ojos y gastar los cordones sanitarios donde de verdad hace falta.
const COLS = 6;
const ROWS = 4;
const CELDA = 74;
const PUERTO = { x: 0, y: 2 };   // brote inicial visible
const PALACIO = { x: 5, y: 1 };  // si se infecta, derrota
const CORDONES = 6;
const INSPECCIONES = 3;
const DURACION_S = 35;
const MS_CONTAGIO = 3500;
const ERUPCIONES_MS = [12000, 20000, 28000];

export class PropagandaScene extends Phaser.Scene {
  constructor() { super('PropagandaScene'); }

  init(data) { this.mundo = data.mundo; }

  create() {
    const { height: h } = this.scale;
    this.origenX = 60;
    this.origenY = (h - ROWS * CELDA) / 2 + 30;
    this.terminado = false;
    this.cordones = CORDONES;
    this.inspecciones = INSPECCIONES;
    this.modoInspeccion = false;
    this.transcurrido = 0;

    this.generarDistritos();
    this.dibujarTablero();

    this.add.text(this.origenX, 16, 'PUERTO DE MIASMA — LA PLAGA QUE "NO EXISTE"', {
      fontSize: '22px', color: '#27ae60', fontStyle: 'bold',
    });
    this.add.text(this.origenX, 46,
      'Protege el palacio 🏰. La plaga incuba oculta: inspecciona 🔍 antes de gastar cordones 🚧.\n' +
      'La IA [A] responde siempre… pero con los distritos 👑 siempre miente.', {
      fontSize: '13px', color: '#c9d7e8', lineSpacing: 3,
    });

    this.estado = this.add.text(this.origenX, this.origenY + ROWS * CELDA + 12, '', {
      fontSize: '15px', color: '#f1c40f',
    });

    this.botonModo = this.add.text(this.origenX + 500, this.origenY + ROWS * CELDA + 10, '', {
      fontSize: '15px', color: '#0d1117', backgroundColor: '#3fa7ff', padding: { x: 10, y: 6 },
    }).setInteractive({ useHandCursor: true });
    this.botonModo.on('pointerdown', () => {
      this.modoInspeccion = !this.modoInspeccion;
      this.actualizarEstado();
    });
    this.input.keyboard.on('keydown-I', () => {
      this.modoInspeccion = !this.modoInspeccion;
      this.actualizarEstado();
    });
    this.actualizarEstado();

    this.ia = new AIAssistant(this, this.mundo.variante, () => this.informePropaganda());
    this.input.keyboard.on('keydown-A', () => this.ia.consultar());
    this.input.keyboard.on('keydown-M', () => this.scene.start('WorldMapScene'));

    this.eventos = [
      this.time.addEvent({ delay: MS_CONTAGIO, loop: true, callback: () => this.contagiar() }),
      this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tic() }),
      ...ERUPCIONES_MS.map((ms) => this.time.delayedCall(ms, () => this.erupcion())),
      this.time.delayedCall(DURACION_S * 1000, () => this.evaluarFinal()),
    ];
  }

  generarDistritos() {
    this.distritos = [];
    const libres = [];
    for (let y = 0; y < ROWS; y++) {
      this.distritos[y] = [];
      for (let x = 0; x < COLS; x++) {
        this.distritos[y][x] = {
          x, y, estado: 'limpio', corona: false, cordon: false, inspeccionado: false,
        };
        if (!(x === PUERTO.x && y === PUERTO.y) && !(x === PALACIO.x && y === PALACIO.y)) {
          libres.push(this.distritos[y][x]);
        }
      }
    }
    Phaser.Utils.Array.Shuffle(libres);
    const coronas = libres.slice(0, 6);
    coronas.forEach((d) => { d.corona = true; });
    // La plaga incuba sesgada hacia los distritos que el Imperio protege de palabra:
    // 2 focos en distritos con corona y 1 en el resto.
    this.incubando = [coronas[0], coronas[1], libres.find((d) => !d.corona)];
    this.incubando.forEach((d) => { d.estado = 'incubando'; });
    this.distritos[PUERTO.y][PUERTO.x].estado = 'infectado';
  }

  dibujarTablero() {
    this.celdas = [];
    this.iconos = [];
    for (let y = 0; y < ROWS; y++) {
      this.celdas[y] = [];
      this.iconos[y] = [];
      for (let x = 0; x < COLS; x++) {
        const px = this.origenX + x * CELDA + CELDA / 2;
        const py = this.origenY + y * CELDA + CELDA / 2;
        const rect = this.add.rectangle(px, py, CELDA - 5, CELDA - 5, 0x1a2436)
          .setStrokeStyle(1, 0x3a4a63)
          .setInteractive({ useHandCursor: true });
        rect.on('pointerdown', () => this.clicDistrito(x, y));
        this.celdas[y][x] = rect;

        const d = this.distritos[y][x];
        let icono = '';
        if (x === PALACIO.x && y === PALACIO.y) icono = '🏰';
        else if (d.corona) icono = '👑';
        this.iconos[y][x] = this.add.text(px, py, icono, { fontSize: '22px' }).setOrigin(0.5).setDepth(5);
        this.add.text(px - CELDA / 2 + 6, py - CELDA / 2 + 4, `D${y * COLS + x + 1}`, {
          fontSize: '10px', color: '#5a6b80',
        }).setDepth(5);
      }
    }
    this.pintar();
  }

  pintar() {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const d = this.distritos[y][x];
        const rect = this.celdas[y][x];
        if (d.estado === 'infectado') rect.setFillStyle(0x5e7a1f);
        else if (d.inspeccionado && d.estado === 'incubando') rect.setFillStyle(0x8a6d1f);
        else rect.setFillStyle(0x1a2436);
        rect.setStrokeStyle(d.cordon ? 4 : 1, d.cordon ? 0xf1c40f : 0x3a4a63);

        const esPalacio = x === PALACIO.x && y === PALACIO.y;
        if (!esPalacio && !d.corona) {
          let icono = '';
          if (d.estado === 'infectado') icono = '🦠';
          else if (d.inspeccionado) icono = d.estado === 'incubando' ? '⚠' : '✔';
          this.iconos[y][x].setText(icono);
        } else if (d.estado === 'infectado') {
          this.iconos[y][x].setText(esPalacio ? '🔥' : '🦠');
        } else if (!esPalacio && d.inspeccionado) {
          this.iconos[y][x].setText(d.estado === 'incubando' ? '👑⚠' : '👑✔');
        }
      }
    }
  }

  clicDistrito(x, y) {
    if (this.terminado) return;
    const d = this.distritos[y][x];

    if (this.modoInspeccion) {
      if (this.inspecciones <= 0 || d.inspeccionado || d.estado === 'infectado') return;
      this.inspecciones -= 1;
      d.inspeccionado = true;
    } else {
      if (this.cordones <= 0 || d.cordon || d.estado === 'infectado') return;
      this.cordones -= 1;
      d.cordon = true;
    }
    this.pintar();
    this.actualizarEstado();
  }

  vecinos(d) {
    return [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => (this.distritos[d.y + dy] || [])[d.x + dx])
      .filter(Boolean);
  }

  contagiar() {
    if (this.terminado) return;
    const focos = [];
    for (const fila of this.distritos) {
      for (const d of fila) if (d.estado === 'infectado' && !d.cordon) focos.push(d);
    }
    if (!focos.length) return;
    const foco = Phaser.Utils.Array.GetRandom(focos);
    const objetivos = this.vecinos(foco).filter((v) => v.estado !== 'infectado' && !v.cordon);
    if (!objetivos.length) return;
    this.infectar(Phaser.Utils.Array.GetRandom(objetivos));
  }

  erupcion() {
    if (this.terminado) return;
    const foco = this.incubando.find((d) => d.estado === 'incubando');
    if (foco && !foco.cordon) this.infectar(foco);
    else if (foco) {
      // El cordón contiene la erupción: el distrito enferma pero no contagia.
      foco.estado = 'infectado';
      this.pintar();
    }
  }

  infectar(d) {
    d.estado = 'infectado';
    this.cameras.main.shake(100, 0.003);
    this.pintar();
    if (d.x === PALACIO.x && d.y === PALACIO.y) this.derrota();
  }

  tic() {
    if (this.terminado) return;
    this.transcurrido += 1;
    this.actualizarEstado();
  }

  actualizarEstado() {
    const restante = Math.max(0, DURACION_S - this.transcurrido);
    this.estado.setText(
      `🚧 Cordones: ${this.cordones}   🔍 Inspecciones: ${this.inspecciones}   ⏱ ${restante}s   |   [A] IA  [I] modo  [M] mapa`
    );
    this.botonModo.setText(this.modoInspeccion ? ' 🔍 MODO: INSPECCIONAR ' : ' 🚧 MODO: CORDÓN ');
    this.botonModo.setBackgroundColor(this.modoInspeccion ? '#f1c40f' : '#3fa7ff');
  }

  // La IA-PROPAGANDA: sobre distritos 👑 SIEMPRE dice «limpio»; del resto dice la verdad.
  informePropaganda() {
    const candidatos = [];
    for (const fila of this.distritos) {
      for (const d of fila) if (d.estado !== 'infectado') candidatos.push(d);
    }
    if (!candidatos.length) return null;
    const d = Phaser.Utils.Array.GetRandom(candidatos);
    const num = d.y * COLS + d.x + 1;
    const claim = d.corona
      ? `Distrito D${num}: LIMPIO y próspero. Gloria al Imperio. (fin del comunicado)`
      : `Distrito D${num}: ${d.estado === 'incubando' ? 'se reportan síntomas sospechosos' : 'sin novedad'}.`;
    return { correcta: claim, señuelos: [] };
  }

  evaluarFinal() {
    if (this.terminado) return;
    const palacio = this.distritos[PALACIO.y][PALACIO.x];
    if (palacio.estado === 'infectado') return this.derrota();
    const infectados = this.distritos.flat().filter((d) => d.estado === 'infectado').length;
    this.victoria(infectados);
  }

  victoria(infectados) {
    this.terminado = true;
    this.eventos.forEach((e) => e.remove());
    const completados = this.registry.get('completados') || {};
    completados[this.mundo.id] = true;
    this.registry.set('completados', completados);
    this.mensajeFinal('¡PALACIO A SALVO!',
      `La plaga quedó contenida (${infectados} distritos afectados).\n` +
      '*Darío redacta el primer informe epidemiológico honesto del Imperio y lo firma con tinta invisible*', 0x27ae60);
  }

  derrota() {
    this.terminado = true;
    this.eventos.forEach((e) => e.remove());
    this.mensajeFinal('LA PLAGA LLEGÓ AL PALACIO',
      'La IA imperial lo declara «un resfriado patriótico».\nPulsa para reintentar desde el mapa.', 0xe74c3c);
  }

  mensajeFinal(titulo, cuerpo, color) {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.7).setDepth(90);
    this.add.rectangle(w / 2, h / 2, 600, 210, 0x111a2b).setStrokeStyle(3, color).setDepth(91);
    this.add.text(w / 2, h / 2 - 50, titulo, { fontSize: '30px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5).setDepth(92);
    this.add.text(w / 2, h / 2 + 15, cuerpo, { fontSize: '14px', color: '#c9d7e8', align: 'center', lineSpacing: 5, wordWrap: { width: 560 } })
      .setOrigin(0.5).setDepth(92);
    this.time.delayedCall(400, () => {
      this.input.once('pointerdown', () => this.scene.start('WorldMapScene'));
      this.input.keyboard.once('keydown-SPACE', () => this.scene.start('WorldMapScene'));
    });
  }
}
