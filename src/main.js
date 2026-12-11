/* Somehow We Manage — Main Application Entry Point.
   Wires the expressive sitcom-office simulation, playable Tim/Dale persona selection,
   Reception (Penny), Manager (Mitch), Laptop WorkOS, Live Events, and Visual Learning Guide. */

import { sAlert, sBad, sBadge, sClick, sGood, setMuted, unlockAudio } from './core/sfx.js';
import {
  academyDoneCount,
  academyModuleProgress,
  awardBadge,
  buildQueue,
  checkJointPromotion,
  completeWarRoom,
  completeWhiteboard,
  conceptOf,
  currentRoleIdx,
  duoReadyStatus,
  esc,
  fmtTime,
  freshState,
  levelIdxFor,
  loadState,
  passDuoInterview,
  pushRandomHrEmail,
  recordConcept,
  recordDuoTask,
  SAVE_KEY,
  saveState,
  timeCost,
} from './core/state.js';
import { CONCEPT_LESSON, LESSONS, MODULES } from './data/curriculum.js';
import {
  ACHIEVEMENTS,
  AMBIENT_LINES,
  CHAT_SEED,
  CODE_CHALLENGES,
  CODE_TASKS,
  DESIGN_TASKS,
  EVENT_LEARN,
  EVENTS,
  HELP_TASKS,
  LEVELS,
  MAIL_SEED,
  OFFICES,
  PLAYABLE_PERSONAS,
  PROMO_INTERVIEWS,
  PROPS,
  QUESTS,
  SOP,
  STANDUPS,
  STATIONS,
  TERM_CMDS,
  WEATHER,
} from './data/office-data.js';
import { createAcademyController } from './features/academy.js';
import { drawPortrait } from './features/characters.js';
import {
  computeIsoViewport,
  createWorldEntities,
  drawOfficeScene,
  isoToWorld,
  roomAt,
  routePath,
  stepNpc,
  stepPlayer,
  worldToIso,
} from './features/office-canvas.js';
import { renderShareCardCanvas } from './features/share-card.js';
import { renderWarRoomMetricsSvg, WAR_ROOM_STEPS } from './features/war-room.js';
import { evaluateWhiteboard, renderWhiteboardSvg, WB_COMPONENTS, WB_PROMPTS } from './features/whiteboard-lab.js';

const $ = id => document.getElementById(id);
const stationById = id => STATIONS.find(st => st.id === id);

const loaded = loadState();
let S = loaded.state;
const hadSave = loaded.hadSave;
setMuted(S.muted);

let started = false;
let paused = false;
let modalOpen = false;
let dayEnding = false;
let lapApp = null;
let currentTicket = null;
let currentCode = -1;
let activeEvent = null;
let nextEventIn = 52 + Math.random() * 40;
let lastEventType = null;
let eventCountdown = 0;

const world = createWorldEntities();
const { player, npcs, partner, cam } = world;
let walkPath = [];
let pendingAction = null;
let hoverTarget = null;
let bubble = null;
let bubbleTimer = 15;
let emotes = [];
const EMOTE_GLYPHS = ['♪', '?', '♥', '★', '…', 'Zzz', '!'];

/* ---------------- Helpers ---------------- */
function save() { saveState(S); }

function toast(msg, bad = false, ms = 4200) {
  const t = document.createElement('div');
  t.className = `toast${bad ? ' bad' : ''}`;
  t.textContent = msg;
  $('toasts').appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, ms);
}

function log(msg) {
  const L = $('log');
  if (!L) return;
  const d = document.createElement('div');
  d.innerHTML = `<span class="log-t">${fmtTime(S.mins)}</span> ${esc(msg)}`;
  L.prepend(d);
  while (L.children.length > 40) L.lastChild.remove();
}

function notifyBadge(badge) {
  if (!badge) return;
  toast(`Achievement unlocked: ${badge.name}`);
  sBadge();
  log(`Achievement unlocked: ${badge.name} — ${badge.desc}`);
  renderBadges();
}

function giveBadge(id) {
  const b = awardBadge(S, id);
  if (b) { save(); notifyBadge(b); }
}

function showEmote(who, glyph, ms = 2200) {
  emotes = emotes.filter(e => e.who !== who);
  emotes.push({ who, glyph, until: performance.now() + ms });
}

function anyOverlayOpen() {
  return ['laptop', 'dialog', 'sopPanel', 'badgePanel', 'profilePanel', 'questsPanel', 'howPanel', 'dayModal', 'promoModal', 'winModal', 'whiteboardModal', 'warRoomModal', 'academy']
    .some(id => !$(id).classList.contains('hidden'));
}

function syncModal() {
  modalOpen = anyOverlayOpen() || !$('drawerWrap').classList.contains('hidden');
}

/* ---------------- Visual Guide / Academy ---------------- */
const academy = createAcademyController({
  state: () => S,
  save,
  toast,
  log,
  updateHUD,
  notifyBadge,
  onBadge: notifyBadge,
  onPromotion,
  openWhiteboardLab,
  onBeforeOpen: () => {
    closeDrawer();
    closeDialog();
    if (!$('laptop').classList.contains('hidden')) closeLaptop();
    modalOpen = true;
  },
  onAfterClose: () => syncModal(),
});

/* ---------------- HUD & Profile ---------------- */
function renderBadges() {
  const el = $('badgeGrid');
  if (!el) return;
  el.innerHTML = ACHIEVEMENTS.map(a => {
    const got = S.badges.includes(a.id);
    return `<div class="badge${got ? ' got' : ''}"><div class="badge-ic">${got ? '◆' : '◇'}</div><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`;
  }).join('');
}

function renderProfile() {
  const el = $('profLadder');
  if (!el || !S) return;
  const li = currentRoleIdx(S);
  const next = LEVELS[li + 1];
  const duo = duoReadyStatus(S);
  const persona = PLAYABLE_PERSONAS[S.persona] || PLAYABLE_PERSONAS.tim;

  $('profRole').textContent = `${persona.name} · ${LEVELS[li].name}`;
  $('profOffice').textContent = `${OFFICES[li].name} · Day ${S.day} · ${fmtTime(S.mins)}`;
  $('dName').textContent = persona.name;
  $('dRole').textContent = `${LEVELS[li].name} · ${S.xp} XP · ${OFFICES[li].name}`;
  $('lapUser').textContent = persona.email;

  if (next) {
    const lo = LEVELS[li].xp; const span = next.xp - lo;
    $('profXpFill').style.width = `${Math.min(100, Math.max(0, ((S.xp - lo) / span) * 100))}%`;
    $('profXpText').textContent = `${S.xp} / ${next.xp} XP · Tim tasks ${duo.timTasks}/${duo.reqTasks} · Dale tasks ${duo.daleTasks}/${duo.reqTasks} · Guide modules ${duo.guide.doneCount}/${duo.guide.totalCount}`;
  } else {
    $('profXpFill').style.width = '100%';
    $('profXpText').textContent = `${S.xp} XP total · Top of the ladder`;
  }

  const reqModsHtml = !duo.atMax
    ? `<div class="wb-feedback" style="margin:8px 0 10px">
        <b>Next Promotion Gate (${LEVELS[li].name} → ${next.name}):</b>
        <ul style="margin:4px 0 6px">
          <li>XP: <b>${S.xp} / ${duo.reqXp} XP</b> ${duo.xpOk ? '✓' : ''}</li>
          <li>Tim: <b>${duo.timTasks}/${duo.reqTasks} tasks</b> · Interview ${duo.timInterviewOk ? '✓' : 'Pending'}</li>
          <li>Dale: <b>${duo.daleTasks}/${duo.reqTasks} tasks</b> · Interview ${duo.daleInterviewOk ? '✓' : 'Pending'}</li>
        </ul>
        <div class="acad-filters" style="margin-top:4px">${duo.guide.modules.map(m => `<button class="acad-pill small${m.complete ? ' on' : ''}" data-open-mod="${m.id}" type="button">${m.complete ? '✓ ' : ''}${esc(m.title)} (${m.done}/${m.total})</button>`).join('')}</div>
      </div>`
    : '';

  el.innerHTML = reqModsHtml + LEVELS.map((L, i) =>
    `<div class="rung${i < li ? ' done' : i === li ? ' now' : ''}"><span class="rung-dot"></span>${L.name}<small>${i < li ? 'Reached' : i === li ? 'Current role' : `${L.xp} XP`}</small></div>`).join('');
  el.querySelectorAll('[data-open-mod]').forEach(b => {
    b.onclick = () => { sClick(); $('profilePanel').classList.add('hidden'); academy.openModule(b.dataset.openMod); };
  });

  const stats = [
    ['Tickets closed', S.closed],
    ['Concepts mastered', S.concepts.length],
    ['Badges earned', `${S.badges.length} / ${ACHIEVEMENTS.length}`],
    ['Days played', S.day],
    ['Events resolved', S.stats.eventsResolved],
    ['Visual lessons', `${academyDoneCount(S)} / ${LESSONS.length}`],
    ['Quizzes aced', S.stats.quizCorrect],
    ['Promotions', S.promos],
    ['Reputation', S.rep],
  ];
  $('profStats').innerHTML = stats.map(s => `<div class="stat"><b>${s[1]}</b><small>${s[0]}</small></div>`).join('');

  const rh = S.repHistory || [];
  $('profRepHist').innerHTML = rh.length
    ? `<div class="rep-hist">${rh.slice(-14).map(v => `<span class="rep-col" title="Day-end rep ${v}" style="height:${Math.max(8, Math.round(v * 0.5))}px"></span>`).join('')}</div><small class="muted">Day-end reputation (last ${Math.min(14, rh.length)} days)</small>`
    : '<small class="muted">Complete Day 1 to chart your day-end reputation.</small>';

  const pa = $('profAcademy');
  if (pa) {
    pa.innerHTML = `<div class="prof-academy-row"><span><b>All visual lessons</b></span><span class="prof-academy-bar"><i style="width:${Math.round((academyDoneCount(S) / LESSONS.length) * 100)}%"></i></span><b>${academyDoneCount(S)} / ${LESSONS.length}</b></div>`
      + MODULES.map(m => {
        const p = academyModuleProgress(S, m.id);
        return `<div class="prof-academy-row"><span>${esc(m.t)}</span><span class="prof-academy-bar"><i style="width:${p.total ? Math.round((p.done / p.total) * 100) : 0}%"></i></span><b>${p.done} / ${p.total}</b></div>`;
      }).join('');
  }

  drawPortrait($('profAvatar'), persona);
  drawPortrait($('dAvatar'), persona);
  $('profPickTim').classList.toggle('primary', S.persona === 'tim');
  $('profPickDale').classList.toggle('primary', S.persona === 'dale');
}

function renderAlert() {
  const b = $('alertPill');
  if (!activeEvent) {
    b.classList.add('hidden');
    b.innerHTML = '';
    $('sevGlow').classList.add('hidden');
    return;
  }
  const left = Math.max(0, Math.ceil(activeEvent.deadline - S.mins));
  const sev = activeEvent.ev.type === 'outage' || activeEvent.ev.type === 'security';
  b.classList.remove('hidden');
  b.classList.toggle('sev', sev);
  $('sevGlow').classList.toggle('hidden', !sev);
  $('hrNotifCard')?.classList.add('hidden');
  b.innerHTML = `<span class="alert-dot"></span>${esc(activeEvent.ev.t)} — go to <b>${esc(stationById(activeEvent.ev.station).short.toUpperCase())}</b> · ${left} min left`
    + (activeEvent.ev.station === 'laptop' ? ' <button class="btn small" id="alertGo" type="button">Open laptop</button>' : '');
  const g = $('alertGo');
  if (g) g.onclick = () => walkToStation(stationById('laptop'));
}

function updateHUD() {
  const li = currentRoleIdx(S);
  $('pDay').textContent = S.day;
  $('pTime').textContent = fmtTime(S.mins);
  $('pLevel').textContent = LEVELS[li].name;
  $('pRep').textContent = S.rep;
  $('pConcepts').textContent = S.concepts.length;
  const next = LEVELS[li + 1];
  if (next) {
    const lo = LEVELS[li].xp; const span = next.xp - lo;
    $('pXpFill').style.width = `${Math.min(100, Math.max(0, ((S.xp - lo) / span) * 100))}%`;
    $('pXpText').textContent = `${S.xp} XP`;
  } else {
    $('pXpFill').style.width = '100%';
    $('pXpText').textContent = `${S.xp} XP · MAX`;
  }
  $('pRepFill').style.width = `${S.rep}%`;
  $('pRepFill').style.background = S.rep >= 50 ? 'var(--good)' : S.rep >= 30 ? 'var(--warn)' : 'var(--bad)';
  $('lapClock').textContent = fmtTime(S.mins);
  if (window.__lastXp !== undefined && window.__lastXp !== S.xp && started) {
    const px = $('pillLevel');
    if (px) {
      px.classList.remove('pulse');
      void px.offsetWidth;
      px.classList.add('pulse');
    }
  }
  window.__lastXp = S.xp;
  $('setSoundBtn').textContent = S.muted ? 'Sound: Off' : 'Sound: On';
  $('setPauseBtn').textContent = paused ? 'Resume game' : 'Pause game';
  renderAlert();
  renderBadges();
  renderProfile();
}

/* ---------------- Movement & Proximity ---------------- */
function walkToPoint(x, y, onArrive = null) {
  walkPath = routePath(player.x, player.y, x, y);
  pendingAction = onArrive;
}

function walkToStation(st) {
  if (!st) return;
  const tx = st.id === 'laptop' ? 280 : st.x;
  const ty = st.id === 'laptop' && S.persona === 'dale' ? 408 : st.y;
  walkToPoint(tx, ty, () => openStation(st));
}

function nearStation() {
  let best = null; let bd = 76;
  STATIONS.forEach(st => {
    const sx = st.id === 'laptop' ? 280 : st.x;
    const sy = st.id === 'laptop' && S.persona === 'dale' ? 408 : st.y;
    const d = Math.hypot(player.x - sx, player.y - sy);
    if (d < bd) { bd = d; best = st; }
  });
  return best;
}

function nearProp() {
  let best = null; let bd = 58;
  PROPS.forEach(p => {
    if (p.id === 'sofa' && !OFFICES[levelIdxFor(S.xp)].sofa) return;
    const d = Math.hypot(player.x - p.x, player.y - p.y);
    if (d < bd) { bd = d; best = p; }
  });
  return best;
}

function nearNpc() {
  let best = null; let bd = 60;
  npcs.forEach((n, i) => {
    const d = Math.hypot(player.x - n.x, player.y - n.y);
    if (d < bd) { bd = d; best = { n, i }; }
  });
  return best;
}

/* ---------------- Dialogs & Results ---------------- */
function openDialog(title, desc, choices, onPick, timerText = '') {
  modalOpen = true;
  $('dialog').classList.remove('hidden');
  requestAnimationFrame(() => $('dialog').classList.add('open'));
  $('dlgTitle').textContent = title;
  $('dlgTimer').textContent = timerText;
  $('dlgBody').innerHTML = `<p>${esc(desc)}</p>`;
  $('dlgFeedback').classList.add('hidden');
  $('dlgFeedback').innerHTML = '';
  const box = $('dlgChoices');
  box.innerHTML = '';
  choices.forEach(ch => {
    const btn = document.createElement('button');
    btn.className = 'btn choice';
    btn.type = 'button';
    btn.textContent = ch[0];
    btn.onclick = () => {
      sClick();
      box.querySelectorAll('button').forEach(b => { b.disabled = true; });
      onPick(ch);
    };
    box.appendChild(btn);
  });
}

function closeDialog() {
  $('dialog').classList.add('hidden');
  $('dialog').classList.remove('open');
  syncModal();
}

function showDlgFeedback(html, good, btnLabel, onBtn) {
  const f = $('dlgFeedback');
  f.classList.remove('hidden');
  f.className = good ? 'good' : 'bad';
  f.innerHTML = `${html}<br><button class="btn small" id="dlgOk" type="button">${esc(btnLabel)}</button>`;
  $('dlgOk').onclick = () => { closeDialog(); if (onBtn) onBtn(); };
  wireSeeAnimated(f);
}

function feedbackHTML(ch, learn) {
  let h = `<b>${ch[1] >= 15 ? 'Great call!' : ch[1] >= 7 ? 'Workable.' : 'Costly.'}</b> +${ch[1]} XP · Reputation ${ch[2] >= 0 ? '+' : ''}${ch[2]} · ${timeCost(ch[1])} min<br>${esc(ch[3])}`;
  if (learn) {
    const lid = CONCEPT_LESSON[learn.term];
    h += `<div class="learn-box"><b>What you learned — ${esc(learn.term)}:</b> ${esc(learn.c)}${lid ? `<br><button class="acad-pill small see-animated" data-see-lesson="${lid}" type="button">▶ See it animated in Visual Guide</button>` : ''}</div>`;
  }
  return h;
}

function wireSeeAnimated(scope) {
  scope.querySelectorAll('[data-see-lesson]').forEach(b => {
    b.onclick = () => { sClick(); academy.open(b.dataset.seeLesson); };
  });
}

function applyResult(ch, isTicket) {
  S.xp += ch[1];
  S.rep = Math.max(0, Math.min(100, S.rep + ch[2]));
  S.mins += timeCost(ch[1]);
  if (ch[1] < 8) S.dayMistakes++;
  if (ch[1] >= 10) recordDuoTask(S, S.persona, ch[1]);
  if (isTicket) {
    S.closed++;
    S.todayClosed++;
    S.todayXp += ch[1];
    S.dayTickets++;
    giveBadge('first_ticket');
  }
  if (ch[1] >= 15) sGood();
  else if (ch[1] < 8) sBad();
  const joint = checkJointPromotion(S);
  save();
  updateHUD();
  if (joint.promoted) { onPromotion(true); return true; }
  return false;
}

/* ---------------- Stations, Props & Coworkers ---------------- */
function openStation(st) {
  if (activeEvent && activeEvent.ev.station === st.id && st.id !== 'laptop') {
    resolveEventDialog();
    return;
  }
  if (st.id === 'laptop') { openLaptop(); tutAdvance(2); return; }

  if (st.id === 'reception') {
    if (S.usedReception) {
      openDialog('Reception — Penny', 'Penny smiles from behind the monitor: "Quiet at the front desk now! Check back tomorrow morning for fresh office intel."', [['Back to work', 0, 0, '']], () => closeDialog());
      return;
    }
    openDialog('Reception — Penny', 'Penny slides over a neat sticky note: "Heads up — leadership is asking about release readiness, and Mitch tried to reorganize the sprint board by color. Want the real briefing?"', [
      ['Review the real sprint priorities with Penny and thank her for the heads-up', 10, 3, 'Good office instincts: Reception always knows what is coming before the calendar invite lands.'],
      ['Grab a handful of reception candy and sprint back without listening', 4, 0, 'Tasty, but you missed the context that would have saved an hour later.'],
    ], ch => {
      S.usedReception = true;
      applyResult(ch, false);
      showDlgFeedback(feedbackHTML(ch), ch[1] >= 10, 'Thanks, Penny');
      log(`Checked in at Reception with Penny (+${ch[1]} XP)`);
    });
    return;
  }

  if (st.id === 'teammate') {
    if (S.usedHelp) {
      openDialog('Teammate Desk — Renee', 'Renee is heads-down debugging right now. Pairing tasks refresh tomorrow.', [['Back to work', 0, 0, '']], () => closeDialog());
      return;
    }
    const t = HELP_TASKS[Math.floor(Math.random() * HELP_TASKS.length)];
    openDialog(t.t, t.d, t.c, ch => {
      S.usedHelp = true;
      S.stats.helpTotal++;
      if (S.stats.helpTotal >= 3) giveBadge('mentor');
      applyResult(ch, false);
      showDlgFeedback(feedbackHTML(ch), ch[1] >= 15, 'Done');
      log(`Helped a teammate: ${t.t} (+${ch[1]} XP)`);
    });
    return;
  }

  if (st.id === 'whiteboard') {
    if (S.usedDesign) {
      openWhiteboardLab();
      return;
    }
    const t = DESIGN_TASKS[Math.floor(Math.random() * DESIGN_TASKS.length)];
    openDialog(t.t, `${t.d} (Or launch the full Interactive System Design Whiteboard Lab!)`, [
      ...t.c,
      ['Open Interactive System Design Whiteboard Lab ->', 0, 0, ''],
    ], ch => {
      if (ch[0].startsWith('Open Interactive')) { closeDialog(); openWhiteboardLab(); return; }
      S.usedDesign = true;
      applyResult(ch, false);
      showDlgFeedback(feedbackHTML(ch), ch[1] >= 15, 'Done');
      log(`Whiteboard session: ${t.t} (+${ch[1]} XP)`);
    });
    return;
  }

  if (st.id === 'server') {
    if (S.usedServer) {
      openWarRoom();
      return;
    }
    openDialog('Server Room — Health Check', 'You scan the dashboards: error rate 0.2%, p95 latency healthy, one cache node climbing to 78% memory. What do you do?', [
      ['Log the cache node memory trend and set an alert at 90% before it becomes a page', 12, 3, 'You turned a yellow signal into a monitored one. Future-you gets a warning, not a 3 AM surprise.'],
      ['Restart the cache node now to free memory', 6, -2, 'Restarting without checking cache contents trades a trend for a cold-cache latency spike.'],
      ['Launch the 60-Second Sev-1 Incident War Room Drill ->', 0, 0, ''],
    ], ch => {
      if (ch[0].startsWith('Launch the 60-Second')) { closeDialog(); openWarRoom(); return; }
      S.usedServer = true;
      applyResult(ch, false);
      const b = recordConcept(S, 'Caching'); if (b) notifyBadge(b);
      showDlgFeedback(feedbackHTML(ch), ch[1] >= 12, 'Done');
      log(`Server room health check done (+${ch[1]} XP)`);
    });
    return;
  }

  if (st.id === 'manager') {
    const duo = duoReadyStatus(S);
    const activeName = PLAYABLE_PERSONAS[S.persona].name;
    const desc = `1:1 with Mitch · Duo Promotion Check (${LEVELS[duo.curLv].name} -> ${LEVELS[Math.min(5, duo.curLv + 1)].name}):
      Tim: Tasks ${duo.timTasks}/${duo.reqTasks} · Interview ${duo.timInterviewOk ? '✓' : 'Pending'} |
      Dale: Tasks ${duo.daleTasks}/${duo.reqTasks} · Interview ${duo.daleInterviewOk ? '✓' : 'Pending'}.`;
    const choices = [
      [`Take Promotion Interview as ${activeName} ->`, 0, 0, ''],
    ];
    if (!S.usedManager) {
      choices.push(
        ['Share concrete wins, one honest blocker, and the next growth area you are targeting', 12, 4, 'Specific wins, a real blocker, and a growth plan — exactly what promotion packets quote later.'],
        ["Say 'all good' to everything and leave in 90 seconds", 4, -2, 'Short 1:1s feel easy and starve your manager of evidence to advocate for you.'],
      );
    } else {
      choices.push(['Back to the floor', 0, 0, '']);
    }
    openDialog("1:1 & Promo Interview — Mitch's Office", desc, choices, ch => {
      if (ch[0].startsWith('Take Promotion Interview')) { closeDialog(); openLaptop('interview'); return; }
      if (ch[0] === 'Back to the floor') { closeDialog(); return; }
      S.usedManager = true;
      applyResult(ch, false);
      showDlgFeedback(feedbackHTML(ch), ch[1] >= 12, 'Done');
      log(`1:1 with Mitch done (+${ch[1]} XP)`);
    });
  }
}

function openProp(p) {
  const used = S.propsUsed[p.id] === S.day;
  if (p.id === 'coffee') {
    if (used) { openDialog('Coffee Machine', 'One fresh cup a day is the house rule — the second is pure jitter.', [['Back to work', 0, 0, '']], () => closeDialog()); return; }
    openDialog('Coffee Machine', 'Fresh roast. Standup starts soon and your brain is warming up.', [['Pour a cup (+3 Rep)', 0, 0, '']], () => {
      S.propsUsed.coffee = S.day;
      S.stats.coffeeDays++;
      S.rep = Math.min(100, S.rep + 3);
      save(); updateHUD(); sGood();
      if (S.stats.coffeeDays >= 3) giveBadge('coffee_powered');
      showDlgFeedback('<b>Coffee Powered.</b> +3 Reputation. Ready for clean code reviews.', true, 'Back to work');
      log('Coffee break: +3 Rep.');
    });
    return;
  }
  if (p.id === 'sofa') {
    if (used) { openDialog('Break Sofa', 'Already took your power-rest today.', [['Back to work', 0, 0, '']], () => closeDialog()); return; }
    openDialog('Break Sofa', 'Twenty minutes off-screen. Costs workday time, restores clarity.', [['Rest (+20 min, +4 Rep)', 0, 0, '']], () => {
      S.propsUsed.sofa = S.day;
      S.mins += 20;
      S.rep = Math.min(100, S.rep + 4);
      save(); updateHUD();
      showDlgFeedback('<b>Rested.</b> +4 Reputation. Rest is a real trade, not wasted time.', true, 'Back to work');
      log('Sofa rest: +4 Rep, +20 min.');
    });
    return;
  }
  if (p.id === 'printer') {
    if (used) { openDialog('Printer', 'It printed once today without jamming. Never push that luck.', [['Back to work', 0, 0, '']], () => closeDialog()); return; }
    const cats = Object.keys(SOP);
    const cat = cats[Math.floor(Math.random() * cats.length)];
    const tip = SOP[cat][Math.floor(Math.random() * SOP[cat].length)];
    openDialog('Printer — SOP Cheat Sheet', `Print today's laminated ${cat} tip?`, [['Print sheet (+3 XP)', 0, 0, '']], () => {
      S.propsUsed.printer = S.day;
      const before = levelIdxFor(S.xp);
      S.xp += 3; save(); updateHUD();
      if (levelIdxFor(S.xp) > before) onPromotion();
      showDlgFeedback(`<b>${esc(cat)}:</b> ${esc(tip)}<br>+3 XP — laminated knowledge.`, true, 'Back to work');
      log(`Printed ${cat} SOP sheet (+3 XP).`);
    });
    return;
  }
  if (p.id === 'plant') {
    if (used) { openDialog('Office Plant', 'Thriving! Still the only team member with 100% office attendance.', [['Back to work', 0, 0, '']], () => closeDialog()); return; }
    openDialog('Office Plant', 'The lobby fern survived three reorgs and a cloud migration.', [['Water it (+1 Rep)', 0, 0, '']], () => {
      S.propsUsed.plant = S.day;
      S.rep = Math.min(100, S.rep + 1);
      save(); updateHUD();
      showDlgFeedback('<b>Watered.</b> +1 Reputation — caring for shared spaces counts.', true, 'Back to work');
      log('Watered the office plant (+1 Rep).');
    });
  }
}

function taskDialogueFor(n) {
  const duo = duoReadyStatus(S);
  const activeName = PLAYABLE_PERSONAS[S.persona]?.name || 'Tim';
  const reqMod = duo.guide.modules.find(m => !m.complete);
  const unreadHr = (S.hrInbox || []).filter(m => !m.acked);

  if (activeEvent) {
    const st = stationById(activeEvent.ev.station);
    return {
      text: `Urgent Sev active: "${activeEvent.ev.t}"! Head straight to ${st.short} to resolve it before the timer runs out.`,
      actionLabel: `Walk to ${st.short}`,
      action: () => walkToStation(st),
    };
  }
  switch (n.id) {
    case 'mitch':
      return {
        text: duo.atMax
          ? `Both Tim and Dale reached Principal SDE! You two run the engineering floor now.`
          : `Promo briefing for ${activeName}: You need ${duo.reqXp} XP (currently ${S.xp}), ${duo.reqTasks} tasks each (Tim ${duo.timTasks}, Dale ${duo.daleTasks}), both interviews (${duo.timInterviewOk ? 'Tim ✓' : 'Tim pending'}, ${duo.daleInterviewOk ? 'Dale ✓' : 'Dale pending'}), and ${duo.guide.doneCount}/${duo.guide.totalCount} role Visual Guide modules.`,
        actionLabel: 'Open Joint Promo Track',
        action: () => openLaptop('interview'),
      };
    case 'penny':
      return {
        text: S.questProgress?.penny_demo !== 'done'
          ? `Hey ${activeName}! The VP moved our live demo up — open Office Storylines to help me rescue the golden-path demo!`
          : (!S.usedReception
            ? `Morning ${activeName}! Swing by the Reception counter for today's sprint heads-up (+10 XP).`
            : `Demo prep is locked in and Reception is smooth sailing! Check WorkOS Tickets or Visual Guide next.`),
        actionLabel: S.questProgress?.penny_demo !== 'done' ? "Open Penny's Quest" : 'Open Visual Guide',
        action: () => (S.questProgress?.penny_demo !== 'done' ? openPanel('questsPanel') : academy.open()),
      };
    case 'neil':
      return {
        text: unreadHr.length
          ? `Hi ${activeName}… I sent ${unreadHr.length} HR email(s) to your WorkOS inbox (latest: "${unreadHr[0].subj}"). Please acknowledge them when you have a moment (+2 XP each).`
          : `Thanks for acknowledging your payroll and HR memos, ${activeName}! I'll send another update later in the shift.`,
        actionLabel: 'Open WorkOS HR Email',
        action: () => openLaptop('mail'),
      };
    case 'renee': {
      const p = academyModuleProgress(S, 'quality');
      return {
        text: p.done < p.total
          ? `QA checklist for ${activeName}: finish the Quality & Testing Visual Guide module (${p.done}/${p.total} done) so flaky tests stop paging us at 3 AM.`
          : `Awesome — you mastered all ${p.total} Quality & Testing lessons! Ready to pair on today's ticket queue?`,
        actionLabel: p.done < p.total ? 'Open Quality & Testing' : 'Open WorkOS Tickets',
        action: () => (p.done < p.total ? academy.openModule('quality') : openLaptop('tickets')),
      };
    }
    case 'priya': {
      const p = academyModuleProgress(S, 'data-sql');
      return {
        text: p.done < p.total
          ? `Data task for ${activeName}: complete the Data Modeling & SQL module (${p.done}/${p.total}) — try the live SQL Join and MVCC sandboxes!`
          : `All ${p.total} Data Modeling & SQL lessons mastered! Your query plans look clean.`,
        actionLabel: 'Open Data & SQL Guide',
        action: () => academy.openModule('data-sql'),
      };
    }
    case 'marcus':
      return {
        text: (S.warRoomWins || 0) < 1
          ? `SRE readiness check, ${activeName}: you haven't cleared a 60-Second Sev-1 War Room Drill yet! Run one now to earn +25 XP and the War Room Commander badge.`
          : `Solid incident composure (${S.warRoomWins} War Room win(s))! Keep watching SLO burn rates in Incidents & AIOps.`,
        actionLabel: 'Launch 60s Sev-1 War Room',
        action: () => openWarRoom(),
      };
    case 'chloe':
      return {
        text: (S.whiteboardDone || []).length < 1
          ? `Design task for ${activeName}: head to the Conference Room Whiteboard Lab and pass your first System Design architecture review (+15 XP)!`
          : `Great architecture sketches (${S.whiteboardDone.length}/3 Whiteboards passed)! Want to tackle another system prompt?`,
        actionLabel: 'Open Whiteboard Lab',
        action: () => openWhiteboardLab(),
      };
    case 'devon': {
      const p = academyModuleProgress(S, 'devops');
      return {
        text: p.done < p.total
          ? `Cloud & Delivery task: complete the DevOps & Delivery Visual Guide (${p.done}/${p.total}) — test the Canary rollback & Kubernetes auto-heal sandbox!`
          : `All ${p.total} DevOps & Delivery lessons complete — CI/CD and GitOps are humming!`,
        actionLabel: 'Open DevOps Guide',
        action: () => academy.openModule('devops'),
      };
    }
    case 'omar':
      return {
        text: S.questProgress?.omar_rfc !== 'done'
          ? `Architecture task for ${activeName}: three teams built incompatible queues. Join my Cross-Team RFC Sprint in Office Storylines!`
          : `Thanks for aligning the RFC! Next up: finish ${reqMod ? `the ${reqMod.title} Guide module` : 'your remaining role tasks'} for promotion.`,
        actionLabel: S.questProgress?.omar_rfc !== 'done' ? "Open Omar's RFC Quest" : 'Open Visual Guide',
        action: () => (S.questProgress?.omar_rfc !== 'done' ? openPanel('questsPanel') : academy.openModule(reqMod?.id || 'architecture')),
      };
    case 'terry':
      return {
        text: S.questProgress?.dale_uptime !== 'done'
          ? `Compliance task for ${activeName}: staging SQL still needs Private Endpoints + RBAC. Complete the Zero-Trust Audit in Office Storylines!`
          : `Zero-Trust Audit signed off! Keep practicing OWASP & OAuth PKCE in the Protocols & Security module.`,
        actionLabel: S.questProgress?.dale_uptime !== 'done' ? 'Open Security Audit Quest' : 'Open Protocols & Security',
        action: () => (S.questProgress?.dale_uptime !== 'done' ? openPanel('questsPanel') : academy.openModule('protocols')),
      };
    default: { // Kev & any fallback
      const solved = (S.codeChallengeDone || []).length;
      return {
        text: solved < CODE_CHALLENGES.length
          ? `Backend task for ${activeName}: you have ${S.queue.length} open ticket(s) and ${CODE_CHALLENGES.length - solved} Spot-the-Bug Code/SQL challenge(s) waiting in WorkOS!`
          : `All Spot-the-Bug challenges crushed! Grab a ticket from your WorkOS queue (${S.queue.length} remaining) to boost ${activeName}'s promotion count.`,
        actionLabel: 'Open WorkOS Code Lab',
        action: () => openLaptop('code'),
      };
    }
  }
}

function talkTo(i) {
  const n = npcs[i];
  const dlg = taskDialogueFor(n);
  const key = `talk_${n.id}`;
  let bonus = 0;
  if (S.propsUsed[key] !== S.day) {
    S.propsUsed[key] = S.day;
    bonus = 2;
    S.xp += 2;
    const joint = checkJointPromotion(S);
    save();
    if (joint.promoted) onPromotion(true);
  }
  showEmote(i, '✎', 1500);
  log(`${n.name} (${n.role}): ${dlg.text}`);
  sClick();
  updateHUD();
  openDialog(`${n.name} — ${n.role}`, `${dlg.text}${bonus ? ' (+2 XP)' : ''}`, [
    [dlg.actionLabel, 0, 0, ''],
    ['Back to the floor', 0, 0, ''],
  ], ch => {
    closeDialog();
    if (ch[0] === dlg.actionLabel && dlg.action) dlg.action();
  });
}

/* ---------------- Promotions ---------------- */
function onPromotion(joint = false) {
  const li = Math.max(levelIdxFor(S.xp), S.duoLevel || 0);
  S.duoLevel = li;
  S.promos++;
  save();
  if (S.promos >= 3) giveBadge('climber');
  log(`PROMOTED: Tim & Dale reached ${LEVELS[li].name}! New office: ${OFFICES[li].name}`);
  toast(joint ? `JOINT PROMOTION! Both Tim & Dale promoted to ${LEVELS[li].name}!` : `Promoted to ${LEVELS[li].name}!`);
  showEmote('player', '★', 3200);
  if (li >= LEVELS.length - 1 && !S.won) { S.won = true; save(); }
  modalOpen = true;
  $('promoModal').classList.remove('hidden');
  $('promoTitle').textContent = joint ? `JOINT PROMOTION — ${LEVELS[li].name}` : `PROMOTION — ${LEVELS[li].name}`;
  $('promoBody').innerHTML = `<p>${joint ? '<b>Both Tim and Dale</b> completed their tasks and passed their interviews! ' : ''}Boxes packed! Welcome to your new office: <b>${esc(OFFICES[li].name)}</b> — fresh space, bigger engineering problems.</p>${li >= LEVELS.length - 1 ? '<p><b>Tim &amp; Dale reached Principal SDE — Somehow We Manage is yours!</b></p>' : ''}`;
  const cf = $('confetti');
  cf.innerHTML = '';
  const cols = ['#d4a253', '#6ea37b', '#789bc0', '#c76f69', '#9c8ec0', '#ece7dc'];
  for (let i = 0; i < 28; i++) {
    const sp = document.createElement('i');
    sp.style.left = `${Math.random() * 100}%`;
    sp.style.background = cols[i % cols.length];
    sp.style.animationDelay = `${Math.random() * 0.6}s`;
    sp.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
    cf.appendChild(sp);
  }
  updateHUD();
}

/* ---------------- Laptop (WorkOS) ---------------- */
function openLaptop(forceApp = null) {
  modalOpen = true;
  $('laptop').classList.remove('hidden');
  requestAnimationFrame(() => $('laptop').classList.add('open'));
  const start = forceApp || ((activeEvent && activeEvent.ev.station === 'laptop')
    ? (activeEvent.ev.type === 'chat' ? 'chat' : 'tickets')
    : 'tickets');
  showApp(start);
}

function closeLaptop() {
  $('laptop').classList.add('hidden');
  $('laptop').classList.remove('open');
  lapApp = null;
  syncModal();
}

function showApp(app) {
  lapApp = app;
  document.querySelectorAll('.app-icon').forEach(b => b.classList.toggle('on', b.dataset.app === app));
  $('chatBadge').classList.toggle('hidden', !(activeEvent && activeEvent.ev.type === 'chat'));
  const unreadHr = (S.hrInbox || []).filter(m => !m.read).length;
  const mb = $('mailBadge');
  if (mb) { mb.textContent = String(unreadHr); mb.classList.toggle('hidden', unreadHr === 0); }
  if (app === 'tickets') viewTickets();
  else if (app === 'code') viewCode();
  else if (app === 'term') viewTerm();
  else if (app === 'chat') viewChat();
  else if (app === 'mail') viewMail();
  else if (app === 'interview') viewPromoInterview();
  else if (app === 'learn') academy.open();
}

function viewTickets() {
  const v = $('lapView');
  if (activeEvent && activeEvent.ev.station === 'laptop' && activeEvent.ev.type === 'build') {
    v.innerHTML = `<h4>EVENT: Build Broken</h4><p>${esc(activeEvent.ev.d)}</p>${activeEvent.ev.c.map((c, i) => `<button class="ticket-row" data-evc="${i}" type="button">${esc(c[0])}</button>`).join('')}`;
    v.querySelectorAll('[data-evc]').forEach(b => { b.onclick = () => resolveEventPick(+b.dataset.evc, 'tickets'); });
    return;
  }
  if (currentTicket) {
    const t = currentTicket;
    const learn = conceptOf(t.t);
    v.innerHTML = `<h4>${esc(t.t)}</h4><p><small>${esc(t.cat)} · Level: ${LEVELS[t.lv].name} · SOP: ${esc((SOP[t.cat] || [''])[0])}</small></p><p>${esc(t.d)}</p>`
      + t.c.map((c, i) => `<button class="ticket-row" data-ch="${i}" type="button">${esc(c[0])}</button>`).join('')
      + '<button class="ticket-row" id="tkBack" type="button">← Back to queue</button><div id="tkFb"></div>';
    v.querySelector('#tkBack').onclick = () => { currentTicket = null; viewTickets(); };
    v.querySelectorAll('[data-ch]').forEach(b => {
      b.onclick = () => {
        const ch = t.c[+b.dataset.ch];
        S.queue = S.queue.filter(q => q !== t);
        currentTicket = null;
        const promoted = applyResult(ch, true);
        if (learn) { const badge = recordConcept(S, learn.term); if (badge) notifyBadge(badge); }
        save();
        $('tkFb').innerHTML = `<div class="feedback-box${ch[1] < 15 ? ' bad' : ''}">${feedbackHTML(ch, learn)}<br><button class="btn small" id="tkNext" type="button">Back to queue</button></div>`;
        wireSeeAnimated($('tkFb'));
        $('tkNext').onclick = () => viewTickets();
        log(`Closed ticket "${t.t}" (+${ch[1]} XP)${learn ? ` · Learned: ${learn.term}` : ''}`);
        tutAdvance(3);
        if (!promoted) updateHUD();
      };
    });
    return;
  }
  if (!S.queue.length) {
    v.innerHTML = '<h4>Ticket Queue</h4><p>Queue clear! Explore the 58 animated diagrams in the Visual Guide, visit Penny at Reception, or finish the day.</p>';
    return;
  }
  v.innerHTML = `<h4>Ticket Queue — ${LEVELS[levelIdxFor(S.xp)].name}</h4>${S.queue.map((t, i) =>
    `<button class="ticket-row" data-tk="${i}" type="button"><b>${esc(t.t)}</b><br><small>${esc(t.cat)} · ${esc(t.d.slice(0, 74))}…</small></button>`).join('')}`;
  v.querySelectorAll('[data-tk]').forEach(b => {
    b.onclick = () => { sClick(); currentTicket = S.queue[+b.dataset.tk]; viewTickets(); };
  });
}

let codeMode = 'challenges'; // 'challenges' | 'review'
let activeChalIdx = 0;
let pickedBugLine = -1;

function viewCode() {
  const v = $('lapView');
  const modeBar = `<div class="acad-filters" style="margin-bottom:10px">
    <button class="acad-pill small${codeMode === 'challenges' ? ' on' : ''}" id="cdModeChal" type="button">Spot-the-Bug Challenges (${(S.codeChallengeDone || []).length}/${CODE_CHALLENGES.length})</button>
    <button class="acad-pill small${codeMode === 'review' ? ' on' : ''}" id="cdModeRev" type="button">PR Review Snippets (${S.codeDone.length}/${CODE_TASKS.length})</button>
  </div>`;

  if (codeMode === 'challenges') {
    const ch = CODE_CHALLENGES[activeChalIdx % CODE_CHALLENGES.length];
    const solved = (S.codeChallengeDone || []).includes(ch.id);
    const tabs = CODE_CHALLENGES.map((c, i) => `<button class="acad-pill small${i === activeChalIdx ? ' on' : ''}" data-chal-tab="${i}" type="button">${(S.codeChallengeDone || []).includes(c.id) ? '✓ ' : ''}${esc(c.lang)} #${i + 1}</button>`).join('');
    const linesHtml = ch.lines.map((ln, idx) => `<button class="code-chal-line${pickedBugLine === idx ? ' picked' : ''}${solved && idx === ch.bugLine ? ' correct' : ''}" data-chal-line="${idx}" type="button"><span>${idx + 1}</span>${esc(ln)}</button>`).join('');
    v.innerHTML = `<h4>Code &amp; SQL Challenge Lab</h4>${modeBar}
      <div class="acad-filters" style="margin-bottom:8px">${tabs}</div>
      <p><b>${esc(ch.title)}</b> — ${esc(ch.prompt)}</p>
      <div class="code-chal-box">${linesHtml}</div>
      <div id="chalOpts">${ch.options.map((opt, i) => `<button class="ticket-row" data-chal-opt="${i}" type="button">${esc(opt)}</button>`).join('')}</div>
      <div id="cdFb"></div>`;
    $('cdModeChal').onclick = () => { sClick(); codeMode = 'challenges'; viewCode(); };
    $('cdModeRev').onclick = () => { sClick(); codeMode = 'review'; viewCode(); };
    v.querySelectorAll('[data-chal-tab]').forEach(b => {
      b.onclick = () => { sClick(); activeChalIdx = +b.dataset.chalTab; pickedBugLine = -1; viewCode(); };
    });
    v.querySelectorAll('[data-chal-line]').forEach(b => {
      b.onclick = () => { sClick(); pickedBugLine = +b.dataset.chalLine; viewCode(); };
    });
    v.querySelectorAll('[data-chal-opt]').forEach(b => {
      b.onclick = () => {
        const pick = +b.dataset.chalOpt;
        const rightLine = pickedBugLine === ch.bugLine || pickedBugLine === -1;
        const ok = pick === ch.correct && rightLine;
        const fb = $('cdFb');
        if (ok) {
          sGood();
          let xpGain = 0;
          if (!S.codeChallengeDone.includes(ch.id)) {
            S.codeChallengeDone.push(ch.id);
            const before = levelIdxFor(S.xp);
            S.xp += 10; S.todayXp += 10; xpGain = 10;
            save(); updateHUD();
            if (levelIdxFor(S.xp) > before) onPromotion();
          }
          fb.innerHTML = `<div class="feedback-box"><b>Nailed it!${xpGain ? ' +10 XP' : ''}</b> ${esc(ch.explain)}<br>
            <button class="acad-pill small see-animated" data-see-lesson="${ch.lessonId}" type="button">▶ Open matching Visual Guide</button></div>`;
          wireSeeAnimated(fb);
          log(`Solved code challenge "${ch.title}"${xpGain ? ' (+10 XP)' : ''}`);
        } else {
          sBad();
          fb.innerHTML = `<div class="feedback-box bad"><b>Not quite!</b> ${pickedBugLine !== -1 && pickedBugLine !== ch.bugLine ? `Hint: look closer at line ${ch.bugLine + 1}. ` : ''}Re-read the bug and pick the safest fix!</div>`;
        }
      };
    });
    return;
  }

  if (currentCode < 0 || currentCode >= CODE_TASKS.length || S.codeDone.includes(currentCode)) {
    const avail = CODE_TASKS.map((_, i) => i).filter(i => !S.codeDone.includes(i));
    if (!avail.length) {
      v.innerHTML = `<h4>Code Review Practice</h4>${modeBar}<p>All 6 review snippets solved today! Switch to Spot-the-Bug Challenges above.</p>`;
      $('cdModeChal').onclick = () => { sClick(); codeMode = 'challenges'; viewCode(); };
      $('cdModeRev').onclick = () => { sClick(); codeMode = 'review'; viewCode(); };
      return;
    }
    currentCode = avail[0];
  }
  const t = CODE_TASKS[currentCode];
  v.innerHTML = `<h4>Code Review Practice</h4>${modeBar}<pre class="code">${esc(t.code)}</pre><p>${esc(t.q)}</p>`
    + t.c.map((c, i) => `<button class="ticket-row" data-cc="${i}" type="button">${esc(c[0])}</button>`).join('') + '<div id="cdFb"></div>';
  $('cdModeChal').onclick = () => { sClick(); codeMode = 'challenges'; viewCode(); };
  $('cdModeRev').onclick = () => { sClick(); codeMode = 'review'; viewCode(); };
  v.querySelectorAll('[data-cc]').forEach(b => {
    b.onclick = () => {
      const ch = t.c[+b.dataset.cc];
      S.codeDone.push(currentCode);
      const done = currentCode;
      currentCode = -1;
      const pr = applyResult(ch, false);
      $('cdFb').innerHTML = `<div class="feedback-box${ch[1] < 15 ? ' bad' : ''}">${feedbackHTML(ch)}<br><button class="btn small" id="cdNext" type="button">Next snippet</button></div>`;
      $('cdNext').onclick = () => viewCode();
      log(`Code review #${done + 1} done (+${ch[1]} XP)`);
      if (!pr) updateHUD();
    };
  });
}

function viewTerm() {
  const v = $('lapView');
  v.innerHTML = `<h4>Terminal</h4><div class="term-out" id="termOut">WorkOS shell — click any command to inspect live output.\n</div><div class="term-cmds">${TERM_CMDS.map((c, i) => `<button class="btn small ghost" data-tm="${i}" type="button">$ ${esc(c.cmd)}</button>`).join('')}</div>`;
  v.querySelectorAll('[data-tm]').forEach(b => {
    b.onclick = () => {
      sClick();
      const c = TERM_CMDS[+b.dataset.tm];
      const out = $('termOut');
      out.textContent += `\n$ ${c.cmd}\n${c.out.join('\n')}\n`;
      out.scrollTop = out.scrollHeight;
      if (!S.termDone.includes(c.cmd)) {
        S.termDone.push(c.cmd);
        S.xp += 2;
        S.mins += 5;
        save(); updateHUD();
        toast('+2 XP — terminal explored');
      }
    };
  });
}

function viewChat() {
  const v = $('lapView');
  let evHtml = '';
  if (activeEvent && activeEvent.ev.type === 'chat') {
    evHtml = `<h4>URGENT — needs a reply (${Math.max(0, Math.ceil(activeEvent.deadline - S.mins))} min left)</h4><p>${esc(activeEvent.ev.d)}</p>`
      + activeEvent.ev.c.map((c, i) => `<button class="ticket-row" data-evc="${i}" type="button">${esc(c[0])}</button>`).join('');
  }
  v.innerHTML = `<h4>Office Chat</h4>${evHtml}${CHAT_SEED.map(m => `<div class="chat-msg"><b>${esc(m.from)}:</b> ${esc(m.text)}</div>`).join('')}`;
  v.querySelectorAll('[data-evc]').forEach(b => { b.onclick = () => resolveEventPick(+b.dataset.evc, 'chat'); });
}

function viewMail() {
  const v = $('lapView');
  (S.hrInbox || []).forEach(m => { m.read = true; });
  save();
  const mb = $('mailBadge');
  if (mb) mb.classList.add('hidden');

  const hrHtml = (S.hrInbox || []).map((m, idx) => `<div class="mail-row">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <b>${esc(m.subj)}</b>
      <span class="acad-pill small${m.tag === 'PAYROLL' ? ' gold' : ''}">HR · ${esc(m.tag || 'MEMO')}</span>
    </div>
    <small>from Neil (HR · ${esc(m.from)}) · ${esc(m.time || 'Today')}</small><br>
    ${esc(m.body)}
    ${m.acked ? '<br><small class="muted">✓ Acknowledged</small>' : `<br><button class="btn small ghost" data-hr-ack="${idx}" type="button" style="margin-top:6px">Acknowledge HR Email (+2 XP)</button>`}
  </div>`).join('');

  v.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <h4 style="margin:0">WorkOS Email &amp; HR Inbox (Neil)</h4>
      <button class="btn small" id="hrFetchBtn" type="button">Check New HR Mail from Neil</button>
    </div>
    ${hrHtml}
    <h5>General Office Mail</h5>
    ${MAIL_SEED.map(m => `<div class="mail-row"><b>${esc(m.subj)}</b><br><small>from ${esc(m.from)}</small><br>${esc(m.body)}</div>`).join('')}`;

  $('hrFetchBtn').onclick = () => {
    sClick();
    const mail = pushRandomHrEmail(S, fmtTime(S.mins));
    mail.read = true;
    save();
    toast(`Neil (HR): ${mail.subj}`);
    viewMail();
  };
  v.querySelectorAll('[data-hr-ack]').forEach(b => {
    b.onclick = () => {
      const m = S.hrInbox[+b.dataset.hrAck];
      if (!m || m.acked) return;
      m.acked = true;
      S.xp += 2; S.todayXp += 2;
      save(); updateHUD(); sGood();
      toast('Acknowledged Neil’s HR email (+2 XP)');
      viewMail();
    };
  });
}

function viewPromoInterview() {
  const v = $('lapView');
  const st = duoReadyStatus(S);
  const activeId = S.persona === 'dale' ? 'dale' : 'tim';
  const otherId = activeId === 'tim' ? 'dale' : 'tim';
  const activeName = PLAYABLE_PERSONAS[activeId].name;
  const otherName = PLAYABLE_PERSONAS[otherId].name;

  if (st.atMax) {
    v.innerHTML = `<h4>Joint Promotion — Principal SDE Achieved!</h4>
      <p>Both <b>Tim</b> and <b>Dale</b> have climbed all the way to <b>Principal SDE</b> together! Keep solving tickets, sandboxes, and drills anytime.</p>`;
    return;
  }

  const ivPack = PROMO_INTERVIEWS[Math.min(st.curLv, PROMO_INTERVIEWS.length - 1)];
  const iv = ivPack[activeId];
  const alreadyPassed = activeId === 'tim' ? st.timInterviewOk : st.daleInterviewOk;

  v.innerHTML = `<h4>Joint Promotion Track (${LEVELS[st.curLv].name} → ${esc(ivPack.target)})</h4>
    <p>Reach <b>${st.reqXp} XP</b>, complete <b>${st.reqTasks} tasks + interview</b> for <b>BOTH Tim &amp; Dale</b>, and complete this role's required <b>Visual Guide modules</b> — then both promote together!</p>
    <div class="stat-grid" style="grid-template-columns:repeat(3,1fr);margin:10px 0">
      <div class="stat"><b>XP Gate</b><small>${S.xp} / ${st.reqXp} XP ${st.xpOk ? '✓' : ''}</small></div>
      <div class="stat"><b>Tim ${activeId === 'tim' ? '(Active)' : ''}</b><small>Tasks: ${st.timTasks}/${st.reqTasks} ${st.timTasksOk ? '✓' : ''} · IV: ${st.timInterviewOk ? '✓' : 'Pending'}</small></div>
      <div class="stat"><b>Dale ${activeId === 'dale' ? '(Active)' : ''}</b><small>Tasks: ${st.daleTasks}/${st.reqTasks} ${st.daleTasksOk ? '✓' : ''} · IV: ${st.daleInterviewOk ? '✓' : 'Pending'}</small></div>
    </div>
    <div class="wb-feedback" style="margin:8px 0">
      <b>Required Visual Guide Modules (${st.guide.doneCount}/${st.guide.totalCount} complete):</b>
      <div class="acad-filters" style="margin-top:6px">${st.guide.modules.map(m => `<button class="acad-pill small${m.complete ? ' on' : ''}" data-iv-mod="${m.id}" type="button">${m.complete ? '✓ ' : ''}${esc(m.title)} (${m.done}/${m.total})</button>`).join('')}</div>
    </div>
    <div style="margin:8px 0 12px">
      <button class="btn small ghost" id="ivSwitchChar" type="button">Switch Active Character to ${otherName} ⇄</button>
    </div>
    ${alreadyPassed
      ? `<div class="feedback-box"><b>${activeName} passed the ${esc(ivPack.target)} interview!</b> Finish all checklist items above (XP, ${otherName}'s tasks/interview &amp; role Visual Guide modules) to trigger joint promotion!</div>`
      : `<div class="mail-row"><b>${esc(iv.q)}</b></div>
         ${iv.o.map((opt, idx) => `<button class="ticket-row" data-piv="${idx}" type="button">${esc(opt)}</button>`).join('')}
         <div id="pivFb"></div>`}`;

  v.querySelectorAll('[data-iv-mod]').forEach(b => {
    b.onclick = () => { sClick(); closeLaptop(); academy.openModule(b.dataset.ivMod); };
  });

  $('ivSwitchChar').onclick = () => {
    sClick();
    setPersona(otherId);
    toast(`Switched to ${otherName}!`);
    viewPromoInterview();
  };
  v.querySelectorAll('[data-piv]').forEach(b => {
    b.onclick = () => {
      const pick = +b.dataset.piv;
      const fb = $('pivFb');
      if (pick === iv.a) {
        sGood();
        const res = passDuoInterview(S, activeId);
        save(); updateHUD();
        log(`${activeName} passed the ${ivPack.target} promotion interview!`);
        if (res.promoted) {
          closeLaptop();
          onPromotion(true);
        } else {
          fb.innerHTML = `<div class="feedback-box"><b>Interview Passed!</b> ${esc(iv.x)}<br><button class="btn small" id="pivCont" type="button">Continue</button></div>`;
          $('pivCont').onclick = () => viewPromoInterview();
        }
      } else {
        sBad();
        fb.innerHTML = '<div class="feedback-box bad"><b>Not quite!</b> Think like a production engineer and try again.</div>';
      }
    };
  });
}

/* ---------------- Random Events ---------------- */
function fireEvent() {
  const lv = levelIdxFor(S.xp);
  const pool = EVENTS.filter(e => lv >= e.minLv && e !== lastEventType);
  const ev = pool[Math.floor(Math.random() * pool.length)];
  lastEventType = ev;
  activeEvent = { ev, deadline: S.mins + ev.timer };
  showEmote('player', '!', 2600);
  npcs.forEach((_, i) => showEmote(i, '!', 2600));
  if (ev.type === 'outage') { sAlert(); document.title = 'SEV — Somehow We Manage'; }
  toast(`Alert: ${ev.t}`, true);
  log(`EVENT: ${ev.t}`);
  updateHUD();
}

function expireEvent() {
  if (!activeEvent) return;
  const ev = activeEvent.ev;
  activeEvent = null;
  document.title = 'Somehow We Manage — SDET to Principal';
  S.rep = Math.max(0, S.rep - 7);
  S.dayMistakes++;
  save(); updateHUD();
  toast(`Missed: ${ev.t} (−7 Rep)`, true);
  log(`Event expired: ${ev.t} (−7 Rep)`);
  sBad();
}

function eventResolved(ev, ch) {
  showEmote('player', '★', 2200);
  S.stats.eventsResolved++;
  if (S.stats.eventsResolved >= 3) giveBadge('incident_hero');
  const b = recordConcept(S, EVENT_LEARN[ev.type]);
  if (b) notifyBadge(b);
  toast(`Event handled: ${ev.t}`);
  log(`Event resolved: ${ev.t} (+${ch[1]} XP)`);
}

function resolveEventDialog() {
  const ev = activeEvent.ev;
  openDialog(ev.t, `${ev.d} (${Math.max(0, Math.ceil(activeEvent.deadline - S.mins))} min left)`, ev.c, ch => {
    activeEvent = null;
    document.title = 'Somehow We Manage — SDET to Principal';
    applyResult(ch, false);
    eventResolved(ev, ch);
    showDlgFeedback(feedbackHTML(ch), ch[1] >= 20, 'Back to the floor');
    updateHUD();
  });
}

function resolveEventPick(i, fromApp) {
  const ev = activeEvent.ev;
  const ch = ev.c[i];
  activeEvent = null;
  document.title = 'Somehow We Manage — SDET to Principal';
  applyResult(ch, false);
  eventResolved(ev, ch);
  $('lapView').innerHTML = `<h4>Event handled</h4><div class="feedback-box${ch[1] < 20 ? ' bad' : ''}">${feedbackHTML(ch)}<br><button class="btn small" id="evOk" type="button">Continue</button></div>`;
  $('evOk').onclick = () => showApp(fromApp === 'chat' ? 'chat' : 'tickets');
  updateHUD();
}

/* ---------------- Tutorial & Day Cycle ---------------- */
const TUT_STEPS = [
  'Step 1 of 4 — Walk to your desk: click it, or use WASD / arrow keys. Say hi to Penny at Reception too!',
  'Step 2 of 4 — Open your laptop: click your desk, press E nearby, or press L.',
  'Step 3 of 4 — Close a ticket in WorkOS Tickets and check out the "See it animated" link!',
  'Step 4 of 4 — Watch for live alert pills at the top, and explore all 90 visual lessons & sandboxes in the Visual Guide!',
];

function renderTutorial() {
  const b = $('tutPill');
  if (!started || S.tutorialDone || S.tutorialStep >= 4) { b.classList.add('hidden'); return; }
  b.classList.remove('hidden');
  $('tutText').textContent = TUT_STEPS[S.tutorialStep];
  $('tutDone').classList.toggle('hidden', S.tutorialStep !== 3);
}

function tutAdvance(step) {
  if (S.tutorialDone) return;
  if (S.tutorialStep < step) { S.tutorialStep = step; save(); }
  renderTutorial();
}

function morningBriefing() {
  log(WEATHER[(S.day - 1) % WEATHER.length]);
  log(STANDUPS[(S.day - 1) % STANDUPS.length]);
}

function endDay() {
  if (dayEnding) return;
  dayEnding = true;
  if (activeEvent) expireEvent();
  if (S.dayTickets >= 3 && S.dayMistakes === 0) giveBadge('flawless_day');
  S.repHistory.push(S.rep);
  if (S.repHistory.length > 30) S.repHistory.shift();
  modalOpen = true;
  $('dayModal').classList.remove('hidden');
  $('sumDay').textContent = S.day;
  const learned = S.learnedToday.length ? S.learnedToday.map(t => esc(t)).join(', ') : 'none yet — open Visual Guide anytime';
  const lessons = S.lessonsToday.length ? `<br><small>Visual lessons completed today: ${S.lessonsToday.map(t => esc(t)).join(', ')}</small>` : '';
  $('sumBody').innerHTML = `<p>Tickets closed today: <b>${S.todayClosed}</b><br>XP earned today: <b>${S.todayXp}</b><br>Level: <b>${LEVELS[levelIdxFor(S.xp)].name}</b> (${S.xp} XP total)<br>Reputation: <b>${S.rep}</b></p>
    <div class="learn-box"><b>Today you learned:</b> ${learned}${lessons}<br><small>Concepts mastered overall: ${S.concepts.length}</small></div>
    <p>${S.rep < 35 ? 'Reputation is low — revisit the SOP Handbook or Visual Guide before tomorrow’s shift.' : 'Desk tidied, PRs green, Mitch only scheduled one unnecessary meeting. See you tomorrow!'}</p>`;
  log(`Day ${S.day} ended: ${S.todayClosed} tickets, +${S.todayXp} XP.`);
}

/* ---------------- Drawer, Panels & Input ---------------- */
function openDrawer() {
  if (!started) return;
  unlockAudio(); sClick(); renderProfile();
  $('drawerWrap').classList.remove('hidden');
  requestAnimationFrame(() => $('drawerWrap').classList.add('open'));
  modalOpen = true;
}

function closeDrawer() {
  $('drawerWrap').classList.add('hidden');
  $('drawerWrap').classList.remove('open');
  syncModal();
}

function openPanel(id) {
  closeDrawer();
  modalOpen = true;
  $(id).classList.remove('hidden');
  if (id === 'sopPanel') {
    $('sopBody').innerHTML = Object.keys(SOP).map(cat => `<div class="sop-cat"><b>${esc(cat)}</b><ul>${SOP[cat].map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
  }
  if (id === 'badgePanel') renderBadges();
  if (id === 'profilePanel') renderProfile();
  if (id === 'questsPanel') renderQuests();
}

function closeSheets() {
  stopWarRoomTimer();
  ['sopPanel', 'badgePanel', 'profilePanel', 'questsPanel', 'howPanel', 'whiteboardModal', 'warRoomModal'].forEach(id => $(id).classList.add('hidden'));
  syncModal();
}

/* ---------------- Character Storylines & Quests ---------------- */
function renderQuests() {
  const host = $('questsBody');
  if (!host) return;
  host.innerHTML = QUESTS.map(q => {
    const prog = S.questProgress[q.id] ?? 0;
    const done = prog === 'done';
    const step = !done ? q.steps[prog] : null;
    return `<div class="quest-card${done ? ' done' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <h4>${esc(q.title)}</h4>
        <span class="acad-pill small${done ? ' gold' : ''}">${done ? 'COMPLETED ✓' : `Step ${prog + 1}/${q.steps.length}`}</span>
      </div>
      <p>${esc(q.summary)}</p>
      <small class="muted">Reward: +${q.rewardXp} XP · +${q.rewardRep} Rep · Desk Collectible: <b>${esc(q.collectible)}</b></small>
      ${step ? `<div class="wb-feedback" style="margin-top:8px">
        <b>${esc(step.label)}</b><p style="margin:5px 0">${esc(step.prompt)}</p>
        ${step.choices.map((ch, ci) => `<button class="ticket-row" data-q-id="${q.id}" data-q-ci="${ci}" type="button">${esc(ch[0])}</button>`).join('')}
      </div>` : ''}
    </div>`;
  }).join('');

  host.querySelectorAll('[data-q-id]').forEach(b => {
    b.onclick = () => {
      const q = QUESTS.find(x => x.id === b.dataset.qId);
      const prog = S.questProgress[q.id] ?? 0;
      const step = q.steps[prog];
      const ch = step.choices[+b.dataset.qCi];
      if (ch[1]) {
        sGood();
        if (prog + 1 >= q.steps.length) {
          S.questProgress[q.id] = 'done';
          const before = levelIdxFor(S.xp);
          S.xp += q.rewardXp; S.todayXp += q.rewardXp;
          S.rep = Math.min(100, S.rep + q.rewardRep);
          save(); updateHUD();
          toast(`Storyline complete: ${q.title}! +${q.rewardXp} XP`);
          log(`Completed storyline "${q.title}" (+${q.rewardXp} XP, unlocked ${q.collectible})`);
          if (levelIdxFor(S.xp) > before) onPromotion();
        } else {
          S.questProgress[q.id] = prog + 1;
          save();
          toast(ch[2]);
        }
        renderQuests();
      } else {
        sBad();
        toast(ch[2], true);
      }
    };
  });
}

/* ---------------- Interactive System Design Whiteboard Lab ---------------- */
let wbPromptId = WB_PROMPTS[0].id;
let wbSelected = ['lb', 'app'];
let wbResult = null;

function openWhiteboardLab() {
  closeDrawer();
  modalOpen = true;
  wbResult = null;
  $('whiteboardModal').classList.remove('hidden');
  renderWhiteboardLab();
}

function renderWhiteboardLab() {
  const host = $('wbBody');
  if (!host) return;
  const prompt = WB_PROMPTS.find(p => p.id === wbPromptId) || WB_PROMPTS[0];
  host.innerHTML = `
    <div class="acad-filters" style="margin-bottom:8px">
      ${WB_PROMPTS.map(p => `<button class="acad-pill small${p.id === wbPromptId ? ' on' : ''}" data-wb-p="${p.id}" type="button">${(S.whiteboardDone || []).includes(p.id) ? '✓ ' : ''}${esc(p.title)}</button>`).join('')}
    </div>
    <p class="muted" style="font-size:13.5px;margin-bottom:8px"><b>Prompt:</b> ${esc(prompt.brief)}</p>
    <div class="sandbox-box">${renderWhiteboardSvg(prompt, wbSelected)}</div>
    <div class="wb-palette">
      ${WB_COMPONENTS.map(c => `<button class="wb-chip${wbSelected.includes(c.id) ? ' on' : ''}" data-wb-c="${c.id}" type="button">${c.glyph} ${esc(c.label)}</button>`).join('')}
    </div>
    <div class="sandbox-bar">
      <button class="btn small" id="wbEvalBtn" type="button">Evaluate Architecture</button>
      <button class="btn small ghost" id="wbClearBtn" type="button">Clear Board</button>
    </div>
    ${wbResult ? `<div class="wb-feedback${wbResult.passed ? ' pass' : ''}"><b>Score: ${wbResult.score}/100 ${wbResult.passed ? '— PASSED!' : '— Keep Iterating'}</b><ul>${wbResult.feedback.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}`;

  host.querySelectorAll('[data-wb-p]').forEach(b => {
    b.onclick = () => { sClick(); wbPromptId = b.dataset.wbP; wbSelected = []; wbResult = null; renderWhiteboardLab(); };
  });
  host.querySelectorAll('[data-wb-c]').forEach(b => {
    b.onclick = () => {
      sClick();
      const cid = b.dataset.wbC;
      wbSelected = wbSelected.includes(cid) ? wbSelected.filter(x => x !== cid) : [...wbSelected, cid];
      wbResult = null;
      renderWhiteboardLab();
    };
  });
  $('wbClearBtn').onclick = () => { sClick(); wbSelected = []; wbResult = null; renderWhiteboardLab(); };
  $('wbEvalBtn').onclick = () => {
    wbResult = evaluateWhiteboard(wbPromptId, wbSelected);
    if (wbResult.passed) {
      sGood();
      const res = completeWhiteboard(S, wbPromptId);
      save(); updateHUD();
      res.badges.forEach(b => notifyBadge(b));
      toast(res.fresh ? `Whiteboard passed! +${res.xp} XP + Blueprint unlocked!` : 'Clean architecture review!');
      log(`Passed System Design Whiteboard: ${prompt.title}`);
      if (res.promoted) onPromotion();
    } else {
      sBad();
    }
    renderWhiteboardLab();
  };
}

/* ---------------- 60-Second Live Sev-1 Incident War Room Drill ---------------- */
let wrStep = 0;
let wrTime = 60;
let wrTimer = null;
let wrFeedback = '';
let wrDone = false;

function stopWarRoomTimer() {
  if (wrTimer) { clearInterval(wrTimer); wrTimer = null; }
}

function openWarRoom() {
  closeDrawer();
  stopWarRoomTimer();
  modalOpen = true;
  wrStep = 0; wrTime = 60; wrFeedback = ''; wrDone = false;
  $('warRoomModal').classList.remove('hidden');
  sAlert();
  renderWarRoom();
  wrTimer = setInterval(() => {
    if (wrDone) { stopWarRoomTimer(); return; }
    wrTime = Math.max(0, wrTime - 1);
    if (wrTime === 0) {
      stopWarRoomTimer();
      wrDone = true;
      wrFeedback = 'Time expired! In a real Sev-1, mitigate fast and roll back before digging deep into logs. Try again!';
      sBad();
    }
    renderWarRoom();
  }, 1000);
}

function renderWarRoom() {
  const host = $('wrBody');
  if (!host) return;
  const st = WAR_ROOM_STEPS[Math.min(wrStep, WAR_ROOM_STEPS.length - 1)];
  host.innerHTML = `
    <div class="sandbox-box">${renderWarRoomMetricsSvg(st, wrTime)}</div>
    <p style="margin:10px 0 6px;font-weight:700">${esc(st.headline)}</p>
    ${!wrDone ? st.choices.map((ch, ci) => `<button class="ticket-row" data-wr-c="${ci}" type="button">${esc(ch[0])}</button>`).join('') : ''}
    ${wrFeedback ? `<div class="wb-feedback${wrDone && wrTime > 0 ? ' pass' : ''}">${esc(wrFeedback)}${wrDone ? '<br><button class="btn small" id="wrRetryBtn" type="button" style="margin-top:8px">Run Drill Again</button>' : ''}</div>` : ''}`;

  host.querySelectorAll('[data-wr-c]').forEach(b => {
    b.onclick = () => {
      const ch = st.choices[+b.dataset.wrC];
      if (ch[1]) {
        sGood();
        wrFeedback = ch[2];
        if (wrStep + 1 >= WAR_ROOM_STEPS.length) {
          wrDone = true;
          stopWarRoomTimer();
          const res = completeWarRoom(S);
          save(); updateHUD();
          res.badges.forEach(badge => notifyBadge(badge));
          toast(`Sev-1 War Room Victory in ${60 - wrTime}s! +${res.xp} XP`);
          log(`Won 60s Sev-1 War Room Drill (+${res.xp} XP, +${res.rep} Rep)`);
          if (res.promoted) onPromotion();
        } else {
          wrStep++;
        }
      } else {
        sBad();
        wrTime = Math.max(1, wrTime - 8);
        wrFeedback = `${ch[2]} (-8s penalty!)`;
      }
      renderWarRoom();
    };
  });
  const retry = $('wrRetryBtn');
  if (retry) retry.onclick = () => openWarRoom();
}

function renderStaffDirectory() {
  const grid = $('staffDirGrid');
  if (!grid) return;
  const entries = [
    { kind: 'persona', id: 'tim', style: PLAYABLE_PERSONAS.tim, name: 'Tim', role: 'Playable · Dev' },
    { kind: 'persona', id: 'dale', style: PLAYABLE_PERSONAS.dale, name: 'Dale', role: 'Playable · SOP' },
    ...npcs.map((n, idx) => ({ kind: 'npc', idx, id: n.id, style: n, name: n.name, role: n.role.split('·')[0].trim() })),
  ];
  grid.innerHTML = entries.map((e, i) => `<button type="button" class="staff-card${e.kind === 'persona' && S.persona === e.id ? ' you' : ''}" data-sdir="${i}">
    <canvas width="64" height="80" id="sdirCv${i}"></canvas>
    <b>${esc(e.name)}</b>
    <small>${esc(e.role)}</small>
  </button>`).join('');
  entries.forEach((e, i) => {
    drawPortrait($(`sdirCv${i}`), e.style, { fullBody: true });
  });
  grid.querySelectorAll('[data-sdir]').forEach(b => {
    b.onclick = () => {
      unlockAudio(); sClick();
      const e = entries[+b.dataset.sdir];
      if (e.kind === 'persona') {
        setPersona(e.id);
        toast(`Now playing as ${e.name}!`);
      } else if (started && !modalOpen) {
        const n = npcs[e.idx];
        walkToPoint(n.x + 34, n.y + 8, () => talkTo(e.idx));
      }
    };
  });
}

function seatForPersona(id) {
  return id === 'dale'
    ? { x: 280, y: 404, dir: 'up' }
    : { x: 280, y: 304, dir: 'down' };
}

function setPersona(id) {
  if (!PLAYABLE_PERSONAS[id]) return;
  const prev = S.persona;
  if (prev && prev !== id) {
    // Hand off active player's current position to the living partner NPC, who walks back to sit in their own chair!
    const takeX = partner.x;
    const takeY = partner.y;
    const prevSeat = seatForPersona(prev);
    partner.id = prev;
    partner.home = { x: prevSeat.x, y: prevSeat.y };
    partner.homeDir = prevSeat.dir;
    partner.x = player.x;
    partner.y = player.y;
    partner.carryingMug = false;
    if (Math.hypot(partner.x - prevSeat.x, partner.y - prevSeat.y) < 12) {
      partner.x = prevSeat.x;
      partner.y = prevSeat.y;
      partner.dir = prevSeat.dir;
      partner.state = 'seated';
      partner.moving = false;
      partner.path = [];
      partner.timer = 26 + Math.random() * 20;
    } else {
      partner.path = routePath(partner.x, partner.y, prevSeat.x, prevSeat.y);
      partner.state = 'back';
      partner.moving = partner.path.length > 0;
    }
    player.x = takeX;
    player.y = takeY;
    player.dir = seatForPersona(id).dir;
    player.vx = 0; player.vy = 0; walkPath = [];
    if (S.charPos) {
      S.charPos[prev] = { x: prevSeat.x, y: prevSeat.y };
      S.charPos[id] = { x: player.x, y: player.y };
    }
  } else {
    const otherId = id === 'dale' ? 'tim' : 'dale';
    const otherSeat = seatForPersona(otherId);
    partner.id = otherId;
    partner.home = { x: otherSeat.x, y: otherSeat.y };
    partner.homeDir = otherSeat.dir;
    partner.x = otherSeat.x;
    partner.y = otherSeat.y;
    partner.dir = otherSeat.dir;
    partner.state = 'seated';
    partner.moving = false;
  }
  S.persona = id;
  save();
  document.querySelectorAll('[data-persona]').forEach(card => {
    const on = card.dataset.persona === id;
    card.classList.toggle('selected', on);
    card.setAttribute('aria-checked', String(on));
  });
  const sw = $('pSwitchText');
  if (sw) sw.textContent = id === 'tim' ? 'Tim ⇄ Dale' : 'Dale ⇄ Tim';
  updateHUD();
  renderStaffDirectory();
}

function restartGame() {
  if (!confirm('Restart Somehow We Manage from Day 1 as an SDET? Your saved career will be cleared.')) return;
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  const keepPersona = S.persona;
  S = freshState();
  S.persona = keepPersona;
  buildQueue(S);
  activeEvent = null;
  player.x = 245; player.y = 315; player.vx = 0; player.vy = 0; walkPath = [];
  save(); updateHUD(); renderTutorial();
  log(`New shift started in ${OFFICES[0].name}.`);
  toast('Fresh start — good luck!');
}

/* ---------------- Canvas Input (Full-Viewport 360°-Rotatable 2D Isometric Cutaway) ---------------- */
const cv = $('office');
const ctx2d = cv.getContext('2d');
const keys = { dx: 0, dy: 0 };
let canvasCssW = 1200;
let canvasCssH = 800;
let canvasDpr = 1;
let officeRot = 0; // 0, 1, 2, 3 -> 0°, 90°, 180°, 270°
let lastRoomName = '';
let roomBannerTimer = null;

function showRoomBanner(name) {
  const rb = $('roomBanner');
  if (!rb || !name) return;
  rb.textContent = name;
  rb.classList.remove('hidden');
  if (roomBannerTimer) clearTimeout(roomBannerTimer);
  roomBannerTimer = setTimeout(() => rb.classList.add('hidden'), 2400);
}

function rotateOffice(delta) {
  officeRot = (officeRot + delta + 4) % 4;
  toast(`Rotated office view (${officeRot * 90}°)`);
}

function fitCanvas() {
  const wrap = $('canvasWrap');
  const rect = wrap ? wrap.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
  canvasCssW = Math.max(320, Math.floor(rect.width || window.innerWidth));
  canvasCssH = Math.max(240, Math.floor(rect.height || window.innerHeight));
  canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(canvasCssW * canvasDpr);
  cv.height = Math.round(canvasCssH * canvasDpr);
  cv.style.width = `${canvasCssW}px`;
  cv.style.height = `${canvasCssH}px`;
}

function screenToWorld(e) {
  const r = cv.getBoundingClientRect();
  const sx = e.clientX - r.left;
  const sy = e.clientY - r.top;
  const vp = computeIsoViewport(canvasCssW, canvasCssH, player, officeRot);
  return isoToWorld(sx, sy, vp);
}

cv.addEventListener('mousemove', e => {
  if (!started || modalOpen) { hoverTarget = null; $('hoverLabel').classList.add('hidden'); return; }
  const w = screenToWorld(e);
  let found = null;
  const partnerId = S.persona === 'dale' ? 'tim' : 'dale';
  const partnerPos = { x: partner.x, y: partner.y };
  if (Math.hypot(w.x - partnerPos.x, w.y - partnerPos.y) < 42) {
    found = { kind: 'partner', label: `${PLAYABLE_PERSONAS[partnerId].name} — click to switch`, x: partnerPos.x, y: partnerPos.y };
  }
  if (!found && Math.hypot(w.x - player.x, w.y - player.y) < 38) {
    found = { kind: 'self', label: `${PLAYABLE_PERSONAS[S.persona].name} (You)`, x: player.x, y: player.y };
  }
  if (!found) npcs.forEach((n, i) => {
    if (Math.hypot(w.x - n.x, w.y - n.y) < 42) found = { kind: 'npc', ref: i, label: `${n.name} (${n.role.split('·')[0].trim()}) — talk`, x: n.x, y: n.y };
  });
  if (!found) STATIONS.forEach(st => {
    if (Math.abs(w.x - st.x) < 58 && Math.abs(w.y - st.y) < 56) found = { kind: 'station', ref: st, label: st.label, x: st.x, y: st.y };
  });
  if (!found) PROPS.forEach(p => {
    if (p.id === 'sofa' && !OFFICES[currentRoleIdx(S)].sofa) return;
    if (Math.hypot(w.x - p.x, w.y - p.y) < 44) found = { kind: 'prop', ref: p, label: p.label, x: p.x, y: p.y };
  });
  const hoveredRoom = !found ? roomAt(w.x, w.y) : null;
  hoverTarget = found;
  cv.style.cursor = found ? 'pointer' : 'default';
  const hl = $('hoverLabel');
  if (found || hoveredRoom) {
    hl.classList.remove('hidden');
    hl.textContent = found ? found.label : hoveredRoom;
    const vp = computeIsoViewport(canvasCssW, canvasCssH, player, officeRot);
    const sp = found ? worldToIso(found.x, found.y, vp) : { x: e.clientX - cv.getBoundingClientRect().left, y: e.clientY - cv.getBoundingClientRect().top };
    hl.style.left = `${sp.x}px`;
    hl.style.top = `${sp.y - (found ? 24 : 12)}px`;
  } else {
    hl.classList.add('hidden');
  }
});

cv.addEventListener('click', e => {
  if (!started || modalOpen) return;
  unlockAudio(); sClick();
  const w = screenToWorld(e);
  // Clicking the other playable engineer (Tim or Dale) on the floor switches control to them instantly!
  const partnerId = S.persona === 'dale' ? 'tim' : 'dale';
  const partnerPos = { x: partner.x, y: partner.y };
  if (Math.hypot(w.x - partnerPos.x, w.y - partnerPos.y) < 42) {
    setPersona(partnerId);
    toast(`Switched control to ${PLAYABLE_PERSONAS[partnerId].name}!`);
    return;
  }
  for (let i = 0; i < npcs.length; i++) {
    const n = npcs[i];
    if (Math.hypot(w.x - n.x, w.y - n.y) < 40) { walkToPoint(n.x + 34, n.y + 8, () => talkTo(i)); return; }
  }
  const hitSt = STATIONS.find(st => Math.abs(w.x - st.x) < 56 && Math.abs(w.y - st.y) < 54);
  if (hitSt) { walkToStation(hitSt); return; }
  const hitProp = PROPS.find(p => (p.id !== 'sofa' || OFFICES[levelIdxFor(S.xp)].sofa) && Math.hypot(w.x - p.x, w.y - p.y) < 42);
  if (hitProp) { walkToPoint(hitProp.x, hitProp.y, () => openProp(hitProp)); return; }
  walkToPoint(Math.max(30, Math.min(930, w.x)), Math.max(126, Math.min(572, w.y)), null);
});

document.addEventListener('keydown', e => {
  if (academy.handleKey(e)) return;
  const inInput = ['INPUT', 'TEXTAREA'].includes(e.target.tagName);
  if (inInput) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') {
    if (!$('laptop').classList.contains('hidden')) closeLaptop();
    else if (!$('drawerWrap').classList.contains('hidden')) closeDrawer();
    else if (!$('dialog').classList.contains('hidden')) closeDialog();
    else closeSheets();
    return;
  }
  if (k === 'm' && started && !anyOverlayOpen()) {
    if ($('drawerWrap').classList.contains('hidden')) openDrawer();
    return;
  }
  if (!started || modalOpen) return;
  if (k === ' ') { paused = !paused; updateHUD(); toast(paused ? 'Paused' : 'Resumed'); e.preventDefault(); return; }
  if (k === 'l') { walkToStation(stationById('laptop')); return; }
  if (k === 'q') { sClick(); rotateOffice(-1); return; }
  if (k === 'r') { sClick(); rotateOffice(1); return; }
  if (k === 'arrowleft' || k === 'a') keys.dx = -1;
  else if (k === 'arrowright' || k === 'd') keys.dx = 1;
  else if (k === 'arrowup' || k === 'w') keys.dy = -1;
  else if (k === 'arrowdown' || k === 's') keys.dy = 1;
  else if (k === 'e') {
    const st = nearStation(); const pr = nearProp(); const nn = nearNpc();
    const ds = st ? Math.hypot(player.x - st.x, player.y - st.y) : 1e9;
    const dp = pr ? Math.hypot(player.x - pr.x, player.y - pr.y) : 1e9;
    const dn = nn ? Math.hypot(player.x - nn.n.x, player.y - nn.n.y) : 1e9;
    if (ds <= dp && ds <= dn && st) openStation(st);
    else if (dp <= dn && pr) openProp(pr);
    else if (nn) talkTo(nn.i);
  } else return;
  e.preventDefault();
});

document.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (['arrowleft', 'a'].includes(k) && keys.dx < 0) keys.dx = 0;
  if (['arrowright', 'd'].includes(k) && keys.dx > 0) keys.dx = 0;
  if (['arrowup', 'w'].includes(k) && keys.dy < 0) keys.dy = 0;
  if (['arrowdown', 's'].includes(k) && keys.dy > 0) keys.dy = 0;
});

/* ---------------- Wire Static UI Controls ---------------- */
$('burger').onclick = openDrawer;
$('drawerClose').onclick = () => { sClick(); closeDrawer(); };
$('drawerBackdrop').onclick = () => closeDrawer();
$('pillLevel').onclick = () => { if (started) { unlockAudio(); sClick(); openPanel('profilePanel'); } };
$('pillAcademy').onclick = () => { unlockAudio(); sClick(); academy.open(); };
$('pillSwitchDuo').onclick = () => {
  unlockAudio(); sClick();
  const next = S.persona === 'tim' ? 'dale' : 'tim';
  setPersona(next);
  toast(`Switched to ${PLAYABLE_PERSONAS[next].name}!`);
};

document.querySelectorAll('[data-nav]').forEach(b => {
  b.onclick = () => {
    sClick();
    const n = b.dataset.nav;
    if (n === 'profile') openPanel('profilePanel');
    else if (n === 'quests') openPanel('questsPanel');
    else if (n === 'whiteboard') openWhiteboardLab();
    else if (n === 'warroom') openWarRoom();
    else if (n === 'sop') openPanel('sopPanel');
    else if (n === 'badges') openPanel('badgePanel');
    else if (n === 'how') openPanel('howPanel');
    else if (n === 'learn') academy.open();
  };
});

document.querySelectorAll('[data-qjump]').forEach(b => {
  b.onclick = () => {
    if (!started || modalOpen) return;
    unlockAudio(); sClick();
    const st = stationById(b.dataset.qjump);
    if (st) walkToStation(st);
  };
});
function showHrNotifCard(mail) {
  const card = $('hrNotifCard');
  const txtEl = $('hrNotifText');
  if (!card || !txtEl || !mail) return;
  txtEl.textContent = `HR Email from Neil: ${mail.subj}`;
  card.classList.remove('hidden');
}

$('hrNotifOpen').onclick = () => {
  unlockAudio(); sClick();
  $('hrNotifCard').classList.add('hidden');
  openLaptop('mail');
};
$('hrNotifClose').onclick = () => {
  sClick();
  $('hrNotifCard').classList.add('hidden');
};

$('qWarRoom').onclick = () => { if (!started) return; unlockAudio(); sClick(); openWarRoom(); };
$('rotLeftBtn').onclick = () => { unlockAudio(); sClick(); rotateOffice(-1); };
$('rotRightBtn').onclick = () => { unlockAudio(); sClick(); rotateOffice(1); };
$('staffDirCollapse').onclick = () => {
  sClick();
  $('staffDir').classList.add('collapsed');
  $('staffDirOpen').classList.remove('hidden');
  requestAnimationFrame(fitCanvas);
};
$('staffDirOpen').onclick = () => {
  sClick();
  $('staffDir').classList.remove('collapsed');
  $('staffDirOpen').classList.add('hidden');
  requestAnimationFrame(fitCanvas);
};
$('wbCloseBtn').onclick = () => { sClick(); $('whiteboardModal').classList.add('hidden'); syncModal(); };
$('wrCloseBtn').onclick = () => { sClick(); stopWarRoomTimer(); $('warRoomModal').classList.add('hidden'); syncModal(); };

$('exportCardBtn').onclick = () => {
  sClick();
  const cardCanvas = renderShareCardCanvas(S);
  const url = cardCanvas.toDataURL('image/png');
  const box = $('shareCardPreview');
  box.className = 'share-preview';
  box.innerHTML = `<img src="${url}" alt="Somehow We Manage Mastery Card">`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `somehow-we-manage-${S.persona}-day${S.day}.png`;
  a.click();
  toast('Mastery Card PNG exported!');
};

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

document.querySelectorAll('[data-close]').forEach(b => {
  b.onclick = () => {
    sClick();
    const t = b.dataset.close;
    if (t === 'laptop') closeLaptop();
    else { $(t).classList.add('hidden'); syncModal(); }
  };
});

document.querySelectorAll('.app-icon').forEach(b => { b.onclick = () => { sClick(); showApp(b.dataset.app); }; });
document.querySelectorAll('[data-persona]').forEach(b => { b.onclick = () => { unlockAudio(); sClick(); setPersona(b.dataset.persona); }; });
$('profPickTim').onclick = () => { sClick(); setPersona('tim'); toast('Now playing as Tim!'); };
$('profPickDale').onclick = () => { sClick(); setPersona('dale'); toast('Now playing as Dale — SOP clipboard ready!'); };

$('setPauseBtn').onclick = () => { unlockAudio(); paused = !paused; updateHUD(); toast(paused ? 'Paused' : 'Resumed'); };
$('setSoundBtn').onclick = () => { S.muted = !S.muted; setMuted(S.muted); save(); updateHUD(); if (!S.muted) { unlockAudio(); sClick(); } toast(S.muted ? 'Sound off' : 'Sound on'); };
const toggleFS = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); } catch { /* ignore */ } };
$('fsBtn').onclick = () => { unlockAudio(); sClick(); toggleFS(); };
$('setFsBtn').onclick = () => { sClick(); toggleFS(); };
$('setTutBtn').onclick = () => { S.tutorialDone = false; S.tutorialStep = 0; save(); closeDrawer(); renderTutorial(); toast('Tutorial restarted.'); };
$('setResetBtn').onclick = () => { closeDrawer(); restartGame(); };
$('tutSkip').onclick = () => { S.tutorialDone = true; save(); renderTutorial(); };
$('tutDone').onclick = () => { S.tutorialDone = true; save(); renderTutorial(); sGood(); toast('Tutorial complete!'); };

$('promoBtn').onclick = () => {
  sClick();
  $('promoModal').classList.add('hidden');
  syncModal();
  player.x = 245; player.y = 315; walkPath = [];
  if (S.won && levelIdxFor(S.xp) >= LEVELS.length - 1) {
    $('winModal').classList.remove('hidden');
    modalOpen = true;
    $('winBody').innerHTML = `<p>Days: ${S.day} · Tickets: ${S.closed} · XP: ${S.xp} · Rep: ${S.rep} · Concepts: ${S.concepts.length} · Badges: ${S.badges.length}/${ACHIEVEMENTS.length}</p>`;
  }
};
$('keepPlayingBtn').onclick = () => { sClick(); $('winModal').classList.add('hidden'); syncModal(); };
$('winRestartBtn').onclick = () => restartGame();

$('nextDayBtn').onclick = () => {
  sClick();
  $('dayModal').classList.add('hidden');
  modalOpen = false;
  dayEnding = false;
  S.day++; S.mins = 9 * 60; S.todayClosed = 0; S.todayXp = 0;
  S.usedReception = false; S.usedHelp = false; S.usedDesign = false; S.usedServer = false; S.usedManager = false;
  S.codeDone = []; S.termDone = []; S.learnedToday = []; S.lessonsToday = []; S.dayMistakes = 0; S.dayTickets = 0;
  buildQueue(S);
  player.x = 245; player.y = 315; player.vx = 0; player.vy = 0; walkPath = []; eventCountdown = 0;
  save(); updateHUD(); morningBriefing();
  toast(`Day ${S.day} — 9:00 AM. Penny says coffee is fresh.`);
};

$('stationBtns').innerHTML = STATIONS.map(st => `<button class="btn small ghost" data-st="${st.id}" type="button">${esc(st.short)}</button>`).join('');
document.querySelectorAll('[data-st]').forEach(b => {
  b.onclick = () => { unlockAudio(); sClick(); closeDrawer(); walkToStation(stationById(b.dataset.st)); };
});

/* ---------------- Start Screen & Boot ---------------- */
drawPortrait($('pickTim'), PLAYABLE_PERSONAS.tim);
drawPortrait($('pickDale'), PLAYABLE_PERSONAS.dale);
setPersona(S.persona || 'tim');

if (!hadSave) $('continueBtn').classList.add('hidden');

function startGame(fresh) {
  unlockAudio(); sClick();
  const chosenPersona = S.persona || 'tim';
  if (fresh) {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    S = freshState();
    S.persona = chosenPersona;
    buildQueue(S);
    activeEvent = null;
  }
  started = true;
  $('startScreen').classList.add('hidden');
  const mySeat = seatForPersona(S.persona);
  player.x = mySeat.x; player.y = mySeat.y; player.dir = mySeat.dir;
  const otherId = S.persona === 'dale' ? 'tim' : 'dale';
  const otherSeat = seatForPersona(otherId);
  partner.id = otherId; partner.home = { x: otherSeat.x, y: otherSeat.y }; partner.homeDir = otherSeat.dir;
  partner.x = otherSeat.x; partner.y = otherSeat.y; partner.dir = otherSeat.dir; partner.state = 'seated'; partner.moving = false;
  fitCanvas();
  save(); updateHUD(); renderTutorial(); renderBadges(); renderStaffDirectory();
  const latestHr = (S.hrInbox || []).find(m => !m.acked) || (S.hrInbox || [])[0];
  if (latestHr) showHrNotifCard(latestHr);
  log(`Welcome to Somehow We Manage, ${PLAYABLE_PERSONAS[S.persona].name}! Walk to your desk or say hi to Penny at Reception.`);
  morningBriefing();
}

$('newGameBtn').onclick = () => {
  if (hadSave && !confirm('Start a new career? Your saved progress will be cleared.')) return;
  startGame(true);
};
$('continueBtn').onclick = () => startGame(false);
$('startAcademyBtn').onclick = () => {
  unlockAudio(); sClick();
  if (!started) startGame(false);
  academy.open();
};

window.addEventListener('resize', fitCanvas);
fitCanvas();
updateHUD();
renderBadges();

/* ---------------- Main 60fps Loop + 1s Workday Clock ---------------- */
let lastFrame = performance.now();
let drewInitialFrame = false;
function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const tsec = now / 1000;

  if (started && !modalOpen && !paused) {
    stepPlayer(player, cam, keys, walkPath, () => {
      const cb = pendingAction;
      pendingAction = null;
      if (cb) cb();
    }, dt);
    npcs.forEach(n => stepNpc(n, dt));
    stepNpc(partner, dt);

    bubbleTimer -= dt;
    if (bubbleTimer <= 0) {
      bubbleTimer = 15 + Math.random() * 14;
      const seated = npcs.map((n, i) => i).filter(i => npcs[i].state === 'seated');
      if (seated.length) {
        const bi = seated[Math.floor(Math.random() * seated.length)];
        if (Math.random() < 0.55) showEmote(bi, EMOTE_GLYPHS[Math.floor(Math.random() * EMOTE_GLYPHS.length)], 2400);
        else { bubble = { npc: bi, text: AMBIENT_LINES[Math.floor(Math.random() * AMBIENT_LINES.length)] }; setTimeout(() => { bubble = null; }, 4200); }
      }
    }
    if (!S.tutorialDone && S.tutorialStep === 0 && nearStation() === stationById('laptop')) tutAdvance(1);
  }

  const nearSt = nearStation();
  emotes = emotes.filter(e => now < e.until);
  if (started && !modalOpen) {
    const curRoom = roomAt(player.x, player.y);
    if (curRoom && curRoom !== lastRoomName) {
      lastRoomName = curRoom;
      showRoomBanner(curRoom);
    }
  }
  if ((started && !modalOpen) || !drewInitialFrame) {
    drewInitialFrame = true;
    drawOfficeScene(ctx2d, cv, S, world, { tsec, hoverTarget, nearSt, bubble, emotes, activeEvent, cssW: canvasCssW, cssH: canvasCssH, dpr: canvasDpr, rot: officeRot });
  }

  if (started) {
    let ht = null;
    if (!modalOpen) {
      const np = nearProp(); const nn = nearNpc();
      if (nearSt) ht = `${nearSt.label} — press E`;
      else if (np) ht = `${np.label} — press E`;
      else if (nn) ht = `${nn.n.name} — press E to talk`;
    }
    const hp = $('hintPill');
    if (ht) {
      $('hintText').textContent = ht;
      hp.classList.remove('hidden');
    } else {
      hp.classList.add('hidden');
    }
  }
  requestAnimationFrame(loop);
}

let hrMailCountdown = 0;
let nextHrMailIn = 55;

setInterval(() => {
  if (!started || paused || modalOpen) return;
  S.mins += 1;
  if (activeEvent) {
    renderAlert();
    if (S.mins >= activeEvent.deadline) expireEvent();
  }
  if (S.mins >= 17 * 60) { endDay(); return; }
  eventCountdown += 1;
  if (!activeEvent && eventCountdown >= nextEventIn) {
    eventCountdown = 0;
    nextEventIn = 55 + Math.random() * 50;
    fireEvent();
  }
  hrMailCountdown += 1;
  if (hrMailCountdown >= nextHrMailIn) {
    hrMailCountdown = 0;
    nextHrMailIn = 60 + Math.floor(Math.random() * 45);
    const mail = pushRandomHrEmail(S, fmtTime(S.mins));
    showHrNotifCard(mail);
    log(`HR Email (Neil): ${mail.subj}`);
  }
  save();
  updateHUD();
}, 1000);

requestAnimationFrame(loop);
