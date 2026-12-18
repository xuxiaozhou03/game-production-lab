import Phaser from 'phaser';
import { BOARD_SIZE, canMove, createNewGame, hasWon, moveBoard, spawnTile, type Board, type Direction } from './game/logic';
import { loadBestScore, loadGame, saveBestScore, saveGame, type SavedGame } from './game/storage';
import './style.css';

const CELL = 93;
const GAP = 8;
const PADDING = 12;
const BOARD_PIXELS = 420;
const TILE_COLORS: Record<number, { background: number; foreground: string }> = {
  2: { background: 0xeee4da, foreground: '#776e65' },
  4: { background: 0xede0c8, foreground: '#776e65' },
  8: { background: 0xf2b179, foreground: '#ffffff' },
  16: { background: 0xf59563, foreground: '#ffffff' },
  32: { background: 0xf67c5f, foreground: '#ffffff' },
  64: { background: 0xf65e3b, foreground: '#ffffff' },
  128: { background: 0xedcf72, foreground: '#ffffff' },
  256: { background: 0xedcc61, foreground: '#ffffff' },
  512: { background: 0xedc850, foreground: '#ffffff' },
  1024: { background: 0xedc53f, foreground: '#ffffff' },
  2048: { background: 0xedc22e, foreground: '#ffffff' },
};

class NumberMergeScene extends Phaser.Scene {
  private board: Board = createNewGame();
  private score = 0;
  private best = 0;
  private won = false;
  private keepPlaying = false;
  private inputLocked = false;
  private pointerStart: { x: number; y: number } | null = null;
  private boardGraphics!: Phaser.GameObjects.Graphics;
  private tileTexts: Phaser.GameObjects.Text[] = [];
  private reducedMotion = false;

  constructor() {
    super('NumberMerge');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#bbada0');
    this.boardGraphics = this.add.graphics();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const saved = loadGame();
    if (saved) {
      this.board = saved.board;
      this.score = saved.score;
      this.won = saved.won;
      this.keepPlaying = saved.keepPlaying;
    } else {
      this.board = createNewGame();
    }
    this.best = loadBestScore();

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const directions: Record<string, Direction> = {
        arrowleft: 'left', a: 'left',
        arrowright: 'right', d: 'right',
        arrowup: 'up', w: 'up',
        arrowdown: 'down', s: 'down',
      };
      const direction = directions[key];
      if (direction) {
        event.preventDefault();
        this.move(direction);
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.pointerStart = { x: pointer.x, y: pointer.y };
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerStart) return;
      const dx = pointer.x - this.pointerStart.x;
      const dy = pointer.y - this.pointerStart.y;
      this.pointerStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      this.move(Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left')
        : (dy > 0 ? 'down' : 'up'));
    });

    document.getElementById('restart-button')?.addEventListener('click', this.restart);
    document.getElementById('continue-button')?.addEventListener('click', this.continueGame);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      document.getElementById('restart-button')?.removeEventListener('click', this.restart);
      document.getElementById('continue-button')?.removeEventListener('click', this.continueGame);
    });

    this.renderBoard();
    this.updateHud();
  }

  private restart = (): void => {
    this.board = createNewGame();
    this.score = 0;
    this.won = false;
    this.keepPlaying = false;
    this.inputLocked = false;
    this.persist();
    this.renderBoard();
    this.updateHud();
  };

  private continueGame = (): void => {
    this.keepPlaying = true;
    this.persist();
    this.updateHud();
  };

  private move(direction: Direction): void {
    if (this.inputLocked || (!this.keepPlaying && this.won) || !canMove(this.board)) return;
    const result = moveBoard(this.board, direction);
    if (!result.moved) return;

    this.board = spawnTile(result.board);
    this.score += result.scoreGain;
    this.best = Math.max(this.best, this.score);
    this.won = this.won || hasWon(this.board);
    this.persist();

    this.inputLocked = true;
    this.renderBoard();
    this.updateHud();

    const delay = this.reducedMotion ? 0 : 90;
    window.setTimeout(() => { this.inputLocked = false; }, delay);
  }

  private persist(): void {
    const state: SavedGame = {
      board: this.board,
      score: this.score,
      won: this.won,
      keepPlaying: this.keepPlaying,
    };
    saveGame(state);
    saveBestScore(this.best);
  }

  private updateHud(): void {
    const score = document.getElementById('score');
    const best = document.getElementById('best-score');
    const message = document.getElementById('game-message');
    const continueButton = document.getElementById('continue-button');
    const accessible = document.getElementById('accessible-board');

    if (score) score.textContent = String(this.score);
    if (best) best.textContent = String(this.best);
    if (continueButton) continueButton.toggleAttribute('hidden', !this.won || this.keepPlaying);

    if (message) {
      message.textContent = this.won && !this.keepPlaying
        ? '恭喜达到 2048！你可以继续挑战，也可以重新开始。'
        : !canMove(this.board)
          ? '棋盘已满，没有可移动的方块。重新开始再挑战一次！'
          : '使用方向键或 WASD；手机上滑动棋盘。';
    }

    if (accessible) {
      accessible.textContent = this.board.map((row) => row.join(', ')).join('; ');
    }
  }

  private renderBoard(): void {
    this.boardGraphics.clear();
    this.boardGraphics.fillStyle(0xbbada0, 1);
    this.boardGraphics.fillRoundedRect(0, 0, BOARD_PIXELS, BOARD_PIXELS, 8);
    this.tileTexts.forEach((text) => text.destroy());
    this.tileTexts = [];

    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        const x = PADDING + col * (CELL + GAP);
        const y = PADDING + row * (CELL + GAP);
        const value = this.board[row][col];
        const color = value === 0
          ? 0xcdc1b4
          : (TILE_COLORS[value]?.background ?? 0x3c3a32);

        this.boardGraphics.fillStyle(color, 1);
        this.boardGraphics.fillRoundedRect(x, y, CELL, CELL, 6);

        if (value !== 0) {
          const foreground = TILE_COLORS[value]?.foreground ?? '#ffffff';
          const fontSize = value >= 1024 ? '27px' : value >= 128 ? '31px' : '36px';
          const tileText = this.add.text(x + CELL / 2, y + CELL / 2, String(value), {
            fontFamily: 'Arial, sans-serif',
            fontSize,
            fontStyle: 'bold',
            color: foreground,
          }).setOrigin(0.5);
          this.tileTexts.push(tileText);
        }
      }
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game-board',
  width: BOARD_PIXELS,
  height: BOARD_PIXELS,
  backgroundColor: '#bbada0',
  scene: [NumberMergeScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: BOARD_PIXELS,
    height: BOARD_PIXELS,
  },
  render: { antialias: true, pixelArt: false },
});
