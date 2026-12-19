import { expect, test } from '@playwright/test';

test('merge feedback updates score and the full restart button hit area works', async ({ page }) => {
  await page.goto('/?fixture=merge');
  const root = page.locator('#game-root');
  await expect(root).toHaveAttribute('data-game-ready', 'true');
  const canvas = page.locator('canvas');
  const board = await page.evaluate(() => window.__gameDebug?.getBoardRect());
  expect(board).toBeTruthy();

  // Swipe the fixture's two 2-tiles together.
  await page.mouse.move(board!.x + board!.size * 0.78, board!.y + board!.size * 0.13);
  await page.mouse.down();
  await page.mouse.move(board!.x + board!.size * 0.12, board!.y + board!.size * 0.13, { steps: 8 });
  await page.mouse.up();
  await expect(root).toHaveAttribute('data-game-score', '4');

  // Hit near the left edge of the restart button, away from its label.
  const rect = await canvas.boundingBox();
  expect(rect).toBeTruthy();
  await page.mouse.click(rect!.x + rect!.width / 2 - 71, rect!.y + rect!.height - 42);
  await expect(root).toHaveAttribute('data-game-score', '0');
  await expect(root).toHaveAttribute('data-game-moves', '0');
});
