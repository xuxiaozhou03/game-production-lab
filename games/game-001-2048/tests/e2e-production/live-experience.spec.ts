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

async function expectMobileCanvasPixels(page: Page): Promise<void> {
  const canvas = page.locator('#game-root canvas');
  // The scene publishes its ready flag during create(); allow the renderer to paint frames.
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }));
  const screenshot = await canvas.screenshot();
  const pixelReport = await page.evaluate(async (base64Screenshot) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + base64Screenshot;
    await image.decode();
    const sample = document.createElement('canvas');
    sample.width = image.width;
    sample.height = image.height;
    const context = sample.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Unable to inspect the rendered mobile canvas.');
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
  const canvasSize = await canvas.evaluate((element) => ({
    width: (element as HTMLCanvasElement).width,
    height: (element as HTMLCanvasElement).height,
  }));
  const bounds = await canvas.boundingBox();
  const rendererDiagnostics = await canvas.evaluate((element) => {
    const target = element as HTMLCanvasElement;
    const gl = (target.getContext('webgl2') || target.getContext('webgl')) as WebGLRenderingContext | null;
    return {
      dpr: window.devicePixelRatio,
      backingWidth: target.width,
      backingHeight: target.height,
      cssWidth: target.getBoundingClientRect().width,
      cssHeight: target.getBoundingClientRect().height,
      context: gl ? 'webgl' : target.getContext('2d') ? '2d' : 'unavailable',
      webglVersion: gl ? gl.getParameter(gl.VERSION) : null,
      contextLost: gl ? gl.isContextLost() : null,
      background: getComputedStyle(target).backgroundColor,
    };
  });
  console.log('mobile production canvas diagnostics', { pixelReport, rendererDiagnostics });
  console.log('Phaser mobile scale metrics', await root(page).getAttribute('data-game-render-metrics'));
  expect(bounds).not.toBeNull();
  // Phaser's backing store is device-pixel sized; the CSS box remains viewport-sized.
  const expectedDpr = Math.min(await page.evaluate(() => window.devicePixelRatio || 1), 3);
  expect(bounds!.width).toBeGreaterThan(200);
  expect(bounds!.height).toBeGreaterThan(300);
  expect(canvasSize.width).toBeGreaterThanOrEqual(Math.floor(bounds!.width * expectedDpr * 0.9));
  expect(canvasSize.width).toBeLessThanOrEqual(Math.ceil(bounds!.width * expectedDpr * 1.1));
  expect(canvasSize.height).toBeGreaterThanOrEqual(Math.floor(bounds!.height * expectedDpr * 0.9));
  expect(canvasSize.height).toBeLessThanOrEqual(Math.ceil(bounds!.height * expectedDpr * 1.1));
  expect(pixelReport.colors, 'mobile canvas must contain rendered game colors, not a uniform blank frame').toBeGreaterThan(35);
  expect(pixelReport.visiblePixels, 'mobile canvas must contain visible game artwork').toBeGreaterThan(500);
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
  if (testInfo.project.name === 'mobile-pixel') await expectMobileCanvasPixels(page);
  await testInfo.attach('production-menu-canvas.png', {
    body: canvasFrame,
    contentType: 'image/png',
  });
  await saveEvidence(page, testInfo, 'production-menu.png');

  await page.mouse.click(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height * 0.77);
  await expect(root(page)).toHaveAttribute('data-game-screen', 'playing');
  if (testInfo.project.name === 'mobile-pixel') await expectMobileBoardLayout(page);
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
