import { expect, test } from '@playwright/test';

test('loads the game and supports keyboard movement and restart', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Number Merge' })).toBeVisible();
  const canvas = page.locator('#game-board canvas');
  await expect(canvas).toBeVisible();

  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#score')).toBeVisible();
  await page.getByRole('button', { name: '重新开始' }).click();
  await expect(page.locator('#game-message')).toContainText('使用方向键');
});

test('fits the game board on a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const board = page.locator('#game-board');
  await expect(board).toBeVisible();
  const box = await board.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(375);
});
