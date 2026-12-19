import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
type Debug = { getState: () => { phase: string; level: number; board: string[][]; selected: number | null; busy: boolean }; getTubePoint: (i: number) => { x: number; y: number } };
async function tapLogical(page: Page, x: number, y: number): Promise<void> {
  const box = await page.locator('canvas').boundingBox();
  if (!box) throw new Error('Game canvas missing');
  await page.mouse.click(box.x + x * box.width / 390, box.y + y * box.height / 844);
}
async function tapTube(page: Page, index: number): Promise<void> {
  const point = await page.evaluate((i) => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getTubePoint(i), index);
  const canvas = page.locator('canvas');
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Game canvas missing');
  const scaleX = box.width / 390, scaleY = box.height / 844;
  await page.mouse.click(box.x + point.x * scaleX, box.y + point.y * scaleY);
}
test('boots into a visible playable garden game', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug?: Debug }).__rainbowDebug?.getState().phase)).toBe('title');

  // Phaser renders through WebGL. Reading the canvas with getContext('2d') returns
  // null (and WebGL's drawing buffer may be cleared between frames), so inspect
  // the actual browser-composited canvas screenshot instead.
  const screenshot = await canvas.screenshot();
  const { data, width, height } = PNG.sync.read(screenshot);
  let visiblePixels = 0;
  for (let i = 0; i < data.length; i += 4 * 16) {
    if (data[i + 3] > 0 && data[i] + data[i + 1] + data[i + 2] > 30) visiblePixels += 1;
  }
  expect(width).toBeGreaterThan(100);
  expect(height).toBeGreaterThan(100);
  expect(visiblePixels).toBeGreaterThan(100);
});
test('selects tubes, pours, undoes and restarts with real pointer input', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.querySelector('canvas')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await tapLogical(page, 195, 470);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().phase)).toBe('playing');
  const before = await page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().board);
  await tapTube(page, 0); await tapTube(page, 2);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().board)).not.toEqual(before);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().busy)).toBe(false);
  await tapLogical(page, 70, 730);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().board)).toEqual(before);
  await tapLogical(page, 195, 730);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().board)).toEqual(before);
});
test('supports mobile viewport without horizontal overflow', async ({ page }) => {
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(dimensions.width).toBeLessThanOrEqual(dimensions.client);
});
