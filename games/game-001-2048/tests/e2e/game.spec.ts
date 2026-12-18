import { expect, test, type Locator, type Page } from '@playwright/test';

const cell = (page: Page, row: number, col: number): Locator =>
  page.getByTestId(`cell-${row}-${col}`);
const tileIn = (page: Page, row: number, col: number): Locator =>
  cell(page, row, col).locator('button.tile');

async function drag(page: Page, source: Locator, destination: Locator): Promise<void> {
  const from = await source.boundingBox();
  const to = await destination.boundingBox();
  if (!from || !to) throw new Error('Drag source or destination is not visible.');
  const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  const end = { x: to.x + to.width / 2, y: to.y + to.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + (end.x - start.x) * 0.45, start.y + (end.y - start.y) * 0.45, { steps: 4 });
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
}

test('fresh game shows a 4×4 board, two tiles and zero score', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Number Merge' })).toBeVisible();
  await expect(page.getByTestId('game-board').getByRole('gridcell')).toHaveCount(16);
  await expect(page.locator('[data-testid^="tile-"]')).toHaveCount(2);
  await expect(page.getByTestId('score')).toHaveText('0');
});

test('player drags an individual tile to a distant empty cell', async ({ page }) => {
  await page.goto('/?fixture=move-empty');
  await drag(page, tileIn(page, 0, 0), cell(page, 2, 1));
  await expect(cell(page, 0, 0)).toHaveAttribute('data-value', '');
  await expect(cell(page, 2, 1)).toHaveAttribute('data-value', '2');
  await expect(cell(page, 3, 3)).toHaveAttribute('data-value', '4');
  await expect(page.locator('[data-testid^="tile-"]')).toHaveCount(3);
  await expect(page.getByTestId('score')).toHaveText('0');
});

test('player merges equal tiles at non-adjacent positions and gains result-value score', async ({ page }) => {
  await page.goto('/?fixture=merge-equal');
  await drag(page, tileIn(page, 0, 0), cell(page, 3, 3));
  await expect(cell(page, 0, 0)).toHaveAttribute('data-value', '');
  await expect(cell(page, 3, 3)).toHaveAttribute('data-value', '4');
  await expect(cell(page, 1, 1)).toHaveAttribute('data-value', '8');
  await expect(page.getByTestId('score')).toHaveText('16');
  await expect(page.locator('[data-testid^="tile-"]')).toHaveCount(3);
  await expect(cell(page, 3, 3).locator('.tile')).toHaveClass(/tile-merge/);
  await expect(page.locator('.tile-spawn')).toHaveCount(1);
  await expect(page.getByTestId('score')).toHaveClass(/score-pop/);
});

test('different-valued drop is rejected without spawning', async ({ page }) => {
  await page.goto('/?fixture=reject-different');
  await drag(page, tileIn(page, 0, 0), cell(page, 3, 3));
  await expect(cell(page, 0, 0)).toHaveAttribute('data-value', '2');
  await expect(cell(page, 3, 3)).toHaveAttribute('data-value', '4');
  await expect(page.locator('[data-testid^="tile-"]')).toHaveCount(2);
  await expect(page.getByTestId('score')).toHaveText('12');
  await expect(page.getByTestId('game-status')).toContainText('只能移动到空格');
});

test('drop outside the board returns the tile and does not spawn', async ({ page }) => {
  await page.goto('/?fixture=move-empty');
  const source = tileIn(page, 0, 0);
  const box = await source.boundingBox();
  const outside = await page.locator('.footer').boundingBox();
  if (!box || !outside) throw new Error('Expected source and outside target.');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(outside.x + 8, outside.y + 8, { steps: 8 });
  await page.mouse.up();
  await expect(cell(page, 0, 0)).toHaveAttribute('data-value', '2');
  await expect(page.locator('[data-testid^="tile-"]')).toHaveCount(2);
});

test('2048 victory ends the run and requires a new game', async ({ page }) => {
  await page.goto('/?fixture=win-2048');
  await drag(page, tileIn(page, 0, 0), cell(page, 3, 3));
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveClass(/is-win/);
  await expect(page.getByRole('heading', { name: '恭喜达成 2048！' })).toBeVisible();
  await expect(page.getByTestId('score')).toHaveText('2048');
  await expect(page.locator('[data-testid^="tile-"]:disabled')).toHaveCount(2);
  await page.getByRole('button', { name: '开始新游戏' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('[data-testid^="tile-"]')).toHaveCount(2);
  await expect(page.getByTestId('score')).toHaveText('0');
  await expect(page.getByTestId('best-score')).toHaveText('2048');
  await expect(page.locator('[data-testid^="tile-"]:disabled')).toHaveCount(0);
});

test('mobile touch pointer drag moves a tile and layout has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?fixture=move-empty');
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.width);

  await page.evaluate(() => {
    const source = document.querySelector<HTMLElement>('[data-row="0"][data-col="0"] button.tile');
    const target = document.querySelector<HTMLElement>('[data-row="2"][data-col="1"]');
    if (!source || !target) throw new Error('Touch drag fixture is missing elements.');
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const sx = from.left + from.width / 2;
    const sy = from.top + from.height / 2;
    const tx = to.left + to.width / 2;
    const ty = to.top + to.height / 2;
    const dispatch = (element: EventTarget, type: string, x: number, y: number) =>
      element.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch',
        isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1,
        clientX: x, clientY: y,
      }));
    dispatch(source, 'pointerdown', sx, sy);
    dispatch(document, 'pointermove', (sx + tx) / 2, (sy + ty) / 2);
    dispatch(document, 'pointermove', tx, ty);
    dispatch(target, 'pointerup', tx, ty);
  });
  await expect(cell(page, 2, 1)).toHaveAttribute('data-value', '2');
  await expect(page.locator('[data-testid^="tile-"]')).toHaveCount(3);
});

test('keyboard user can select a tile, navigate to a distant target and confirm', async ({ page }) => {
  await page.goto('/?fixture=move-empty');
  await cell(page, 0, 0).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(cell(page, 2, 2)).toHaveAttribute('data-value', '');
  await expect(cell(page, 3, 2)).toHaveAttribute('data-value', '2');
});
