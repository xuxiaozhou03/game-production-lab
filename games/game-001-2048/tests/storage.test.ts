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

  it('persists the best score', () => {
    saveBestScore(320, storage as unknown as Storage);
    expect(loadBestScore(storage as unknown as Storage)).toBe(320);
  });

  it('normalizes invalid and negative stored values', () => {
    storage.setItem('gpl-game-001-number-merge-best-v2', 'not-a-number');
    expect(loadBestScore(storage as unknown as Storage)).toBe(0);
    saveBestScore(-10, storage as unknown as Storage);
    expect(loadBestScore(storage as unknown as Storage)).toBe(0);
  });
});
