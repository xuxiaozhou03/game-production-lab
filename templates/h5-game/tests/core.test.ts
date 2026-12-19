import { describe, expect, it } from 'vitest';
import { advanceProgress } from '../src/core/progress';

describe('starter example rule', () => {
  it('increments progress until the target score', () => {
    expect(advanceProgress(0, 10)).toBe(1);
    expect(advanceProgress(9, 10)).toBe(10);
    expect(advanceProgress(10, 10)).toBe(10);
  });

  it('rejects invalid score state', () => {
    expect(() => advanceProgress(-1, 10)).toThrow();
    expect(() => advanceProgress(0, 0)).toThrow();
  });
});
