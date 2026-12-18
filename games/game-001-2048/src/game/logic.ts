export const BOARD_SIZE = 4;
export const TARGET_TILE = 2048;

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

export interface DropResult {
  state: GameState;
  accepted: boolean;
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

export function isGameOver(board: Board): boolean {
  if (emptyCells(board).length > 0) return false;
  const values = board.flatMap((row) => row.map((tile) => tile?.value ?? null))
    .filter((value): value is number => value !== null);
  return new Set(values).size === values.length;
}

function randomIndex(length: number, rng: RandomSource): number {
  return Math.min(length - 1, Math.max(0, Math.floor(rng() * length)));
}

export function spawnTile(state: GameState, rng: RandomSource = Math.random): GameState {
  const cells = emptyCells(state.board);
  if (cells.length === 0) return state;
  const [row, col] = cells[randomIndex(cells.length, rng)];
  const value = rng() < 0.9 ? 2 : 4;
  const board = cloneBoard(state.board);
  board[row][col] = { id: 'tile-' + state.nextTileId, value };
  return { ...state, board, nextTileId: state.nextTileId + 1 };
}

export function createNewGame(rng: RandomSource = Math.random, bestScore = 0): GameState {
  let state: GameState = {
    board: createEmptyBoard(), score: 0, bestScore, phase: 'playing', nextTileId: 1,
  };
  state = spawnTile(state, rng);
  state = spawnTile(state, rng);
  return state;
}

export function attemptDrop(
  current: GameState,
  source: [number, number],
  destination: [number, number],
  rng: RandomSource = Math.random,
): DropResult {
  const [sr, sc] = source;
  const [tr, tc] = destination;
  const inside = (r: number, c: number) => r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
  if (current.phase !== 'playing' || !inside(sr, sc) || !inside(tr, tc) || (sr === tr && sc === tc)) {
    return { state: current, accepted: false, merged: false, scoreGain: 0 };
  }

  const sourceTile = current.board[sr][sc];
  const targetTile = current.board[tr][tc];
  if (!sourceTile || (targetTile && targetTile.value !== sourceTile.value)) {
    return { state: current, accepted: false, merged: false, scoreGain: 0 };
  }

  const board = cloneBoard(current.board);
  board[sr][sc] = null;
  const merged = targetTile !== null;
  const scoreGain = merged ? sourceTile.value * 2 : 0;
  board[tr][tc] = merged ? { id: sourceTile.id, value: scoreGain } : sourceTile;

  let next: GameState = {
    ...current,
    board,
    score: current.score + scoreGain,
    bestScore: Math.max(current.bestScore, current.score + scoreGain),
  };
  next = spawnTile(next, rng);
  next.phase = hasWon(next.board) ? 'won' : isGameOver(next.board) ? 'gameover' : 'playing';
  return { state: next, accepted: true, merged, scoreGain };
}

export function isValidBoard(value: unknown): value is Board {
  if (!Array.isArray(value) || value.length !== BOARD_SIZE) return false;
  const ids = new Set<string>();
  return value.every((row) => Array.isArray(row) && row.length === BOARD_SIZE && row.every((tile) => {
    if (tile === null) return true;
    if (
      typeof tile !== 'object' || typeof tile.id !== 'string' || tile.id.length === 0 ||
      !Number.isSafeInteger(tile.value) || tile.value < 2 ||
      !Number.isInteger(Math.log2(tile.value)) || ids.has(tile.id)
    ) return false;
    ids.add(tile.id);
    return true;
  }));
}
