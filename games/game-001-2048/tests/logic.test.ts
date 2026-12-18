import { describe, expect, it } from 'vitest';
import { attemptMove, createEmptyBoard, createNewGame, isGameOver, type Direction, type GameState } from '../src/game/logic';

function stateWith(entries: Array<[number, number, number]>, score = 0): GameState {
  const board = createEmptyBoard();
  entries.forEach(([row, col, value], index) => { board[row][col] = { id: 't' + index, value }; });
  return { board, score, bestScore: score, phase: 'playing', nextTileId: entries.length + 1 };
}
const noSpawn = () => 0.99;

describe('classic directional 2048 rules', () => {
  it('starts with two tiles and spawns 2/4 at deterministic probability boundaries', () => {
    const twos = createNewGame(() => 0.01);
    expect(twos.board.flat().filter(Boolean)).toHaveLength(2);
    expect(twos.board.flat().filter((tile) => tile?.value === 2)).toHaveLength(2);
    const fours = createNewGame(() => 0.95);
    expect(fours.board.flat().filter((tile) => tile?.value === 4)).toHaveLength(2);
  });
  it.each<Direction>(['left', 'right', 'up', 'down'])('moves and compacts tiles toward %s', (direction) => {
    const result = attemptMove(stateWith([[1, 1, 2], [1, 3, 4]]), direction, noSpawn);
    expect(result.accepted).toBe(true);
    expect(result.state.board.flat().filter(Boolean)).toHaveLength(3);
    expect(result.state.board.flat().some((tile) => tile?.value === 2)).toBe(true);
  });
  it('merges a pair once, awards the resulting value and spawns once', () => {
    const result = attemptMove(stateWith([[0, 0, 2], [0, 2, 2]]), 'left', noSpawn);
    expect(result.accepted).toBe(true);
    expect(result.merged).toBe(true);
    expect(result.state.board[0][0]?.value).toBe(4);
    expect(result.state.board[0][1]).toBeNull();
    expect(result.state.score).toBe(4);
    expect(result.state.board.flat().filter(Boolean)).toHaveLength(2);
  });
  it('does not chain-merge a newly created tile in the same swipe', () => {
    const result = attemptMove(stateWith([[0, 0, 2], [0, 1, 2], [0, 2, 4]]), 'left', noSpawn);
    expect(result.state.board[0][0]?.value).toBe(4);
    expect(result.state.board[0][1]?.value).toBe(4);
    expect(result.state.score).toBe(4);
  });
  it('merges pairs once from the movement edge', () => {
    const result = attemptMove(stateWith([[0, 0, 2], [0, 1, 2], [0, 2, 2], [0, 3, 2]]), 'left', noSpawn);
    expect(result.state.board[0][0]?.value).toBe(4);
    expect(result.state.board[0][1]?.value).toBe(4);
    expect(result.state.score).toBe(8);
  });
  it('does not spawn or score when a swipe cannot change the board', () => {
    const current = stateWith([[0, 0, 2], [1, 0, 4]]);
    const result = attemptMove(current, 'left', noSpawn);
    expect(result.accepted).toBe(false);
    expect(result.state).toBe(current);
    expect(result.state.score).toBe(0);
  });
  it('does not merge unequal values', () => {
    const result = attemptMove(stateWith([[0, 0, 2], [0, 1, 4]]), 'left', noSpawn);
    expect(result.state.board[0][0]?.value).toBe(2);
    expect(result.state.board[0][1]?.value).toBe(4);
    expect(result.merged).toBe(false);
  });
  it('wins at 2048 and blocks later moves', () => {
    const result = attemptMove(stateWith([[0, 0, 1024], [0, 1, 1024]]), 'left', noSpawn);
    expect(result.state.phase).toBe('won');
    expect(result.state.board[0][0]?.value).toBe(2048);
    expect(result.state.score).toBe(2048);
    expect(attemptMove(result.state, 'right').accepted).toBe(false);
  });
  it('ends only when no legal directional move remains', () => {
    const board = createEmptyBoard();
    const values = [2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];
    board.forEach((row, r) => row.forEach((_, c) => { row[c] = { id: r + '-' + c, value: values[r * 4 + c] }; }));
    expect(isGameOver(board)).toBe(true);
    board[0][0] = { id: 'same', value: 2 };
    board[0][1] = { id: 'same2', value: 2 };
    expect(isGameOver(board)).toBe(false);
  });
  it('preserves best score and updates it on merge', () => {
    const result = attemptMove({ ...stateWith([[0,0,2],[0,1,2]]), bestScore: 100 }, 'left', noSpawn);
    expect(result.state.bestScore).toBe(100);
    expect(result.state.score).toBe(4);
  });
});
