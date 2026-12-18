import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    __gameDebug?: {
      getSnapshot: () => { values: number[][]; score: number; phase: string; lastInput: string; pointersTotal: number };
      getBoardRect: () => { x: number; y: number; size: number; cell: number; gap: number };
    };
    __touchProbe?: { start: number; move: number; end: number; lastX: number; lastY: number };
  }
}

async function dragCell(page: Page, source: [number, number], target: [number, number]): Promise<void> {
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(true);
  const metrics = await page.evaluate(() => window.__gameDebug!.getBoardRect());
  const center = (row: number, col: number) => ({
    x: metrics.x + metrics.gap + col * (metrics.cell + metrics.gap) + metrics.cell / 2,
    y: metrics.y + metrics.gap + row * (metrics.cell + metrics.gap) + metrics.cell / 2,
  });
  const from = center(source[0], source[1]);
  const to = center(target[0], target[1]);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}

async function touchDragCell(page: Page, source: [number, number], target: [number, number]): Promise<void> {
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(true);
  const metrics = await page.evaluate(() => window.__gameDebug!.getBoardRect());
  const center = (row: number, col: number) => ({
    x: metrics.x + metrics.gap + col * (metrics.cell + metrics.gap) + metrics.cell / 2,
    y: metrics.y + metrics.gap + row * (metrics.cell + metrics.gap) + metrics.cell / 2,
  });
  const from = center(source[0], source[1]);
  const to = center(target[0], target[1]);
  await page.evaluate(() => {
    window.__touchProbe = { start: 0, move: 0, end: 0, lastX: 0, lastY: 0 };
    const canvas = document.querySelector('canvas')!;
    canvas.addEventListener('touchstart', (event) => { window.__touchProbe!.start += 1; window.__touchProbe!.lastX = event.changedTouches[0].clientX; window.__touchProbe!.lastY = event.changedTouches[0].clientY; });
    canvas.addEventListener('touchmove', (event) => { window.__touchProbe!.move += 1; window.__touchProbe!.lastX = event.changedTouches[0].clientX; window.__touchProbe!.lastY = event.changedTouches[0].clientY; });
    canvas.addEventListener('touchend', () => { window.__touchProbe!.end += 1; });
  });
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: from.x, y: from.y, radiusX: 8, radiusY: 8, force: 1 }],
  });
  await page.waitForTimeout(40);
  for (let step = 1; step <= 8; step += 1) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{
        x: from.x + (to.x - from.x) * step / 8,
        y: from.y + (to.y - from.y) * step / 8,
        radiusX: 8,
        radiusY: 8,
        force: 1,
      }],
    });
    await page.waitForTimeout(20);
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(40);
  await session.detach();
  const probe = await page.evaluate(() => window.__touchProbe);
  expect(probe?.start).toBeGreaterThan(0);
  expect(probe?.move).toBeGreaterThan(0);
  expect(probe?.end).toBeGreaterThan(0);
}

test('shows the arcade title screen before starting a new run', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(false);
  const viewport = page.viewportSize()!;
  await page.mouse.click(viewport.width / 2, viewport.height * 0.76);
  await expect.poll(() => page.evaluate(() => Boolean(window.__gameDebug))).toBe(true);
  const snapshot = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  expect(snapshot.phase).toBe('playing');
  expect(snapshot.values.flat().filter((value) => value !== 0)).toHaveLength(2);
});

test('renders Phaser canvas and merges a tile through a real pointer drag', async ({ page }) => {
  await page.goto('/?fixture=merge');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await dragCell(page, [0, 0], [2, 2]);
  await expect.poll(() => page.evaluate(() => window.__gameDebug!.getSnapshot().values[2][2])).toBe(4);
  const snapshot = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  expect(snapshot.values[0][0]).toBe(0);
  expect(snapshot.score).toBe(4);
  expect(snapshot.phase).toBe('playing');
});

test('rejects a different-valued destination without spawning', async ({ page }) => {
  await page.goto('/?fixture=different');
  await dragCell(page, [0, 0], [2, 2]);
  const snapshot = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  expect(snapshot.values[0][0]).toBe(2);
  expect(snapshot.values[2][2]).toBe(4);
  expect(snapshot.values.flat().filter((value) => value !== 0)).toHaveLength(2);
  expect(snapshot.score).toBe(0);
});

test('keeps the game canvas inside a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    canvas: document.querySelector('canvas')!.getBoundingClientRect().width,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  expect(dimensions.canvas).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.overflow).toBe(false);
});

test('supports a real touch drag on Pixel 7 emulation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel');
  await page.goto('/?fixture=merge');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await touchDragCell(page, [0, 0], [2, 2]);
  const snapshot = await page.evaluate(() => window.__gameDebug!.getSnapshot());
  const probe = await page.evaluate(() => window.__touchProbe);
  console.log('touch diagnostics', { snapshot, probe });
  expect(snapshot.values[2][2]).toBe(4);
  expect(snapshot.values[0][0]).toBe(0);
  expect(snapshot.score).toBe(4);
});
