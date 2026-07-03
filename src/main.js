import Phaser from 'phaser';
import { MenuScene } from './scenes/MenuScene.js';
import { IntroScene } from './scenes/IntroScene.js';
import { WorldMapScene } from './scenes/WorldMapScene.js';
import { CrisisScene } from './scenes/CrisisScene.js';
import { PuzzleScene } from './scenes/PuzzleScene.js';

new Phaser.Game({
  type: Phaser.AUTO,
  width: 1100,
  height: 680,
  backgroundColor: '#0d1117',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [MenuScene, IntroScene, WorldMapScene, CrisisScene, PuzzleScene],
});
