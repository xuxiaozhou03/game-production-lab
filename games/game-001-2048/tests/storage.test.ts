import { beforeEach, describe, expect, it } from 'vitest';
import { loadBestScore, loadGame, saveBestScore, saveGame } from '../src/game/storage';
import { createEmptyBoard } from '../src/game/logic';

class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
  clear(): void { this.values.clear(); }
}

describe('local persistence', () => {
  let storage: MemoryStorage;
  beforeEach(() => { storage = new MemoryStorage(); });

  it('saves and restores a valid game', () => {
    const game = { board: createEmptyBoard(), score: 120, won: false, keepPlaying: false };
    saveGame(game, storage as unknown as Storage);
    expect(loadGame(storage as unknown as Storage)).toEqual(game);
  });

  it('ignores malformed game data', () => {
    storage.setItem('gpl-game-001-2048-state-v1', '{broken');
    expect(loadGame(storage as unknown as Storage)).toBeNull();
  });

  it('persists a non-negative best score', () => {
    saveBestScore(320, storage as unknown as Storage);
    expect(loadBestScore(storage as unknown as Storage)).toBe(320);
  });
});
