import { test, expect } from '@playwright/test';

async function startWorkday(page) {
  await page.getByRole('button', { name: 'Start workday', exact: true }).click();
  await page.getByRole('button', { name: /Start Day 1/ }).click();
}

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
});

test('office floor renders without errors and all 8 workspaces load cleanly', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await expect(page.getByRole('heading', { name: 'Ship with judgment.' })).toBeVisible();
  await expect(page.locator('.walkable-map')).toBeVisible();
  await expect(page.locator('#player-avatar')).toBeVisible();

  for (const label of ['Sprint Board', 'Code & CLI', 'Trade-Off Lab', 'Station Hub', 'SDE Academy', 'Shadow Mode', 'Profile', 'Office Floor']) {
    await page.locator('.game-dock button', { hasText: label }).click();
    await expect(page.locator('h1').first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('sprint board ticket can be decided, shipped to Done, and restored from save', async ({ page }) => {
  await startWorkday(page);
  await page.locator('.game-dock button', { hasText: 'Sprint Board' }).click();

  // Pick option 2 (best option for QA-101 "The 3 AM Flake")
  await page.locator('.choice-btn').nth(1).click();
  await expect(page.getByRole('dialog')).toContainText('Strong engineering call');
  await page.getByRole('button', { name: /Continue/ }).click();

  // Ship from In Review -> Done
  await page.getByRole('button', { name: /Approve & Ship to Done/ }).click();
  await expect(page.locator('.career-top')).toContainText('23 XP');
  await expect(page.locator('[data-stat="concepts"]')).toHaveText('1');

  // Reload preserves career and pauses workday safely
  await page.reload();
  await expect(page.locator('.career-top')).toContainText('23 XP');
  await expect(page.getByText('Workday paused', { exact: false })).toBeVisible();
});

test('drag shortcut from Backlog to Done explains workflow', async ({ page }) => {
  await startWorkday(page);
  await page.locator('.game-dock button', { hasText: 'Sprint Board' }).click();

  const backlogCard = page.locator('[data-stage="Backlog"] [data-ticket]').first();
  await backlogCard.dragTo(page.locator('[data-stage="Done"]'));
  await expect(page.getByRole('dialog')).toContainText('Follow the engineering workflow');
  await page.getByRole('button', { name: /Continue/ }).click();
});

test('Code & CLI Lab runs simulated terminal commands and PR code reviews', async ({ page }) => {
  await startWorkday(page);
  await page.locator('.game-dock button', { hasText: 'Code & CLI' }).click();

  await page.locator('#cli-input').fill('npm test');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('#terminal-scroll')).toContainText('Running 214 tests');

  // Solve first PR code review snippet (N+1 Database Loop -> option 2)
  await page.locator('[data-code-pick="code-1"][data-choice="1"]').click();
  await expect(page.getByRole('dialog')).toContainText('Sharp code review');
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page.locator('.career-top')).toContainText('17 XP');
});

test('Trade-Off Lab timed drill awards XP and shows debrief', async ({ page }) => {
  await startWorkday(page);
  await page.locator('.game-dock button', { hasText: 'Trade-Off Lab' }).click();

  await page.getByRole('button', { name: /Start 25s round/ }).click();
  await page.locator('.choice-btn').first().click();
  await expect(page.getByRole('dialog')).toContainText('Sharp call! +15 XP');
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page.locator('.career-top')).toContainText('15 XP');
});

test('SDE Academy Concept Atlas, Interactive DSA Sandbox, Free Resources, Glossary, Shadow Mode & Live Mentor work smoothly', async ({ page }) => {
  await page.locator('.game-dock button', { hasText: 'SDE Academy' }).click();
  await expect(page.getByText('ALL-IN-ONE VISUAL SDE CONCEPT ATLAS')).toBeVisible();
  await expect(page.locator('.concept-svg')).toBeVisible();

  // Filter Concept Atlas by AI / LLMs and mark a concept studied (+5 XP)
  await page.locator('[data-atlas-domain="ai"]').click();
  await page.locator('[data-atlas-id="ai-rag"]').click();
  await expect(page.locator('.atlas-detail-panel h2')).toContainText('RAG, Hybrid Search');
  await page.locator('[data-atlas-study="ai-rag"]').click();
  await expect(page.locator('.career-top')).toContainText('5 XP');

  // Test Live Interactive DSA Visual Sandbox
  await page.locator('[data-academy-tab="sandbox"]').click();
  await page.locator('[data-dsa-kind="heap"]').click();
  await page.locator('#dsa-input').fill('3');
  await page.locator('[data-dsa-op="push"]').click();
  await expect(page.locator('.sandbox-stage-panel')).toContainText('Current minimum at root = 3');

  // Test Free Resources tab
  await page.locator('[data-academy-tab="resources"]').click();
  await expect(page.getByText('100% FREE SDE MARKET REFERENCE LIBRARY')).toBeVisible();

  // Test 80-term Glossary search
  await page.locator('[data-academy-tab="glossary"]').click();
  await page.locator('#glossary-search').fill('Strangler');
  await expect(page.locator('.glossary-card')).toHaveCount(1);
  await expect(page.locator('.glossary-card')).toContainText('Strangler fig pattern');

  await page.locator('.game-dock button', { hasText: 'Shadow Mode' }).click();
  await expect(page.getByText('MENTOR THOUGHT BUBBLE', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: /Open Live SDE Mentor/ }).click();
  await page.locator('.assistant-chip', { hasText: 'How do I get promoted?' }).click();
  await expect(page.locator('#assistant-scroll')).toContainText('95 more XP');
});

test('corrupt saved career warns visibly and does not overwrite storage', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sde-arena.career.v5', '{broken-json'));
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('could not be loaded');
  await startWorkday(page);
  expect(await page.evaluate(() => localStorage.getItem('sde-arena.career.v5'))).toBe('{broken-json');
});

test('mobile viewport renders cleanly with zero horizontal overflow across all 8 views', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const label of ['Office Floor', 'Sprint Board', 'Code & CLI', 'Trade-Off Lab', 'Station Hub', 'SDE Academy', 'Shadow Mode', 'Profile']) {
    const btn = page.locator('.game-dock button', { hasText: label });
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    const widths = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
    expect(widths.content, `horizontal overflow in ${label}`).toBeLessThanOrEqual(widths.viewport);
  }
});
