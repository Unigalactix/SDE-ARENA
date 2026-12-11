import { ATLAS_CONCEPTS } from './atlas.js';
import {
  ACHIEVEMENTS,
  CODE_TASKS,
  CONCEPTS,
  DESIGN_TASKS,
  EVENTS,
  GLOSSARY,
  HELP_TASKS,
  LESSONS,
  LEVELS,
  NPC_PROFILES,
  QUIZZES,
  SOP,
  STAGES,
  STANDUPS,
  TICKETS,
  TRADEOFF_CARDS,
  WEATHER,
} from './content.js';

export const VERSION = 5;
export const DAY_LENGTH = 480; // 9:00 AM -> 5:00 PM (480 game minutes)

export function levelFor(xp) {
  let current = LEVELS[0];
  for (const lv of LEVELS) {
    if (xp >= lv.xp) current = lv;
  }
  return current;
}

export function nextLevelFor(xp) {
  const cur = levelFor(xp);
  return LEVELS[cur.id + 1] || null;
}

export function formatClock(minsFrom9AM) {
  const total = 9 * 60 + Math.max(0, Math.floor(minsFrom9AM));
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const ap = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
}

export function timeCostForXp(xp) {
  return xp >= 20 ? 30 : xp >= 8 ? 45 : 60;
}

export function ticketInfo(item) {
  return TICKETS.find(t => t.id === item.ticketId) || TICKETS[0];
}

export function ticketFinished(item) {
  return item.stage === 'Done';
}

function buildDayTickets(levelId) {
  const levelPool = TICKETS.filter(t => t.lv === levelId);
  const carryPool = levelId > 0 ? TICKETS.filter(t => t.lv === levelId - 1).slice(0, 1) : [];
  const combined = [...levelPool, ...carryPool];
  return combined.map((t, idx) => ({
    id: `${t.jiraKey}`,
    ticketId: t.id,
    stage: idx === 0 ? 'In Progress' : 'Backlog',
    decision: null,
    earnedXp: 0,
    earnedRep: 0,
    verified: false,
    startedAt: idx === 0 ? 0 : null,
    doneAt: null,
  }));
}

export function newGame() {
  const game = {
    version: VERSION,
    phase: 'ready', // 'ready' | 'running' | 'ended'
    paused: false,
    day: 1,
    tick: 0, // minutes since 9:00 AM (0..480)
    xp: 0,
    rep: 70,
    closed: 0,
    todayClosed: 0,
    todayXp: 0,
    dayMistakes: 0,
    promos: 0,
    won: false,
    muted: false,
    tickets: [],
    activeEvent: null,
    eventCooldown: 55,
    lastEventId: null,
    usedStations: { help: false, design: false, server: false, manager: false },
    propsUsed: {},
    codeDone: [],
    termDone: [],
    talkedToday: [],
    badges: [],
    concepts: [],
    learnedToday: [],
    repHistory: [],
    stats: {
      eventsResolved: 0,
      helpTotal: 0,
      coffeeDays: 0,
    },
    academy: {
      lessons: [],
      quizzes: [],
      shadowed: [],
      atlasStudied: [],
      onboardingDone: false,
    },
    tradeoff: {
      index: 0,
      remaining: 25,
      active: false,
      answered: [],
      results: [],
    },
    events: [],
    journal: [],
  };
  prepareDay(game);
  return game;
}

export function prepareDay(game) {
  const lv = levelFor(game.xp);
  game.tick = 0;
  game.todayClosed = 0;
  game.todayXp = 0;
  game.dayMistakes = 0;
  game.learnedToday = [];
  game.activeEvent = null;
  game.eventCooldown = 50;
  game.usedStations = { help: false, design: false, server: false, manager: false };
  game.codeDone = [];
  game.termDone = [];
  game.talkedToday = [];
  game.tickets = buildDayTickets(lv.id);
  const weather = WEATHER[(game.day - 1) % WEATHER.length];
  const standup = STANDUPS[(game.day - 1) % STANDUPS.length];
  game.events = [
    { tick: 0, text: standup, tone: 'info' },
    { tick: 0, text: `${lv.office} (${lv.floorCode}) · ${weather}`, tone: 'info' },
  ];
}

function logEvent(game, text, tone = 'info') {
  game.events.unshift({ tick: game.tick, text, tone });
  game.events = game.events.slice(0, 40);
}

function addJournal(game, entry) {
  game.journal.unshift({ ...entry, day: game.day, tick: game.tick });
  game.journal = game.journal.slice(0, 40);
}

function result(ok, message, extra = {}) {
  return { ok, message, ...extra };
}

function awardBadge(game, id, newlyEarned) {
  if (game.badges.includes(id)) return;
  game.badges.push(id);
  const badge = ACHIEVEMENTS.find(a => a.id === id);
  if (badge) {
    newlyEarned.push(badge);
    logEvent(game, `Achievement unlocked: ${badge.name} — ${badge.desc}`, 'good');
  }
}

function learnTerm(game, term, newlyEarned) {
  if (!term) return;
  if (!game.concepts.includes(term)) game.concepts.push(term);
  if (!game.learnedToday.includes(term)) game.learnedToday.push(term);
  if (game.concepts.length >= 10) awardBadge(game, 'scholar', newlyEarned);
}

function grantXp(game, deltaXp, deltaRep = 0, newlyEarned = []) {
  const prevLv = levelFor(game.xp);
  game.xp = Math.max(0, game.xp + deltaXp);
  game.todayXp += Math.max(0, deltaXp);
  game.rep = Math.max(0, Math.min(100, game.rep + deltaRep));
  const nextLv = levelFor(game.xp);
  let promoted = null;
  if (nextLv.id > prevLv.id) {
    game.promos += nextLv.id - prevLv.id;
    if (game.promos >= 3) awardBadge(game, 'climber', newlyEarned);
    const wonNow = nextLv.id >= LEVELS.length - 1 && !game.won;
    if (wonNow) game.won = true;
    promoted = { from: prevLv, to: nextLv, wonNow };
    logEvent(game, `PROMOTED to ${nextLv.name}! Welcome to ${nextLv.office}.`, 'good');
  }
  return promoted;
}

export function metrics(game) {
  const open = game.tickets.filter(t => !ticketFinished(t)).length;
  const done = game.tickets.filter(ticketFinished).length;
  const lv = levelFor(game.xp);
  const next = nextLevelFor(game.xp);
  const pct = next ? Math.min(100, Math.max(0, Math.round(((game.xp - lv.xp) / (next.xp - lv.xp)) * 100))) : 100;
  return {
    open,
    done,
    totalTickets: game.tickets.length,
    concepts: game.concepts.length,
    badges: game.badges.length,
    level: lv,
    nextLevel: next,
    levelPct: pct,
  };
}

export function getHint(game, ticketId) {
  if (game.phase === 'ready') return 'Click "Start workday" in the top HUD to open your sprint board and begin Day ' + game.day + '.';
  if (game.activeEvent) {
    return `Urgent alert active: "${game.activeEvent.t}" (${Math.max(0, game.activeEvent.deadline - game.tick)}m left). Jump to its station or click the top alert pill to resolve it for bonus XP!`;
  }
  const item = game.tickets.find(t => t.id === ticketId) || game.tickets.find(t => !ticketFinished(t));
  if (!item) return 'All sprint tickets for today are Done! Try Code Review, Trade-Off Lab, SDE Academy, or End Day for your wrap-up.';
  const info = ticketInfo(item);
  if (item.stage === 'Backlog') return `Step 1 (Sprint Flow): Click "Start ticket" on ${item.id} (${info.t}) to move it from Backlog -> In Progress.`;
  if (item.stage === 'In Progress') return `Step 2 (Engineering Call): Read ${item.id} (${info.cat} · ${info.conceptTerm}), check SOP or Plain-English guidance if needed, then pick the strongest engineering action.`;
  if (item.stage === 'In Review') return `Step 3 (Ship & Verify): Review your coaching notes on ${item.id} and click "Approve & Ship to Done" to complete the ticket.`;
  return `${item.id} is shipped! Pick another Backlog ticket, practice in Code & CLI Lab, or run a timed Trade-Off drill.`;
}

export function fireEvent(game, forcedEventId = null) {
  const lv = levelFor(game.xp).id;
  let ev = forcedEventId ? EVENTS.find(e => e.id === forcedEventId) : null;
  if (!ev) {
    const pool = EVENTS.filter(e => lv >= e.minLv && e.id !== game.lastEventId);
    ev = pool[Math.floor(Math.random() * pool.length)] || EVENTS[0];
  }
  game.lastEventId = ev.id;
  game.activeEvent = {
    id: ev.id,
    type: ev.type,
    sev: ev.sev,
    station: ev.station,
    t: ev.t,
    d: ev.d,
    learnTerm: ev.learnTerm,
    deadline: game.tick + ev.timer,
    firedAt: game.tick,
  };
  logEvent(game, `LIVE ALERT: ${ev.t} (${ev.timer}m window)`, 'warn');
  return game.activeEvent;
}

export function expireEvent(game) {
  if (!game.activeEvent) return null;
  const missed = game.activeEvent;
  game.activeEvent = null;
  game.rep = Math.max(0, game.rep - 7);
  game.dayMistakes++;
  logEvent(game, `Alert expired: ${missed.t} (-7 Reputation)`, 'warn');
  addJournal(game, {
    title: `Missed alert: ${missed.t}`,
    ticket: missed.type.toUpperCase(),
    concept: missed.learnTerm,
    explanation: 'Urgent production and leadership events expire on a timer. Respond early to protect service health and reputation.',
  });
  return missed;
}

export function endDay(game) {
  if (game.phase !== 'running') return result(false, 'No active workday to finish.');
  const newlyEarned = [];
  if (game.activeEvent) expireEvent(game);
  if (game.todayClosed >= 3 && game.dayMistakes === 0) {
    awardBadge(game, 'flawless_day', newlyEarned);
  }
  game.repHistory.push(game.rep);
  if (game.repHistory.length > 30) game.repHistory.shift();
  game.phase = 'ended';
  game.paused = false;
  game.tradeoff.active = false;
  logEvent(game, `Day ${game.day} complete: ${game.todayClosed} tickets shipped, +${game.todayXp} XP.`, 'good');
  return result(true, `Day ${game.day} complete. Review your daily recap and learning summary.`, {
    summary: true,
    badges: newlyEarned,
  });
}

export function tickTradeoff(game) {
  if (game.phase !== 'running' || game.paused || !game.tradeoff.active) return false;
  if (game.tradeoff.remaining > 0) {
    game.tradeoff.remaining--;
    if (game.tradeoff.remaining === 0) {
      answerTradeoff(game, -1);
      return true;
    }
  }
  return false;
}

function answerTradeoff(game, optionIndex) {
  const card = TRADEOFF_CARDS[game.tradeoff.index];
  if (!card) return result(false, 'No active scenario.');
  game.tradeoff.active = false;
  const picked = card.options[optionIndex];
  const correct = !!picked?.correct;
  const fresh = !game.tradeoff.answered.includes(card.id);
  const newlyEarned = [];
  let promoted = null;
  if (correct && fresh) {
    game.tradeoff.answered.push(card.id);
    promoted = grantXp(game, 15, 2, newlyEarned);
  } else if (!correct) {
    game.rep = Math.max(0, game.rep - 2);
  }
  const summaryTitle = optionIndex < 0
    ? 'Time expired — decision delayed'
    : correct
      ? (fresh ? 'Sharp call! +15 XP' : 'Correct call (already mastered)')
      : 'Costly trade-off';
  game.tradeoff.results.unshift({ id: card.id, tag: card.tag, correct, title: summaryTitle });
  game.tradeoff.results = game.tradeoff.results.slice(0, 12);
  addJournal(game, {
    title: `Trade-Off Lab: ${summaryTitle}`,
    ticket: card.tag,
    concept: card.tag,
    explanation: card.explanation,
  });
  logEvent(game, `Trade-Off Lab (${card.tag}): ${summaryTitle}`, correct ? 'good' : 'warn');
  return result(correct, summaryTitle, {
    debrief: {
      title: summaryTitle,
      incident: card.tag,
      concept: card.tag,
      explanation: card.explanation,
      workflow: card.options.find(o => o.correct)?.label || '',
    },
    promoted,
    badges: newlyEarned,
  });
}

export function advance(game, minutes = 1, { allowEvents = true } = {}) {
  if (game.phase !== 'running' || game.paused) return { expired: null, fired: null, ended: false };
  let expired = null;
  let fired = null;
  let ended = false;
  for (let i = 0; i < minutes && game.phase === 'running'; i++) {
    game.tick++;
    if (game.activeEvent && game.tick >= game.activeEvent.deadline) {
      expired = expireEvent(game);
    }
    if (allowEvents && !game.activeEvent && game.tick < DAY_LENGTH - 50) {
      game.eventCooldown--;
      if (game.eventCooldown <= 0) {
        fired = fireEvent(game);
        game.eventCooldown = 85;
      }
    }
    if (game.tick >= DAY_LENGTH) {
      endDay(game);
      ended = true;
    }
  }
  return { expired, fired, ended };
}

export function runCli(game, ticketId, rawInput) {
  const text = String(rawInput || '').trim();
  if (!text) return result(false, 'Type a command or `help` to see available developer tools.');
  const lower = text.toLowerCase();
  const newlyEarned = [];
  let promoted = null;

  const grantCliBonus = key => {
    if (game.phase === 'running' && !game.termDone.includes(key)) {
      game.termDone.push(key);
      promoted = grantXp(game, 2, 0, newlyEarned);
      return '\n[+2 XP — developer CLI verified]';
    }
    return '';
  };

  if (lower === 'help' || lower === '?') {
    return result(true, 'Commands listed.', {
      output: [
        'AVAILABLE SIMULATED ENGINEERING COMMANDS:',
        '  status                - Show active ticket stage, XP, Rep & workday clock',
        '  hint                  - Get a free engineering coach hint for your current ticket',
        '  git status            - Inspect local feature branch & working tree (+2 XP/day)',
        '  git bisect            - Run binary search across commits to isolate regressions (+2 XP/day)',
        '  npm test              - Run unit + checkout integration test suite (+2 XP/day)',
        '  explain query         - Inspect PostgreSQL EXPLAIN ANALYZE plan (+2 XP/day)',
        '  kubectl get pods      - Check production service pods & restart counts (+2 XP/day)',
        '  tail app.log          - Tail recent structured production logs (+2 XP/day)',
        '  feature-flag status   - Inspect live rollout flags & kill-switches (+2 XP/day)',
        '  atlas <topic>         - Look up any visual SDE Concept Atlas guide (DSA, SQL, K8s, RAG...)',
        '  explain <term>        - Look up any of 80 engineering glossary terms',
        '  sop <category>        - Print SOP Handbook rules (Testing, Debugging, Production...)',
        '  whoami                - Check your current engineering rank & office',
      ].join('\n'),
    });
  }

  if (lower === 'hint') {
    return result(true, 'Coach hint ready.', { output: `COACH HINT: ${getHint(game, ticketId)}` });
  }

  if (lower === 'status' || lower === 'ls') {
    const item = game.tickets.find(t => t.id === ticketId) || game.tickets[0];
    const info = item ? ticketInfo(item) : null;
    const lv = levelFor(game.xp);
    return result(true, 'Status printed.', {
      output: [
        `ROLE: ${lv.name} (${game.xp} XP) | OFFICE: ${lv.office} | DAY ${game.day} · ${formatClock(game.tick)} | REP: ${game.rep}/100`,
        info ? info.cliBrief : 'No active ticket selected.',
        game.activeEvent ? `LIVE ALERT: ${game.activeEvent.t} (${Math.max(0, game.activeEvent.deadline - game.tick)}m remaining)` : 'ALERTS: None active',
      ].join('\n'),
    });
  }

  if (lower.startsWith('sop')) {
    const query = lower.slice(3).trim();
    const key = Object.keys(SOP).find(k => k.toLowerCase().includes(query)) || 'Production';
    return result(true, `SOP ${key} displayed.`, {
      output: `SOP HANDBOOK — ${key.toUpperCase()}:\n${SOP[key].map((line, i) => `  ${i + 1}. ${line}`).join('\n')}`,
    });
  }

  if (lower === 'explain query' || lower.startsWith('explain select')) {
    const bonus = grantCliBonus('explain-query');
    return result(true, 'Query plan analyzed.', {
      output: `EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = $1;\n  Seq Scan on orders  (cost=0.00..98420.00 rows=4012000 width=128) (actual time=8912.4ms)\n  Filter: (user_id = 48219)\n  DIAGNOSIS: Missing B-tree index on orders(user_id) + N+1 caller loop. Batch lookup & add index.${bonus}`,
      promoted,
      badges: newlyEarned,
    });
  }

  if (lower.startsWith('atlas ')) {
    const query = lower.slice(6).trim();
    const escRe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wordRe = new RegExp(`\\b${escRe}\\b`, 'i');
    const match = ATLAS_CONCEPTS.find(c => wordRe.test(c.title) || wordRe.test(c.id))
      || ATLAS_CONCEPTS.find(c => c.title.toLowerCase().includes(query) || c.id.toLowerCase().includes(query))
      || ATLAS_CONCEPTS.find(c => c.domain.toLowerCase().includes(query) || c.summary.toLowerCase().includes(query));
    if (!match) {
      return result(false, `No Concept Atlas guide for "${query}".`, {
        output: `No Atlas guide matched "${query}". Try: atlas heap, atlas kafka, atlas sql, atlas tls, atlas k8s, atlas rag.`,
      });
    }
    return result(true, `Atlas: ${match.title}`, {
      output: `CONCEPT ATLAS — ${match.title.toUpperCase()} [${match.domain}]\n${match.summary}\nAnalogy: ${match.analogy}\n${match.facts.map(([k, v]) => `  • ${k}: ${v}`).join('\n')}\nInterview tip: ${match.interview}`,
    });
  }

  if (lower.startsWith('explain ')) {
    const query = lower.slice(8).trim();
    const match = GLOSSARY.find(g => g.term.toLowerCase().includes(query) || g.short.toLowerCase().includes(query));
    if (!match) {
      return result(false, `No glossary match for "${query}".`, {
        output: `No glossary entry for "${query}". Try: explain flaky, explain backoff, explain strangler, explain rfc.`,
      });
    }
    return result(true, `Explained ${match.term}.`, {
      output: `${match.term} (${match.short}) [${match.category}]\n${match.detail}`,
    });
  }

  if (lower.startsWith('git status')) {
    const bonus = grantCliBonus('git-status');
    return result(true, 'Git status checked.', {
      output: `On branch feat/checkout-hardening\nYour branch is up to date with 'origin/main'.\nnothing to commit, working tree clean${bonus}`,
      promoted,
      badges: newlyEarned,
    });
  }

  if (lower.startsWith('git bisect')) {
    const bonus = grantCliBonus('git-bisect');
    return result(true, 'Git bisect simulated.', {
      output: `Bisecting: 19 revisions left to test after this (roughly 4 steps)\n[a94f21c] feat: parse invoice timestamps without explicit UTC offset\nROOT CAUSE CANDIDATE: commit a94f21c introduced local-timezone dependency.${bonus}`,
      promoted,
      badges: newlyEarned,
    });
  }

  if (lower.startsWith('npm test') || lower.startsWith('pytest')) {
    const bonus = grantCliBonus('npm-test');
    return result(true, 'Test suite executed.', {
      output: `Running 214 tests...\n  PASS  unit/ (196 passed in 0.8s)\n  PASS  integration/ (17 passed in 3.2s)\n  FAIL  e2e/checkout.spec.ts — "applies promo discount" (timeout 2000ms)\n  TIP: Nondeterministic sleep detected. Reproduce in a loop & replace with condition wait.${bonus}`,
      promoted,
      badges: newlyEarned,
    });
  }

  if (lower.startsWith('kubectl')) {
    const bonus = grantCliBonus('kubectl');
    return result(true, 'Kubernetes pods inspected.', {
      output: `NAME                READY   STATUS    RESTARTS   AGE\napi-server-7d9f     1/1     Running   0          3d\ncheckout-svc-88c1   1/1     Running   ${game.activeEvent?.type === 'outage' ? '4 (WARN)' : '0       '}   14m\nworker-5c21         1/1     Running   1          3d\ncache-0             1/1     Running   0          5d  (mem: 78%)${bonus}`,
      promoted,
      badges: newlyEarned,
    });
  }

  if (lower.startsWith('tail')) {
    const bonus = grantCliBonus('tail-log');
    return result(true, 'Application logs tailed.', {
      output: `10:02:11 INFO  200 GET /health (4ms)\n10:02:14 WARN  slow_query duration=8912ms table=orders scan=seq\n10:02:15 INFO  deploy release=v482 flag=checkout_v2=enabled${bonus}`,
      promoted,
      badges: newlyEarned,
    });
  }

  if (lower.startsWith('feature-flag') || lower.startsWith('flag')) {
    const bonus = grantCliBonus('feature-flag');
    return result(true, 'Feature flags listed.', {
      output: `FLAG NAME            STATE     ROLLOUT   KILL-SWITCH\ncheckout_v2          ENABLED   100%      READY (<5s mitigate)\nbilling_strangler    SHADOW    25%       READY\nai_gateway_guard     ENABLED   100%      ENFORCED${bonus}`,
      promoted,
      badges: newlyEarned,
    });
  }

  if (lower === 'whoami') {
    const lv = levelFor(game.xp);
    return result(true, 'Identity checked.', {
      output: `${lv.name.toLowerCase().replace(/\s+/g, '-')}@sde-arena (${lv.office} · ${game.xp} XP · ${game.concepts.length} concepts mastered)`,
    });
  }

  return result(false, `Unknown command: ${text}`, {
    output: `sh: ${text}: command not found. Type "help" for available engineering commands.`,
  });
}

export function command(game, targetId, action, value) {
  const newlyEarned = [];

  if (action === 'start') {
    if (game.phase !== 'ready') return result(false, 'Workday is already underway.');
    game.phase = 'running';
    game.paused = false;
    logEvent(game, `Day ${game.day} started in ${levelFor(game.xp).office}. Sprint board is open.`, 'good');
    return result(true, `Day ${game.day} started. Claim or work a ticket on your Sprint Board!`);
  }

  if (action === 'pause') {
    if (game.phase !== 'running') return result(false, 'Start your workday first.');
    game.paused = !game.paused;
    return result(true, game.paused ? 'Workday paused. Clock and timers frozen.' : 'Workday resumed.');
  }

  if (action === 'end-day') {
    return endDay(game);
  }

  if (action === 'next-day') {
    if (game.phase !== 'ended') return result(false, 'Finish the current workday first.');
    game.day++;
    game.phase = 'ready';
    game.paused = false;
    prepareDay(game);
    return result(true, `Day ${game.day} ready in ${levelFor(game.xp).office}. Start workday when ready.`);
  }

  if (action === 'onboarding-complete') {
    if (!game.academy.onboardingDone) {
      game.academy.onboardingDone = true;
      const promoted = grantXp(game, 20, 2, newlyEarned);
      logEvent(game, 'Completed Interactive Onboarding Tour (+20 XP).', 'good');
      return result(true, 'Onboarding complete! +20 XP earned.', { promoted, badges: newlyEarned });
    }
    return result(true, 'Onboarding tour already completed.');
  }

  if (action === 'atlas-study') {
    const concept = ATLAS_CONCEPTS.find(c => c.id === value?.conceptId);
    if (!concept) return result(false, 'Concept not found in Atlas.');
    game.academy.atlasStudied ||= [];
    const fresh = !game.academy.atlasStudied.includes(concept.id);
    let promoted = null;
    if (fresh) {
      game.academy.atlasStudied.push(concept.id);
      learnTerm(game, concept.title, newlyEarned);
      promoted = grantXp(game, 5, 1, newlyEarned);
      if (game.academy.atlasStudied.length >= 8) awardBadge(game, 'atlas_master', newlyEarned);
      logEvent(game, `Studied visual concept "${concept.title}" (+5 XP).`, 'good');
    }
    return result(true, fresh ? `Marked "${concept.title}" studied! +5 XP earned.` : `"${concept.title}" already marked studied.`, {
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'lesson-check') {
    const lesson = LESSONS.find(l => l.id === value?.lessonId);
    if (!lesson) return result(false, 'Lesson not found.');
    const correct = Number(value?.choice) === lesson.a;
    if (!correct) {
      return result(false, 'Not quite — review the lesson pattern and try again.', { explanation: lesson.x });
    }
    const fresh = !game.academy.lessons.includes(lesson.id);
    let promoted = null;
    if (fresh) {
      game.academy.lessons.push(lesson.id);
      promoted = grantXp(game, 5, 1, newlyEarned);
      if (game.academy.lessons.length >= 5) awardBadge(game, 'bookworm', newlyEarned);
      if (game.academy.lessons.length + game.academy.quizzes.length >= 5) awardBadge(game, 'quiz_ace', newlyEarned);
      logEvent(game, `Mastered lesson "${lesson.t}" (+5 XP).`, 'good');
    }
    return result(true, fresh ? 'Correct! +5 XP earned.' : 'Correct! Lesson already mastered.', {
      explanation: lesson.x,
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'quiz-answer') {
    const quiz = QUIZZES.find(q => q.id === value?.quizId);
    if (!quiz) return result(false, 'Quiz question not found.');
    const correct = Number(value?.choice) === quiz.answer;
    if (!correct) {
      return result(false, 'Not quite — think about risk, evidence, and reversible steps.', { explanation: quiz.explanation });
    }
    const fresh = !game.academy.quizzes.includes(quiz.id);
    let promoted = null;
    if (fresh) {
      game.academy.quizzes.push(quiz.id);
      promoted = grantXp(game, 10, 1, newlyEarned);
      if (game.academy.lessons.length + game.academy.quizzes.length >= 5) awardBadge(game, 'quiz_ace', newlyEarned);
      logEvent(game, `Aced certification quiz (${quiz.category}) (+10 XP).`, 'good');
    }
    return result(true, fresh ? 'Correct! +10 XP earned.' : 'Correct! Quiz already mastered.', {
      explanation: quiz.explanation,
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'shadow-check') {
    const { levelId, choice, correctAnswer, explanation } = value || {};
    if (Number(choice) !== Number(correctAnswer)) {
      return result(false, 'Not quite — replay the mentor thought bubble above.', { explanation });
    }
    const fresh = !game.academy.shadowed.includes(levelId);
    let promoted = null;
    if (fresh) {
      game.academy.shadowed.push(levelId);
      promoted = grantXp(game, 15, 2, newlyEarned);
      logEvent(game, `Completed Shadow Mode check (${levelId}) (+15 XP).`, 'good');
    }
    return result(true, fresh ? 'Spot on! +15 XP Shadow Check earned.' : 'Spot on! Already mastered.', {
      explanation,
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'tradeoff-start') {
    if (game.phase !== 'running' || game.paused) return result(false, 'Start or resume your workday before starting a timed drill.');
    game.tradeoff.active = true;
    game.tradeoff.remaining = 25;
    return result(true, 'Timed Trade-Off drill started! 25 seconds on the clock.');
  }

  if (action === 'tradeoff-next') {
    if (game.phase !== 'running' || game.paused) return result(false, 'Start or resume your workday first.');
    game.tradeoff.index = (game.tradeoff.index + 1) % TRADEOFF_CARDS.length;
    game.tradeoff.active = true;
    game.tradeoff.remaining = 25;
    return result(true, 'Next Trade-Off scenario live.');
  }

  if (action === 'tradeoff-answer') {
    if (!game.tradeoff.active) return result(false, 'Start a Trade-Off round first.');
    return answerTradeoff(game, Number(value));
  }

  // All remaining actions require an active, unpaused workday
  if (game.phase !== 'running' || game.paused) {
    return result(false, 'Start or resume your workday before taking engineering actions.');
  }

  if (action === 'move-ticket') {
    const item = game.tickets.find(t => t.id === targetId);
    if (!item) return result(false, 'Ticket not found.');
    const targetStage = String(value);
    if (!STAGES.includes(targetStage)) return result(false, 'Invalid board stage.');
    if (item.stage === targetStage) return result(true, `${item.id} is already in ${targetStage}.`);

    const info = ticketInfo(item);
    if (item.stage === 'Done') return result(false, `${item.id} is already shipped to Done.`);

    if (item.stage === 'Backlog' && targetStage === 'In Progress') {
      item.stage = 'In Progress';
      item.startedAt = game.tick;
      logEvent(game, `Started ${item.id}: ${info.t}`, 'info');
      return result(true, `${item.id} moved to In Progress. Make your engineering call.`);
    }

    if (item.stage === 'In Progress' && targetStage === 'Backlog') {
      item.stage = 'Backlog';
      return result(true, `${item.id} returned to Backlog.`);
    }

    if (item.stage === 'In Review' && targetStage === 'Done') {
      item.stage = 'Done';
      item.verified = true;
      item.doneAt = game.tick;
      game.closed++;
      game.todayClosed++;
      awardBadge(game, 'first_ticket', newlyEarned);
      const promoted = grantXp(game, 3, 0, newlyEarned);
      logEvent(game, `Shipped ${item.id} (${info.t}) to Done (+3 XP review verification).`, 'good');
      return result(true, `${item.id} verified and shipped to Done! (+3 XP)`, { promoted, badges: newlyEarned });
    }

    const msg = targetStage === 'Done'
      ? `Complete your engineering decision on ${item.id} (In Progress -> In Review) before shipping to Done.`
      : `Move ${item.id} step by step: Backlog -> In Progress -> Decide -> In Review -> Done.`;
    return result(false, msg, {
      debrief: {
        title: 'Follow the engineering workflow',
        incident: item.id,
        concept: 'Delivery Flow',
        explanation: msg,
        workflow: 'Backlog -> In Progress -> Engineering Decision -> In Review -> Approve & Ship to Done',
      },
    });
  }

  if (action === 'decide-ticket') {
    const item = game.tickets.find(t => t.id === targetId);
    if (!item) return result(false, 'Select a ticket first.');
    if (item.decision !== null) return result(false, `${item.id} already has a recorded decision. Ship it to Done!`);
    if (item.stage === 'Backlog') {
      item.stage = 'In Progress';
      item.startedAt = game.tick;
    }
    const info = ticketInfo(item);
    const choiceIdx = Number(value);
    const ch = info.c[choiceIdx];
    if (!ch) return result(false, 'Invalid choice.');
    const [label, xpGain, repDelta, explanation] = ch;
    const cost = timeCostForXp(xpGain);
    item.decision = choiceIdx;
    item.earnedXp = xpGain;
    item.earnedRep = repDelta;
    item.stage = 'In Review';
    if (xpGain < 8) game.dayMistakes++;
    game.tick = Math.min(DAY_LENGTH, game.tick + cost);
    learnTerm(game, info.conceptTerm, newlyEarned);
    const promoted = grantXp(game, xpGain, repDelta, newlyEarned);
    const verdict = xpGain >= 20 ? 'Strong engineering call!' : xpGain >= 8 ? 'Workable trade-off.' : 'Costly decision.';
    const entry = {
      title: `${verdict} (${info.t})`,
      incident: item.id,
      concept: info.conceptTerm,
      explanation: `${explanation}\n\nWhat you learned — ${info.conceptTerm}: ${info.conceptLesson}`,
      workflow: `Chosen: ${label} (+${xpGain} XP · Rep ${repDelta >= 0 ? '+' : ''}${repDelta} · ${cost} min)`,
    };
    addJournal(game, {
      title: entry.title,
      ticket: item.id,
      concept: info.conceptTerm,
      explanation: entry.explanation,
    });
    logEvent(game, `${item.id} decided: ${verdict} (+${xpGain} XP, ${info.conceptTerm})`, xpGain >= 20 ? 'good' : 'warn');
    if (game.tick >= DAY_LENGTH) endDay(game);
    return result(xpGain >= 15, `${verdict} +${xpGain} XP. Now verify & ship ${item.id} to Done!`, {
      debrief: entry,
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'resolve-event') {
    if (!game.activeEvent) return result(false, 'No active alert right now.');
    const ev = EVENTS.find(e => e.id === game.activeEvent.id);
    const ch = ev?.c[Number(value)];
    if (!ch) return result(false, 'Invalid response option.');
    const [label, xpGain, repDelta, explanation] = ch;
    const cost = timeCostForXp(xpGain);
    game.activeEvent = null;
    game.stats.eventsResolved++;
    if (game.stats.eventsResolved >= 3) awardBadge(game, 'incident_hero', newlyEarned);
    if (xpGain < 8) game.dayMistakes++;
    game.tick = Math.min(DAY_LENGTH, game.tick + Math.min(cost, 35));
    learnTerm(game, ev.learnTerm, newlyEarned);
    const promoted = grantXp(game, xpGain, repDelta, newlyEarned);
    const entry = {
      title: `Alert handled: ${ev.t}`,
      incident: `SEV-${ev.sev}`,
      concept: ev.learnTerm,
      explanation,
      workflow: `Response: ${label} (+${xpGain} XP · Rep ${repDelta >= 0 ? '+' : ''}${repDelta})`,
    };
    addJournal(game, { title: entry.title, ticket: `SEV-${ev.sev}`, concept: ev.learnTerm, explanation });
    logEvent(game, `Resolved ${ev.t} (+${xpGain} XP, Rep ${repDelta >= 0 ? '+' : ''}${repDelta})`, xpGain >= 20 ? 'good' : 'warn');
    if (game.tick >= DAY_LENGTH) endDay(game);
    return result(xpGain >= 20, `Event handled: ${ev.t} (+${xpGain} XP)`, {
      debrief: entry,
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'resolve-code') {
    const task = CODE_TASKS.find(t => t.id === value?.codeId);
    if (!task) return result(false, 'Code review snippet not found.');
    if (game.codeDone.includes(task.id)) return result(false, 'You already reviewed this snippet today.');
    const ch = task.c[Number(value?.choice)];
    if (!ch) return result(false, 'Invalid option.');
    const [label, xpGain, repDelta, explanation] = ch;
    game.codeDone.push(task.id);
    if (xpGain < 8) game.dayMistakes++;
    learnTerm(game, task.concept, newlyEarned);
    const promoted = grantXp(game, xpGain, repDelta, newlyEarned);
    const verdict = xpGain >= 15 ? 'Sharp code review!' : 'Review feedback logged.';
    addJournal(game, { title: `Code Review: ${task.title}`, ticket: task.tag, concept: task.concept, explanation });
    logEvent(game, `Reviewed "${task.title}" (+${xpGain} XP)`, xpGain >= 15 ? 'good' : 'warn');
    return result(xpGain >= 15, `${verdict} +${xpGain} XP`, {
      debrief: {
        title: `${verdict} — ${task.title}`,
        incident: `PR REVIEW · ${task.tag}`,
        concept: task.concept,
        explanation,
        workflow: `${label} (+${xpGain} XP · Rep ${repDelta >= 0 ? '+' : ''}${repDelta})`,
      },
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'resolve-station') {
    const { station, taskId, choice } = value || {};
    if (game.usedStations[station]) return result(false, 'You already completed this station activity today. Refreshes tomorrow.');

    let task;
    let concept = 'Leadership';
    if (station === 'help') {
      task = HELP_TASKS.find(t => t.id === taskId) || HELP_TASKS[0];
      concept = 'Mentoring';
    } else if (station === 'design') {
      task = DESIGN_TASKS.find(t => t.id === taskId) || DESIGN_TASKS[0];
      concept = 'Design review';
    } else if (station === 'server') {
      task = {
        t: 'Server Room — Health Check',
        c: [
          ['Log the cache node memory trend (78%) and set an alert at 90% before it becomes a page', 12, 3, 'You turned a yellow signal into a monitored one. Future-you gets a warning, not a 3 AM surprise.'],
          ['Restart the cache node immediately to clear memory', 6, -2, 'Restarting without checking cache contents trades a trend for a cold-cache latency spike.'],
          ['Ignore it — 78% is not 100%', 3, -3, 'Capacity incidents are just trends nobody watched. 78% with a slope is a future Sev with a date on it.'],
        ],
      };
      concept = 'Caching';
    } else if (station === 'manager') {
      task = {
        t: '1:1 With Your Manager',
        c: [
          ['Share your wins, one honest blocker, and the growth area you are targeting', 12, 4, 'Specific wins, a real blocker, and a growth plan — exactly what promotion committees look for.'],
          ["Say 'all good' to everything and end early", 4, -2, 'Short 1:1s feel safe and starve your manager of the evidence needed to advocate for you.'],
          ['Spend the entire meeting venting about flaky tests without a proposal', 5, -2, 'Frustration is real, but bringing a scoped proposal turns complaints into leadership.'],
        ],
      };
      concept = 'Estimation';
    } else {
      return result(false, 'Unknown station.');
    }

    const ch = task.c[Number(choice)];
    if (!ch) return result(false, 'Invalid option.');
    const [label, xpGain, repDelta, explanation] = ch;
    game.usedStations[station] = true;
    if (station === 'help') {
      game.stats.helpTotal++;
      if (game.stats.helpTotal >= 3) awardBadge(game, 'mentor', newlyEarned);
    }
    if (xpGain < 8) game.dayMistakes++;
    learnTerm(game, concept, newlyEarned);
    const promoted = grantXp(game, xpGain, repDelta, newlyEarned);
    addJournal(game, { title: task.t, ticket: station.toUpperCase(), concept, explanation });
    logEvent(game, `${task.t} completed (+${xpGain} XP, Rep ${repDelta >= 0 ? '+' : ''}${repDelta})`, xpGain >= 12 ? 'good' : 'warn');
    return result(xpGain >= 12, `${task.t} complete (+${xpGain} XP)`, {
      debrief: {
        title: task.t,
        incident: `OFFICE STATION · ${station.toUpperCase()}`,
        concept,
        explanation,
        workflow: `${label} (+${xpGain} XP · Rep ${repDelta >= 0 ? '+' : ''}${repDelta})`,
      },
      promoted,
      badges: newlyEarned,
    });
  }

  if (action === 'use-prop') {
    const propId = String(value);
    if (game.propsUsed[propId] === game.day) {
      return result(false, `You already used the ${propId} today. Refreshes tomorrow.`);
    }
    game.propsUsed[propId] = game.day;
    if (propId === 'coffee') {
      game.stats.coffeeDays++;
      game.rep = Math.min(100, game.rep + 3);
      if (game.stats.coffeeDays >= 3) awardBadge(game, 'coffee_powered', newlyEarned);
      logEvent(game, 'Coffee Machine: Fresh espresso poured (+3 Reputation).', 'good');
      return result(true, 'Coffee Powered! +3 Reputation — focus engaged.', { badges: newlyEarned });
    }
    if (propId === 'sofa') {
      game.tick = Math.min(DAY_LENGTH, game.tick + 20);
      game.rep = Math.min(100, game.rep + 4);
      logEvent(game, 'Break Sofa: 20-minute recharge (+4 Reputation, +20m).', 'info');
      if (game.tick >= DAY_LENGTH) endDay(game);
      return result(true, 'Recharged on the sofa (+4 Reputation, 20 min elapsed).');
    }
    if (propId === 'printer') {
      const cats = Object.keys(SOP);
      const cat = cats[(game.day + game.tick) % cats.length];
      const tip = SOP[cat][game.day % SOP[cat].length];
      const promoted = grantXp(game, 3, 0, newlyEarned);
      logEvent(game, `Printed SOP Cheat Sheet (${cat}): +3 XP.`, 'good');
      return result(true, `Printed ${cat} SOP tip (+3 XP): "${tip}"`, { promoted, badges: newlyEarned });
    }
    if (propId === 'plant') {
      game.rep = Math.min(100, game.rep + 1);
      logEvent(game, 'Watered the office plant (+1 Reputation).', 'good');
      return result(true, 'Office plant watered (+1 Reputation).');
    }
    return result(false, 'Unknown office prop.');
  }

  if (action === 'talk-npc') {
    const npc = NPC_PROFILES.find(n => n.id === value) || NPC_PROFILES[0];
    let line;
    if (game.activeEvent) {
      line = `Heads up — "${game.activeEvent.t}" is live right now! Beat the timer for bonus XP.`;
    } else {
      line = npc.lines[(game.day + game.talkedToday.length) % npc.lines.length];
    }
    let promoted = null;
    let bonusText = '';
    if (!game.talkedToday.includes(npc.id)) {
      game.talkedToday.push(npc.id);
      promoted = grantXp(game, 2, 0, newlyEarned);
      bonusText = ' (+2 XP first chat today)';
    }
    logEvent(game, `${npc.name} (${npc.role}): "${line}"`, 'info');
    return result(true, `${npc.name}: "${line}"${bonusText}`, { npc, line, promoted, badges: newlyEarned });
  }

  return result(false, `Unknown action: ${action}`);
}

export function migrateLegacyV2(rawV2) {
  const parsed = JSON.parse(rawV2);
  if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number') {
    throw new Error('Legacy save payload is malformed.');
  }
  const game = newGame();
  game.day = Math.max(1, Number(parsed.day) || 1);
  game.xp = Math.max(0, Number(parsed.xp) || 0);
  game.rep = Math.max(0, Math.min(100, Number(parsed.rep ?? 70)));
  game.closed = Math.max(0, Number(parsed.closed) || 0);
  game.promos = Math.max(0, Number(parsed.promos) || 0);
  game.won = !!parsed.won;
  game.muted = !!parsed.muted;
  game.badges = Array.isArray(parsed.badges) ? parsed.badges.filter(b => ACHIEVEMENTS.some(a => a.id === b)) : [];
  game.concepts = Array.isArray(parsed.concepts) ? parsed.concepts.slice(0, 60) : [];
  game.repHistory = Array.isArray(parsed.repHistory) ? parsed.repHistory.slice(-30) : [];
  game.stats.eventsResolved = Number(parsed.stats?.eventsResolved) || 0;
  game.stats.helpTotal = Number(parsed.stats?.helpTotal) || 0;
  game.stats.coffeeDays = Number(parsed.stats?.coffeeDays) || 0;
  game.academy.onboardingDone = !!parsed.tutorialDone;
  prepareDay(game);
  logEvent(game, `Migrated your v2/v4 career (${levelFor(game.xp).name} · ${game.xp} XP) to SDE ARENA v5.`, 'good');
  return game;
}

export function restoreGame(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Saved data is not valid JSON.');
  }
  if (!parsed || typeof parsed !== 'object' || parsed.version !== VERSION) {
    throw new Error('Saved data format is incompatible.');
  }
  if (typeof parsed.xp !== 'number' || typeof parsed.day !== 'number' || !Array.isArray(parsed.tickets)) {
    throw new Error('Saved career is missing required fields.');
  }
  const base = newGame();
  const merged = {
    ...base,
    ...parsed,
    usedStations: { ...base.usedStations, ...(parsed.usedStations || {}) },
    stats: { ...base.stats, ...(parsed.stats || {}) },
    academy: { ...base.academy, ...(parsed.academy || {}) },
    tradeoff: { ...base.tradeoff, ...(parsed.tradeoff || {}) },
  };
  if (merged.phase === 'running') merged.paused = true; // Freeze clock on reload until explicit resume
  if (!merged.tickets.length) prepareDay(merged);
  return merged;
}
