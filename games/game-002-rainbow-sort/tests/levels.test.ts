import { describe, expect, it } from 'vitest';
import { validateBoard, isSolved } from '../src/core/water-sort';
import { LEVELS } from '../src/levels/levels';
import { replaySolution, solveLevel } from '../src/levels/solver';
describe('fixed level data and solver proofs', () => {
  it('validates and solves every approved level, then replays each proof', () => {
    for (const level of LEVELS) {
      expect(validateBoard(level.tubes), `level ${level.id}`).toEqual([]);
      expect(level.tubes.length).toBe([3, 5, 4, 6, 6][level.id - 1]);
      const proof = solveLevel(level.tubes);
      expect(proof.solved, `level ${level.id} solver`).toBe(true);
      if (proof.solved) expect(isSolved(replaySolution(level.tubes, proof.moves))).toBe(true);
    }
  });
});
