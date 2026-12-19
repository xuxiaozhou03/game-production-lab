export const TUBE_CAPACITY = 4;
export type Tube = string[];
export type Board = Tube[];
export type Move = { from: number; to: number; amount: number };
export type MoveResult = { board: Board; move: Move } | null;

export function cloneBoard(board: Board): Board {
  return board.map((tube) => [...tube]);
}

export function isSolved(board: Board): boolean {
  return board.every((tube) => tube.length === 0 ||
    (tube.length === TUBE_CAPACITY && tube.every((color) => color === tube[0])));
}

export function isCompletedTube(tube: Tube): boolean {
  return tube.length === TUBE_CAPACITY && tube.every((color) => color === tube[0]);
}

export function getTopRunLength(tube: Tube): number {
  if (!tube.length) return 0;
  const color = tube[tube.length - 1];
  let count = 0;
  for (let i = tube.length - 1; i >= 0 && tube[i] === color; i -= 1) count += 1;
  return count;
}

export function canPour(board: Board, from: number, to: number): boolean {
  if (from === to || from < 0 || to < 0 || from >= board.length || to >= board.length) return false;
  const source = board[from];
  const target = board[to];
  if (!source?.length || !target || target.length >= TUBE_CAPACITY || isCompletedTube(source)) return false;
  return target.length === 0 || target[target.length - 1] === source[source.length - 1];
}

export function pour(board: Board, from: number, to: number): MoveResult {
  if (!canPour(board, from, to)) return null;
  const next = cloneBoard(board);
  const source = next[from];
  const target = next[to];
  const amount = Math.min(getTopRunLength(source), TUBE_CAPACITY - target.length);
  const color = source[source.length - 1];
  for (let i = 0; i < amount; i += 1) target.push(source.pop()!);
  if (target.some((item) => item !== color)) throw new Error('Pour invariant violated');
  return { board: next, move: { from, to, amount } };
}

export function boardKey(board: Board): string {
  return board.map((tube) => tube.join(',')).join('|');
}

export function validateBoard(board: Board): string[] {
  const errors: string[] = [];
  if (!board.length) errors.push('Board must contain at least one tube');
  board.forEach((tube, index) => {
    if (tube.length > TUBE_CAPACITY) errors.push(`Tube ${index} exceeds capacity`);
    if (tube.some((color) => typeof color !== 'string' || !color)) errors.push(`Tube ${index} has invalid color`);
  });
  const counts = new Map<string, number>();
  board.flat().forEach((color) => counts.set(color, (counts.get(color) ?? 0) + 1));
  counts.forEach((count, color) => {
    if (count !== TUBE_CAPACITY) errors.push(`Color ${color} has ${count} units; expected ${TUBE_CAPACITY}`);
  });
  return errors;
}
