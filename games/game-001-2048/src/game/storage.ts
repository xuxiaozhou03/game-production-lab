const BEST_KEY = 'gpl-game-001-number-merge-best-v2';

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
    // Persistence is optional; storage failure must never block play.
  }
}
