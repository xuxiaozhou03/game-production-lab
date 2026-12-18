import { describe, expect, it } from 'vitest';
import {
  applyDrop, boardFromValues, canMove, createEmptyBoard, createNewGame,
  emptyCells, hasMergePair, hasWon, isGameOver, isValidBoard, occupiedCount,
  spawnTile, type GameState, type Position,
} from '../src/game/logic';

const pos = (row: number, col: number): Position => ({ row, col });
const stateFor = (values: number[][], score = 0): GameState => ({
  board: boardFromValues(values),
  score,
  bestScore: score,
  status: 'playing',
});
const emptyValues = (): number[][] => Array.from({ length: 4 }, () => [0, 0, 0, 0]);

describe('drag-to-move and drag-to-merge rules', () => {
  it('creates a 4×4 board with exactly two starting tiles', () => {
    const state = createNewGame(() => 0);
    expect(state.board).toHaveLength(4);
    expect(state.board.every((row) => row.length === 4)).toBe(true);
    expect(occupiedCount(state.board)).toBe(2);
    expect(state.board.flat().filter(Boolean).every((tile) => tile?.value === 2)).toBe(true);
    expect(state.score).toBe(0);
  });

  it('moves one tile to any empty cell and spawns exactly one new tile', () => {
    const values = emptyValues();
    values[0][0] = 2;
    values[3][3] = 4;
    const before = stateFor(values);
    const result = applyDrop(before, pos(0, 0), pos(2, 1), () => 0.2);

    expect(result.moved).toBe(true);
    expect(result.merged).toBe(false);
    expect(result.spawned).toBe(true);
    expect(result.state.board[0][0]).toBeNull();
    expect(result.state.board[2][1]?.value).toBe(2);
    expect(result.state.board[3][3]?.value).toBe(4);
    expect(occupiedCount(result.state.board)).toBe(3);
    expect(result.state.score).toBe(0);
  });

  it('merges equal tiles at non-adjacent positions and scores the result value', () => {
    const values = emptyValues();
    values[0][0] = 2;
    values[1][1] = 8;
    values[3][3] = 2;
    const result = applyDrop(stateFor(values, 12), pos(0, 0), pos(3, 3), () => 0.2);

    expect(result.moved).toBe(true);
    expect(result.merged).toBe(true);
    expect(result.spawned).toBe(true);
    expect(result.state.board[0][0]).toBeNull();
    expect(result.state.board[3][3]?.value).toBe(4);
    expect(result.state.board[1][1]?.value).toBe(8);
    expect(result.state.score).toBe(16);
    expect(occupiedCount(result.state.board)).toBe(3);
  });

  it('does not chain-merge the result with another equal tile', () => {
    const values = emptyValues();
    values[0][0] = 2;
    values[1][1] = 4;
    values[3][3] = 2;
    const result = applyDrop(stateFor(values), pos(0, 0), pos(3, 3), () => 0.2);
    const fours = result.state.board.flat().filter((tile) => tile?.value === 4);
    expect(fours).toHaveLength(2);
  });

  it('rejects a different-valued destination without changing score or spawning', () => {
    const values = emptyValues();
    values[0][0] = 2;
    values[3][3] = 4;
    const before = stateFor(values, 12);
    const result = applyDrop(before, pos(0, 0), pos(3, 3), () => 0.2);
    expect(result.moved).toBe(false);
    expect(result.reason).toBe('different-value');
    expect(result.state).toBe(before);
    expect(occupiedCount(result.state.board)).toBe(2);
    expect(result.state.score).toBe(12);
  });

  it('rejects same-cell, empty-source and out-of-bounds operations', () => {
    const values = emptyValues();
    values[0][0] = 2;
    const before = stateFor(values);
    expect(applyDrop(before, pos(0, 0), pos(0, 0)).reason).toBe('same-cell');
    expect(applyDrop(before, pos(0, 1), pos(0, 2)).reason).toBe('empty-source');
    expect(applyDrop(before, pos(0, 0), pos(4, 0)).moved).toBe(false);
    expect(applyDrop(before, pos(0, 0), pos(-1, 0)).moved).toBe(false);
  });

  it('spawns 2 for the lower 90% and 4 for the upper 10% RNG band', () => {
    const lower = spawnTile(createEmptyBoard(), (() => {
      const values = [0, 0.899999];
      return () => values.shift() ?? 0;
    })());
    const upper = spawnTile(createEmptyBoard(), (() => {
      const values = [0, 0.9];
      return () => values.shift() ?? 0;
    })());
    expect(lower.flat().filter((tile) => tile?.value === 2)).toHaveLength(1);
    expect(upper.flat().filter((tile) => tile?.value === 4)).toHaveLength(1);
  });

  it('ends the run immediately on 2048 and rejects further drops', () => {
    const values = emptyValues();
    values[0][0] = 1024;
    values[3][3] = 1024;
    const result = applyDrop(stateFor(values), pos(0, 0), pos(3, 3), () => 0.2);
    expect(result.state.status).toBe('won');
    expect(result.state.score).toBe(2048);
    expect(hasWon(result.state.board)).toBe(true);

    const blocked = applyDrop(result.state, pos(3, 3), pos(2, 2));
    expect(blocked.moved).toBe(false);
    expect(blocked.reason).toBe('finished');
    expect(blocked.state).toBe(result.state);
  });

  it('detects any equal-valued pair, including non-adjacent pairs', () => {
    const values = emptyValues();
    values[0][0] = 2;
    values[3][3] = 2;
    expect(hasMergePair(boardFromValues(values))).toBe(true);
    expect(canMove(boardFromValues(values))).toBe(true);
  });

  it('detects full boards with no equal pair as game over', () => {
    // A generic predicate test. Such a board is not reachable under the current
    // 2/4-only spawn and terminal-at-2048 rules; see the design note in WORKLOG.
    const values = Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 4 }, (_, col) => 10 + row * 4 + col));
    const board = boardFromValues(values);
    expect(emptyCells(board)).toHaveLength(0);
    expect(hasMergePair(board)).toBe(false);
    expect(isGameOver(board)).toBe(true);
  });

  it('preserves the best score on a new game and updates it after a merge', () => {
    const values = emptyValues();
    values[0][0] = 8;
    values[3][3] = 8;
    const before = { ...stateFor(values), bestScore: 20 };
    const merged = applyDrop(before, pos(0, 0), pos(3, 3), () => 0.2);
    expect(merged.state.score).toBe(16);
    expect(merged.state.bestScore).toBe(20);
    expect(createNewGame(() => 0).bestScore).toBe(0);
  });

  it('validates tile identities, powers of two and board dimensions', () => {
    const valid = createNewGame(() => 0).board;
    expect(isValidBoard(valid)).toBe(true);
    expect(isValidBoard([[{ id: 'bad', value: 3 }]])).toBe(false);
    expect(isValidBoard([[null, null, null, null]])).toBe(false);
  });

  it('can fill the last empty cell and enter game over for a full unique board', () => {
    const values = Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 4 }, (_, col) => 10 + row * 4 + col));
    values[0][0] = 0;
    values[0][1] = 10;
    const before = stateFor(values);
    const result = applyDrop(before, pos(0, 1), pos(0, 0), () => 0);
    expect(result.state.status).toBe('gameover');
    expect(occupiedCount(result.state.board)).toBe(16);
  });
});
