import Phaser from 'phaser';
import { VARIANTES_IA } from '../data/worlds.js';

// Panel de IA reutilizable. Cada escena le pasa un proveedor de pistas:
// () => ({ correcta: string, señuelos: string[] })
// La variante decide cuántas consultas hay y si la respuesta llega envuelta en ruido.
export class AIAssistant {
  constructor(scene, varianteId, hintProvider) {
    this.scene = scene;
    this.variante = VARIANTES_IA[varianteId];
    this.hintProvider = hintProvider;
    this.restantes = this.variante.consultas;

    const w = scene.scale.width;
    this.panel = scene.add.rectangle(w - 10, 10, 300, 150, 0x111a2b, 0.92)
      .setOrigin(1, 0).setStrokeStyle(2, 0x3fa7ff).setDepth(50);
    this.titulo = scene.add.text(w - 300, 18, `🤖 ${this.variante.nombre}`, {
      fontSize: '15px', color: '#3fa7ff', fontStyle: 'bold',
    }).setDepth(51);
    this.cuerpo = scene.add.text(w - 300, 42, this.textoEstado(), {
      fontSize: '12px', color: '#c9d7e8', wordWrap: { width: 280 }, lineSpacing: 3,
    }).setDepth(51);
  }

  textoEstado() {
    const usos = this.restantes === Infinity ? '∞' : this.restantes;
    return `Consultas restantes: ${usos}\nPulsa [A] para consultar a la IA.`;
  }

  consultar() {
    if (this.restantes <= 0) {
      this.cuerpo.setText('«…» La IA guarda silencio.\nAgotaste tu ración estatal.');
      return;
    }
    if (this.restantes !== Infinity) this.restantes -= 1;

    const pista = this.hintProvider();
    if (!pista) {
      this.cuerpo.setText('«No hay nada que analizar aquí.»');
      return;
    }

    if (this.variante.ruido) {
      // ORÁCULO-TOTAL: entierra la respuesta correcta entre señuelos, en orden aleatorio.
      const lineas = Phaser.Utils.Array.Shuffle([pista.correcta, ...pista.señuelos]);
      this.cuerpo.setText(
        '«¡RESPUESTA MULTIDIMENSIONAL!»\n' +
        lineas.map((l) => `• ${l}`).join('\n') +
        '\n(solo UNA línea es cierta)'
      );
    } else {
      this.cuerpo.setText(`«${pista.correcta}»\n\n${this.textoEstado()}`);
    }
  }
}
