import { describe, expect, it } from 'vitest';
import {
  canMove, createEmptyBoard, hasWon, isValidBoard, moveBoard, spawnTile,
  type Board, type Direction,
} from '../src/game/logic';

const board = (rows: number[][]): Board => rows;

describe('2048 movement rules', () => {
  it.each([
    ['left', [[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], [[4, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]],
    ['right', [[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], [[0, 0, 0, 4], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]],
    ['up', [[2, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], [[4, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]],
    ['down', [[2, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [4, 0, 0, 0]]],
  ] as Array<[Direction, number[][], number[][]]>)('moves %s and merges', (direction, input, expected) => {
    expect(moveBoard(board(input), direction).board).toEqual(expected);
  });

  it('does not merge a newly created tile twice in one move', () => {
    const result = moveBoard(board([
      [2, 2, 4, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]), 'left');
    expect(result.board[0]).toEqual([4, 4, 0, 0]);
    expect(result.scoreGain).toBe(4);
  });

  it('does not change board or score for a no-op move', () => {
    const input = board([
      [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0],
    ]);
    const result = moveBoard(input, 'left');
    expect(result.moved).toBe(false);
    expect(result.scoreGain).toBe(0);
    expect(result.board).toEqual(input);
  });

  it('spawns only into an empty cell and uses 2 or 4', () => {
    const input = board([
      [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0],
    ]);
    const result = spawnTile(input, () => 0);
    expect(result.flat().filter((value) => value !== 0)).toHaveLength(2);
    expect(result.flat().filter((value) => value === 2)).toHaveLength(2);
    expect(result[0][0]).toBe(2);
  });

  it('spawns a 4 for the upper 10 percent of the value roll', () => {
    const result = spawnTile(createEmptyBoard(), (() => {
      const values = [0, 0.95];
      return () => values.shift() ?? 0;
    })());
    expect(result.flat().filter((value) => value === 4)).toHaveLength(1);
  });

  it('detects win and blocked boards', () => {
    expect(hasWon(board([
      [2, 4, 8, 16], [32, 64, 128, 256],
      [512, 1024, 2048, 2], [4, 8, 16, 32],
    ]))).toBe(true);
    expect(canMove(board([
      [2, 4, 2, 4], [4, 2, 4, 2],
      [2, 4, 2, 4], [4, 2, 4, 2],
    ]))).toBe(false);
    expect(canMove(createEmptyBoard())).toBe(true);
  });

  it('validates a 4x4 board of zeroes and powers of two', () => {
    expect(isValidBoard(createEmptyBoard())).toBe(true);
    expect(isValidBoard([[3, 0, 0, 0], ...createEmptyBoard().slice(1)])).toBe(false);
    expect(isValidBoard([[0, 0, 0]])).toBe(false);
  });
});
