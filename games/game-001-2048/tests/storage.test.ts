import { beforeEach, describe, expect, it } from 'vitest';
import { loadBestScore, saveBestScore } from '../src/game/storage';

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
  clear(): void { this.values.clear(); }
}

describe('best-score persistence', () => {
  let storage: MemoryStorage;
  beforeEach(() => { storage = new MemoryStorage(); });

  it('defaults to zero when no score has been saved', () => {
    expect(loadBestScore(storage as unknown as Storage)).toBe(0);
  });

  it('persists a non-negative best score', () => {
    saveBestScore(320, storage as unknown as Storage);
    expect(loadBestScore(storage as unknown as Storage)).toBe(320);
  });

  it('normalizes malformed and negative stored values to zero', () => {
    storage.setItem('gpl-game-001-drag-merge-best-v1', 'not-a-number');
    expect(loadBestScore(storage as unknown as Storage)).toBe(0);
    storage.setItem('gpl-game-001-drag-merge-best-v1', '-10');
    expect(loadBestScore(storage as unknown as Storage)).toBe(0);
  });

  it('floors values before saving', () => {
    saveBestScore(42.9, storage as unknown as Storage);
    expect(loadBestScore(storage as unknown as Storage)).toBe(42);
  });
});
