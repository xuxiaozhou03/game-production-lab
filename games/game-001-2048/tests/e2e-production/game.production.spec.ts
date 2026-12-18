import { expect, test, type Page } from '@playwright/test';

const root = (page: Page) => page.locator('#game-root');
const readNumber = async (page: Page, key: 'gameMoves' | 'gameScore') =>
  Number(await root(page).getAttribute('data-' + key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())));
const readBoard = async (page: Page): Promise<number[][]> =>
  JSON.parse((await root(page).getAttribute('data-game-board')) ?? '[]') as number[][];

async function expectMobileCanvasPixels(page: Page): Promise<void> {
  const canvas = page.locator('#game-root canvas');
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }));
  const screenshot = await canvas.screenshot();
  const report = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + base64;
    await image.decode();
    const sample = document.createElement('canvas');
    sample.width = image.width;
    sample.height = image.height;
    const context = sample.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Unable to inspect mobile game pixels.');
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, sample.width, sample.height).data;
    const colors = new Set<string>();
    let visiblePixels = 0;
    for (let y = 0; y < sample.height; y += 3) {
      for (let x = 0; x < sample.width; x += 3) {
        const offset = (y * sample.width + x) * 4;
        const r = pixels[offset], g = pixels[offset + 1], b = pixels[offset + 2], a = pixels[offset + 3];
        colors.add([r >> 3, g >> 3, b >> 3].join(','));
        if (a > 200 && (Math.abs(r - 23) + Math.abs(g - 27) + Math.abs(b - 36) > 28)) visiblePixels += 1;
      }
    }
    return { width: image.width, height: image.height, colors: colors.size, visiblePixels };
  }, screenshot.toString('base64'));
  const renderer = await canvas.evaluate((element) => {
    const target = element as HTMLCanvasElement;
    return { twoD: Boolean(target.getContext('2d')), width: target.width, height: target.height };
  });
  console.log('local mobile production canvas pixels', { report, renderer });
  console.log('Phaser mobile scale metrics', await root(page).getAttribute('data-game-render-metrics'));
  expect(report.colors, 'mobile production preview must contain game colors').toBeGreaterThan(35);
  expect(report.visiblePixels, 'mobile production preview must contain visible game artwork').toBeGreaterThan(500);
}

async function expectMobileBoardLayout(page: Page): Promise<void> {
  const layout = JSON.parse((await root(page).getAttribute('data-game-board-rect')) ?? 'null') as
    { x: number; y: number; size: number; viewportWidth: number; viewportHeight: number } | null;
  expect(layout, 'mobile game must publish its logical board layout').not.toBeNull();
  const viewport = page.viewportSize()!;
  expect(layout!.viewportWidth).toBeGreaterThan(300);
  expect(layout!.viewportWidth).toBeLessThanOrEqual(viewport.width + 2);
  expect(layout!.size).toBeGreaterThan(layout!.viewportWidth * 0.85);
  expect(layout!.size).toBeLessThan(layout!.viewportWidth);
  expect(Math.abs(layout!.x + layout!.size / 2 - layout!.viewportWidth / 2)).toBeLessThan(1);
  expect(layout!.y).toBeGreaterThan(80);
  expect(layout!.y + layout!.size).toBeLessThan(layout!.viewportHeight - 80);
}

async function startGame(page: Page): Promise<void> {
  await page.goto('./');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await expect(root(page)).toHaveAttribute('data-game-ready', 'true');
  await expect(root(page)).toHaveAttribute('data-game-screen', 'menu');
  const canvas = await page.locator('#game-root canvas').boundingBox();
  expect(canvas).not.toBeNull();
  await page.mouse.click(canvas!.x + canvas!.width / 2, canvas!.y + canvas!.height * 0.77);
  await expect(root(page)).toHaveAttribute('data-game-screen', 'playing');
  if (await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)) {
    await expectMobileCanvasPixels(page);
    await expectMobileBoardLayout(page);
  }
}

test('production bundle renders a visible game and starts a real round', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await startGame(page);
  await expect(page).toHaveTitle(/2048/);
  const board = await readBoard(page);
  expect(board).toHaveLength(4);
  expect(board.flat().filter(Boolean)).toHaveLength(2);
  const canvas = await page.locator('#game-root canvas').boundingBox();
  const viewport = page.viewportSize()!;
  expect(canvas!.width).toBeGreaterThan(200);
  expect(canvas!.height).toBeGreaterThan(300);
  expect(canvas!.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(canvas!.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(pageErrors).toEqual([]);
});

test('production layout ignores an invalid oversized innerHeight', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => 100000 });
  });
  await startGame(page);
  const canvas = await page.locator('#game-root canvas').boundingBox();
  const viewport = page.viewportSize()!;
  expect(canvas).not.toBeNull();
  expect(canvas!.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(canvas!.height).toBeGreaterThan(300);
});

test('production gameplay responds to all four directional keys', async ({ page }) => {
  await startGame(page);
  const directions = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  let acceptedMoves = 0;
  for (const key of directions) {
    const before = await readNumber(page, 'gameMoves');
    await page.keyboard.press(key);
    await expect(root(page)).toHaveAttribute('data-game-last-input', 'key-' + key.slice(5).toLowerCase());
    const after = await readNumber(page, 'gameMoves');
    expect(after).toBeGreaterThanOrEqual(before);
    if (after > before) acceptedMoves += 1;
  }
  expect(acceptedMoves).toBeGreaterThan(0);
  expect((await readBoard(page)).flat().filter(Boolean).length).toBeGreaterThanOrEqual(2);
});

test('production mobile build accepts a real touch swipe', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel');
  await startGame(page);
  const viewport = page.viewportSize()!;
  const session = await page.context().newCDPSession(page);
  const start = { x: viewport.width * 0.76, y: viewport.height * 0.53 };
  const end = { x: viewport.width * 0.24, y: viewport.height * 0.53 };
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...start, radiusX: 8, radiusY: 8, force: 1 }] });
  for (let i = 1; i <= 8; i += 1) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{
      x: start.x + (end.x - start.x) * i / 8, y: start.y, radiusX: 8, radiusY: 8, force: 1,
    }] });
    await page.waitForTimeout(15);
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
  await expect(root(page)).toHaveAttribute('data-game-last-input', 'swipe-left');
  expect(await readNumber(page, 'gameMoves')).toBeGreaterThanOrEqual(0);
});
