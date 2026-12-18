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

  constructor() { super('NumberMerge'); }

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
    this.statusText = '松开放置数字块。';
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    this.lastInput = 'move:' + pointer.id + ':' + Math.round(pointer.worldX) + ',' + Math.round(pointer.worldY);
    const drag = this.activeDrag;
    if (!drag || drag.pointerId !== pointer.id || !pointer.isDown) return;
    drag.view.setPosition(pointer.worldX - drag.offsetX, pointer.worldY - drag.offsetY);
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    this.lastInput = 'up:' + pointer.id + ':' + Math.round(pointer.worldX) + ',' + Math.round(pointer.worldY);
    const drag = this.activeDrag;
    if (!drag || drag.pointerId !== pointer.id) return;
    this.activeDrag = null;
    const destination = this.pointToCell(pointer.worldX, pointer.worldY);
    if (!destination) {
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
    this.renderGame(true);
  }

  private returnTile(view: Phaser.GameObjects.Container, source: CellPoint): void {
    const point = this.cellTopLeft(source.row, source.col);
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

  private renderGame(animateSpawn = false): void {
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

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#111827',
  scene: [NumberMergeScene],
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  input: { touch: true, activePointers: 1 },
  render: { antialias: true, pixelArt: false },
});
