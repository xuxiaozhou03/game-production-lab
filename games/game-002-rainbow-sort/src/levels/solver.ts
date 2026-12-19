import { boardKey, cloneBoard, isSolved, pour, type Board, type Move } from '../core/water-sort';

export type SolveResult = { solved: true; moves: Move[]; visited: number } | { solved: false; visited: number };
function canonicalKey(board: Board): string {
  return board.map((tube) => tube.join(',')).sort().join('|');
}
export function solveLevel(initial: Board, maxVisited = 500_000): SolveResult {
  const start = cloneBoard(initial);
  const queue: Array<{ board: Board; path: Move[] }> = [{ board: start, path: [] }];
  const seen = new Set([canonicalKey(start)]);
  for (let cursor = 0; cursor < queue.length && seen.size <= maxVisited; cursor += 1) {
    const current = queue[cursor];
    if (isSolved(current.board)) return { solved: true, moves: current.path, visited: seen.size };
    for (let from = 0; from < current.board.length; from += 1) {
      for (let to = 0; to < current.board.length; to += 1) {
        const result = pour(current.board, from, to);
        if (!result) continue;
        const key = canonicalKey(result.board);
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push({ board: result.board, path: [...current.path, result.move] });
      }
    }
  }
  return { solved: false, visited: seen.size };
}
export function replaySolution(initial: Board, moves: Move[]): Board {
  let board = cloneBoard(initial);
  for (const move of moves) {
    const result = pour(board, move.from, move.to);
    if (!result || result.move.amount !== move.amount) throw new Error('Solver returned an invalid move');
    board = result.board;
  }
  return board;
}
export { boardKey };
