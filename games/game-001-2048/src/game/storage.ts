import { isValidBoard, type Board } from './logic';

const GAME_KEY = 'gpl-game-001-2048-state-v1';
const BEST_KEY = 'gpl-game-001-2048-best-v1';

export interface SavedGame {
  board: Board;
  score: number;
  won: boolean;
  keepPlaying: boolean;
}

export function loadGame(storage: Storage = window.localStorage): SavedGame | null {
  try {
    const raw = storage.getItem(GAME_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const candidate = value as Record<string, unknown>;
    if (
      !isValidBoard(candidate.board) ||
      !Number.isSafeInteger(candidate.score) ||
      (candidate.score as number) < 0 ||
      typeof candidate.won !== 'boolean' ||
      typeof candidate.keepPlaying !== 'boolean'
    ) return null;

    return {
      board: candidate.board.map((row) => [...row]),
      score: candidate.score as number,
      won: candidate.won,
      keepPlaying: candidate.keepPlaying,
    };
  } catch {
    return null;
  }
}

export function saveGame(game: SavedGame, storage: Storage = window.localStorage): void {
  try {
    storage.setItem(GAME_KEY, JSON.stringify(game));
  } catch {
    // Storage can be unavailable or full; the game remains playable for this session.
  }
}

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
    // Best score persistence is optional; never block a game session.
  }
}
