import Phaser from 'phaser';
import { BOARD_SIZE, attemptDrop, createEmptyBoard, createNewGame, type GameState } from './game/logic';
import { loadBestScore, saveBestScore } from './game/storage';
import './style.css';

const COLORS: Record<number, { fill: number; text: string }> = {
  2: { fill: 0x34415f, text: '#eaf0ff' }, 4: { fill: 0x40527a, text: '#ffffff' },
  8: { fill: 0x4c75a8, text: '#ffffff' }, 16: { fill: 0x398b9a, text: '#ffffff' },
  32: { fill: 0x28a18d, text: '#ffffff' }, 64: { fill: 0x5aab72, text: '#ffffff' },
  128: { fill: 0xb4a64b, text: '#ffffff' }, 256: { fill: 0xc58b3c, text: '#ffffff' },
  512: { fill: 0xd16b43, text: '#ffffff' }, 1024: { fill: 0xc94e64, text: '#ffffff' },
  2048: { fill: 0xe6c45b, text: '#182033' },
};

interface CellPoint { row: number; col: number }
interface BoardMetrics { x: number; y: number; size: number; cell: number; gap: number }

declare global {
  interface Window {
    __gameDebug?: {
      getSnapshot: () => { values: number[][]; score: number; phase: string; lastInput: string; pointersTotal: number };
      getBoardRect: () => BoardMetrics;
    };
  }
}

class NumberMergeScene extends Phaser.Scene {
  private state: GameState = createNewGame();
  private bestScore = 0;
  private metrics: BoardMetrics = { x: 0, y: 0, size: 0, cell: 0, gap: 0 };
  private activeDrag: { source: CellPoint; view: Phaser.GameObjects.Container; offsetX: number; offsetY: number; pointerId: number } | null = null;
  private cursor: CellPoint = { row: 0, col: 0 };
  private selectedSource: CellPoint | null = null;
  private reducedMotion = false;
  private randomSource: () => number = Math.random;
  private lastInput = 'none';
  private statusText = '拖动数字块：放到空格可移动，放到相同数字可合并。';
  private audioContext: AudioContext | null = null;
  private dragTargetMarker: Phaser.GameObjects.Graphics | null = null;

  constructor() { super('Gameplay'); }

  create(): void {
    this.bestScore = loadBestScore();
    this.state = createNewGame(Math.random, this.bestScore);
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.input.on('pointerdown', this.onGlobalPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.input.on('pointerupoutside', this.cancelDrag, this);
    this.input.keyboard?.on('keydown', this.onKeyDown, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize, this);
    if (import.meta.env.DEV) this.applyDevelopmentFixture();
    this.renderGame();
    this.installDebugBridge();
  }

  private onResize(): void { this.renderGame(); }

  private playTone(frequency: number, duration = 0.08): void {
    try {
      const AudioCtor = window.AudioContext;
      if (!AudioCtor) return;
      this.audioContext ??= new AudioCtor();
      if (this.audioContext.state === 'suspended') void this.audioContext.resume();
      const oscillator = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
      gain.gain.setValueAtTime(0.0001, this.audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, this.audioContext.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(this.audioContext.destination);
      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + duration + 0.02);
    } catch { /* Audio is optional; gameplay must never depend on it. */ }
  }

  private onGlobalPointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.state.phase !== 'playing' || this.activeDrag) return;
    const cell = this.pointToCell(pointer.worldX, pointer.worldY);
    if (!cell) return;
    const tile = this.state.board[cell.row][cell.col];
    if (!tile) return;
    const view = this.children.list.find((child) =>
      child instanceof Phaser.GameObjects.Container && child.getData('tileId') === tile.id
    );
    if (view instanceof Phaser.GameObjects.Container) this.beginDrag(pointer, view);
  }

  private beginDrag(pointer: Phaser.Input.Pointer, view: Phaser.GameObjects.Container): void {
    this.lastInput = 'tile-down:' + pointer.id + ':' + Math.round(pointer.worldX) + ',' + Math.round(pointer.worldY);
    if (this.state.phase !== 'playing' || this.activeDrag) return;
    const id = String(view.getData('tileId') ?? '');
    const source = this.findTile(id);
    if (!source) return;
    this.activeDrag = {
      source,
      view,
      offsetX: pointer.worldX - view.x,
      offsetY: pointer.worldY - view.y,
      pointerId: pointer.id,
    };
    view.setDepth(30).setScale(1.06);
    this.playTone(520, 0.045);
    this.statusText = '松开放置数字块。';
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    this.lastInput = 'move:' + pointer.id + ':' + Math.round(pointer.worldX) + ',' + Math.round(pointer.worldY);
    const drag = this.activeDrag;
    if (!drag || drag.pointerId !== pointer.id || !pointer.isDown) return;
    drag.view.setPosition(pointer.worldX - drag.offsetX, pointer.worldY - drag.offsetY);
    const target = this.pointToCell(pointer.worldX, pointer.worldY);
    this.dragTargetMarker ??= this.add.graphics().setDepth(25);
    this.dragTargetMarker.clear();
    if (target) {
      const tile = this.state.board[target.row][target.col];
      const sourceTile = this.state.board[drag.source.row][drag.source.col];
      const valid = !tile || (sourceTile !== null && tile.value === sourceTile.value);
      const point = this.cellTopLeft(target.row, target.col);
      this.dragTargetMarker.lineStyle(4, valid ? 0x83f0c5 : 0xff7777, 0.95);
      this.dragTargetMarker.strokeRoundedRect(point.x - 3, point.y - 3,
        this.metrics.cell + 6, this.metrics.cell + 6, 14);
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    this.lastInput = 'up:' + pointer.id + ':' + Math.round(pointer.worldX) + ',' + Math.round(pointer.worldY);
    const drag = this.activeDrag;
    if (!drag || drag.pointerId !== pointer.id) return;
    this.activeDrag = null;
    this.dragTargetMarker?.destroy();
    this.dragTargetMarker = null;
    const destination = this.pointToCell(pointer.worldX, pointer.worldY);
    if (!destination) {
      this.playTone(180, 0.11);
      this.returnTile(drag.view, drag.source);
      this.statusText = '放置位置无效，数字块已返回原位。';
      return;
    }

    const result = attemptDrop(
      this.state,
      [drag.source.row, drag.source.col],
      [destination.row, destination.col],
      this.randomSource,
    );
    if (!result.accepted) {
      this.playTone(180, 0.11);
      this.returnTile(drag.view, drag.source);
      this.statusText = '只能放到空格或相同数字上。';
      return;
    }

    this.state = result.state;
    this.bestScore = Math.max(this.bestScore, this.state.score);
    this.state.bestScore = this.bestScore;
    saveBestScore(this.bestScore);
    this.selectedSource = null;
    this.cursor = destination;
    this.statusText = result.merged ? '合并成功！' : '移动成功！';
    this.playTone(result.merged ? 760 : 380, result.merged ? 0.16 : 0.07);
    this.renderGame(true, result.merged, destination);
  }

  private returnTile(view: Phaser.GameObjects.Container, source: CellPoint): void {
    const point = this.cellTopLeft(source.row, source.col);
    if (!this.reducedMotion) {
      const ring = this.add.circle(view.x + this.metrics.cell / 2, view.y + this.metrics.cell / 2, this.metrics.cell * 0.35, 0xff7777, 0)
        .setStrokeStyle(3, 0xff7777, 0.8).setDepth(29);
      this.tweens.add({ targets: ring, scale: 1.7, alpha: 0, duration: 210, onComplete: () => ring.destroy() });
    }
    this.tweens.add({
      targets: view, x: point.x, y: point.y, scale: 1,
      duration: this.reducedMotion ? 0 : 180, ease: 'Back.Out',
      onComplete: () => view.setDepth(1),
    });
  }

  private cancelDrag(): void {
    if (!this.activeDrag) return;
    const drag = this.activeDrag;
    this.activeDrag = null;
    this.dragTargetMarker?.destroy();
    this.dragTargetMarker = null;
    this.returnTile(drag.view, drag.source);
  }

  private pointToCell(x: number, y: number): CellPoint | null {
    const { x: bx, y: by, cell, gap } = this.metrics;
    const stride = cell + gap;
    const col = Math.floor((x - bx - gap) / stride);
    const row = Math.floor((y - by - gap) / stride);
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return null;
    const localX = x - bx - gap - col * stride;
    const localY = y - by - gap - row * stride;
    if (localX < 0 || localY < 0 || localX > cell || localY > cell) return null;
    return { row, col };
  }

  private cellTopLeft(row: number, col: number): { x: number; y: number } {
    const { x, y, cell, gap } = this.metrics;
    return { x: x + gap + col * (cell + gap), y: y + gap + row * (cell + gap) };
  }

  private cellCenter(row: number, col: number): { x: number; y: number } {
    const topLeft = this.cellTopLeft(row, col);
    return { x: topLeft.x + this.metrics.cell / 2, y: topLeft.y + this.metrics.cell / 2 };
  }

  private findTile(id: string): CellPoint | null {
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        if (this.state.board[row][col]?.id === id) return { row, col };
      }
    }
    return null;
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.state.phase !== 'playing') {
      if (event.key === 'Enter') this.restart();
      return;
    }
    const directions: Record<string, [number, number]> = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
    };
    if (event.key in directions) {
      event.preventDefault();
      const [dr, dc] = directions[event.key];
      this.cursor = {
        row: Phaser.Math.Clamp(this.cursor.row + dr, 0, BOARD_SIZE - 1),
        col: Phaser.Math.Clamp(this.cursor.col + dc, 0, BOARD_SIZE - 1),
      };
      this.renderGame();
      return;
    }
    if (event.key === 'Escape') {
      this.selectedSource = null;
      this.statusText = '已取消选择。';
      this.renderGame();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.selectedSource) {
        if (this.state.board[this.cursor.row][this.cursor.col]) {
          this.selectedSource = { ...this.cursor };
          this.statusText = '已选中数字块，移动光标到目标格并确认。';
        } else {
          this.statusText = '这里没有数字块。';
        }
        this.renderGame();
        return;
      }
      const result = attemptDrop(
        this.state,
        [this.selectedSource.row, this.selectedSource.col],
        [this.cursor.row, this.cursor.col],
        this.randomSource,
      );
      this.selectedSource = null;
      if (result.accepted) {
        this.state = result.state;
        this.bestScore = Math.max(this.bestScore, this.state.score);
        this.state.bestScore = this.bestScore;
        saveBestScore(this.bestScore);
        this.statusText = result.merged ? '合并成功！' : '移动成功！';
      } else {
        this.statusText = '目标无效：请选择空格或相同数字。';
      }
      this.renderGame(true);
    }
  }

  private restart = (): void => {
    this.state = createNewGame(Math.random, this.bestScore);
    this.playTone(440, 0.1);
    this.selectedSource = null;
    this.cursor = { row: 0, col: 0 };
    this.statusText = '新的一局开始了。';
    this.renderGame();
  };

  private addButton(label: string, x: number, y: number, width: number, onClick: () => void, depth = 0): void {
    const button = this.add.container(x - width / 2, y - 24);
    const bg = this.add.rectangle(width / 2, 24, width, 48, 0x354565, 1).setStrokeStyle(1, 0x60749b);
    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#f4f7ff',
    }).setOrigin(0.5).setPosition(width / 2, 24);
    button.add([bg, text]);
    button.setSize(width, 48);
    button.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, 48), Phaser.Geom.Rectangle.Contains);
    button.setDepth(depth);
    button.on('pointerdown', onClick);
  }

  private renderGame(animateSpawn = false, merged = false, mergeCell: CellPoint | null = null): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const size = Math.min(width - 32, height * 0.47, 520);
    const gap = Math.max(6, Math.round(size * 0.018));
    const cell = (size - gap * 5) / BOARD_SIZE;
    const boardY = Math.max(154, Math.min(height - size - 112, height * 0.32));
    const boardX = (width - size) / 2;
    this.metrics = { x: boardX, y: boardY, size, cell, gap };

    this.children.removeAll(true);
    this.add.rectangle(0, 0, width, height, 0x111827).setOrigin(0);
    this.add.circle(width * 0.12, height * 0.16, Math.min(width, height) * 0.28, 0x1c2942, 0.5);
    this.add.circle(width * 0.9, height * 0.72, Math.min(width, height) * 0.32, 0x1a3340, 0.34);

    this.add.text(width / 2, 38, 'NUMBER MERGE', {
      fontFamily: 'Arial, sans-serif', fontSize: '22px', fontStyle: 'bold',
      color: '#f5f7ff', letterSpacing: 3,
    }).setOrigin(0.5);
    this.add.text(width / 2, 68, '拖动数字 · 合并同值 · 挑战 2048', {
      fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#aab8d3',
    }).setOrigin(0.5);
    this.drawScoreCard(width / 2 - 78, 116, 'SCORE', this.state.score);
    this.drawScoreCard(width / 2 + 78, 116, 'BEST', this.bestScore);

    const board = this.add.graphics();
    board.fillStyle(0x26334d, 1);
    board.fillRoundedRect(boardX, boardY, size, size, 18);
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        const x = boardX + gap + col * (cell + gap);
        const y = boardY + gap + row * (cell + gap);
        board.fillStyle(0x1a2438, 1);
        board.fillRoundedRect(x, y, cell, cell, 11);
        const tile = this.state.board[row][col];
        if (tile) this.drawTile(tile.id, tile.value, row, col, animateSpawn && tile.id === 'tile-' + (this.state.nextTileId - 1));
      }
    }

    this.drawCursor();
    if (merged && mergeCell) this.playMergeBurst(this.cellCenter(mergeCell.row, mergeCell.col));
    this.add.text(width / 2, boardY + size + 26, this.statusText, {
      fontFamily: 'Arial, sans-serif', fontSize: '13px',
      color: this.state.phase === 'playing' ? '#b8c6df' : '#f6d77a',
      align: 'center', wordWrap: { width: width - 36 },
    }).setOrigin(0.5);
    this.add.text(width / 2, boardY + size + 52, '键盘：方向键移动 · Enter 选择/放置 · Esc 取消', {
      fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#7f91b1',
    }).setOrigin(0.5);
    if (this.state.phase !== 'playing') this.drawEndOverlay(width, height);
    else this.addButton('重新开始', width / 2, height - 42, 148, this.restart);
    if (import.meta.env.DEV) this.installDebugBridge();
  }

  private playMergeBurst(point: { x: number; y: number }): void {
    if (this.reducedMotion) return;
    const ring = this.add.circle(point.x, point.y, this.metrics.cell * 0.18, 0xffffff, 0)
      .setStrokeStyle(4, 0xffe28a, 0.95).setDepth(40);
    this.tweens.add({ targets: ring, scale: 2.9, alpha: 0, duration: 360, ease: 'Cubic.Out',
      onComplete: () => ring.destroy() });
    for (let i = 0; i < 12; i += 1) {
      const angle = (Math.PI * 2 * i) / 12;
      const dot = this.add.circle(point.x, point.y, 3 + (i % 3), 0xffd978, 1).setDepth(41);
      this.tweens.add({ targets: dot,
        x: point.x + Math.cos(angle) * this.metrics.cell * 0.72,
        y: point.y + Math.sin(angle) * this.metrics.cell * 0.72,
        alpha: 0, scale: 0.15, duration: 300, ease: 'Cubic.Out',
        onComplete: () => dot.destroy() });
    }
    const flash = this.add.text(point.x, point.y - this.metrics.cell * 0.34, 'MERGE!', {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#ffe28a',
      stroke: '#4b3514', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(42);
    this.tweens.add({ targets: flash, y: flash.y - 34, alpha: 0, duration: 520, ease: 'Cubic.Out',
      onComplete: () => flash.destroy() });
  }

  private drawScoreCard(x: number, y: number, label: string, value: number): void {
    const card = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, 132, 58, 0x26334d, 1).setStrokeStyle(1, 0x405172);
    const title = this.add.text(0, -13, label, {
      fontFamily: 'Arial, sans-serif', fontSize: '10px', fontStyle: 'bold',
      color: '#91a3c3', letterSpacing: 1,
    }).setOrigin(0.5);
    const score = this.add.text(0, 10, String(value), {
      fontFamily: 'Arial, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5);
    card.add([bg, title, score]);
  }

  private drawTile(id: string, value: number, row: number, col: number, animate: boolean): void {
    const point = this.cellTopLeft(row, col);
    const color = COLORS[value] ?? { fill: 0x765d9e, text: '#ffffff' };
    const view = this.add.container(point.x, point.y);
    const center = this.metrics.cell / 2;
    const bg = this.add.rectangle(center, center, this.metrics.cell, this.metrics.cell, color.fill, 1)
      .setStrokeStyle(1, 0xffffff, 0.13);
    const fontSize = Math.max(17, Math.min(36, this.metrics.cell * (value >= 1024 ? 0.25 : 0.31)));
    const label = this.add.text(0, 0, String(value), {
      fontFamily: 'Arial, sans-serif', fontSize: fontSize + 'px', fontStyle: 'bold', color: color.text,
    }).setOrigin(0.5).setPosition(center, center);
    view.add([bg, label]);
    view.setSize(this.metrics.cell, this.metrics.cell);
    view.setData('tileId', id);
    view.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, this.metrics.cell, this.metrics.cell),
      Phaser.Geom.Rectangle.Contains,
    );

    if (animate && !this.reducedMotion) {
      view.setScale(0.55);
      this.tweens.add({ targets: view, scale: 1, duration: 190, ease: 'Back.Out' });
    }
  }

  private drawCursor(): void {
    const point = this.cellCenter(this.cursor.row, this.cursor.col);
    const graphics = this.add.graphics();
    graphics.lineStyle(3, this.selectedSource ? 0xf4d36d : 0x7dd3fc, 0.95);
    graphics.strokeRoundedRect(point.x - this.metrics.cell / 2 - 2, point.y - this.metrics.cell / 2 - 2,
      this.metrics.cell + 4, this.metrics.cell + 4, 13);
    if (this.selectedSource) {
      const source = this.cellCenter(this.selectedSource.row, this.selectedSource.col);
      graphics.lineStyle(2, 0xf4d36d, 0.85);
      graphics.strokeRoundedRect(source.x - this.metrics.cell / 2 - 4, source.y - this.metrics.cell / 2 - 4,
        this.metrics.cell + 8, this.metrics.cell + 8, 15);
    }
  }

  private drawEndOverlay(width: number, height: number): void {
    this.add.rectangle(width / 2, height / 2, width, height, 0x080d18, 0.76).setDepth(50);
    const title = this.state.phase === 'won' ? '2048 达成！' : '本局结束';
    const subtitle = this.state.phase === 'won' ? '最终得分：' + this.state.score : '棋盘已满，所有数字都不相同。';
    this.add.text(width / 2, height / 2 - 34, title, {
      fontFamily: 'Arial, sans-serif', fontSize: '30px', fontStyle: 'bold', color: '#f7d879',
    }).setOrigin(0.5).setDepth(51);
    this.add.text(width / 2, height / 2 + 8, subtitle, {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', color: '#f3f5fa',
    }).setOrigin(0.5).setDepth(51);
    this.add.text(width / 2, height / 2 + 42, '点击“重新开始”开启新的一局', {
      fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#b8c6df',
    }).setOrigin(0.5).setDepth(51);
    this.addButton('重新开始', width / 2, height / 2 + 100, 148, this.restart, 52);
  }

  private installDebugBridge(): void {
    if (!import.meta.env.DEV) return;
    window.__gameDebug = {
      getSnapshot: () => ({
        values: this.state.board.map((row) => row.map((tile) => tile?.value ?? 0)),
        score: this.state.score,
        phase: this.state.phase,
        lastInput: this.lastInput,
        pointersTotal: this.input.manager.pointersTotal,
      }),
      getBoardRect: () => ({ ...this.metrics }),
    };
  }

  private applyDevelopmentFixture(): void {
    const fixture = new URLSearchParams(window.location.search).get('fixture');
    if (!fixture) return;
    this.randomSource = () => 0.99;
    const board = createEmptyBoard();
    let nextTileId = 1;
    const put = (row: number, col: number, value: number): void => {
      board[row][col] = { id: 'fixture-' + nextTileId, value };
      nextTileId += 1;
    };
    if (fixture === 'merge') {
      put(0, 0, 2); put(2, 2, 2);
    } else if (fixture === 'different') {
      put(0, 0, 2); put(2, 2, 4);
    } else if (fixture === 'win') {
      put(0, 0, 1024); put(3, 3, 1024);
    } else if (fixture === 'full-distinct') {
      let value = 2;
      for (let row = 0; row < BOARD_SIZE; row += 1) {
        for (let col = 0; col < BOARD_SIZE; col += 1) { put(row, col, value); value *= 2; }
      }
    } else return;
    this.state = {
      board, score: 0, bestScore: this.bestScore,
      phase: fixture === 'full-distinct' ? 'gameover' : 'playing',
      nextTileId,
    };
  }
}


class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create(): void { this.scene.start('Preload'); }
}

class PreloadScene extends Phaser.Scene {
  private progressBar!: Phaser.GameObjects.Graphics;
  private progressLabel!: Phaser.GameObjects.Text;
  constructor() { super('Preload'); }
  preload(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    this.add.rectangle(0, 0, width, height, 0x090f1f).setOrigin(0);
    this.add.text(width / 2, height * 0.39, 'NUMBER MERGE', {
      fontFamily: 'Arial, sans-serif', fontSize: '27px', fontStyle: 'bold',
      color: '#f7f4e8', letterSpacing: 4,
    }).setOrigin(0.5);
    this.add.text(width / 2, height * 0.46, '正在准备游戏资源', {
      fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#9eb1d2',
    }).setOrigin(0.5);
    this.progressBar = this.add.graphics();
    this.progressLabel = this.add.text(width / 2, height * 0.56, '0%', {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#c7d4ed',
    }).setOrigin(0.5);
    this.load.on('progress', (value: number) => {
      this.progressBar.clear();
      this.progressBar.fillStyle(0x263650, 1);
      this.progressBar.fillRoundedRect(width * 0.18, height * 0.52, width * 0.64, 9, 5);
      this.progressBar.fillStyle(0xf0c86b, 1);
      this.progressBar.fillRoundedRect(width * 0.18, height * 0.52, width * 0.64 * value, 9, 5);
      this.progressLabel.setText(Math.round(value * 100) + '%');
    });
    this.load.once('complete', () => this.scene.start(import.meta.env.DEV && new URLSearchParams(window.location.search).has('fixture') ? 'Gameplay' : 'Menu'));
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      this.progressLabel.setText('资源加载失败：' + file.key);
    });
    const sparkSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="g"><stop stop-color="#fff8cf"/><stop offset="1" stop-color="#f2bd55" stop-opacity="0"/></radialGradient></defs><circle cx="32" cy="32" r="31" fill="url(#g)"/></svg>';
    const badgeSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect x="5" y="5" width="118" height="118" rx="28" fill="#eac76d"/><rect x="12" y="12" width="104" height="104" rx="23" fill="#293b58"/><path d="M64 28v72M28 64h72" stroke="#f8e8b2" stroke-width="8" stroke-linecap="round"/></svg>';
    this.load.image('merge-spark', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sparkSvg));
    this.load.image('merge-badge', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(badgeSvg));
  }
}

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    this.add.rectangle(0, 0, width, height, 0x0a1223).setOrigin(0);
    const glow = this.add.image(width * 0.5, height * 0.32, 'merge-spark').setScale(5.5).setAlpha(0.32);
    this.tweens.add({ targets: glow, alpha: 0.55, scale: 6.2, duration: 1800, yoyo: true, repeat: -1 });
    for (let i = 0; i < 18; i += 1) {
      const x = (i * 83 + 37) % width;
      const y = (i * 137 + 41) % height;
      const star = this.add.image(x, y, 'merge-spark').setScale(0.12 + (i % 4) * 0.035).setAlpha(0.22 + (i % 3) * 0.1);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.tweens.add({ targets: star, alpha: 0.65, duration: 900 + i * 55, yoyo: true, repeat: -1 });
      }
    }
    this.add.text(width / 2, height * 0.17, 'NUMBER', {
      fontFamily: 'Arial, sans-serif', fontSize: '18px', fontStyle: 'bold',
      color: '#9eb5d9', letterSpacing: 8,
    }).setOrigin(0.5);
    this.add.text(width / 2, height * 0.23, 'MERGE', {
      fontFamily: 'Arial, sans-serif', fontSize: Math.min(54, width * 0.14) + 'px',
      fontStyle: 'bold', color: '#fff0c4', stroke: '#8d6531', strokeThickness: 5,
      shadow: { offsetX: 0, offsetY: 5, color: '#000000', blur: 12, fill: true },
    }).setOrigin(0.5);
    const samples = [
      { x: width * 0.29, value: '2', color: 0x34415f, angle: -10 },
      { x: width * 0.5, value: '4', color: 0x4c75a8, angle: 0 },
      { x: width * 0.71, value: '8', color: 0x28a18d, angle: 10 },
    ];
    samples.forEach((item, index) => {
      const tile = this.add.container(item.x, height * 0.39);
      const plate = this.add.rectangle(0, 0, Math.min(76, width * 0.2), Math.min(76, width * 0.2), item.color, 1)
        .setStrokeStyle(2, 0xffffff, 0.35);
      const number = this.add.text(0, 0, item.value, {
        fontFamily: 'Arial, sans-serif', fontSize: '30px', fontStyle: 'bold', color: '#ffffff',
      }).setOrigin(0.5);
      tile.add([plate, number]).setAngle(item.angle);
      this.tweens.add({ targets: tile, y: tile.y - 9 - index * 2, duration: 950 + index * 120, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
    this.add.text(width / 2, height * 0.52, '拖动数字方块，让相同数字碰撞合并', {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#c3d0e6',
      align: 'center', wordWrap: { width: width - 40 },
    }).setOrigin(0.5);
    this.add.text(width / 2, height * 0.57, '从 2 开始，一路合成 2048！', {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#8299bd',
    }).setOrigin(0.5);
    const best = loadBestScore();
    this.add.text(width / 2, height * 0.65, 'BEST  ' + best, {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#f0d58d',
    }).setOrigin(0.5);
    const buttonY = height * 0.76;
    const buttonWidth = Math.min(270, width * 0.72);
    const button = this.add.container(width / 2, buttonY);
    const plate = this.add.rectangle(0, 0, buttonWidth, 62, 0xeac76d, 1).setStrokeStyle(2, 0xffedb5, 1);
    const label = this.add.text(0, 0, '开始游戏', {
      fontFamily: 'Arial, sans-serif', fontSize: '21px', fontStyle: 'bold', color: '#26344e',
    }).setOrigin(0.5);
    button.add([plate, label]).setSize(buttonWidth, 62);
    button.setInteractive(new Phaser.Geom.Rectangle(-buttonWidth / 2, -31, buttonWidth, 62), Phaser.Geom.Rectangle.Contains);
    button.on('pointerdown', () => this.scene.start('Gameplay'));
    button.on('pointerover', () => this.tweens.add({ targets: button, scale: 1.04, duration: 100 }));
    button.on('pointerout', () => this.tweens.add({ targets: button, scale: 1, duration: 100 }));
    this.add.text(width / 2, height * 0.84, '触屏拖动 · 任意位置合并', {
      fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#7186a8',
    }).setOrigin(0.5);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#0a1223',
  scene: [BootScene, PreloadScene, MenuScene, NumberMergeScene],
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  input: { touch: true, activePointers: 1 },
  render: { antialias: true, pixelArt: false },
});
