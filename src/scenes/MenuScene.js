import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    const { width: w, height: h } = this.scale;

    this.add.text(w / 2, h * 0.28, 'EL MEJOR INGENIERO\nDE SISTEMAS', {
      fontSize: '52px', color: '#3fa7ff', fontStyle: 'bold', align: 'center', lineSpacing: 8,
    }).setOrigin(0.5);

    this.add.text(w / 2, h * 0.48,
      'Un ingeniero de sistemas despierta en el pasado.\n' +
      'La IA existe en cada país… pero en versiones extremas.\n' +
      'Desde salvar al mundo hasta resolver un simple puzle.', {
      fontSize: '18px', color: '#c9d7e8', align: 'center', lineSpacing: 6,
    }).setOrigin(0.5);

    const start = this.add.text(w / 2, h * 0.7, '▶ Pulsa ESPACIO o haz clic para compilar tu destino', {
      fontSize: '20px', color: '#f1c40f',
    }).setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    this.add.text(w / 2, h * 0.92, 'Demo v0.1 — inspirado en el manhwa del ingeniero que reencarnó en el pasado', {
      fontSize: '12px', color: '#5a6b80',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('IntroScene'));
    this.input.once('pointerdown', () => this.scene.start('IntroScene'));
  }
}
