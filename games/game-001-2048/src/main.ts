import {
  BOARD_SIZE, applyDrop, boardFromValues, createNewGame,
  type GameState, type Position,
} from './game/logic';
import { loadBestScore, saveBestScore } from './game/storage';
import './style.css';

function requireElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required game UI element not found: ${selector}`);
  return element;
}

const boardElement = requireElement<HTMLDivElement>('#game-board');
const scoreElement = requireElement<HTMLElement>('#score');
const bestElement = requireElement<HTMLElement>('#best-score');
const messageElement = requireElement<HTMLElement>('#game-status');
const restartButton = requireElement<HTMLButtonElement>('#restart-button');
const endDialog = requireElement<HTMLElement>('#end-dialog');
const endTitle = requireElement<HTMLElement>('#end-title');
const endCopy = requireElement<HTMLElement>('#end-copy');
const newGameButton = requireElement<HTMLButtonElement>('#end-new-game');

const bestScore = loadBestScore();
let state: GameState = { ...createNewGame(), bestScore };
let selected: Position | null = null;
let pointerStart: { id: number; x: number; y: number; source: Position } | null = null;
let pointerMoved = false;
let randomSource: () => number = Math.random;
let suppressClickUntil = 0;
let dragGhost: HTMLDivElement | null = null;
let dragSourceValue = 0;
const renderedTileIds = new Set<string>();

function positionFromElement(element: Element | null): Position | null {
  const cell = element?.closest<HTMLElement>('[data-row][data-col]');
  if (!cell) return null;
  const row = Number(cell.dataset.row);
  const col = Number(cell.dataset.col);
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null;
  return { row, col };
}

function cellAt(position: Position): HTMLElement | null {
  return boardElement.querySelector<HTMLElement>(
    `[data-row="${position.row}"][data-col="${position.col}"]`,
  );
}

function setMessage(message: string): void {
  messageElement.textContent = message;
}

function animateSuccessfulDrop(
  source: Position,
  destination: Position,
  merged: boolean,
  previousSourceId: string,
  previousIds: Set<string>,
  gainedScore: number,
): void {
  const destinationCell = cellAt(destination);
  const destinationTile = destinationCell?.querySelector<HTMLElement>('.tile');
  if (!destinationCell || !destinationTile) return;

  const sourceCell = cellAt(source);
  const sourceRect = sourceCell?.getBoundingClientRect();
  const targetRect = destinationCell.getBoundingClientRect();
  if (sourceRect) {
    const dx = sourceRect.left - targetRect.left;
    const dy = sourceRect.top - targetRect.top;
    destinationTile.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(.92)` },
        { transform: 'translate(0, 0) scale(1)' },
      ],
      { duration: merged ? 260 : 220, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }

  if (merged) {
    destinationTile.classList.add('tile-merge');
    const burst = document.createElement('span');
    burst.className = 'merge-burst';
    burst.setAttribute('aria-hidden', 'true');
    destinationCell.append(burst);
    burst.addEventListener('animationend', () => burst.remove(), { once: true });
    if ('vibrate' in navigator) navigator.vibrate?.(18);
  }

  const spawnedTile = [...boardElement.querySelectorAll<HTMLElement>('.tile')]
    .find((tile) => !previousIds.has(tile.dataset.tileId ?? '') &&
      tile.dataset.tileId !== destinationTile.dataset.tileId &&
      tile.dataset.tileId !== previousSourceId);
  if (spawnedTile) spawnedTile.classList.add('tile-spawn');

  if (gainedScore > 0) {
    scoreElement.classList.remove('score-pop');
    void scoreElement.offsetWidth;
    scoreElement.classList.add('score-pop');
    const rect = destinationCell.getBoundingClientRect();
    const float = document.createElement('div');
    float.className = 'score-float';
    float.textContent = `+${gainedScore}`;
    float.style.left = `${rect.left + rect.width / 2}px`;
    float.style.top = `${rect.top + rect.height / 2}px`;
    document.body.append(float);
    float.addEventListener('animationend', () => float.remove(), { once: true });
  }
}

function render(): void {
  boardElement.innerHTML = '';
  const nextTileIds = new Set<string>();
  boardElement.dataset.status = state.status;
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const tile = state.board[row][col];
      const cell = document.createElement('div');
      cell.className = 'board-cell';
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      cell.dataset.value = tile ? String(tile.value) : '';
      cell.dataset.testid = `cell-${row}-${col}`;
      cell.setAttribute('role', 'gridcell');
      cell.tabIndex = 0;
      cell.setAttribute('aria-label', tile
        ? `第${row + 1}行第${col + 1}列，数字 ${tile.value}`
        : `第${row + 1}行第${col + 1}列，空格`);

      if (tile) {
        const tileButton = document.createElement('button');
        tileButton.type = 'button';
        tileButton.className = `tile tile-${tile.value}`;
        tileButton.dataset.testid = `tile-${tile.id}`;
        tileButton.dataset.tileId = tile.id;
        tileButton.dataset.value = String(tile.value);
        if (!renderedTileIds.has(tile.id)) tileButton.classList.add('tile-enter');
        nextTileIds.add(tile.id);
        tileButton.setAttribute('aria-label', `数字块 ${tile.value}`);
        tileButton.textContent = String(tile.value);
        tileButton.disabled = state.status !== 'playing';
        cell.append(tileButton);
      } else {
        cell.classList.add('is-empty');
      }

      if (selected?.row === row && selected.col === col) cell.classList.add('is-selected');
      boardElement.append(cell);
    }
  }
  renderedTileIds.clear();
  nextTileIds.forEach((id) => renderedTileIds.add(id));

  scoreElement.textContent = String(state.score);
  bestElement.textContent = String(state.bestScore);
  restartButton.textContent = '重新开始';
  restartButton.disabled = false;

  if (state.status === 'won') {
    endTitle.textContent = '恭喜达成 2048！';
    endCopy.textContent = `本局最终得分：${state.score}`;
    endDialog.hidden = false;
    endDialog.classList.add('is-win');
    setMessage('已达成 2048！本局结束，请开始新游戏。');
  } else if (state.status === 'gameover') {
    endTitle.textContent = '游戏结束';
    endCopy.textContent = `棋盘已满，没有可合并的数字。本局得分：${state.score}`;
    endDialog.hidden = false;
    endDialog.classList.remove('is-win');
    setMessage('没有可合并的数字，请重新开始。');
  } else {
    endDialog.hidden = true;
    endDialog.classList.remove('is-win');
  }
  const accessible = document.querySelector<HTMLElement>('#accessible-board');
  if (accessible) {
    accessible.textContent = state.board.map((row) =>
      row.map((tile) => tile?.value ?? 0).join(', '),
    ).join('; ');
  }
}

function attemptDrop(source: Position, destination: Position): void {
  const previousBoard = state.board;
  const previousSourceId = previousBoard[source.row][source.col]?.id ?? '';
  const previousIds = new Set(previousBoard.flatMap((row) => row
    .filter((tile) => tile !== null)
    .map((tile) => tile.id)));
  const result = applyDrop(state, source, destination, randomSource);
  selected = null;
  if (!result.moved) {
    const messages: Record<string, string> = {
      'empty-source': '这里没有可移动的数字块。',
      'same-cell': '数字块仍在原位，没有变化。',
      'different-value': '只能移动到空格，或合并相同数字。',
      finished: '本局已经结束，请开始新游戏。',
    };
    setMessage(messages[result.reason ?? ''] ?? '操作无效。');
    render();
    return;
  }

  state = result.state;
  if (state.bestScore > bestScore) saveBestScore(state.bestScore);
  render();
  const gainedScore = result.merged
    ? state.board[destination.row][destination.col]?.value ?? 0
    : 0;
  animateSuccessfulDrop(source, destination, result.merged, previousSourceId, previousIds, gainedScore);
  if (state.status === 'won' || state.status === 'gameover') return;
  if (result.merged) {
    setMessage(`合并成功！得分 +${gainedScore}`);
  } else {
    setMessage('移动成功！');
  }
}

function startNewGame(): void {
  state = { ...createNewGame(), bestScore: state.bestScore };
  selected = null;
  pointerStart = null;
  render();
  setMessage('拖动数字块到空格移动，或拖到相同数字上合并。');
}

function handleClick(event: MouseEvent): void {
  if (performance.now() < suppressClickUntil) return;
  const position = positionFromElement(event.target as Element | null);
  if (!position || state.status !== 'playing') return;
  const tile = state.board[position.row][position.col];

  if (!selected) {
    if (tile) {
      selected = position;
      render();
      setMessage(`已选中数字 ${tile.value}。选择空格或相同数字作为目标。`);
    }
    return;
  }

  if (selected.row === position.row && selected.col === position.col) {
    selected = null;
    render();
    setMessage('已取消选择。');
    return;
  }
  attemptDrop(selected, position);
}

boardElement.addEventListener('click', handleClick);
function clearDragVisuals(): void {
  dragGhost?.remove();
  dragGhost = null;
  boardElement.querySelectorAll('.is-drop-target, .is-invalid-target').forEach((element) => {
    element.classList.remove('is-drop-target', 'is-invalid-target');
  });
}

boardElement.addEventListener('pointerdown', (event: PointerEvent) => {
  if (state.status !== 'playing' || event.button !== 0) return;
  const source = positionFromElement(event.target as Element | null);
  if (!source || !state.board[source.row][source.col]) return;
  pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY, source };
  pointerMoved = false;
  const tileElement = (event.target as Element).closest<HTMLElement>('.tile');
  dragSourceValue = state.board[source.row][source.col]?.value ?? 0;
  if (tileElement) {
    dragGhost = document.createElement('div');
    dragGhost.className = 'drag-ghost';
    dragGhost.textContent = tileElement.textContent ?? '';
    dragGhost.style.left = `${event.clientX}px`;
    dragGhost.style.top = `${event.clientY}px`;
    document.body.append(dragGhost);
  }
  cellAt(source)?.classList.add('is-dragging');
});
document.addEventListener('pointermove', (event: PointerEvent) => {
  if (!pointerStart || pointerStart.id !== event.pointerId) return;
  const distance = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
  if (distance > 8) pointerMoved = true;
  if (pointerMoved && dragGhost) {
    dragGhost.style.left = `${event.clientX}px`;
    dragGhost.style.top = `${event.clientY}px`;
    boardElement.querySelectorAll('.is-drop-target, .is-invalid-target').forEach((element) => {
      element.classList.remove('is-drop-target', 'is-invalid-target');
    });
    const target = positionFromElement(document.elementFromPoint(event.clientX, event.clientY));
    if (target && !(target.row === pointerStart.source.row && target.col === pointerStart.source.col)) {
      const targetValue = state.board[target.row][target.col]?.value;
      cellAt(target)?.classList.add(targetValue === undefined || targetValue === dragSourceValue
        ? 'is-drop-target' : 'is-invalid-target');
    }
  }
});
boardElement.addEventListener('pointerup', (event: PointerEvent) => {
  if (!pointerStart || pointerStart.id !== event.pointerId) return;
  const start = pointerStart;
  pointerStart = null;
  cellAt(start.source)?.classList.remove('is-dragging');
  clearDragVisuals();
  if (!pointerMoved) return;
  suppressClickUntil = performance.now() + 450;
  const destination = positionFromElement(event.target as Element | null);
  if (destination) attemptDrop(start.source, destination);
  else {
    selected = null;
    render();
    setMessage('请将数字块放在棋盘内。');
  }
});
document.addEventListener('pointerup', (event: PointerEvent) => {
  if (!pointerStart || pointerStart.id !== event.pointerId ||
      boardElement.contains(event.target as Node)) return;
  const source = pointerStart.source;
  pointerStart = null;
  cellAt(source)?.classList.remove('is-dragging');
  clearDragVisuals();
  if (pointerMoved) {
    suppressClickUntil = performance.now() + 450;
    selected = null;
    render();
    setMessage('请将数字块放在棋盘内。');
  }
});
boardElement.addEventListener('pointercancel', () => {
  if (pointerStart) cellAt(pointerStart.source)?.classList.remove('is-dragging');
  clearDragVisuals();
  pointerStart = null;
  pointerMoved = false;
  selected = null;
  render();
  setMessage('拖动已取消。');
});

boardElement.addEventListener('keydown', (event: KeyboardEvent) => {
  const current = positionFromElement(event.target as Element | null);
  if (!current) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    const offsets: Record<string, Position> = {
      ArrowUp: { row: -1, col: 0 },
      ArrowDown: { row: 1, col: 0 },
      ArrowLeft: { row: 0, col: -1 },
      ArrowRight: { row: 0, col: 1 },
    };
    const offset = offsets[event.key];
    const next = { row: current.row + offset.row, col: current.col + offset.col };
    if (next.row >= 0 && next.row < BOARD_SIZE && next.col >= 0 && next.col < BOARD_SIZE) {
      cellAt(next)?.focus();
    }
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const tile = state.board[current.row][current.col];
    if (!selected && tile) {
      selected = current;
      render();
      cellAt(current)?.focus();
      setMessage(`已选中数字 ${tile.value}。使用方向键选择目标，再按 Enter。`);
    } else if (selected) {
      attemptDrop(selected, current);
      cellAt(current)?.focus();
    }
  }
});

restartButton.addEventListener('click', startNewGame);
newGameButton.addEventListener('click', startNewGame);

// Test-only fixtures are compiled out of production builds.
const devMode = Boolean((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV);
if (devMode) {
  const fixture = new URLSearchParams(window.location.search).get('fixture');
  const fixtures: Record<string, { values: number[][]; score?: number }> = {
    'move-empty': {
      values: [[2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 4]],
    },
    'merge-equal': {
      values: [[2, 0, 0, 0], [0, 8, 0, 0], [0, 0, 0, 0], [0, 0, 0, 2]],
      score: 12,
    },
    'reject-different': {
      values: [[2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 4]],
      score: 12,
    },
    'win-2048': {
      values: [[1024, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 1024]],
    },
  };
  const selectedFixture = fixture ? fixtures[fixture] : undefined;
  if (selectedFixture) {
    randomSource = () => 0.2;
    state = {
      board: boardFromValues(selectedFixture.values),
      score: selectedFixture.score ?? 0,
      bestScore: state.bestScore,
      status: 'playing',
    };
  }
}

render();
setMessage('拖动数字块到空格移动，或拖到相同数字上合并。');
