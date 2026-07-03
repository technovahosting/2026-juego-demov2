import Phaser from 'phaser';

// Introducción narrativa. El protagonista, como el ingeniero civil del manhwa,
// tiene gestos excéntricos que desconciertan a la gente del pasado.
const GUION = [
  { quien: 'NARRADOR', texto: 'Darío Vega, ingeniero de sistemas senior, murió depurando en producción un viernes a las 23:47.' },
  { quien: 'DARÍO', texto: '*se ajusta unas gafas que ya no existen, con el codo* …Esto no es mi oficina. Ni mi siglo.' },
  { quien: 'ALDEANO', texto: '¡Forastero! ¿Por qué teclea sobre una piedra y le habla a su muñeca?' },
  { quien: 'DARÍO', texto: '*traza diagramas de flujo en el aire con ambas manos* Costumbre. En mi tierra, la piedra respondía.' },
  { quien: 'NARRADOR', texto: 'Pero algo respondió: en este pasado, cada país desarrolló su propia IA… llevada al extremo.' },
  { quien: 'DARÍO', texto: '*sonrisa torcida, chasquido de dedos en compás de 7/8* Bien. Requisitos: salvar el mundo. Sprint de una vida. Acepto el ticket.' },
];

export class IntroScene extends Phaser.Scene {
  constructor() { super('IntroScene'); }

  create() {
    const { width: w, height: h } = this.scale;
    this.indice = 0;

    this.add.rectangle(w / 2, h - 110, w - 60, 160, 0x111a2b, 0.95)
      .setStrokeStyle(2, 0x3fa7ff);
    this.quien = this.add.text(60, h - 175, '', { fontSize: '16px', color: '#f1c40f', fontStyle: 'bold' });
    this.texto = this.add.text(60, h - 145, '', {
      fontSize: '17px', color: '#e8eef5', wordWrap: { width: w - 120 }, lineSpacing: 5,
    });
    this.add.text(w - 40, h - 45, 'ESPACIO / clic ▸', { fontSize: '13px', color: '#5a6b80' }).setOrigin(1, 0);

    // Silueta simple del protagonista con primitivas (sin assets externos).
    const g = this.add.graphics({ x: w / 2, y: h / 2 - 90 });
    g.fillStyle(0x3fa7ff, 1).fillCircle(0, -40, 26);            // cabeza
    g.fillStyle(0x2c3e50, 1).fillRoundedRect(-30, -12, 60, 90, 12); // torso
    g.lineStyle(4, 0xf1c40f).strokeCircle(0, -44, 12);          // "gafas"
    this.tweens.add({ targets: g, angle: { from: -3, to: 3 }, duration: 900, yoyo: true, repeat: -1 });

    this.mostrar();
    this.input.keyboard.on('keydown-SPACE', () => this.avanzar());
    this.input.on('pointerdown', () => this.avanzar());
  }

  mostrar() {
    const linea = GUION[this.indice];
    this.quien.setText(linea.quien);
    this.texto.setText(linea.texto);
  }

  avanzar() {
    this.indice += 1;
    if (this.indice >= GUION.length) {
      this.scene.start('WorldMapScene');
    } else {
      this.mostrar();
    }
  }
}
