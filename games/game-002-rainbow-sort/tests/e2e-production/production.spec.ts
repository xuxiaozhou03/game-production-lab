import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';

async function clickLogical(page: Page, x: number, y: number): Promise<void> {
  const canvas = page.locator('canvas');
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Rainbow Sort canvas is missing');
  await page.mouse.click(bounds.x + x * bounds.width / 390, bounds.y + y * bounds.height / 844);
}

async function expectRenderedCanvas(page: Page): Promise<void> {
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  const screenshot = await canvas.screenshot();
  expect(screenshot.byteLength).toBeGreaterThan(5_000);
  const image = PNG.sync.read(screenshot);
  let visiblePixels = 0;
  const sampled = new Set<string>();
  for (let i = 0; i < image.data.length; i += 4 * 12) {
    const r = image.data[i], g = image.data[i + 1], b = image.data[i + 2], a = image.data[i + 3];
    if (a > 200 && r + g + b > 60) visiblePixels++;
    sampled.add(`${r >> 4},${g >> 4},${b >> 4}`);
  }
  expect(image.width).toBeGreaterThan(200);
  expect(image.height).toBeGreaterThan(300);
  expect(visiblePixels).toBeGreaterThan(500);
  expect(sampled.size).toBeGreaterThan(12);
}

test('LIVE Pages game loads, renders and accepts a real pour on desktop and mobile', async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const failedAssets: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('response', response => {
    if (response.url().startsWith('https://xuxiaozhou03.github.io/game-production-lab/') && response.status() >= 400) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page).toHaveTitle(/彩虹分装|Rainbow Sort/);
  await expectRenderedCanvas(page);
  const beforeStart = await page.locator('canvas').screenshot();

  await clickLogical(page, 195, 470);
  await page.waitForTimeout(250);
  const afterStart = await page.locator('canvas').screenshot();
  expect(afterStart.equals(beforeStart)).toBe(false);

  // The first level uses three columns; these centers match the interactive E2E scenario.
  await clickLogical(page, 91, 365);
  await clickLogical(page, 299, 365);
  await page.waitForTimeout(750);
  const afterPour = await page.locator('canvas').screenshot();
  expect(afterPour.equals(afterStart)).toBe(false);
  expect(pageErrors, 'uncaught page exceptions').toEqual([]);
  expect(consoleErrors, 'browser console errors').toEqual([]);
  expect(failedAssets, 'failed same-origin requests').toEqual([]);
});
