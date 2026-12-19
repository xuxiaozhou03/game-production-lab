import { expect, test, type Page } from '@playwright/test';

async function tap(page: Page, x: number, y: number, useTouch: boolean): Promise<void> {
  if (useTouch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function startGame(page: Page, useTouch: boolean): Promise<void> {
  await page.goto('/');
  const canvas = page.locator('#game canvas');
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Game canvas has no layout box');
  await tap(page, box.x + box.width / 2, box.y + box.height * 0.59, useTouch);
  await expect.poll(() => page.evaluate(() => window.__starterDebug?.getState().phase)).toBe('playing');
}

test('boots into a title scene and captures a visual fixture', async ({ page }, info) => {
  await page.goto('/');
  const canvas = page.locator('#game canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.width > 0 && node.height > 0)).toBe(true);
  await page.screenshot({ path: `test-results/visual/${info.project.name}-title.png` });
});

test('player completes the core loop with real pointer/touch taps', async ({ page }, info) => {
  const useTouch = info.project.name === 'mobile-pixel';
  await startGame(page, useTouch);
  await page.screenshot({ path: `test-results/visual/${info.project.name}-gameplay.png` });

  for (let hit = 1; hit <= 10; hit += 1) {
    const target = await page.evaluate(() => window.__starterDebug?.getTarget());
    expect(target).not.toBeNull();
    const box = await page.locator('#game canvas').boundingBox();
    if (!box || !target) throw new Error('Missing canvas or target');
    await tap(
      page,
      box.x + target.x * box.width / 390,
      box.y + target.y * box.height / 844,
      useTouch,
    );
    if (hit < 10) {
      await expect.poll(() => page.evaluate(() => window.__starterDebug?.getState().score)).toBe(hit);
    }
  }

  await expect.poll(() => page.evaluate(() => window.__starterDebug?.getState().phase)).toBe('result');
  await page.screenshot({ path: `test-results/visual/${info.project.name}-result.png` });

  const resultBox = await page.locator('#game canvas').boundingBox();
  if (!resultBox) throw new Error('Game canvas has no layout box');
  await tap(page, resultBox.x + resultBox.width / 2, resultBox.y + resultBox.height * 0.59, useTouch);
  await expect.poll(() => page.evaluate(() => window.__starterDebug?.getState().phase)).toBe('playing');
  await expect.poll(() => page.evaluate(() => window.__starterDebug?.getState().score)).toBe(0);
});

test('keeps the game canvas within a narrow phone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const result = await page.evaluate(() => ({
    canvasWidth: document.querySelector('canvas')?.getBoundingClientRect().width ?? 0,
    viewportWidth: document.documentElement.clientWidth,
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  expect(result.canvasWidth).toBeLessThanOrEqual(result.viewportWidth);
  expect(result.horizontalOverflow).toBe(false);
});
