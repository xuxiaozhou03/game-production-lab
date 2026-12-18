import { expect, test, type Page, type TestInfo } from '@playwright/test';

const productionUrl = 'https://xuxiaozhou03.github.io/game-production-lab/games/2048/';
const root = (page: Page) => page.locator('#game-root');
const readBoard = async (page: Page): Promise<number[][]> =>
  JSON.parse((await root(page).getAttribute('data-game-board')) ?? '[]') as number[][];
const readMoves = async (page: Page): Promise<number> =>
  Number(await root(page).getAttribute('data-game-moves'));

async function saveEvidence(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  const path = testInfo.outputPath(name);
  await page.screenshot({ path, fullPage: true, animations: 'disabled' });
  await testInfo.attach(name, { path, contentType: 'image/png' });
}

async function openProductionGame(page: Page, testInfo: TestInfo): Promise<void> {
  await page.goto(productionUrl, { waitUntil: 'networkidle' });
  await expect(page).toHaveTitle(/2048/);
  await expect(root(page)).toBeVisible();
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await expect(root(page)).toHaveAttribute('data-game-ready', 'true');
  await expect(root(page)).toHaveAttribute('data-game-screen', 'menu');

  const canvas = page.locator('#game-root canvas');
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.width).toBeGreaterThan(200);
  expect(bounds!.height).toBeGreaterThan(300);
  expect(bounds!.width).toBeLessThanOrEqual((page.viewportSize()?.width ?? 0) + 1);
  expect(bounds!.height).toBeLessThanOrEqual((page.viewportSize()?.height ?? 0) + 1);

  // A visible canvas alone can still be a blank game: retain a real rendered frame as evidence.
  const canvasFrame = await canvas.screenshot();
  expect(canvasFrame.byteLength).toBeGreaterThan(5_000);
  await testInfo.attach('production-menu-canvas.png', {
    body: canvasFrame,
    contentType: 'image/png',
  });
  await saveEvidence(page, testInfo, 'production-menu.png');

  await page.mouse.click(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height * 0.77);
  await expect(root(page)).toHaveAttribute('data-game-screen', 'playing');
  const board = await readBoard(page);
  expect(board).toHaveLength(4);
  expect(board.every((row) => row.length === 4)).toBe(true);
  expect(board.flat().filter(Boolean)).toHaveLength(2);
  await saveEvidence(page, testInfo, 'production-playing.png');
}

test('LIVE production experience: loads, renders, starts and accepts directional gameplay', async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const failedSameOriginResponses: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.url().startsWith(productionUrl) && response.status() >= 400) {
      failedSameOriginResponses.push(response.status() + ' ' + response.url());
    }
  });

  await openProductionGame(page, testInfo);
  const initialBoard = await readBoard(page);
  let acceptedMoves = 0;
  for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) {
    await page.keyboard.press(key);
    await expect(root(page)).toHaveAttribute('data-game-last-input', 'key-' + key.slice(5).toLowerCase());
    if (await readMoves(page) > 0) acceptedMoves += 1;
  }
  expect(acceptedMoves).toBeGreaterThan(0);
  expect((await readBoard(page)).flat().filter(Boolean).length).toBeGreaterThanOrEqual(2);
  expect(await readBoard(page)).not.toEqual(initialBoard);
  await saveEvidence(page, testInfo, 'production-after-input.png');

  expect(pageErrors, 'uncaught browser exceptions').toEqual([]);
  expect(consoleErrors, 'browser console errors').toEqual([]);
  expect(failedSameOriginResponses, 'failed production asset responses').toEqual([]);
});

test('LIVE production mobile experience: accepts a real touch swipe', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'Touch test runs on the Pixel mobile profile.');
  await openProductionGame(page, testInfo);

  const viewport = page.viewportSize()!;
  const session = await page.context().newCDPSession(page);
  const start = { x: viewport.width * 0.76, y: viewport.height * 0.53 };
  const end = { x: viewport.width * 0.24, y: viewport.height * 0.53 };
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ ...start, radiusX: 8, radiusY: 8, force: 1 }],
  });
  for (let i = 1; i <= 8; i += 1) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{
        x: start.x + (end.x - start.x) * i / 8,
        y: start.y,
        radiusX: 8,
        radiusY: 8,
        force: 1,
      }],
    });
    await page.waitForTimeout(15);
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
  await expect(root(page)).toHaveAttribute('data-game-last-input', 'swipe-left');
  await saveEvidence(page, testInfo, 'production-after-touch.png');
});
