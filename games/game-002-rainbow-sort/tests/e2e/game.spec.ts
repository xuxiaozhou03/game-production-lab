import { expect, test, type Page } from '@playwright/test';
type Debug = { getState: () => { phase: string; level: number; board: string[][]; selected: number | null }; getTubePoint: (i: number) => { x: number; y: number } };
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
  await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug?: Debug }).__rainbowDebug?.getState().phase)).toBe('title');
  const pixels = await page.locator('canvas').evaluate((canvas) => {
    const c = canvas as HTMLCanvasElement; const ctx = c.getContext('2d');
    if (!ctx) return 0;
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let varied = 0; for (let i = 0; i < data.length; i += 64) if (data[i] + data[i + 1] + data[i + 2] > 20) varied++;
    return varied;
  });
  expect(pixels).toBeGreaterThan(100);
});
test('selects tubes, pours, undoes and restarts with real pointer input', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.querySelector('canvas')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await tapLogical(page, 195, 470);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().phase)).toBe('playing');
  const before = await page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().board);
  await tapTube(page, 0); await tapTube(page, 2);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rainbowDebug: Debug }).__rainbowDebug.getState().board)).not.toEqual(before);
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
