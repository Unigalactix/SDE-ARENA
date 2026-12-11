import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  academyDoneCount,
  buildQueue,
  checkJointPromotion,
  completeAcademyLesson,
  completeWarRoom,
  completeWhiteboard,
  duoReadyStatus,
  freshState,
  levelIdxFor,
  migrateAndHydrate,
  passAcademyQuiz,
  passDuoInterview,
  pushRandomHrEmail,
  recordDuoTask,
  recordStandupFlashcard,
  SAVE_KEY,
  unlockedCollectibles,
} from '../src/core/state.js';
import {
  CONCEPT_LESSON,
  FREE_RESOURCES,
  GLOSSARY,
  INTERVIEW,
  LEARNING_PATHS,
  LESSONS,
  MODULES,
} from '../src/data/curriculum.js';
import {
  ACHIEVEMENTS,
  CAST,
  CODE_CHALLENGES,
  CODE_TASKS,
  CONCEPTS,
  EVENTS,
  HR_EMAILS,
  LEVELS,
  OFFICES,
  PLAYABLE_PERSONAS,
  PROMO_INTERVIEWS,
  PROPS,
  QUESTS,
  ROLE_GUIDE_MODULES,
  SOP,
  STATIONS,
  TICKETS,
} from '../src/data/office-data.js';
import { createSandboxState, DSA_KINDS, renderSandboxSvg, stepSandbox } from '../src/features/dsa-sandbox.js';
import { createTopicSandbox, renderTopicSandboxSvg, stepTopicSandbox, topicSandboxButtons } from '../src/features/topic-sandbox.js';
import { cellBlocked, computeIsoViewport, isoToWorld, routePath, worldToIso } from '../src/features/office-canvas.js';
import { renderWarRoomMetricsSvg, WAR_ROOM_STEPS } from '../src/features/war-room.js';
import { evaluateWhiteboard, renderWhiteboardSvg, WB_PROMPTS } from '../src/features/whiteboard-lab.js';

test('office content integrity: 6 levels (pumped XP), 48 tickets, 6 offices, 6 stations, Tim/Dale, Neil HR & 11 coworkers', () => {
  assert.deepEqual(LEVELS.map(l => l.xp), [0, 300, 750, 1400, 2300, 3500]);
  assert.equal(OFFICES.length, 6);
  assert.equal(TICKETS.length, 48);
  for (let lv = 0; lv < 6; lv++) {
    assert.equal(TICKETS.filter(t => t.lv === lv).length, 8);
  }
  const allMappedMods = ROLE_GUIDE_MODULES.flat();
  assert.equal(allMappedMods.length, 17, 'all 17 Visual Guide modules must be mapped across role promotion gates');
  const glossTerms = new Set(GLOSSARY.map(g => g[0]));
  for (const t of TICKETS) {
    const concept = CONCEPTS[t.t];
    assert.ok(concept, `concept missing for ticket "${t.t}"`);
    assert.ok(glossTerms.has(concept.term), `term "${concept.term}" missing from GLOSSARY`);
  }
  assert.equal(STATIONS.length, 6);
  assert.ok(STATIONS.some(s => s.id === 'reception'));
  assert.equal(PROPS.length, 4);
  assert.equal(EVENTS.length, 8);
  assert.equal(CODE_TASKS.length, 6);
  assert.equal(Object.keys(SOP).length, 8);
  assert.equal(ACHIEVEMENTS.length, 14);
  assert.equal(CODE_CHALLENGES.length, 4);
  assert.equal(QUESTS.length, 4);
  assert.equal(LEARNING_PATHS.length, 4);
  assert.deepEqual(Object.keys(PLAYABLE_PERSONAS), ['tim', 'dale']);
  assert.equal(CAST.length, 11);
  assert.ok(CAST.some(c => c.id === 'penny') && CAST.some(c => c.id === 'mitch') && CAST.some(c => c.id === 'neil'));
  assert.equal(HR_EMAILS.length, 8);
  assert.equal(PROMO_INTERVIEWS.length, 5);
});

test('visual curriculum integrity: 90 animated lessons (>=5 per module across all 17 modules), 7 templates, valid refs & 24 free resources', () => {
  assert.equal(MODULES.length, 17);
  assert.equal(LESSONS.length, 90);
  const validTemplates = new Set(['pipeline', 'loop', 'hub', 'stack', 'sequence', 'memory', 'tree']);
  const seenTemplates = new Set();
  const seenIds = new Set();
  const modIds = new Set(MODULES.map(m => m.id));

  for (const m of MODULES) {
    const count = LESSONS.filter(l => l.module === m.id).length;
    assert.ok(count >= 5, `module "${m.id}" should have >= 5 lessons, found ${count}`);
  }

  for (const l of LESSONS) {
    assert.ok(!seenIds.has(l.id), `duplicate lesson id ${l.id}`);
    seenIds.add(l.id);
    assert.ok(modIds.has(l.module), `unknown module ${l.module}`);
    assert.ok(validTemplates.has(l.template), `invalid template ${l.template}`);
    seenTemplates.add(l.template);
    assert.ok(l.steps.length >= 3, `lesson ${l.id} needs >= 3 steps`);
    const nodeIds = new Set(l.nodes.map(n => n.id));
    for (const s of l.steps) {
      for (const a of s.a) assert.ok(nodeIds.has(a), `lesson ${l.id} active node "${a}" missing`);
      if (s.e) {
        assert.ok(nodeIds.has(s.e[0]) && nodeIds.has(s.e[1]), `lesson ${l.id} edge ${s.e.join('>')} invalid`);
      }
    }
    assert.equal(l.o.length, 3);
    assert.ok(l.a >= 0 && l.a < 3);
  }
  assert.equal(seenTemplates.size, 7, 'all 7 animated templates must be used');
  for (const [, lid] of Object.entries(CONCEPT_LESSON)) {
    assert.ok(seenIds.has(lid), `CONCEPT_LESSON points to missing lesson ${lid}`);
  }
  assert.equal(GLOSSARY.length, 80);
  assert.equal(INTERVIEW.length, 6);
  const freeCount = FREE_RESOURCES.reduce((sum, g) => sum + g.items.length, 0);
  assert.equal(freeCount, 24);
  for (const g of FREE_RESOURCES) {
    for (const it of g.items) assert.ok(it.url.startsWith('https://'));
  }
});

test('lesson completion + quiz awards +10 XP once (no double-pay), unlocks badges, and migrates v2 saves', () => {
  assert.equal(SAVE_KEY, 'sde-arena-save-v2');
  const s = freshState();
  buildQueue(s);
  assert.equal(s.academyNarrate, false);

  const r1 = completeAcademyLesson(s, 'dsa-arrays');
  assert.equal(r1.fresh, true);
  assert.equal(r1.xp, 5);
  assert.equal(s.xp, 5);
  assert.equal(completeAcademyLesson(s, 'dsa-arrays').xp, 0);

  const q1 = passAcademyQuiz(s, 'dsa-arrays');
  assert.equal(q1.fresh, true);
  assert.equal(s.xp, 10);
  assert.equal(passAcademyQuiz(s, 'dsa-arrays').xp, 0);

  for (const l of LESSONS.slice(0, 10)) completeAcademyLesson(s, l.id);
  assert.equal(academyDoneCount(s), 10);
  assert.ok(s.badges.includes('bookworm'));
  assert.ok(s.badges.includes('diagram_reader'));

  const migrated = migrateAndHydrate(JSON.stringify({
    day: 5, xp: 800, rep: 85, closed: 11,
    stats: { lessonsRead: [0, 1], quizDone: [0] },
  }));
  assert.equal(levelIdxFor(migrated.xp), 2);
  assert.ok(migrated.academyDone.includes('test-pyramid'));
  assert.ok(migrated.academyDone.includes('bug-report'));
  assert.ok(migrated.academyQuiz.includes('test-pyramid'));
});

test('Interactive DSA Sandbox handles all 9 structures and renders clean SVG', () => {
  const sb = createSandboxState();
  assert.equal(DSA_KINDS.length, 9);
  for (const [kind] of DSA_KINDS) {
    stepSandbox(sb, 'switch', kind);
    stepSandbox(sb, 'push', kind === 'hashmap' ? 'penny' : kind === 'trie' ? 'cache' : '19');
    if (['array', 'linkedlist', 'hashmap', 'bst', 'graph', 'trie'].includes(kind)) {
      stepSandbox(sb, 'search', kind === 'hashmap' ? 'penny' : kind === 'trie' ? 'ca' : '19');
    }
    if (kind !== 'bst') stepSandbox(sb, 'pop', kind === 'hashmap' ? 'penny' : '');
    const svg = renderSandboxSvg(sb);
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));
  }
});

test('Every single one of the 90 topics has a working interactive visual sandbox', () => {
  for (const l of LESSONS) {
    const sb = createTopicSandbox(l);
    const svgBefore = renderTopicSandboxSvg(sb);
    assert.ok(svgBefore.startsWith('<svg') && svgBefore.includes('</svg>'), `sandbox SVG failed for ${l.id}`);
    const cfg = topicSandboxButtons(sb);
    assert.ok(cfg.buttons.length >= 2, `sandbox needs >=2 buttons for ${l.id}`);
    for (const [op] of cfg.buttons) {
      stepTopicSandbox(sb, op, '21');
      const svgAfter = renderTopicSandboxSvg(sb);
      assert.ok(svgAfter.startsWith('<svg') && svgAfter.includes('</svg>'), `op "${op}" broke SVG for ${l.id}`);
    }
  }
});

test('Solid wall collision, doorway-only BFS pathfinding & 4-angle isometric rotation round-trip cleanly', () => {
  // Verify solid walls actually block cells while open doorways stay clear!
  assert.equal(cellBlocked(Math.floor(60 / 20), Math.floor(245 / 20)), true, 'Mitch solid front wall must block');
  assert.equal(cellBlocked(Math.floor(150 / 20), Math.floor(245 / 20)), false, 'Mitch doorway must stay open');
  assert.equal(cellBlocked(Math.floor(285 / 20), Math.floor(120 / 20)), true, 'Mitch/Conference dividing wall must block');
  assert.equal(cellBlocked(Math.floor(460 / 20), Math.floor(230 / 20)), false, 'Conference doorway must stay open');
  assert.equal(cellBlocked(Math.floor(800 / 20), Math.floor(270 / 20)), false, 'Server Room doorway must NOT be blocked by vending machines');
  assert.equal(cellBlocked(Math.floor(820 / 20), Math.floor(470 / 20)), true, 'Cafe <-> HR solid dividing wall must block');
  assert.equal(cellBlocked(Math.floor(746 / 20), Math.floor(535 / 20)), false, 'HR Annex doorway must stay open');

  const path = routePath(245, 315, 800, 178);
  assert.ok(path.length >= 2);
  for (const pt of path.slice(0, -1)) {
    assert.equal(cellBlocked(Math.floor(pt.x / 20), Math.floor(pt.y / 20)), false);
  }

  // Verify exact worldToIso <-> isoToWorld round-trip across all 4 rotations (0°, 90°, 180°, 270°)
  for (let rot = 0; rot < 4; rot++) {
    const vp = computeIsoViewport(1440, 900, null, rot);
    const iso = worldToIso(345, 290, vp);
    const back = isoToWorld(iso.x, iso.y, vp);
    assert.ok(Math.abs(back.x - 345) < 0.01 && Math.abs(back.y - 290) < 0.01, `rotation ${rot} inverse failed`);
  }

  // Verify all 11 floor coworkers + Tim & Dale are non-overlapping (>= 45px apart) and clear of solid walls!
  const allPos = [
    { id: 'tim', x: 280, y: 300 },
    { id: 'dale', x: 280, y: 408 },
    ...CAST.map(c => ({ id: c.id, x: c.home.x, y: c.home.y })),
  ];
  for (let i = 0; i < allPos.length; i++) {
    for (let j = i + 1; j < allPos.length; j++) {
      const dist = Math.hypot(allPos[i].x - allPos[j].x, allPos[i].y - allPos[j].y);
      assert.ok(dist >= 45, `characters ${allPos[i].id} and ${allPos[j].id} overlap (${dist.toFixed(1)}px)`);
    }
  }
});

test('Whiteboard Lab, 60s Sev-1 War Room, Standup Flashcards & Desk Collectibles work cleanly', () => {
  const lessonIds = new Set(LESSONS.map(l => l.id));
  for (const rp of LEARNING_PATHS) {
    assert.ok(rp.lessons.length >= 8);
    for (const lid of rp.lessons) assert.ok(lessonIds.has(lid), `roadmap ${rp.id} missing lesson ${lid}`);
  }

  const s = freshState();
  const failWb = evaluateWhiteboard('wb-url', ['lb']);
  assert.equal(failWb.passed, false);
  const passWb = evaluateWhiteboard('wb-url', ['cdn', 'lb', 'app', 'cache', 'db']);
  assert.equal(passWb.passed, true);
  assert.equal(passWb.score, 100);
  const wbSvg = renderWhiteboardSvg(WB_PROMPTS[0], ['cdn', 'lb', 'app', 'cache', 'db']);
  assert.ok(wbSvg.startsWith('<svg') && wbSvg.includes('</svg>'));

  const wbRes = completeWhiteboard(s, 'wb-url');
  assert.equal(wbRes.xp, 15);
  assert.ok(s.badges.includes('whiteboard_architect'));
  assert.ok(unlockedCollectibles(s).includes('blueprint'));

  assert.equal(WAR_ROOM_STEPS.length, 4);
  const wrSvg = renderWarRoomMetricsSvg(WAR_ROOM_STEPS[0], 55);
  assert.ok(wrSvg.startsWith('<svg') && wrSvg.includes('TIMER: 55s'));
  const wrRes = completeWarRoom(s);
  assert.equal(wrRes.xp, 25);
  assert.ok(s.badges.includes('war_room_commander'));
  assert.ok(unlockedCollectibles(s).includes('trophy'));

  const fc1 = recordStandupFlashcard(s, 'Caching', true);
  assert.equal(fc1.xp, 5);
  assert.equal(fc1.streak, 1);
  s.day = 2; recordStandupFlashcard(s, 'TTL', true);
  s.day = 3; recordStandupFlashcard(s, 'MVCC', true);
  assert.ok(s.badges.includes('streak_keeper'));
});

test('4-Pillar Joint Promotion (XP + 5 tasks/char + both interviews + role Visual Guide modules) & Neil HR emails work cleanly', () => {
  const s = freshState();
  s.xp = 320;
  for (let i = 0; i < 5; i++) recordDuoTask(s, 'tim', 20);
  for (let i = 0; i < 5; i++) recordDuoTask(s, 'dale', 20);
  assert.equal(passDuoInterview(s, 'tim').promoted, false);
  assert.equal(passDuoInterview(s, 'dale').promoted, false, 'Must NOT promote before completing SDET Visual Guide modules!');

  // Now complete required SDET modules: quality + foundations
  const reqLessons = LESSONS.filter(l => ROLE_GUIDE_MODULES[0].includes(l.module));
  let promoted = false;
  for (const l of reqLessons) {
    const r = completeAcademyLesson(s, l.id);
    if (r.promoted) promoted = true;
  }
  assert.equal(promoted, true, 'Completing final required role Guide module should unlock Joint Promotion!');
  assert.equal(s.duoLevel, 1);

  const beforeLen = s.hrInbox.length;
  const mail = pushRandomHrEmail(s, '11:15 AM');
  assert.equal(s.hrInbox.length, beforeLen + 1);
  assert.ok(mail.from.includes('neil.hr'));
});
