import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';

test('single-game workspace keeps the product goal first and exposes the full production journey', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, '__studioClipboard', { value: '', writable: true });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (value: string) => { (window as any).__studioClipboard = value; } }
    });
    (window as any).__studioOpenedUrl = '';
    window.open = ((url?: string | URL) => {
      (window as any).__studioOpenedUrl = String(url ?? '');
      return null;
    }) as typeof window.open;
  });

  await page.goto('file://' + resolve(process.cwd(), '../../portal/studio/index.html'));
  await expect(page.getByRole('heading', { name: 'Game 003 · 新游戏立项中' })).toBeVisible();
  await expect(page.locator('#goalTitle')).toBeVisible();
  await expect(page.locator('.stage')).toHaveCount(9);
  await expect(page.locator('.project[data-game]')).toHaveCount(0);

  for (const stage of ['0','1','2','3','4','5','6','7','8']) {
    await page.locator(`.stage[data-stage="${stage}"]`).click();
    await expect(page.locator('.stage.active')).toHaveAttribute('data-stage', stage);
    await expect(page.locator('#phaseTitle')).not.toBeEmpty();
    await expect(page.locator('#phaseGoals li').first()).toBeVisible();
    await expect(page.locator('#phaseDeliverables li').first()).toBeVisible();
    await expect(page.locator('#phaseAcceptance li').first()).toBeVisible();
    await expect(page.locator('#phaseAlignment li').first()).toBeVisible();
    await expect(page.locator('#decisionTitle')).not.toBeEmpty();
  }

  await page.locator('.stage[data-stage="1"]').click();
  await expect(page.locator('.rolechip[data-role="product"]')).toBeVisible();
  await page.locator('.rolechip[data-role="product"]').click();
  await expect(page.locator('#roleTitle')).toContainText('Product Designer');
  await page.locator('#taskInput').fill('产出产品简报、GDD 和原型说明。');
  await page.getByRole('button', { name: '复制岗位任务指令' }).click();
  const prompt = await page.evaluate(() => (window as any).__studioClipboard as string);
  expect(prompt).toContain('Game 003');
  expect(prompt).toContain('产品设计');
  expect(prompt).toContain('Product Designer');
  expect(prompt).toContain('产出产品简报、GDD 和原型说明');
  expect(prompt).toContain('验收标准');

  await page.getByRole('button', { name: '打开网页版 ChatGPT' }).click();
  const openedUrl = await page.evaluate(() => (window as any).__studioOpenedUrl as string);
  expect(openedUrl).toBe('https://chatgpt.com/');

  await page.getByRole('button', { name: '编辑目标' }).click();
  await page.locator('#goalName').fill('Game 003 · 花园弹珠');
  await page.getByRole('button', { name: '保存目标草案' }).click();
  await expect(page.locator('#goalTitle')).toHaveText('Game 003 · 花园弹珠');
  await expect(page.locator('#goalStatus')).toContainText('目标草案');
  await page.getByRole('button', { name: '确认目标' }).click();
  await expect(page.locator('#goalStatus')).toContainText('已点击确认');
});

test('workspace remains usable on a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('file://' + resolve(process.cwd(), '../../portal/studio/index.html'));
  await page.locator('.stage[data-stage="5"]').click();
  await page.locator('.rolechip[data-role="qa"]').click();
  await expect(page.locator('#roleTitle')).toContainText('QA Engineer');
  const dimensions = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth
  }));
  expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport);
});
