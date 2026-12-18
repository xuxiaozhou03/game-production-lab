export const BOARD_SIZE = 4;
export const TARGET_TILE = 2048;

export type Direction = 'left' | 'right' | 'up' | 'down';
export type Board = number[][];

export interface MoveResult {
  board: Board;
  moved: boolean;
  scoreGain: number;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => Array<number>(BOARD_SIZE).fill(0));
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

function coordinatesForLine(direction: Direction, line: number): Array<[number, number]> {
  return Array.from({ length: BOARD_SIZE }, (_, index): [number, number] => {
    switch (direction) {
      case 'left': return [line, index];
      case 'right': return [line, BOARD_SIZE - 1 - index];
      case 'up': return [index, line];
      case 'down': return [BOARD_SIZE - 1 - index, line];
    }
  });
}

export function moveBoard(board: Board, direction: Direction): MoveResult {
  const next = createEmptyBoard();
  let scoreGain = 0;

  for (let line = 0; line < BOARD_SIZE; line += 1) {
    const coordinates = coordinatesForLine(direction, line);
    const values = coordinates
      .map(([row, col]) => board[row][col])
      .filter((value) => value !== 0);

    const merged: number[] = [];
    for (let index = 0; index < values.length; index += 1) {
      if (values[index] === values[index + 1]) {
        const value = values[index] * 2;
        merged.push(value);
        scoreGain += value;
        index += 1;
      } else {
        merged.push(values[index]);
      }
    }

    coordinates.forEach(([row, col], index) => {
      next[row][col] = merged[index] ?? 0;
    });
  }

  const moved = next.some((row, rowIndex) =>
    row.some((value, colIndex) => value !== board[rowIndex][colIndex]),
  );

  return { board: next, moved, scoreGain };
}

export function emptyCells(board: Board): Array<[number, number]> {
  const cells: Array<[number, number]> = [];
  board.forEach((row, rowIndex) => row.forEach((value, colIndex) => {
    if (value === 0) cells.push([rowIndex, colIndex]);
  }));
  return cells;
}

export function spawnTile(board: Board, rng: () => number = Math.random): Board {
  const cells = emptyCells(board);
  if (cells.length === 0) return cloneBoard(board);

  const position = Math.min(cells.length - 1, Math.floor(rng() * cells.length));
  const [row, col] = cells[position];
  const value = rng() < 0.9 ? 2 : 4;
  const next = cloneBoard(board);
  next[row][col] = value;
  return next;
}

export function hasWon(board: Board): boolean {
  return board.some((row) => row.some((value) => value >= TARGET_TILE));
}

export function canMove(board: Board): boolean {
  if (emptyCells(board).length > 0) return true;

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const value = board[row][col];
      if (row + 1 < BOARD_SIZE && board[row + 1][col] === value) return true;
      if (col + 1 < BOARD_SIZE && board[row][col + 1] === value) return true;
    }
  }
  return false;
}

export function isValidBoard(value: unknown): value is Board {
  if (!Array.isArray(value) || value.length !== BOARD_SIZE) return false;
  return value.every((row) =>
    Array.isArray(row) &&
    row.length === BOARD_SIZE &&
    row.every((cell) => Number.isSafeInteger(cell) && cell >= 0 &&
      (cell === 0 || Number.isInteger(Math.log2(cell)))),
  );
}

export function createNewGame(rng: () => number = Math.random): Board {
  return spawnTile(spawnTile(createEmptyBoard(), rng), rng);
}
