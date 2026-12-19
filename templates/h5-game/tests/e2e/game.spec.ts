import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    __starterDebug?: {
      getState: () => { phase: string; score: number; target: { x: number; y: number } | null };
      getTarget: () => { x: number; y: number } | null;
    };
  }
}

async function startGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#game canvas')).toBeVisible();
  const box = await page.locator('#game canvas').boundingBox();
  if (!box) throw new Error('Game canvas has no layout box');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.59);
  await expect.poll(() => page.evaluate(() => window.__starterDebug?.getState().phase)).toBe('playing');
}

test('boots into a designed title scene and captures the visual fixture', async ({ page }, info) => {
  await page.goto('/');
  const canvas = page.locator('#game canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.width > 0 && node.height > 0)).toBe(true);
  await page.screenshot({ path: `test-results/visual/${info.project.name}-title.png` });
});

test('player can complete the core loop with actual pointer input', async ({ page }, info) => {
  await startGame(page);
  for (let hit = 1; hit <= 10; hit += 1) {
    const target = await page.evaluate(() => window.__starterDebug?.getTarget());
    expect(target).not.toBeNull();
    const box = await page.locator('#game canvas').boundingBox();
    if (!box || !target) throw new Error('Missing canvas or target');
    await page.mouse.click(box.x + target.x * box.width / 390, box.y + target.y * box.height / 844);
    if (hit < 10) {
      await expect.poll(() => page.evaluate(() => window.__starterDebug?.getState().score)).toBe(hit);
    }
  }
  await expect(page.getByText('NICE RUN!')).toBeVisible();
  await page.screenshot({ path: `test-results/visual/${info.project.name}-result.png` });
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
