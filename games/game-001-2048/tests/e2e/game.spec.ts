import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    __gameDebug?: {
      getSnapshot: () => { values: number[][]; score: number; phase: string; lastInput: string; moves: number; statusText: string };
      getBoardRect: () => { x: number; y: number; size: number; cell: number; gap: number };
    };
  }
}
async function swipe(page: Page, direction: 'left' | 'right' | 'up' | 'down', touch = false): Promise<void> {
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(true);
  const m = await page.evaluate(() => window.__gameDebug!.getBoardRect());
  const cx = m.x + m.size / 2, cy = m.y + m.size / 2, d = m.size * 0.28;
  const start = direction === 'left' ? { x: cx + d, y: cy } :
    direction === 'right' ? { x: cx - d, y: cy } :
    direction === 'up' ? { x: cx, y: cy + d } : { x: cx, y: cy - d };
  const end = direction === 'left' ? { x: cx - d, y: cy } :
    direction === 'right' ? { x: cx + d, y: cy } :
    direction === 'up' ? { x: cx, y: cy - d } : { x: cx, y: cy + d };
  if (touch) {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: start.x, y: start.y, radiusX: 8, radiusY: 8, force: 1 }] });
    for (let i = 1; i <= 8; i += 1) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{
        x: start.x + (end.x - start.x) * i / 8,
        y: start.y + (end.y - start.y) * i / 8, radiusX: 8, radiusY: 8, force: 1,
      }] });
      await page.waitForTimeout(15);
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 8 });
    await page.mouse.up();
  }
}
test('shows a classic 2048 title screen before starting', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(false);
  const canvasRect = await page.locator('canvas').boundingBox();
  const viewport = page.viewportSize()!;
  const startX = (canvasRect?.x ?? 0) + (canvasRect?.width ?? viewport.width) / 2;
  const startY = (canvasRect?.y ?? 0) + (canvasRect?.height ?? viewport.height) * 0.77;
  if (info.project.name === 'mobile-pixel') {
    await page.touchscreen.tap(startX, startY);
  } else {
    await page.mouse.click(startX, startY);
  }
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(true);
  const s = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  expect(s.values.flat().filter(Boolean)).toHaveLength(2);
});
test('moves and merges tiles through an actual left swipe', async ({ page }, info) => {
  await page.goto('/?fixture=swipe-left');
  await expect(page.locator('canvas')).toBeVisible();
  const before = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  await swipe(page, 'left', info.project.name === 'mobile-pixel');
  await expect.poll(() => page.evaluate(() => window.__gameDebug!.getSnapshot().values[0][0])).toBe(4);
  const s = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  console.log('pointer swipe diagnostics', { before, after: s, metrics: await page.evaluate(() => window.__gameDebug!.getBoardRect()) });
  expect(s.values[0][1]).toBe(0);
  expect(s.score).toBe(4);
  expect(s.moves).toBe(1);
  expect(s.lastInput).toBe('swipe-left');
});
test('supports all four keyboard directions', async ({ page }) => {
  for (const [key, direction] of [['ArrowLeft','left'],['ArrowRight','right'],['ArrowUp','up'],['ArrowDown','down']]) {
    await page.goto('/?fixture=key');
    await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(true);
    await page.keyboard.press(key);
    const s = await page.evaluate(() => window.__gameDebug!.getSnapshot());
    expect(s.moves).toBe(1);
    expect(s.lastInput).toBe('key-' + direction);
  }
});
test('ignores a swipe that cannot move any tile', async ({ page }) => {
  await page.goto('/?fixture=no-op');
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(true);
  const before = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  await page.keyboard.press('ArrowLeft');
  const after = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  expect(after.moves).toBe(before.moves);
  expect(after.score).toBe(before.score);
  expect(after.values).toEqual(before.values);
  expect(after.statusText).toContain('无法移动');
});
test('keeps the board sharp at mobile device pixel ratio and narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/?fixture=swipe-left');
  const result = await page.evaluate(() => {
    const canvas = document.querySelector('canvas')!;
    const rect = canvas.getBoundingClientRect();
    return { width: rect.width, pixelWidth: canvas.width, dpr: window.devicePixelRatio,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  expect(result.width).toBeLessThanOrEqual(320);
  expect(result.pixelWidth).toBeGreaterThanOrEqual(Math.round(result.width * Math.min(result.dpr, 3) * 0.9));
  expect(result.overflow).toBe(false);
});
test('supports an actual touch swipe on Pixel 7 emulation', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel');
  await page.goto('/?fixture=swipe-left');
  await expect(page.locator('canvas')).toBeVisible();
  const m = await page.evaluate(() => window.__gameDebug!.getBoardRect());
  const cx = m.x + m.size / 2, cy = m.y + m.size / 2, d = m.size * 0.28;
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx + d, y: cy, radiusX: 8, radiusY: 8, force: 1 }] });
  for (let i = 1; i <= 8; i += 1) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + d - 2 * d * i / 8, y: cy, radiusX: 8, radiusY: 8, force: 1 }] });
    await page.waitForTimeout(15);
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
  await expect.poll(() => page.evaluate(() => window.__gameDebug!.getSnapshot().values[0][0])).toBe(4);
  const s = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  expect(s.score).toBe(4);
  expect(s.lastInput).toBe('swipe-left');
});
