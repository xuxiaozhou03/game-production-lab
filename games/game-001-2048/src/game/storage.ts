import { isValidBoard, type Board } from './logic';

const BEST_KEY = 'gpl-game-001-drag-merge-best-v1';

export function loadBestScore(storage: Storage = window.localStorage): number {
  try {
    const value = Number(storage.getItem(BEST_KEY) ?? 0);
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number, storage: Storage = window.localStorage): void {
  try {
    storage.setItem(BEST_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Best-score persistence is optional and must never block play.
  }
}

export function isPersistableBoard(value: unknown): value is Board {
  return isValidBoard(value);
}
