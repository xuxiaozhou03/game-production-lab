import { test, expect } from '@playwright/test';

test('studio exposes all virtual roles and generates project-aware handoff', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '彩虹分装' })).toBeVisible();

  const roles = ['producer', 'designer', 'art', 'engineer', 'level', 'qa', 'release', 'ux'];
  for (const role of roles) {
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
  await expect.poll(async () => page.evaluate(() => navigator.clipboard.readText())).toContain('Game 001：2048 数字合并');
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toContain('项目目前冻结');
  expect(prompt).not.toContain('5 个求解验证关卡');

  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('button', { name: '▶ 打开游戏试玩' }).click()
  ]);
  await expect(popup).toHaveURL(/\/games\/2048\//);
});

test('studio opens ChatGPT and remains usable on mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '虚拟专业团队' })).toBeVisible();
  await page.locator('.role[data-role="qa"]').click();
  await expect(page.locator('#roleName')).toContainText('QA Engineer');
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('button', { name: /打开网页版 ChatGPT/ }).click()
  ]);
  await expect(popup).toHaveURL('https://chatgpt.com/');
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: window.innerWidth }));
  expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport);
});
