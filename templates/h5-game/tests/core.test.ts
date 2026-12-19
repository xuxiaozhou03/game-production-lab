import { describe, expect, it } from 'vitest';

function nextScore(score: number, targetScore: number): number {
  if (!Number.isInteger(score) || score < 0) throw new Error('score must be a non-negative integer');
  return Math.min(score + 1, targetScore);
}

describe('starter example rule', () => {
  it('increments progress until the target score', () => {
    expect(nextScore(0, 10)).toBe(1);
    expect(nextScore(9, 10)).toBe(10);
    expect(nextScore(10, 10)).toBe(10);
  });

  it('rejects invalid score state', () => {
    expect(() => nextScore(-1, 10)).toThrow();
  });
});
