import Phaser from 'phaser';
import { WORLDS, VARIANTES_IA } from '../data/worlds.js';

export class WorldMapScene extends Phaser.Scene {
  constructor() { super('WorldMapScene'); }

  create() {
    const { width: w, height: h } = this.scale;
    const completados = this.registry.get('completados') || {};

    this.add.text(w / 2, 50, 'MAPA DE MUNDOS CATASTRÓFICOS', {
      fontSize: '32px', color: '#3fa7ff', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add.text(w / 2, 88, 'Cada país adoptó la IA a su manera extrema. Elige dónde intervenir.', {
      fontSize: '15px', color: '#c9d7e8',
    }).setOrigin(0.5);

    const detalle = this.add.text(w / 2, h - 70, 'Pasa el cursor sobre un mundo…', {
      fontSize: '15px', color: '#c9d7e8', align: 'center', wordWrap: { width: w - 120 }, lineSpacing: 4,
    }).setOrigin(0.5);

    WORLDS.forEach((mundo, i) => {
      const x = w * (0.2 + 0.2 * i);
      const y = h * 0.45;
      const variante = VARIANTES_IA[mundo.variante];

      const nodo = this.add.circle(x, y, 52, mundo.color, mundo.desbloqueado ? 1 : 0.25)
        .setStrokeStyle(4, completados[mundo.id] ? 0xf1c40f : 0xffffff, 0.8);
      this.add.text(x, y, mundo.desbloqueado ? (completados[mundo.id] ? '★' : '⚙') : '🔒', {
        fontSize: '34px',
      }).setOrigin(0.5);
      this.add.text(x, y + 78, mundo.nombre, {
        fontSize: '14px', color: '#e8eef5', align: 'center', wordWrap: { width: 170 },
      }).setOrigin(0.5, 0);
      this.add.text(x, y + 115, `IA: ${variante.nombre}`, {
        fontSize: '12px', color: '#f1c40f',
      }).setOrigin(0.5, 0);

      nodo.setInteractive({ useHandCursor: mundo.desbloqueado });
      nodo.on('pointerover', () => {
        detalle.setText(`${mundo.desc}\n\n[${variante.pais}] ${variante.regla}`);
        nodo.setScale(1.1);
      });
      nodo.on('pointerout', () => nodo.setScale(1));
      nodo.on('pointerdown', () => {
        if (mundo.desbloqueado && mundo.escena) this.scene.start(mundo.escena, { mundo });
      });
    });
  }
}
