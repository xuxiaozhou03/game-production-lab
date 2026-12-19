import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';

test('Studio role switching, project-aware prompt, and game preview links', async ({ page }) => {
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

  const studioPath = resolve(process.cwd(), '../../portal/studio/index.html');
  await page.goto('file://' + studioPath);
  await expect(page.getByRole('heading', { name: '彩虹分装' })).toBeVisible();

  for (const role of ['producer', 'designer', 'art', 'engineer', 'level', 'qa', 'release', 'ux']) {
    await page.locator(`.role[data-role="${role}"]`).click();
    await expect(page.locator('.role.active')).toHaveAttribute('data-role', role);
    await expect(page.locator('#roleMission')).not.toBeEmpty();
    await expect(page.locator('#deliverables span').first()).toBeVisible();
  }

  await page.locator('.project[data-game="2048"]').click();
  await expect(page.getByRole('heading', { name: '2048 数字合并' })).toBeVisible();
  await page.locator('.role[data-role="engineer"]').click();
  await page.locator('#taskInput').fill('检查冻结项目的构建状态，不修改玩法。');
  await page.getByRole('button', { name: '复制岗位指令' }).click();
  const prompt = await page.evaluate(() => (window as any).__studioClipboard as string);
  expect(prompt).toContain('Game 001：2048 数字合并');
  expect(prompt).toContain('项目目前冻结');
  expect(prompt).not.toContain('5 个求解验证关卡');
  expect(prompt).toContain('检查冻结项目的构建状态');

  await page.getByRole('button', { name: '▶ 打开游戏试玩' }).click();
  const openedUrl = await page.evaluate(() => (window as any).__studioOpenedUrl as string);
  expect(openedUrl).toContain('../games/2048/');
});

test('Studio remains usable on a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('file://' + resolve(process.cwd(), '../../portal/studio/index.html'));
  await page.locator('.role[data-role="qa"]').click();
  await expect(page.locator('#roleName')).toContainText('QA Engineer');
  const dimensions = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth
  }));
  expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport);
});
