export const BOARD_SIZE = 4;
export const TARGET_TILE = 2048;

export type Direction = 'up' | 'down' | 'left' | 'right';
export interface Tile { id: string; value: number }
export type Board = Array<Array<Tile | null>>;
export type GamePhase = 'playing' | 'won' | 'gameover';
export interface GameState {
  board: Board;
  score: number;
  bestScore: number;
  phase: GamePhase;
  nextTileId: number;
}
export interface MoveResult {
  state: GameState;
  accepted: boolean;
  moved: boolean;
  merged: boolean;
  scoreGain: number;
}
export type RandomSource = () => number;

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => Array<Tile | null>(BOARD_SIZE).fill(null));
}
export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((tile) => tile ? { ...tile } : null));
}
export function emptyCells(board: Board): Array<[number, number]> {
  const cells: Array<[number, number]> = [];
  board.forEach((row, r) => row.forEach((tile, c) => { if (!tile) cells.push([r, c]); }));
  return cells;
}
export function hasWon(board: Board): boolean {
  return board.some((row) => row.some((tile) => tile !== null && tile.value >= TARGET_TILE));
}
export function canMove(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const tile = board[row][col];
      if (!tile) return true;
      if (col + 1 < BOARD_SIZE && board[row][col + 1]?.value === tile.value) return true;
      if (row + 1 < BOARD_SIZE && board[row + 1][col]?.value === tile.value) return true;
    }
  }
  return false;
}
export function isGameOver(board: Board): boolean {
  return !canMove(board);
}
function randomIndex(length: number, rng: RandomSource): number {
  return Math.min(length - 1, Math.max(0, Math.floor(rng() * length)));
}
export function spawnTile(state: GameState, rng: RandomSource = Math.random): GameState {
  const cells = emptyCells(state.board);
  if (!cells.length) return state;
  const [row, col] = cells[randomIndex(cells.length, rng)];
  const value = rng() < 0.9 ? 2 : 4;
  const board = cloneBoard(state.board);
  board[row][col] = { id: 'tile-' + state.nextTileId, value };
  return { ...state, board, nextTileId: state.nextTileId + 1 };
}
export function createNewGame(rng: RandomSource = Math.random, bestScore = 0): GameState {
  let state: GameState = { board: createEmptyBoard(), score: 0, bestScore, phase: 'playing', nextTileId: 1 };
  state = spawnTile(state, rng);
  state = spawnTile(state, rng);
  return state;
}

function lineCoordinates(direction: Direction, index: number): Array<[number, number]> {
  return Array.from({ length: BOARD_SIZE }, (_, offset) => {
    switch (direction) {
      case 'left': return [index, offset];
      case 'right': return [index, BOARD_SIZE - 1 - offset];
      case 'up': return [offset, index];
      case 'down': return [BOARD_SIZE - 1 - offset, index];
    }
  });
}

/** Resolve one classic 2048 swipe. Each tile may merge at most once per swipe. */
export function attemptMove(
  current: GameState,
  direction: Direction,
  rng: RandomSource = Math.random,
): MoveResult {
  if (current.phase !== 'playing') {
    return { state: current, accepted: false, moved: false, merged: false, scoreGain: 0 };
  }
  const board = cloneBoard(current.board);
  let scoreGain = 0;
  let merged = false;
  let moved = false;

  for (let index = 0; index < BOARD_SIZE; index += 1) {
    const coordinates = lineCoordinates(direction, index);
    const tiles = coordinates.map(([r, c]) => board[r][c]).filter((tile): tile is Tile => tile !== null);
    const resolved: Tile[] = [];
    for (let i = 0; i < tiles.length; i += 1) {
      const currentTile = tiles[i];
      const nextTile = tiles[i + 1];
      if (nextTile && currentTile.value === nextTile.value) {
        const value = currentTile.value * 2;
        resolved.push({ id: currentTile.id, value });
        scoreGain += value;
        merged = true;
        i += 1;
      } else {
        resolved.push(currentTile);
      }
    }
    coordinates.forEach(([r, c], offset) => {
      const tile = resolved[offset] ?? null;
      if (board[r][c]?.id !== tile?.id || board[r][c]?.value !== tile?.value) moved = true;
      board[r][c] = tile;
    });
  }

  if (!moved) {
    return { state: current, accepted: false, moved: false, merged: false, scoreGain: 0 };
  }

  let next: GameState = {
    ...current,
    board,
    score: current.score + scoreGain,
    bestScore: Math.max(current.bestScore, current.score + scoreGain),
  };
  next = spawnTile(next, rng);
  next.phase = hasWon(next.board) ? 'won' : isGameOver(next.board) ? 'gameover' : 'playing';
  return { state: next, accepted: true, moved: true, merged, scoreGain };
}

export function isValidBoard(value: unknown): value is Board {
  if (!Array.isArray(value) || value.length !== BOARD_SIZE) return false;
  const ids = new Set<string>();
  return value.every((row) => Array.isArray(row) && row.length === BOARD_SIZE && row.every((tile) => {
    if (tile === null) return true;
    if (typeof tile !== 'object' || typeof tile.id !== 'string' || tile.id.length === 0 ||
      !Number.isSafeInteger(tile.value) || tile.value < 2 ||
      !Number.isInteger(Math.log2(tile.value)) || ids.has(tile.id)) return false;
    ids.add(tile.id);
    return true;
  }));
}
