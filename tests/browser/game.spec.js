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

test('Visual Learning Guide has 90 topics, DSA Sandbox inside DSA module, and per-topic interactive sandboxes across all tracks', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.getByRole('button', { name: 'Open Visual Guide', exact: true }).click();
  await expect(page.locator('#academy')).not.toHaveClass(/hidden/);
  await expect(page.locator('#acadProgressPill')).toContainText('90 lessons');

  // Verify Interactive DSA Sandbox lives INSIDE the DSA module card itself!
  const dsaSandbox = page.locator('section[data-module-id="dsa"] #acadSandbox');
  await expect(dsaSandbox).toBeVisible();
  await dsaSandbox.locator('[data-sb-kind="graph"]').click();
  await dsaSandbox.locator('[data-sb-op="search"]').click();
  await expect(dsaSandbox.locator('.sandbox-log')).toContainText('Dijkstra rerouted');

  await dsaSandbox.locator('[data-sb-kind="heap"]').click();
  await dsaSandbox.locator('#sbInput').fill('3');
  await dsaSandbox.locator('[data-sb-op="push"]').click();
  await expect(dsaSandbox.locator('.sandbox-log')).toContainText('Minimum at root = 3');

  // Open a DSA topic and test its in-lesson Interactive Visual Sandbox + quiz
  await page.locator('.acad-lesson[data-acad-open="dsa-arrays"]').click();
  await expect(page.locator('#acadSvg')).toBeVisible();
  await expect(page.locator('#acadTitlePill')).toHaveText('Arrays & Contiguous Memory');
  await expect(page.locator('#acadTopicSandbox svg')).toBeVisible();
  await page.locator('#acadTopicSandbox [data-tsb-op="push"]').click();
  await expect(page.locator('#acadTopicSandbox .sandbox-log')).toContainText('Appended');

  for (let i = 0; i < 5; i++) await page.locator('#acadNextBtn').click();
  await expect(page.locator('#acadQuiz')).not.toHaveClass(/hidden/);
  await page.locator('[data-aq="1"]').click();
  await expect(page.locator('#acadQuizFb')).toContainText('Correct! +5 XP');
  await expect(page.locator('#pXpText')).toContainText('10 XP');

  // Verify non-DSA topics (SQL Joins + MCP Transports) also have their own live interactive visual sandboxes!
  await page.locator('#acadHomeBtn').click();
  await page.locator('.acad-lesson[data-acad-open="sql-joins"]').click();
  await expect(page.locator('#acadTopicSandbox svg')).toBeVisible();
  await page.locator('#acadTopicSandbox [data-tsb-op="LEFT"]').click();
  await expect(page.locator('#acadTopicSandbox .sandbox-log')).toContainText('LEFT JOIN');

  await page.locator('#acadHomeBtn').click();
  await page.locator('.acad-lesson[data-acad-open="mcp-transports"]').click();
  await expect(page.locator('#acadTopicSandbox svg')).toBeVisible();
  await page.locator('#acadTopicSandbox [data-tsb-op="step"]').click();
  await expect(page.locator('#acadTopicSandbox .sandbox-log')).toContainText('Step 2/4');

  await page.locator('#acadHomeBtn').click();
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

test('Role Roadmaps, Standup Flashcards, Whiteboard Lab & 60s Sev-1 War Room work cleanly', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.getByRole('button', { name: 'Start Shift', exact: true }).click();

  await page.locator('#pillAcademy').click();
  await expect(page.locator('#acadRoadmaps .roadmap-card')).toHaveCount(4);
  await page.locator('#fcFlipBtn').click();
  await page.locator('#fcKnowBtn').click();
  await expect(page.locator('#acadFlashcards')).toContainText('Streak: 1d');

  await page.locator('#acadWbBtn').click();
  await expect(page.locator('#whiteboardModal')).not.toHaveClass(/hidden/);
  await page.locator('[data-wb-c="cache"]').click();
  await page.locator('[data-wb-c="db"]').click();
  await page.locator('#wbEvalBtn').click();
  await expect(page.locator('#whiteboardModal .wb-feedback')).toContainText('PASSED!');
  await page.locator('#wbCloseBtn').click();

  await page.locator('#qWarRoom').click();
  await expect(page.locator('#warRoomModal')).not.toHaveClass(/hidden/);
  for (let s = 0; s < 4; s++) await page.locator('[data-wr-c="0"]').click();
  await expect(page.locator('#wrBody')).toContainText('War Room Victory');
  await page.locator('#wrCloseBtn').click();

  expect(errors).toEqual([]);
});

test('Character Storylines, Desktop Staff Directory, Spot-the-Bug Code Challenge & PNG Mastery Card work cleanly', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.getByRole('button', { name: 'Start Shift', exact: true }).click();
  // Verify Staff Directory starts collapsed with 'Staff ◂' toggle at top-right, and expands cleanly to 13 cards!
  await expect(page.locator('#staffDir')).toHaveClass(/collapsed/);
  await expect(page.locator('#staffDirOpen')).toBeVisible();
  await page.locator('#staffDirOpen').click();
  await expect(page.locator('#staffDir')).not.toHaveClass(/collapsed/);
  await expect(page.locator('#staffDirGrid .staff-card')).toHaveCount(13);
  await page.locator('#staffDirCollapse').click();
  await expect(page.locator('#staffDir')).toHaveClass(/collapsed/);

  // Bottom-right HR Email Notification Card from Neil — verify ZERO overlap with bottom-left quickJump or clipped text!
  await expect(page.locator('#hrNotifCard')).toBeVisible();
  await expect(page.locator('#hrNotifText')).toContainText('HR Email from Neil:');
  const noBottomOverlap = await page.evaluate(() => {
    const qj = document.getElementById('quickJump').getBoundingClientRect();
    const hr = document.getElementById('hrNotifCard').getBoundingClientRect();
    return qj.right < hr.left && hr.right <= innerWidth;
  });
  expect(noBottomOverlap).toBe(true);

  await page.locator('#rotRightBtn').click();
  await page.locator('#rotLeftBtn').click();

  // Switch between Tim and Dale via top HUD pill
  await page.locator('#pillSwitchDuo').click();
  await expect(page.locator('#pSwitchText')).toContainText('Dale ⇄ Tim');
  await page.locator('#pillSwitchDuo').click();
  await expect(page.locator('#pSwitchText')).toContainText('Tim ⇄ Dale');

  await page.locator('#burger').click();
  await page.locator('[data-nav="quests"]').click();
  await expect(page.locator('#questsBody .quest-card')).toHaveCount(4);
  await page.locator('[data-q-id="penny_demo"][data-q-ci="0"]').click();
  await page.locator('[data-close="questsPanel"]').click();

  await page.locator('#pillLevel').click();
  await page.locator('#exportCardBtn').click();
  await expect(page.locator('#shareCardPreview img')).toBeVisible();
  await page.locator('[data-close="profilePanel"]').click();

  await page.keyboard.press('e');
  await page.locator('.app-icon[data-app="mail"]').click();
  await expect(page.locator('#lapView')).toContainText('Neil');
  await page.locator('#hrFetchBtn').click();
  await page.locator('[data-hr-ack="0"]').click();

  await page.locator('.app-icon[data-app="interview"]').click();
  await expect(page.locator('#lapView')).toContainText('Joint Promotion Track');
  await page.locator('[data-piv="1"]').click();
  await expect(page.locator('#pivFb')).toContainText('Interview Passed!');

  await page.locator('.app-icon[data-app="code"]').click();
  await page.locator('[data-chal-line="1"]').click();
  await page.locator('[data-chal-opt="0"]').click();
  await expect(page.locator('#cdFb')).toContainText('Nailed it!');

  expect(errors).toEqual([]);
});
