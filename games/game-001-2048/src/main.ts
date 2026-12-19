import Phaser from 'phaser';
import { BOARD_SIZE, attemptMove, createEmptyBoard, createNewGame, type Direction, type GameState } from './game/logic';
import { loadBestScore, saveBestScore } from './game/storage';
import './style.css';

const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);

const COLORS: Record<number, { fill: number; text: string }> = {
  2: { fill: 0xeee4da, text: '#51483f' }, 4: { fill: 0xede0c8, text: '#51483f' },
  8: { fill: 0xf2b179, text: '#ffffff' }, 16: { fill: 0xf59563, text: '#ffffff' },
  32: { fill: 0xf67c5f, text: '#ffffff' }, 64: { fill: 0xf65e3b, text: '#ffffff' },
  128: { fill: 0xedcf72, text: '#ffffff' }, 256: { fill: 0xedcc61, text: '#ffffff' },
  512: { fill: 0xedc850, text: '#ffffff' }, 1024: { fill: 0xedc53f, text: '#ffffff' },
  2048: { fill: 0xedc22e, text: '#ffffff' },
};
interface BoardMetrics { x: number; y: number; size: number; cell: number; gap: number }
function configureSceneCamera(scene: Phaser.Scene): void {
  // Keep the camera in backing-buffer coordinates at zoom 1. Scale the
  // logical-CSS-pixel scene contents as one world layer below.
  scene.cameras.main.setViewport(0, 0, scene.scale.width, scene.scale.height);
  scene.cameras.main.setZoom(1);
}
function scaleSceneContents(scene: Phaser.Scene): void {
  const sceneObjects = scene.children.getChildren().slice();
  if (sceneObjects.length > 0) scene.add.container(0, 0, sceneObjects).setScale(pixelRatio);
}

const gameRoot = document.getElementById('game-root');
if (!gameRoot) throw new Error('Missing #game-root game container.');
function getGameSize(): { width: number; height: number } {
  const bounds = gameRoot!.getBoundingClientRect();
  const width = bounds.width || gameRoot!.clientWidth || document.documentElement.clientWidth;
  const height = bounds.height || gameRoot!.clientHeight || document.documentElement.clientHeight
    || window.visualViewport?.height || 1;
  return {
    width: Math.max(1, Math.round(width * pixelRatio)),
    height: Math.max(1, Math.round(height * pixelRatio)),
  };
}
declare global {
  interface Window {
    __gameDebug?: {
      getSnapshot: () => { values: number[][]; score: number; phase: string; lastInput: string; moves: number; statusText: string };
      getBoardRect: () => BoardMetrics;
    };
  }
}
class NumberMergeScene extends Phaser.Scene {
  private state: GameState = createNewGame();
  private bestScore = 0;
  private metrics: BoardMetrics = { x: 0, y: 0, size: 0, cell: 0, gap: 0 };
  private pointerStart: { x: number; y: number; id: number } | null = null;
  private randomSource: () => number = Math.random;
  private lastInput = 'none';
  private moves = 0;
  private statusText = '向任意方向滑动，合并相同数字。';
  private reducedMotion = false;
  private mergedTileIds = new Set<string>();
  private audioContext: AudioContext | null = null;
  private audioUnlocking = false;
  private pendingTones: Array<{ frequency: number; duration: number; wave: OscillatorType; volume: number; delay: number }> = [];
  private audioScheduledCount = 0;
  private audioError = '';
  private vibrationCount = 0;
  private soundEnabled = true;
  private lastSound = 'none';
  constructor() { super('Gameplay'); }

  create(): void {
    configureSceneCamera(this);
    this.bestScore = loadBestScore();
    this.state = createNewGame(Math.random, this.bestScore);
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Unlock Web Audio from the native trusted gesture before Phaser handles it.
    // Mobile browsers may suspend AudioContext until this exact user interaction.
    gameRoot!.addEventListener('pointerdown', this.unlockAudio, { capture: true, passive: true });
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.input.on('pointerupoutside', this.cancelPointer, this);
    this.input.keyboard?.on('keydown', this.onKeyDown, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.renderGame, this);
    if (import.meta.env.DEV) this.applyDevelopmentFixture();
    this.renderGame();
    this.installDebugBridge();
  }
  private ensureAudioContext(): AudioContext | null {
    try {
      const AudioCtor = window.AudioContext;
      if (!AudioCtor) {
        this.audioError = 'AudioContext unavailable';
        return null;
      }
      this.audioContext ??= new AudioCtor();
      return this.audioContext;
    } catch (error) {
      this.audioError = error instanceof Error ? error.message : 'AudioContext initialization failed';
      return null;
    }
  }
  private unlockAudio = (): void => {
    const context = this.ensureAudioContext();
    if (!context || context.state === 'running' || this.audioUnlocking) return;
    this.audioUnlocking = true;
    // resume() is invoked synchronously inside the trusted pointerdown gesture.
    void context.resume().then(() => {
      this.audioUnlocking = false;
      if (context.state !== 'running') return;
      this.audioError = '';
      const queued = this.pendingTones.splice(0);
      queued.forEach((tone) => this.scheduleTone(context, tone.frequency, tone.duration, tone.wave, tone.volume, tone.delay));
      this.publishGameState();
    }).catch((error: unknown) => {
      this.audioUnlocking = false;
      this.audioError = error instanceof Error ? error.message : 'Audio resume rejected';
      this.publishGameState();
    });
  };
  private scheduleTone(
    context: AudioContext, frequency: number, duration: number, wave: OscillatorType,
    volume: number, delay: number,
  ): void {
    try {
      const startAt = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + duration + 0.025);
      this.audioScheduledCount += 1;
      this.publishGameState();
    } catch (error) {
      this.audioError = error instanceof Error ? error.message : 'Audio playback scheduling failed';
      this.publishGameState();
    }
  }
  private playTone(
    frequency: number, duration = 0.07, wave: OscillatorType = 'sine', volume = 0.075,
    delay = 0,
  ): void {
    if (!this.soundEnabled) return;
    const context = this.ensureAudioContext();
    if (!context) return;
    if (context.state !== 'running') {
      this.pendingTones.push({ frequency, duration, wave, volume, delay });
      this.unlockAudio();
      return;
    }
    this.scheduleTone(context, frequency, duration, wave, volume, delay);
  }
  private vibrate(pattern: number | number[]): void {
    try {
      if (typeof navigator.vibrate === 'function' && navigator.vibrate(pattern)) {
        this.vibrationCount += 1;
        this.publishGameState();
      }
    } catch { /* Haptics are optional and browser-dependent. */ }
  }
  private playMoveSound(): void {
    this.lastSound = 'move';
    this.playTone(390, 0.045, 'triangle', 0.035);
  }
  private playMergeSound(value: number): void {
    this.lastSound = 'merge';
    const base = value >= 512 ? 660 : value >= 128 ? 587 : 523;
    this.playTone(base, 0.12, 'triangle', 0.09);
    this.playTone(base * 1.25, 0.16, 'sine', 0.065, 0.055);
    this.playTone(base * 1.5, 0.2, 'sine', 0.05, 0.11);
  }
  private playEndSound(won: boolean): void {
    this.lastSound = won ? 'win' : 'gameover';
    if (won) {
      [523, 659, 784, 1047].forEach((frequency, index) =>
        this.playTone(frequency, 0.24, 'triangle', 0.075, index * 0.095));
    } else {
      [330, 262, 196].forEach((frequency, index) =>
        this.playTone(frequency, 0.2, 'sine', 0.06, index * 0.11));
    }
  }
  private toggleSound = (): void => {
    this.soundEnabled = !this.soundEnabled;
    this.lastSound = this.soundEnabled ? 'enabled' : 'muted';
    if (this.soundEnabled) this.playTone(660, 0.08, 'triangle', 0.06);
    this.renderGame();
  };
  private renderSoundButton(): void {
    // The button is rendered as part of the game HUD and has a generous touch target.
    const button = this.add.container(this.scale.width / pixelRatio - 58, 14);
    const plate = this.add.circle(24, 24, 22, 0x303846, 1).setStrokeStyle(1.5, 0x86744d, 1);
    const label = this.add.text(24, 24, this.soundEnabled ? '♫' : '×', {
      fontFamily: 'Arial, sans-serif', fontSize: '23px', fontStyle: 'bold',
      color: this.soundEnabled ? '#f5d77c' : '#aaa39a',
    }).setOrigin(0.5);
    button.add([plate, label]).setSize(48, 48);
    // Hit testing is handled in the scene pointer handler so the full HUD plate
    // remains tappable across DPR and Phaser scale modes.
  }
  private pointInsideBoard(x: number, y: number): boolean {
    const m = this.metrics;
    return x >= m.x && x <= m.x + m.size && y >= m.y && y <= m.y + m.size;
  }
  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    const x = pointer.x / pixelRatio;
    const y = pointer.y / pixelRatio;
    const logicalWidth = this.scale.width / pixelRatio;
    if (x >= logicalWidth - 58 && x <= logicalWidth - 10 && y >= 14 && y <= 62) {
      this.toggleSound();
      return;
    }
    if (this.state.phase !== 'playing' || !this.pointInsideBoard(x, y)) return;
    this.pointerStart = { x, y, id: pointer.id };
    this.lastInput = 'swipe-start';
  }
  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    const start = this.pointerStart;
    if (!start || start.id !== pointer.id) return;
    this.pointerStart = null;
    const dx = pointer.x / pixelRatio - start.x;
    const dy = pointer.y / pixelRatio - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < Math.max(18, this.metrics.size * 0.045)) {
      this.lastInput = 'tap';
      return;
    }
    const direction: Direction = Math.abs(dx) > Math.abs(dy)
      ? (dx < 0 ? 'left' : 'right')
      : (dy < 0 ? 'up' : 'down');
    this.lastInput = 'swipe-' + direction;
    this.move(direction);
  }
  private cancelPointer(): void { this.pointerStart = null; }
  private onKeyDown(event: KeyboardEvent): void {
    const directions: Record<string, Direction> = {
      ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    };
    const direction = directions[event.key];
    if (direction) {
      event.preventDefault();
      this.lastInput = 'key-' + direction;
      this.move(direction);
    } else if (event.key === 'Enter' && this.state.phase !== 'playing') {
      this.restart();
    }
  }
  private move(direction: Direction): void {
    if (this.state.phase !== 'playing') return;
    const result = attemptMove(this.state, direction, this.randomSource);
    if (!result.accepted) {
      this.statusText = '这个方向无法移动。';
      this.lastSound = 'invalid';
      this.playTone(180, 0.075, 'sawtooth', 0.035);
      this.renderGame();
      return;
    }
    const previousBoard = this.state.board;
    this.mergedTileIds = new Set<string>();
    for (const row of result.state.board) {
      for (const tile of row) {
        if (!tile) continue;
        const previous = previousBoard.flat().find((candidate) => candidate?.id === tile.id);
        if (previous && tile.value > previous.value) this.mergedTileIds.add(tile.id);
      }
    }
    this.state = result.state;
    this.moves += 1;
    this.bestScore = Math.max(this.bestScore, this.state.score);
    this.state.bestScore = this.bestScore;
    saveBestScore(this.bestScore);
    this.statusText = result.merged ? '合并！继续挑战 2048。' : '移动成功。';
    if (result.merged) {
      const mergedValue = result.state.board.flat().find((tile) => tile && this.mergedTileIds.has(tile.id))?.value ?? 4;
      this.playMergeSound(mergedValue);
      this.vibrate(mergedValue >= 512 ? [28, 32, 42] : mergedValue >= 128 ? [22, 28, 30] : [16, 24, 18]);
    }
    else {
      this.playMoveSound();
      this.vibrate(8);
    }
    if (this.state.phase !== 'playing') this.playEndSound(this.state.phase === 'won');
    this.renderGame(true, result.merged);
  }
  private restart = (): void => {
    this.state = createNewGame(Math.random, this.bestScore);
    this.moves = 0;
    this.statusText = '新的一局开始了，向四个方向滑动。';
    this.lastSound = 'restart';
    this.playTone(440, 0.075, 'triangle', 0.065);
    this.playTone(587, 0.09, 'triangle', 0.055, 0.07);
    this.renderGame();
  };
  private renderGame(animate = false, merged = false): void {
    const width = this.scale.width / pixelRatio;
    const height = this.scale.height / pixelRatio;
    const safeWidth = Math.max(240, width - 28);
    const size = Math.min(safeWidth, Math.max(210, height - 360), 520);
    const gap = Math.max(6, Math.round(size * 0.022));
    const cell = (size - gap * 5) / BOARD_SIZE;
    const boardY = Math.max(144, Math.min(height - size - 144, height * 0.31));
    const boardX = (width - size) / 2;
    this.metrics = { x: boardX, y: boardY, size, cell, gap };
    this.children.removeAll(true);
    this.add.rectangle(0, 0, width, height, 0x171b24).setOrigin(0);
    this.add.circle(width * 0.12, height * 0.15, Math.min(width, height) * 0.26, 0x29313d, 0.28);
    this.add.text(width / 2, 38, '2048', {
      fontFamily: 'Arial, sans-serif', fontSize: '38px', fontStyle: 'bold', color: '#f5ead8',
    }).setOrigin(0.5);
    this.add.text(width / 2, 76, '经典数字合成', {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#b8b2a8',
    }).setOrigin(0.5);
    this.renderSoundButton();
    this.drawScoreCard(width / 2 - 76, 120, '得分', this.state.score);
    this.drawScoreCard(width / 2 + 76, 120, '最高分', this.bestScore);
    const board = this.add.graphics();
    board.fillStyle(0xb9ada0, 1);
    board.fillRoundedRect(boardX, boardY, size, size, 9);
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        const x = boardX + gap + col * (cell + gap);
        const y = boardY + gap + row * (cell + gap);
        board.fillStyle(0xcfc4b8, 1);
        board.fillRoundedRect(x, y, cell, cell, 6);
        const tile = this.state.board[row][col];
        if (tile) this.drawTile(tile.value, row, col, animate && tile.id === 'tile-' + (this.state.nextTileId - 1), this.mergedTileIds.has(tile.id));
      }
    }
    this.add.text(width / 2, boardY + size + 24, this.statusText, {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#e0d8cc',
      align: 'center', wordWrap: { width: width - 32 },
    }).setOrigin(0.5);
    this.add.text(width / 2, boardY + size + 50, '滑动屏幕或使用键盘 ← ↑ → ↓', {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#aaa39a',
    }).setOrigin(0.5);
    if (this.state.phase !== 'playing') this.drawEndOverlay(width, height);
    else this.addButton('重新开始', width / 2, height - 42, 148, this.restart);
    if (import.meta.env.DEV) this.installDebugBridge();
    this.publishGameState();
    if (merged && !this.reducedMotion) {
      const pulse = this.add.circle(width / 2, boardY + size / 2, size * 0.15, 0xffffff, 0)
        .setStrokeStyle(4, 0xffe28a, 0.8).setDepth(20);
      this.tweens.add({ targets: pulse, scale: 2.4, alpha: 0, duration: 260, onComplete: () => pulse.destroy() });
    }
    this.mergedTileIds.clear();
    scaleSceneContents(this);
  }
  private publishGameState(): void {
    const root = document.getElementById('game-root');
    if (!root) return;
    root.dataset.gameReady = 'true';
    root.dataset.gameScreen = this.state.phase;
    root.dataset.gameMoves = String(this.moves);
    root.dataset.gameScore = String(this.state.score);
    root.dataset.gameSoundEnabled = String(this.soundEnabled);
    root.dataset.gameLastSound = this.lastSound;
    root.dataset.gameAudioState = this.audioContext?.state ?? 'not-created';
    root.dataset.gameAudioScheduled = String(this.audioScheduledCount);
    root.dataset.gameAudioError = this.audioError;
    root.dataset.gameVibrationCount = String(this.vibrationCount);
    root.dataset.gameLastInput = this.lastInput;
    root.dataset.gameBoard = JSON.stringify(this.state.board.map((row) => row.map((tile) => tile?.value ?? 0)));
    root.dataset.gameBoardRect = JSON.stringify({
      x: this.metrics.x, y: this.metrics.y, size: this.metrics.size,
      viewportWidth: this.scale.width / pixelRatio,
      viewportHeight: this.scale.height / pixelRatio,
    });
    root.dataset.gameRenderMetrics = JSON.stringify({
      scaleWidth: this.scale.width, scaleHeight: this.scale.height,
      gameWidth: this.scale.gameSize.width, gameHeight: this.scale.gameSize.height,
      baseWidth: this.scale.baseSize.width, baseHeight: this.scale.baseSize.height,
      displayWidth: this.scale.displaySize.width, displayHeight: this.scale.displaySize.height,
      cameraWidth: this.cameras.main.width, cameraHeight: this.cameras.main.height,
      cameraZoom: this.cameras.main.zoomX,
      pixelRatio,
    });
  }
  private drawScoreCard(x: number, y: number, label: string, value: number): void {
    const card = this.add.container(x, y);
    card.add([
      this.add.rectangle(0, 3, 142, 66, 0x090c12, 0.42).setOrigin(0.5),
      this.add.rectangle(0, 0, 142, 64, 0x292f39, 1).setStrokeStyle(2, 0x6e6043, 1),
      this.add.rectangle(0, -29, 132, 3, 0xe9bd4c, 0.95),
      this.add.text(0, -13, label === '得分' ? 'SCORE' : 'BEST', {
        fontFamily: 'Arial, sans-serif', fontSize: '10px', fontStyle: 'bold',
        color: '#d7b96c', letterSpacing: 2,
      }).setOrigin(0.5),
      this.add.text(0, 13, String(value), {
        fontFamily: 'Arial, sans-serif', fontSize: '23px', fontStyle: 'bold', color: '#fff4d5',
      }).setOrigin(0.5),
    ]);
  }
  private drawTile(value: number, row: number, col: number, animate: boolean, merged = false): void {
    const { x, y, cell, gap } = this.metrics;
    const left = x + gap + col * (cell + gap);
    const top = y + gap + row * (cell + gap);
    const color = COLORS[value] ?? { fill: 0x3c3a32, text: '#ffffff' };
    const fontSize = Math.max(17, Math.min(42, cell * (value >= 1024 ? 0.27 : value >= 128 ? 0.31 : 0.36)));
    const tile = this.add.container(left, top);
    const bg = this.add.rectangle(cell / 2, cell / 2, cell, cell, color.fill, 1).setStrokeStyle(1, 0xffffff, 0.12);
    const label = this.add.text(cell / 2, cell / 2, String(value), {
      fontFamily: 'Arial, sans-serif', fontSize: fontSize + 'px', fontStyle: 'bold', color: color.text,
    }).setOrigin(0.5);
    tile.add([bg, label]);
    if ((animate || merged) && !this.reducedMotion) {
      tile.setScale(merged ? 0.58 : 0.72);
      this.tweens.add({
        targets: tile, scale: 1, duration: merged ? 260 : 170, ease: 'Back.Out',
      });
      if (merged) {
        const halo = this.add.circle(left + cell / 2, top + cell / 2, cell * 0.46, 0xffe28a, 0.24)
          .setStrokeStyle(3, 0xffefb0, 0.95).setDepth(8);
        this.tweens.add({
          targets: halo, scale: 1.65, alpha: 0, duration: 300, ease: 'Cubic.Out',
          onComplete: () => halo.destroy(),
        });
        this.tweens.add({ targets: bg, alpha: 0.55, duration: 75, yoyo: true, repeat: 1 });
      }
    }
  }
  private addButton(label: string, x: number, y: number, width: number, onClick: () => void): void {
    const button = this.add.container(x - width / 2, y - 24);
    const shadow = this.add.rectangle(width / 2, 28, width, 48, 0x090b10, 0.65);
    const bg = this.add.rectangle(width / 2, 23, width, 48, 0xd5a72e, 1)
      .setStrokeStyle(2, 0xffe28a, 1);
    const shine = this.add.rectangle(width / 2, 5, width - 12, 3, 0xfff0b5, 0.8);
    const text = this.add.text(width / 2, 23, label, {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#352b1d',
      stroke: '#fff0bd', strokeThickness: 0.25,
    }).setOrigin(0.5);
    button.add([shadow, bg, shine, text]).setSize(width, 48);
    // Explicit local hit area covers the complete visible button, not just its label.
    button.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, 48), Phaser.Geom.Rectangle.Contains);
    button.on('pointerdown', () => {
      button.setScale(0.97);
      this.tweens.add({ targets: button, scale: 1, duration: 110, ease: 'Back.Out' });
      onClick();
    });
    button.on('pointerout', () => button.setScale(1));
  }
  private drawEndOverlay(width: number, height: number): void {
    this.add.rectangle(width / 2, height / 2, width, height, 0x090b0f, 0.78).setDepth(50);
    const won = this.state.phase === 'won';
    this.add.text(width / 2, height / 2 - 34, won ? '2048 达成！' : '没有可移动的方向', {
      fontFamily: 'Arial, sans-serif', fontSize: '27px', fontStyle: 'bold', color: '#f5d77c',
    }).setOrigin(0.5).setDepth(51);
    this.add.text(width / 2, height / 2 + 12, won ? '最终得分：' + this.state.score : '棋盘已满，无法继续移动。', {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(51);
    this.addButton('再玩一局', width / 2, height / 2 + 86, 150, this.restart);
  }
  private installDebugBridge(): void {
    if (!import.meta.env.DEV) return;
    window.__gameDebug = {
      getSnapshot: () => ({
        values: this.state.board.map((row) => row.map((tile) => tile?.value ?? 0)),
        score: this.state.score, phase: this.state.phase, lastInput: this.lastInput, moves: this.moves,
        statusText: this.statusText,
      }),
      getBoardRect: () => {
        const rect = this.game.canvas.getBoundingClientRect();
        const sx = pixelRatio * rect.width / this.scale.width;
        const sy = pixelRatio * rect.height / this.scale.height;
        return { x: rect.left + this.metrics.x * sx, y: rect.top + this.metrics.y * sy,
          size: this.metrics.size * sx, cell: this.metrics.cell * sx, gap: this.metrics.gap * sx };
      },
    };
  }
  private applyDevelopmentFixture(): void {
    const fixture = new URLSearchParams(window.location.search).get('fixture');
    if (!fixture) return;
    this.randomSource = () => 0.99;
    const board = createEmptyBoard();
    let nextTileId = 1;
    const put = (row: number, col: number, value: number): void => {
      board[row][col] = { id: 'fixture-' + nextTileId++, value };
    };
    if (fixture === 'swipe-left' || fixture === 'merge') {
      put(0, 0, 2); put(0, 2, 2); put(1, 3, 4);
    } else if (fixture === 'swipe-right') {
      put(0, 0, 2); put(0, 2, 2);
    } else if (fixture === 'swipe-up') {
      put(0, 0, 2); put(2, 0, 2);
    } else if (fixture === 'swipe-down') {
      put(0, 0, 2); put(2, 0, 2);
    } else if (fixture === 'no-op') {
      put(0, 0, 2); put(1, 0, 4);
    } else if (fixture === 'key') {
      put(1, 1, 2);
    } else if (fixture === 'win') {
      put(0, 0, 1024); put(0, 1, 1024);
    } else return;
    this.state = { board, score: 0, bestScore: this.bestScore, phase: 'playing', nextTileId };
  }
}
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create(): void { this.scene.start('Preload'); }
}
class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }
  preload(): void {
    configureSceneCamera(this);
    const width = this.scale.width / pixelRatio, height = this.scale.height / pixelRatio;
    this.add.rectangle(0, 0, width, height, 0x171b24).setOrigin(0);
    this.add.text(width / 2, height * 0.42, '2048', {
      fontFamily: 'Arial, sans-serif', fontSize: '38px', fontStyle: 'bold', color: '#f5ead8',
    }).setOrigin(0.5);
    this.add.text(width / 2, height * 0.5, '正在准备游戏', {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#c8bfb4',
    }).setOrigin(0.5);
    this.load.once('complete', () => this.scene.start(import.meta.env.DEV && new URLSearchParams(window.location.search).has('fixture') ? 'Gameplay' : 'Menu'));
    const spark = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="14" fill="#edc22e"/></svg>';
    this.load.image('spark', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(spark));
    scaleSceneContents(this);
  }
}
class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create(): void {
    configureSceneCamera(this);
    const w = this.scale.width / pixelRatio, h = this.scale.height / pixelRatio;
    const root = document.getElementById('game-root');
    if (root) { root.dataset.gameReady = 'true'; root.dataset.gameScreen = 'menu'; }
    this.add.rectangle(0, 0, w, h, 0x171b24).setOrigin(0);
    const glow = this.add.image(w / 2, h * 0.34, 'spark').setScale(7).setAlpha(0.18);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.tweens.add({ targets: glow, alpha: 0.42, scale: 8, duration: 1500, yoyo: true, repeat: -1 });
    }
    this.add.text(w / 2, h * 0.19, 'CLASSIC', {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#c8bfb4', letterSpacing: 5,
    }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.27, '2048', {
      fontFamily: 'Arial, sans-serif', fontSize: Math.min(64, w * 0.18) + 'px',
      fontStyle: 'bold', color: '#f5ead8',
    }).setOrigin(0.5);
    [2, 4, 8].forEach((value, index) => {
      const tile = this.add.container(w * (0.31 + index * 0.19), h * 0.42);
      const colors = [0xeee4da, 0xede0c8, 0xf2b179];
      tile.add([
        this.add.rectangle(0, 0, 58, 58, colors[index], 1).setStrokeStyle(1, 0xffffff, 0.25),
        this.add.text(0, 0, String(value), { fontFamily: 'Arial, sans-serif', fontSize: '26px', fontStyle: 'bold', color: '#51483f' }).setOrigin(0.5),
      ]);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.tweens.add({ targets: tile, y: tile.y - 8, duration: 900 + index * 120, yoyo: true, repeat: -1 });
      }
    });
    this.add.text(w / 2, h * 0.56, '向上、下、左、右滑动棋盘\n相同数字合并，目标是 2048', {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', color: '#e0d8cc',
      align: 'center', lineSpacing: 8, wordWrap: { width: w - 36 },
    }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.66, '最高分  ' + loadBestScore(), {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#edc22e',
    }).setOrigin(0.5);
    const button = this.add.container(w / 2, h * 0.77);
    const width = Math.min(270, w * 0.74);
    button.add([
      this.add.rectangle(0, 0, width, 60, 0xedc22e, 1).setStrokeStyle(2, 0xffe38a),
      this.add.text(0, 0, '开始游戏', { fontFamily: 'Arial, sans-serif', fontSize: '21px', fontStyle: 'bold', color: '#463d32' }).setOrigin(0.5),
    ]).setSize(width, 60);
    const buttonBounds = new Phaser.Geom.Rectangle((w - width) / 2, h * 0.77 - 30, width, 60);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const x = pointer.x / pixelRatio;
      const y = pointer.y / pixelRatio;
      if (buttonBounds.contains(x, y)) this.scene.start('Gameplay');
    });
    this.add.text(w / 2, h * 0.86, '滑动操作 · 键盘方向键', {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#a9a196',
    }).setOrigin(0.5);
    scaleSceneContents(this);
  }
}
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#171b24',
  scene: [BootScene, PreloadScene, MenuScene, NumberMergeScene],
  scale: {
    mode: Phaser.Scale.FIT,
    ...getGameSize(),
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: { touch: true, activePointers: 1 },
  render: { antialias: true, pixelArt: false, roundPixels: true },
});
const resizeGame = (): void => {
  const size = getGameSize();
  if (size.width > 0 && size.height > 0
    && (game.scale.width !== size.width || game.scale.height !== size.height)) {
    game.scale.setGameSize(size.width, size.height);
  }
};
const gameRootResizeObserver = new ResizeObserver(resizeGame);
gameRootResizeObserver.observe(gameRoot);
window.addEventListener('resize', resizeGame, { passive: true });
window.visualViewport?.addEventListener('resize', resizeGame, { passive: true });
