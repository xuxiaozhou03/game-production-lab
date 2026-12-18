export const BOARD_SIZE = 4;
export const TARGET_TILE = 2048;

export interface Tile {
  id: string;
  value: number;
}
export type Cell = Tile | null;
export type Board = Cell[][];
export type GameStatus = 'playing' | 'won' | 'gameover';
export type Position = { row: number; col: number };

export interface GameState {
  board: Board;
  score: number;
  bestScore: number;
  status: GameStatus;
}
export interface DropResult {
  state: GameState;
  moved: boolean;
  merged: boolean;
  spawned: boolean;
  reason?: 'empty-source' | 'same-cell' | 'different-value' | 'finished';
}

let nextTileId = 1;
function makeTile(value: number): Tile {
  return { id: `tile-${nextTileId++}`, value };
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => Array<Cell>(BOARD_SIZE).fill(null));
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((tile) => tile ? { ...tile } : null));
}

export function occupiedCount(board: Board): number {
  return board.reduce((count, row) => count + row.filter(Boolean).length, 0);
}

export function emptyCells(board: Board): Position[] {
  const cells: Position[] = [];
  board.forEach((row, rowIndex) => row.forEach((tile, colIndex) => {
    if (!tile) cells.push({ row: rowIndex, col: colIndex });
  }));
  return cells;
}

export function spawnTile(board: Board, rng: () => number = Math.random): Board {
  const cells = emptyCells(board);
  if (cells.length === 0) return cloneBoard(board);
  const positionRoll = Math.max(0, Math.min(0.999999999, rng()));
  const valueRoll = Math.max(0, Math.min(0.999999999, rng()));
  const position = cells[Math.floor(positionRoll * cells.length)];
  const next = cloneBoard(board);
  next[position.row][position.col] = makeTile(valueRoll < 0.9 ? 2 : 4);
  return next;
}

export function createNewGame(rng: () => number = Math.random): GameState {
  let board = createEmptyBoard();
  board = spawnTile(board, rng);
  board = spawnTile(board, rng);
  return { board, score: 0, bestScore: 0, status: 'playing' };
}

export function hasWon(board: Board): boolean {
  return board.some((row) => row.some((tile) => (tile?.value ?? 0) >= TARGET_TILE));
}

/** Any equal-valued pair is mergeable; adjacency is deliberately irrelevant. */
export function hasMergePair(board: Board): boolean {
  const seen = new Set<number>();
  for (const row of board) {
    for (const tile of row) {
      if (!tile) continue;
      if (seen.has(tile.value)) return true;
      seen.add(tile.value);
    }
  }
  return false;
}

export function isGameOver(board: Board): boolean {
  return emptyCells(board).length === 0 && !hasMergePair(board);
}

export function canMove(board: Board): boolean {
  return emptyCells(board).length > 0 || hasMergePair(board);
}

export function isInsideBoard(position: Position): boolean {
  return Number.isInteger(position.row) && Number.isInteger(position.col) &&
    position.row >= 0 && position.row < BOARD_SIZE &&
    position.col >= 0 && position.col < BOARD_SIZE;
}

export function applyDrop(
  current: GameState,
  source: Position,
  destination: Position,
  rng: () => number = Math.random,
): DropResult {
  if (current.status !== 'playing') {
    return { state: current, moved: false, merged: false, spawned: false, reason: 'finished' };
  }
  if (!isInsideBoard(source) || !isInsideBoard(destination)) {
    return { state: current, moved: false, merged: false, spawned: false, reason: 'empty-source' };
  }
  const sourceTile = current.board[source.row][source.col];
  if (!sourceTile) {
    return { state: current, moved: false, merged: false, spawned: false, reason: 'empty-source' };
  }
  if (source.row === destination.row && source.col === destination.col) {
    return { state: current, moved: false, merged: false, spawned: false, reason: 'same-cell' };
  }

  const targetTile = current.board[destination.row][destination.col];
  if (targetTile && targetTile.value !== sourceTile.value) {
    return { state: current, moved: false, merged: false, spawned: false, reason: 'different-value' };
  }

  const board = cloneBoard(current.board);
  board[source.row][source.col] = null;
  const merged = Boolean(targetTile);
  const mergedValue = merged ? sourceTile.value * 2 : sourceTile.value;
  board[destination.row][destination.col] = merged
    ? makeTile(mergedValue)
    : { ...sourceTile };

  const score = current.score + (merged ? mergedValue : 0);
  const bestScore = Math.max(current.bestScore, score);
  const beforeSpawn = board;
  const spawnedBoard = emptyCells(board).length > 0 ? spawnTile(board, rng) : cloneBoard(board);
  const spawned = occupiedCount(spawnedBoard) > occupiedCount(beforeSpawn);
  const status: GameStatus = hasWon(spawnedBoard)
    ? 'won'
    : isGameOver(spawnedBoard)
      ? 'gameover'
      : 'playing';

  return {
    state: { board: spawnedBoard, score, bestScore, status },
    moved: true,
    merged,
    spawned,
  };
}

export function isValidBoard(value: unknown): value is Board {
  if (!Array.isArray(value) || value.length !== BOARD_SIZE) return false;
  return value.every((row) =>
    Array.isArray(row) &&
    row.length === BOARD_SIZE &&
    row.every((cell) => cell === null ||
      (typeof cell === 'object' && cell !== null &&
        typeof (cell as Tile).id === 'string' &&
        (cell as Tile).id.length > 0 &&
        Number.isSafeInteger((cell as Tile).value) &&
        (cell as Tile).value > 0 &&
        Number.isInteger(Math.log2((cell as Tile).value))),
    ),
  );
}

export function boardFromValues(values: number[][]): Board {
  return values.map((row) => row.map((value) => value === 0 ? null : makeTile(value)));
}
