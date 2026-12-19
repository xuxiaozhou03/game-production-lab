import Phaser from 'phaser';
import { cloneBoard, isCompletedTube, isSolved, pour, type Board, type Move } from './core/water-sort';
import { LEVELS } from './levels/levels';
import { SoundEffects } from './audio/sfx';
import './style.css';

const W = 390, H = 844;
const PALETTE: Record<string, number> = { coral: 0xf47f78, aqua: 0x61c8c4, lemon: 0xf4cf62, violet: 0x9b88d8 };
const COLORS = ['coral', 'aqua', 'lemon', 'violet'];
type Phase = 'title' | 'playing' | 'clear' | 'all-clear';
type DebugApi = { getState: () => { phase: Phase; level: number; board: Board; selected: number | null }; getTubePoint: (index: number) => { x: number; y: number }; solve: () => void };
declare global { interface Window { __rainbowDebug?: DebugApi } }

class RainbowScene extends Phaser.Scene {
  private board: Board = [];
  private initial: Board = [];
  private history: Board[] = [];
  private levelIndex = 0;
  private selected: number | null = null;
  private phase: Phase = 'title';
  private busy = false;
  private extraTubeUsed = false;
  private tubes: Phaser.GameObjects.Container[] = [];
  private tubePoints: Array<{ x: number; y: number }> = [];
  private ui: Phaser.GameObjects.Container | null = null;
  private sound = new SoundEffects();
  private soundOn = true;
  private scoreText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private bg!: Phaser.GameObjects.Graphics;

  constructor() { super('Rainbow'); }

  create(): void {
    this.drawBackdrop();
    this.showTitle();
    this.publishDebug();
    this.scale.on('resize', () => this.scene.restart());
    this.input.on('pointerdown', () => this.sound.unlock(), { once: true });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { if (import.meta.env.DEV) delete window.__rainbowDebug; });
  }

  private drawBackdrop(): void {
    const g = this.add.graphics();
    g.fillStyle(0xf5e3c2).fillRect(0, 0, W, H);
    g.fillStyle(0xe9d2a8).fillEllipse(45, 120, 100, 190).fillEllipse(350, 175, 100, 180);
    g.fillStyle(0xc5d8a0).fillCircle(22, 210, 34).fillCircle(365, 245, 42);
    g.fillStyle(0x9dbb7c).fillCircle(14, 280, 25).fillCircle(378, 300, 28);
    g.fillStyle(0xd8b27d).fillRoundedRect(0, 300, W, 544, 22);
    g.fillStyle(0xc99d68).fillRect(0, 320, W, 9);
    g.fillStyle(0xe7c493, 0.55).fillRoundedRect(10, 336, W - 20, 490, 24);
    // soft garden blooms
    for (const [x, y, c] of [[42, 90, 0xf5a5a1], [350, 105, 0xffd77c], [25, 270, 0xffffff], [365, 275, 0xf2a2b0]] as number[][]) {
      g.fillStyle(c, 0.9);
      for (let i = 0; i < 5; i += 1) g.fillCircle(x + Math.cos(i * Math.PI * 2 / 5) * 9, y + Math.sin(i * Math.PI * 2 / 5) * 9, 6);
      g.fillStyle(0xe6b94f).fillCircle(x, y, 4);
    }
    this.add.text(W / 2, 36, '✿  GARDEN PUZZLE  ✿', { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#66865b', letterSpacing: 2 }).setOrigin(0.5);
    this.bg = g;
  }

  private clearUi(): void { this.ui?.destroy(true); this.ui = this.add.container(0, 0); }
  private text(x: number, y: number, value: string, size: number, color = '#5b4938', bold = false): Phaser.GameObjects.Text {
    return this.add.text(x, y, value, { fontFamily: 'Trebuchet MS, system-ui, sans-serif', fontSize: `${size}px`, color, fontStyle: bold ? 'bold' : 'normal' }).setOrigin(0.5);
  }
  private button(x: number, y: number, w: number, label: string, action: () => void, enabled = true): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const plate = this.add.rectangle(0, 0, w, 48, enabled ? 0xfff7e8 : 0xe3d7c4, 1).setStrokeStyle(2, 0xb98e5e).setInteractive({ useHandCursor: enabled });
    const t = this.text(0, 0, label, 15, enabled ? '#654c35' : '#a99a85', true);
    c.add([plate, t]);
    if (enabled) plate.on('pointerdown', () => { this.sound.unlock(); this.sound.play('tap'); action(); });
    this.ui?.add(c);
    return c;
  }

  private showTitle(): void {
    this.phase = 'title'; this.clearUi();
    this.ui?.add(this.text(W / 2, 245, '彩虹分装', 42, '#76523a', true));
    this.ui?.add(this.text(W / 2, 292, 'RAINBOW SORT', 14, '#8b795e', true));
    this.ui?.add(this.text(W / 2, 370, '把相同颜色的液体整理到同一支试管', 15, '#6c5945'));
    this.button(W / 2, 470, 220, '开始整理  ✦', () => this.startLevel(0));
    this.ui?.add(this.text(W / 2, 545, '花园里的轻松益智时光', 13, '#8b795e'));
    this.publishDebug();
  }

  private startLevel(index: number): void {
    this.levelIndex = index;
    const definition = LEVELS[index];
    this.initial = cloneBoard(definition.tubes);
    this.board = cloneBoard(this.initial);
    this.history = []; this.selected = null; this.extraTubeUsed = false; this.phase = 'playing'; this.busy = false;
    this.drawGameplay();
  }

  private drawGameplay(): void {
    this.clearUi(); this.clearTubes();
    const def = LEVELS[this.levelIndex];
    this.ui?.add(this.text(64, 78, `第 ${def.id} 关`, 20, '#715239', true));
    this.ui?.add(this.text(W / 2, 116, def.name, 24, '#76523a', true));
    this.hintText = this.text(W / 2, 151, def.hint, 12, '#8b795e');
    this.ui?.add(this.hintText);
    this.scoreText = this.text(W - 68, 78, `已完成 ${this.levelIndex}/5`, 12, '#8b795e');
    this.ui?.add(this.scoreText);
    this.button(326, 78, 78, this.soundOn ? '♫ 音效' : '音效关', () => {
      this.soundOn = !this.soundOn; this.sound.setEnabled(this.soundOn); this.drawGameplay();
    });
    this.layoutTubes();
    this.renderTubes();
    this.button(70, 730, 104, '↶ 撤销', () => this.undo(), this.history.length > 0);
    this.button(195, 730, 104, '重开', () => this.startLevel(this.levelIndex));
    this.button(320, 730, 112, this.extraTubeUsed ? '已加空管' : '+ 空试管', () => this.addExtraTube(), !this.extraTubeUsed);
    this.ui?.add(this.text(W / 2, 790, '点击试管选择，再点击目标试管', 12, '#8b795e'));
    this.publishDebug();
  }

  private clearTubes(): void { this.tubes.forEach((tube) => tube.destroy(true)); this.tubes = []; }
  private layoutTubes(): void {
    this.tubePoints = [];
    const count = this.board.length;
    const columns = count <= 4 ? count : 3;
    const rows = Math.ceil(count / columns);
    const startY = rows === 1 ? 430 : 365;
    const rowGap = rows === 1 ? 0 : 175;
    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(i / columns), col = i % columns;
      const inRow = Math.min(columns, count - row * columns);
      const x = W / 2 + (col - (inRow - 1) / 2) * (count <= 4 ? 88 : 104);
      const y = startY + row * rowGap;
      this.tubePoints.push({ x, y });
    }
  }

  private renderTubes(): void {
    this.clearTubes();
    this.board.forEach((tube, index) => {
      const { x, y } = this.tubePoints[index];
      const container = this.add.container(x, y);
      const selected = this.selected === index;
      const shadow = this.add.ellipse(0, 72, 58, 14, 0x8d6949, 0.18);
      const glass = this.add.graphics();
      glass.fillStyle(0xffffff, 0.14).fillRoundedRect(-25, -58, 50, 132, 18);
      glass.lineStyle(selected ? 4 : 3, selected ? 0xf2a84b : 0xffffff, selected ? 1 : 0.88);
      glass.strokeRoundedRect(-25, -58, 50, 132, 18);
      glass.lineStyle(2, 0xb7d4d0, 0.9).lineBetween(-18, -51, -18, 55);
      const liquid = this.add.graphics();
      tube.forEach((color, layer) => {
        const yy = 55 - (layer + 1) * 27;
        liquid.fillStyle(PALETTE[color] ?? 0x999999, 0.96).fillRoundedRect(-20, yy, 40, 25, layer === tube.length - 1 ? 7 : 3);
        liquid.fillStyle(0xffffff, 0.18).fillRoundedRect(-15, yy + 3, 6, 4, 2);
      });
      container.add([shadow, liquid, glass]);
      container.setSize(56, 144).setInteractive(new Phaser.Geom.Rectangle(-28, -66, 56, 140), Phaser.Geom.Rectangle.Contains);
      container.on('pointerdown', () => this.onTubeTap(index));
      if (selected) container.y -= 10;
      this.tubes.push(container);
    });
  }

  private onTubeTap(index: number): void {
    if (this.phase !== 'playing' || this.busy) return;
    this.sound.unlock();
    if (this.selected === null) {
      if (!this.board[index].length || isCompletedTube(this.board[index])) { this.sound.play('invalid'); this.bump(index); return; }
      this.selected = index; this.sound.play('select'); this.renderTubes(); this.publishDebug(); return;
    }
    if (this.selected === index) {
      this.selected = null; this.renderTubes(); this.publishDebug(); return;
    }
    const result = pour(this.board, this.selected, index);
    if (!result) {
      if (this.board[index].length && !isCompletedTube(this.board[index])) {
        this.selected = index; this.sound.play('select'); this.renderTubes();
      } else { this.sound.play('invalid'); this.bump(index); }
      this.publishDebug(); return;
    }
    this.history.push(cloneBoard(this.board));
    this.board = result.board; this.selected = null; this.busy = true;
    this.sound.play('pour');
    this.animatePour(result.move, () => {
      this.busy = false;
      if (isSolved(this.board)) this.showLevelClear();
      else this.drawGameplay();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(12);
    });
  }

  private animatePour(move: Move, done: () => void): void {
    const source = this.tubes[move.from];
    const target = this.tubes[move.to];
    if (!source || !target) { done(); return; }
    this.tweens.add({ targets: source, angle: -18, y: source.y - 8, duration: 180, yoyo: true, hold: 220, onComplete: done });
    this.tweens.add({ targets: target, scaleY: 1.06, duration: 180, yoyo: true });
  }
  private bump(index: number): void {
    const tube = this.tubes[index];
    if (tube) this.tweens.add({ targets: tube, x: tube.x + 5, duration: 45, yoyo: true, repeat: 2 });
  }

  private undo(): void {
    if (!this.history.length || this.busy) return;
    this.board = this.history.pop()!; this.selected = null; this.sound.play('undo'); this.drawGameplay();
  }
  private addExtraTube(): void {
    if (this.extraTubeUsed || this.busy) return;
    this.board.push([]); this.extraTubeUsed = true; this.selected = null; this.sound.play('tap'); this.drawGameplay();
  }
  private showLevelClear(): void {
    this.phase = 'clear'; this.sound.play('win'); this.clearUi(); this.clearTubes();
    this.ui?.add(this.text(W / 2, 320, '✦ 整理完成 ✦', 34, '#76523a', true));
    this.ui?.add(this.text(W / 2, 380, '每一种颜色都找到自己的家了！', 15, '#806a50'));
    this.ui?.add(this.text(W / 2, 435, '✿   ✦   ✿   ✦   ✿', 24, '#d69b4e'));
    if (this.levelIndex === LEVELS.length - 1) {
      this.phase = 'all-clear';
      this.button(W / 2, 520, 230, '完成花园旅程', () => this.showAllClear());
    } else {
      this.button(W / 2, 520, 230, '下一关  →', () => this.startLevel(this.levelIndex + 1));
    }
    this.button(W / 2, 585, 180, '再玩一次', () => this.startLevel(this.levelIndex));
    this.publishDebug();
  }
  private showAllClear(): void {
    this.phase = 'all-clear'; this.clearUi();
    this.ui?.add(this.text(W / 2, 315, '花园大丰收！', 34, '#76523a', true));
    this.ui?.add(this.text(W / 2, 375, '五道彩虹，全部归位', 17, '#806a50'));
    this.ui?.add(this.text(W / 2, 435, '✿  ✦  ✿  ✦  ✿', 28, '#d69b4e'));
    this.button(W / 2, 520, 220, '重新开始', () => this.startLevel(0));
    this.button(W / 2, 585, 220, '回到标题', () => this.showTitle());
    this.publishDebug();
  }
  private publishDebug(): void {
    if (!import.meta.env.DEV) return;
    window.__rainbowDebug = {
      getState: () => ({ phase: this.phase, level: this.levelIndex + 1, board: cloneBoard(this.board), selected: this.selected }),
      getTubePoint: (index: number) => ({ ...this.tubePoints[index] }),
      solve: () => { this.startLevel(this.levelIndex); const level = LEVELS[this.levelIndex]; void level; }
    };
  }
}

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#f5e3c2',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: W, height: H },
  render: { antialias: true, pixelArt: false, roundPixels: false },
  scene: [RainbowScene]
});
