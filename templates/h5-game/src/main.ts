/// <reference types="vite/client" />
import Phaser from 'phaser';
import { advanceProgress } from './core/progress';
import './style.css';

type GamePhase = 'menu' | 'playing' | 'result';
type DebugState = { phase: GamePhase; score: number; target: { x: number; y: number } | null };
declare global {
  interface Window {
    __starterDebug?: {
      getState: () => DebugState;
      getTarget: () => { x: number; y: number } | null;
    };
  }
}

const WIDTH = 390;
const HEIGHT = 844;
const TARGET_SCORE = 10;

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create(): void {
    const { width, height } = this.scale;
    this.add.text(width / 2, height * 0.29, 'YOUR GAME', {
      fontFamily: 'system-ui, sans-serif', fontSize: '38px', fontStyle: 'bold', color: '#f7f8ff',
    }).setOrigin(0.5);
    this.add.text(width / 2, height * 0.38, 'A playable Phaser starter', {
      fontSize: '16px', color: '#aebbd4',
    }).setOrigin(0.5);
    const button = this.add.rectangle(width / 2, height * 0.59, 220, 66, 0x6ee7b7, 1)
      .setStrokeStyle(2, 0xc5ffe9).setInteractive({ useHandCursor: true });
    const label = this.add.text(width / 2, height * 0.59, 'PLAY', {
      fontSize: '23px', fontStyle: 'bold', color: '#10251f',
    }).setOrigin(0.5);
    button.on('pointerdown', () => this.scene.start('Game'));
    label.setInteractive().on('pointerdown', () => this.scene.start('Game'));
    this.add.text(width / 2, height * 0.83, 'Tap the glowing target 10 times', {
      fontSize: '14px', color: '#8291ad',
    }).setOrigin(0.5);
  }
}

class GameScene extends Phaser.Scene {
  private score = 0;
  private target: Phaser.GameObjects.Arc | null = null;
  private scoreLabel!: Phaser.GameObjects.Text;
  private phase: GamePhase = 'playing';

  constructor() { super('Game'); }

  create(): void {
    const { width, height } = this.scale;
    this.score = 0;
    this.phase = 'playing';
    this.add.text(width / 2, 86, 'TAP THE TARGET', {
      fontSize: '15px', fontStyle: 'bold', color: '#aebbd4',
    }).setOrigin(0.5);
    this.scoreLabel = this.add.text(width / 2, 130, '0 / 10', {
      fontSize: '34px', fontStyle: 'bold', color: '#f7f8ff',
    }).setOrigin(0.5);
    this.spawnTarget();
    this.publishDebug();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (import.meta.env.DEV) delete window.__starterDebug;
    });
  }

  private spawnTarget(): void {
    this.target?.destroy();
    const { width, height } = this.scale;
    const x = Phaser.Math.Between(76, width - 76);
    const y = Phaser.Math.Between(height * 0.34, height * 0.72);
    this.target = this.add.circle(x, y, 34, 0x6ee7b7)
      .setStrokeStyle(5, 0xc5ffe9)
      .setInteractive({ useHandCursor: true });
    this.target.on('pointerdown', () => this.hitTarget());
    this.publishDebug();
  }

  private hitTarget(): void {
    if (this.phase !== 'playing') return;
    this.score = advanceProgress(this.score, TARGET_SCORE);
    this.scoreLabel.setText(`${this.score} / ${TARGET_SCORE}`);
    if (this.score >= TARGET_SCORE) {
      this.phase = 'result';
      this.publishDebug();
      this.scene.start('Result', { score: this.score });
      return;
    }
    this.spawnTarget();
  }

  private publishDebug(): void {
    if (!import.meta.env.DEV) return;
    window.__starterDebug = {
      getState: () => ({
        phase: this.phase,
        score: this.score,
        target: this.target ? { x: this.target.x, y: this.target.y } : null,
      }),
      getTarget: () => this.target ? { x: this.target.x, y: this.target.y } : null,
    };
  }
}

class ResultScene extends Phaser.Scene {
  constructor() { super('Result'); }

  create(data: { score: number }): void {
    const { width, height } = this.scale;
    this.add.text(width / 2, height * 0.35, 'NICE RUN!', {
      fontSize: '38px', fontStyle: 'bold', color: '#6ee7b7',
    }).setOrigin(0.5);
    this.add.text(width / 2, height * 0.44, `Targets hit: ${data.score}`, {
      fontSize: '20px', color: '#f7f8ff',
    }).setOrigin(0.5);
    const button = this.add.rectangle(width / 2, height * 0.59, 220, 66, 0x6ee7b7)
      .setStrokeStyle(2, 0xc5ffe9).setInteractive({ useHandCursor: true });
    this.add.text(width / 2, height * 0.59, 'PLAY AGAIN', {
      fontSize: '20px', fontStyle: 'bold', color: '#10251f',
    }).setOrigin(0.5);
    button.on('pointerdown', () => this.scene.start('Game'));
    if (import.meta.env.DEV) {
      window.__starterDebug = {
        getState: () => ({ phase: 'result', score: data.score, target: null }),
        getTarget: () => null,
      };
    }
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#101522',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: WIDTH,
    height: HEIGHT,
  },
  render: { antialias: true, pixelArt: false, roundPixels: false },
  scene: [MenuScene, GameScene, ResultScene],
});
