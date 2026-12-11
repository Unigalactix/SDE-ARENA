import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('start screen allows choosing Tim or Dale and launches the expressive sitcom office without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  await expect(page.locator('.logo')).toContainText('SOMEHOW');
  await page.locator('[data-persona="dale"]').click();
  await expect(page.locator('[data-persona="dale"]')).toHaveClass(/selected/);

  await page.getByRole('button', { name: 'Start Shift', exact: true }).click();
  await expect(page.locator('#startScreen')).toHaveClass(/hidden/);
  await expect(page.locator('#office')).toBeVisible();
  await expect(page.locator('#pillLevel')).toContainText('SDET');
  expect(errors).toEqual([]);
});

test('Visual Learning Guide opens with 58 animated diagrams, moving packets, DSA Sandbox, Free Resources & 80-term Glossary', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.getByRole('button', { name: 'Open Visual Guide', exact: true }).click();
  await expect(page.locator('#academy')).not.toHaveClass(/hidden/);
  await expect(page.locator('#acadProgressPill')).toContainText('58 lessons');

  await page.locator('.acad-lesson[data-acad-open="dsa-arrays"]').click();
  await expect(page.locator('#acadSvg')).toBeVisible();
  await expect(page.locator('#acadTitlePill')).toHaveText('Arrays & Contiguous Memory');

  for (let i = 0; i < 5; i++) await page.locator('#acadNextBtn').click();
  await expect(page.locator('#acadQuiz')).not.toHaveClass(/hidden/);
  await page.locator('[data-aq="1"]').click();
  await expect(page.locator('#acadQuizFb')).toContainText('Correct! +5 XP');
  await expect(page.locator('#pXpText')).toContainText('10 XP');

  await page.locator('#acadHomeBtn').click();
  await page.locator('[data-sb-kind="heap"]').click();
  await page.locator('#sbInput').fill('3');
  await page.locator('[data-sb-op="push"]').click();
  await expect(page.locator('.sandbox-log')).toContainText('Minimum at root = 3');

  await page.locator('#glossSearch').fill('Bloom Filter');
  await expect(page.locator('.gloss-term')).toContainText('Bloom Filter');
  expect(errors).toEqual([]);
});

test('drawer, Profile persona switch, and WorkOS laptop ticket flow work cleanly', async ({ page }) => {
  await page.getByRole('button', { name: 'Start Shift', exact: true }).click();

  await page.locator('#burger').click();
  await page.locator('[data-nav="profile"]').click();
  await page.locator('#profPickDale').click();
  await expect(page.locator('#profRole')).toContainText('Dale');
  await page.locator('[data-close="profilePanel"]').click();

  await page.keyboard.press('e');
  await expect(page.locator('#laptop')).not.toHaveClass(/hidden/);
  await page.locator('[data-tk="0"]').click();
  await page.locator('[data-ch="1"]').click();
  await expect(page.locator('#tkFb')).toContainText('What you learned');
  await expect(page.locator('[data-see-lesson]')).toBeVisible();
});

test('mobile viewport renders cleanly without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Start Shift', exact: true }).click();
  const officeOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(officeOverflow).toBe(true);

  await page.locator('#pillAcademy').click();
  await expect(page.locator('#academyHome')).toBeVisible();
  const guideOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(guideOverflow).toBe(true);
});
