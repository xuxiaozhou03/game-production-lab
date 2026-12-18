import { describe, expect, it } from 'vitest';
import {
  attemptDrop, createEmptyBoard, createNewGame, isGameOver, isValidBoard, type GameState,
} from '../src/game/logic';

function stateWith(entries: Array<[number, number, number]>, score = 0): GameState {
  const board = createEmptyBoard();
  entries.forEach(([row, col, value], index) => { board[row][col] = { id: 't' + index, value }; });
  return { board, score, bestScore: score, phase: 'playing', nextTileId: entries.length + 1 };
}

describe('drag-and-drop merge rules', () => {
  it('starts with two tiles and uses 2/4 spawn probabilities', () => {
    const twos = createNewGame(() => 0.01);
    expect(twos.board.flat().filter(Boolean)).toHaveLength(2);
    expect(twos.board.flat().filter(Boolean).every((tile) => tile?.value === 2)).toBe(true);
    const fours = createNewGame(() => 0.95);
    expect(fours.board.flat().filter(Boolean).every((tile) => tile?.value === 4)).toBe(true);
  });

  it('moves one tile to any empty cell and spawns exactly once', () => {
    const result = attemptDrop(stateWith([[0, 0, 2]]), [0, 0], [3, 3], () => 0.99);
    expect(result.accepted).toBe(true);
    expect(result.merged).toBe(false);
    expect(result.state.board[0][0]).toBeNull();
    expect(result.state.board[3][3]?.value).toBe(2);
    expect(result.state.board.flat().filter(Boolean)).toHaveLength(2);
    expect(result.state.score).toBe(0);
  });

  it('merges equal non-adjacent tiles at the destination and scores the result', () => {
    const result = attemptDrop(stateWith([[0, 0, 2], [3, 3, 2]]), [0, 0], [3, 3], () => 0.99);
    expect(result.accepted).toBe(true);
    expect(result.merged).toBe(true);
    expect(result.state.board[0][0]).toBeNull();
    expect(result.state.board[3][3]?.value).toBe(4);
    expect(result.state.score).toBe(4);
    expect(result.state.board.flat().filter(Boolean)).toHaveLength(2);
  });

  it('rejects different values without changing state or spawning', () => {
    const current = stateWith([[0, 0, 2], [2, 2, 4]]);
    const result = attemptDrop(current, [0, 0], [2, 2], () => 0);
    expect(result.accepted).toBe(false);
    expect(result.state).toBe(current);
    expect(result.state.board.flat().filter(Boolean)).toHaveLength(2);
  });

  it('rejects same-cell, empty-source and out-of-bounds drops', () => {
    const current = stateWith([[0, 0, 2]]);
    expect(attemptDrop(current, [0, 0], [0, 0]).accepted).toBe(false);
    expect(attemptDrop(current, [1, 1], [2, 2]).accepted).toBe(false);
    expect(attemptDrop(current, [0, 0], [4, 0]).accepted).toBe(false);
  });

  it('wins at 2048 and blocks further actions', () => {
    const result = attemptDrop(stateWith([[0, 0, 1024], [3, 3, 1024]]), [0, 0], [3, 3], () => 0);
    expect(result.state.phase).toBe('won');
    expect(result.state.board[3][3]?.value).toBe(2048);
    expect(result.state.score).toBe(2048);
    expect(attemptDrop(result.state, [3, 3], [2, 2]).accepted).toBe(false);
  });

  it('detects full-board game over across all positions, not adjacent only', () => {
    const board = createEmptyBoard();
    let value = 2;
    for (let row = 0; row < 4; row += 1) for (let col = 0; col < 4; col += 1) {
      board[row][col] = { id: 'u' + value, value }; value *= 2;
    }
    expect(isGameOver(board)).toBe(true);
  });

  it('keeps a full board playable if any equal pair exists anywhere', () => {
    const board = createEmptyBoard();
    let value = 2;
    for (let row = 0; row < 4; row += 1) for (let col = 0; col < 4; col += 1) {
      board[row][col] = { id: 'p' + row + '-' + col, value }; value *= 2;
    }
    board[3][3] = { id: 'duplicate', value: 2 };
    expect(isGameOver(board)).toBe(false);
  });

  it('requires unique stable tile IDs', () => {
    const board = createEmptyBoard();
    board[0][0] = { id: 'same', value: 2 };
    board[0][1] = { id: 'same', value: 4 };
    expect(isValidBoard(board)).toBe(false);
  });
});
