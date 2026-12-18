import { expect, test, type Page } from '@playwright/test';

const root = (page: Page) => page.locator('#game-root');
const readNumber = async (page: Page, key: 'gameMoves' | 'gameScore') =>
  Number(await root(page).getAttribute('data-' + key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())));
const readBoard = async (page: Page): Promise<number[][]> =>
  JSON.parse((await root(page).getAttribute('data-game-board')) ?? '[]') as number[][];

async function startGame(page: Page): Promise<void> {
  await page.goto('./');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await expect(root(page)).toHaveAttribute('data-game-ready', 'true');
  await expect(root(page)).toHaveAttribute('data-game-screen', 'menu');
  const canvas = await page.locator('#game-root canvas').boundingBox();
  expect(canvas).not.toBeNull();
  await page.mouse.click(canvas!.x + canvas!.width / 2, canvas!.y + canvas!.height * 0.77);
  await expect(root(page)).toHaveAttribute('data-game-screen', 'playing');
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
