import { expect, test } from '@playwright/test';

test('game audio unlocks, merge cues are scheduled, and merge haptics fire', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as Window & { __vibrationPatterns?: Array<number | number[]> };
    w.__vibrationPatterns = [];
    Object.defineProperty(Navigator.prototype, 'vibrate', {
      configurable: true,
      value: (pattern: number | number[]) => {
        w.__vibrationPatterns?.push(pattern);
        return true;
      },
    });
  });
  await page.goto('/?fixture=merge');
  const root = page.locator('#game-root');
  await expect(root).toHaveAttribute('data-game-ready', 'true');
  await expect(root).toHaveAttribute('data-game-sound-enabled', 'true');

  const canvas = page.locator('canvas');
  const rect = await canvas.boundingBox();
  expect(rect).toBeTruthy();

  // Tap the dedicated sound control in the upper-right HUD.
  await page.mouse.click(rect!.x + rect!.width - 34, rect!.y + 38);
  await expect(root).toHaveAttribute('data-game-sound-enabled', 'false');

  // Turn sound back on and perform an actual merge swipe.
  await page.mouse.click(rect!.x + rect!.width - 34, rect!.y + 38);
  await expect(root).toHaveAttribute('data-game-sound-enabled', 'true');
  const board = await page.evaluate(() => window.__gameDebug?.getBoardRect());
  expect(board).toBeTruthy();
  await page.mouse.move(board!.x + board!.size * 0.78, board!.y + board!.size * 0.13);
  await page.mouse.down();
  await page.mouse.move(board!.x + board!.size * 0.12, board!.y + board!.size * 0.13, { steps: 8 });
  await page.mouse.up();
  await expect(root).toHaveAttribute('data-game-score', '4');
  await expect(root).toHaveAttribute('data-game-last-sound', 'merge');
  await expect(root).toHaveAttribute('data-game-audio-scheduled', /[1-9]/);
  await expect(root).toHaveAttribute('data-game-vibration-count', '1');
  const patterns = await page.evaluate(() =>
    (window as Window & { __vibrationPatterns?: Array<number | number[]> }).__vibrationPatterns ?? [],
  );
  expect(patterns).toHaveLength(1);
  expect(patterns[0]).toEqual([16, 24, 18]);
});
