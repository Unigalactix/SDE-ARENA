import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ATLAS_CONCEPTS, ATLAS_DOMAINS, FREE_RESOURCE_TRACKS } from '../src/atlas.js';
import {
  ACHIEVEMENTS,
  CODE_TASKS,
  ENG_ARCHITECTURE,
  EVENTS,
  GLOSSARY,
  INTERVIEW,
  LESSONS,
  LEVELS,
  QUIZZES,
  SOP,
  TICKETS,
  TRADEOFF_CARDS,
} from '../src/content.js';
import {
  advance,
  command,
  fireEvent,
  levelFor,
  metrics,
  migrateLegacyV2,
  newGame,
  restoreGame,
  runCli,
  ticketInfo,
  tickTradeoff,
} from '../src/engine.js';
import { askAssistant } from '../src/assistant.js';
import { conceptVisualSvg, createDsaSandboxState, dsaSandboxSvg, runDsaSandboxOp } from '../src/visuals.js';

test('content integrity: career ladder, 36 tickets, 80 glossary terms, 15 lessons, 20 quizzes, 37 visual atlas guides', () => {
  assert.deepEqual(LEVELS.map(l => l.xp), [0, 100, 220, 360, 520, 700]);
  assert.equal(TICKETS.length, 36);
  for (let lv = 0; lv < 6; lv++) {
    assert.equal(TICKETS.filter(t => t.lv === lv).length, 6, `level ${lv} must have 6 tickets`);
  }
  const glossaryTerms = new Set(GLOSSARY.map(g => g.term));
  assert.equal(GLOSSARY.length, 80);
  for (const t of TICKETS) {
    assert.ok(glossaryTerms.has(t.conceptTerm), `ticket "${t.t}" concept "${t.conceptTerm}" must exist in GLOSSARY`);
    assert.equal(t.c.length, 3);
    assert.ok(t.bestIndex >= 0, `ticket "${t.t}" must have a best choice`);
  }
  assert.equal(LESSONS.length, 15);
  assert.equal(QUIZZES.length, 20);
  assert.equal(EVENTS.length, 8);
  assert.equal(CODE_TASKS.length, 6);
  assert.equal(TRADEOFF_CARDS.length, 8);
  assert.equal(ENG_ARCHITECTURE.length, 6);
  assert.equal(INTERVIEW.length, 6);
  assert.equal(ACHIEVEMENTS.length, 10);
  assert.equal(Object.keys(SOP).length, 8);

  // Concept Atlas + SVG visual diagrams + 100% free references integrity
  assert.equal(ATLAS_DOMAINS.length, 8);
  assert.equal(ATLAS_CONCEPTS.length, 37);
  for (const domain of ATLAS_DOMAINS) {
    assert.ok(ATLAS_CONCEPTS.some(c => c.domain === domain.id), `domain ${domain.id} must have concepts`);
  }
  for (const concept of ATLAS_CONCEPTS) {
    const svg = conceptVisualSvg(concept.id);
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'), `concept ${concept.id} must render an inline SVG diagram`);
    assert.ok(concept.refs.length >= 2, `concept ${concept.id} must include free references`);
    for (const ref of concept.refs) {
      assert.ok(ref.url.startsWith('https://'), `reference ${ref.label} must use https://`);
    }
  }
  assert.equal(FREE_RESOURCE_TRACKS.length, 6);
});

test('Concept Atlas study awards +5 XP once per concept, unlocks Atlas Explorer badge, and CLI atlas lookup works', () => {
  const game = newGame();
  const first = command(game, null, 'atlas-study', { conceptId: 'dsa-heap' });
  assert.ok(first.ok);
  assert.equal(game.xp, 5);
  // Repeating the same concept does not farm XP
  command(game, null, 'atlas-study', { conceptId: 'dsa-heap' });
  assert.equal(game.xp, 5);

  for (const c of ATLAS_CONCEPTS.slice(0, 8)) {
    command(game, null, 'atlas-study', { conceptId: c.id });
  }
  assert.ok(game.badges.includes('atlas_master'));

  const cliHit = runCli(game, game.tickets[0].id, 'atlas rag');
  assert.ok(cliHit.ok);
  assert.match(cliHit.output, /RAG, HYBRID SEARCH/);
});

test('Interactive DSA Visual Sandbox supports all 6 structures and renders live SVG', () => {
  const sb = createDsaSandboxState();
  for (const kind of ['array', 'stack', 'queue', 'hashmap', 'bst', 'heap']) {
    runDsaSandboxOp(sb, 'switch', kind);
    runDsaSandboxOp(sb, 'push', kind === 'hashmap' ? 'redis' : '42');
    if (['array', 'hashmap', 'bst'].includes(kind)) runDsaSandboxOp(sb, 'search', kind === 'hashmap' ? 'redis' : '42');
    if (kind !== 'bst') runDsaSandboxOp(sb, 'pop', kind === 'hashmap' ? 'redis' : '');
    const svg = dsaSandboxSvg(sb);
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'), `DSA sandbox ${kind} must produce valid SVG`);
  }
});

test('workday clock stays frozen pre-start and respects pause/resume', () => {
  const game = newGame();
  advance(game, 60);
  assert.equal(game.tick, 0);
  assert.equal(command(game, game.tickets[0].id, 'decide-ticket', 0).ok, false);

  assert.ok(command(game, null, 'start').ok);
  advance(game, 15, { allowEvents: false });
  assert.equal(game.tick, 15);

  assert.ok(command(game, null, 'pause').ok);
  advance(game, 30, { allowEvents: false });
  assert.equal(game.tick, 15);
});

test('sprint board enforces workflow and awards XP, concept mastery, and First Steps badge', () => {
  const game = newGame();
  command(game, null, 'start');
  const backlogItem = game.tickets.find(t => t.stage === 'Backlog');
  assert.ok(backlogItem);

  // Cannot skip straight from Backlog to Done
  const skip = command(game, backlogItem.id, 'move-ticket', 'Done');
  assert.equal(skip.ok, false);
  assert.ok(skip.debrief);
  assert.equal(backlogItem.stage, 'Backlog');

  // Move to In Progress -> Decide best option -> In Review -> Ship to Done
  assert.ok(command(game, backlogItem.id, 'move-ticket', 'In Progress').ok);
  const info = ticketInfo(backlogItem);
  const res = command(game, backlogItem.id, 'decide-ticket', info.bestIndex);
  assert.equal(res.ok, true);
  assert.equal(backlogItem.stage, 'In Review');
  assert.ok(game.concepts.includes(info.conceptTerm));

  const ship = command(game, backlogItem.id, 'move-ticket', 'Done');
  assert.equal(ship.ok, true);
  assert.equal(game.closed, 1);
  assert.equal(game.todayClosed, 1);
  assert.ok(game.badges.includes('first_ticket'));
  assert.equal(game.xp, 23);
});

test('interactive CLI supports core commands, glossary lookup, and once-per-day +2 XP bonus', () => {
  const game = newGame();
  command(game, null, 'start');
  assert.ok(runCli(game, game.tickets[0].id, 'help').output.includes('git bisect'));
  const r1 = runCli(game, game.tickets[0].id, 'npm test');
  assert.ok(r1.ok);
  assert.equal(game.xp, 2);
  // Repeating same CLI command same day does not farm XP
  runCli(game, game.tickets[0].id, 'npm test');
  assert.equal(game.xp, 2);
  assert.ok(runCli(game, game.tickets[0].id, 'explain strangler').output.includes('Strangler fig'));
  assert.equal(runCli(game, game.tickets[0].id, 'unknown-tool').ok, false);
});

test('live sudden events fire, resolve for bonus XP, and penalize reputation on expiry', () => {
  const game = newGame();
  command(game, null, 'start');
  const ev = fireEvent(game, 'ev-api-spike');
  assert.equal(ev.id, 'ev-api-spike');
  const resolved = command(game, null, 'resolve-event', 0);
  assert.ok(resolved.ok);
  assert.equal(game.activeEvent, null);
  assert.equal(game.xp, 25);
  assert.equal(game.stats.eventsResolved, 1);

  // Expiry drops reputation by 7
  const repBefore = game.rep;
  fireEvent(game, 'ev-vp-ping');
  advance(game, 50, { allowEvents: false });
  assert.equal(game.activeEvent, null);
  assert.equal(game.rep, repBefore - 7);
});

test('Trade-Off Lab awards +15 XP once per card and handles timer expiry', () => {
  const game = newGame();
  command(game, null, 'start');
  assert.ok(command(game, null, 'tradeoff-start').ok);
  const first = command(game, null, 'tradeoff-answer', 0);
  assert.ok(first.ok);
  assert.equal(game.xp, 15);

  // Re-answering the same scenario does not farm XP
  command(game, null, 'tradeoff-start');
  command(game, null, 'tradeoff-answer', 0);
  assert.equal(game.xp, 15);

  // Timer expiry on next scenario
  command(game, null, 'tradeoff-next');
  let expired = false;
  for (let i = 0; i < 25; i++) {
    if (tickTradeoff(game)) expired = true;
  }
  assert.equal(expired, true);
  assert.equal(game.tradeoff.active, false);
});

test('promotions unlock new offices and Principal SDE triggers win state', () => {
  const game = newGame();
  command(game, null, 'start');
  game.xp = 95;
  const item = game.tickets[0];
  const info = ticketInfo(item);
  const res = command(game, item.id, 'decide-ticket', info.bestIndex);
  assert.ok(res.promoted);
  assert.equal(res.promoted.from.name, 'SDET');
  assert.equal(res.promoted.to.name, 'SDE I');
  assert.equal(levelFor(game.xp).office, 'Open-Plan Dev Floor');

  game.xp = 695;
  const item2 = game.tickets[1];
  const info2 = ticketInfo(item2);
  const winRes = command(game, item2.id, 'decide-ticket', info2.bestIndex);
  assert.ok(winRes.promoted?.wonNow);
  assert.equal(game.won, true);
  assert.equal(metrics(game).level.name, 'Principal SDE');
});

test('save/restore validates corrupt saves, pauses restored workdays, and migrates v2 saves', () => {
  assert.throws(() => restoreGame('{not-json'), /valid JSON/);
  assert.throws(() => restoreGame(JSON.stringify({ version: 1 })), /incompatible/);

  const game = newGame();
  command(game, null, 'start');
  game.xp = 135;
  const restored = restoreGame(JSON.stringify(game));
  assert.equal(restored.xp, 135);
  assert.equal(restored.paused, true);

  const migrated = migrateLegacyV2(JSON.stringify({ day: 4, xp: 240, rep: 82, closed: 9, concepts: ['Flaky test', 'RFC'] }));
  assert.equal(migrated.day, 4);
  assert.equal(migrated.xp, 240);
  assert.equal(levelFor(migrated.xp).name, 'SDE II');
  assert.equal(migrated.concepts.length, 2);
});

test('Live SDE Mentor answers promotion, plain-English, and glossary questions', () => {
  const game = newGame();
  command(game, null, 'start');
  const promoReply = askAssistant(game, game.tickets[0].id, 'office', 'How do I get promoted?');
  assert.match(promoReply.answer, /100 more XP/);
  const plainReply = askAssistant(game, game.tickets[0].id, 'board', 'Explain in plain English');
  assert.match(plainReply.answer, /In plain English/);
  const glossReply = askAssistant(game, game.tickets[0].id, 'office', 'Explain strangler fig');
  assert.match(glossReply.answer, /Strangler fig pattern/);
});
