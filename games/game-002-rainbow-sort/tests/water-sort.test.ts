import { describe, expect, it } from 'vitest';
import { canPour, getTopRunLength, isSolved, pour, validateBoard } from '../src/core/water-sort';
describe('water sort rules', () => {
  it('moves the complete top run without mixing colors', () => {
    const board = [['coral', 'aqua', 'aqua'], []];
    const result = pour(board, 0, 1);
    expect(result?.move.amount).toBe(2);
    expect(result?.board).toEqual([['coral'], ['aqua', 'aqua']]);
    expect(board).toEqual([['coral', 'aqua', 'aqua'], []]);
  });
  it('limits a pour to remaining target capacity', () => {
    const result = pour([['coral', 'coral', 'coral'], ['coral', 'coral', 'coral']], 0, 1);
    expect(result?.move.amount).toBe(1);
  });
  it('rejects self, empty source, full target and mismatched top color', () => {
    expect(canPour([['coral'], []], 0, 0)).toBe(false);
    expect(canPour([[], []], 0, 1)).toBe(false);
    expect(canPour([['coral'], ['aqua', 'aqua', 'aqua', 'aqua']], 0, 1)).toBe(false);
    expect(canPour([['coral'], ['aqua']], 0, 1)).toBe(false);
  });
  it('allows empty and same-color targets', () => {
    expect(canPour([['coral'], []], 0, 1)).toBe(true);
    expect(canPour([['coral'], ['coral']], 0, 1)).toBe(true);
  });
  it('recognizes only empty or full monochrome tubes as solved', () => {
    expect(isSolved([[], ['coral', 'coral', 'coral', 'coral']])).toBe(true);
    expect(isSolved([['coral', 'coral'], []])).toBe(false);
  });
  it('validates capacity and four units per color', () => {
    expect(validateBoard([['coral', 'coral', 'coral', 'coral'], []])).toEqual([]);
    expect(validateBoard([['coral'], []])).toContain('Color coral has 1 units; expected 4');
  });
  it('counts contiguous top color units', () => {
    expect(getTopRunLength(['coral', 'aqua', 'aqua'])).toBe(2);
  });
});
