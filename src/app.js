import { academyMarkup } from './academy.js';
import { ATLAS_CONCEPTS } from './atlas.js';
import { askAssistant, assistantMarkup } from './assistant.js';
import {
  ACHIEVEMENTS,
  CODE_TASKS,
  DESIGN_TASKS,
  EVENTS,
  HELP_TASKS,
  LEVELS,
  STAGES,
  TRADEOFF_CARDS,
} from './content.js';
import {
  advance,
  command,
  DAY_LENGTH,
  formatClock,
  getHint,
  levelFor,
  metrics,
  migrateLegacyV2,
  newGame,
  nextLevelFor,
  restoreGame,
  runCli,
  ticketFinished,
  ticketInfo,
  tickTradeoff,
} from './engine.js';
import { nearestOfficeTarget, officeFloorMarkup } from './office.js';
import { ONBOARDING_STEPS, onboardingBannerMarkup, SHADOW_LEVELS, shadowModeMarkup } from './onboarding.js';
import { isMuted, playSfx, setMuted, toggleMute } from './sfx.js';
import { createDsaSandboxState, runDsaSandboxOp } from './visuals.js';

const STORAGE = 'sde-arena.career.v5';
const LEGACY_STORAGE = 'sde-arena-save-v2';
const $ = selector => document.querySelector(selector);
const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

let game = newGame();
let view = 'office';
let selectedTicketId = '';
let saveError = '';
let bootError = '';
let toastTimer;
let drawerOpen = true;
let beginnerMode = true;
let speedMode = 1; // 1 = Standard (1 real sec = 1 sim min), 5 = Fast Sprint (5 sim min/sec)
let cliHistory = [];
let player = { x: 245, y: 270, tx: 245, ty: 270 };
let emotes = {};
let keys = new Set();
let academyState = {
  tab: 'atlas',
  atlasDomain: 'all',
  atlasId: 'dsa-array',
  atlasQuery: '',
  resourcesQuery: '',
  dsaSandbox: createDsaSandboxState(),
  archLayer: 'quality',
  openLessonId: '',
  glossaryQuery: '',
  glossaryCategory: 'All',
  quizFeedback: {},
  lessonFeedback: {},
};
let onboarding = { active: false, step: 0 };
let shadowState = { levelId: 'sdet', stepIndex: 0, playing: false, feedback: {} };
let shadowTimer = null;
let assistantState = {
  open: false,
  messages: [{
    role: 'bot',
    text: 'Welcome to **SDE ARENA**! I watch your live workday. Ask me **"What is my next step?"**, **"Explain in plain English"**, **"How do I get promoted?"**, or **"Explain flaky tests / RFCs / strangler fig"** anytime!',
    actions: [],
  }],
};

// Safe load: restore v5 save, or migrate legacy v2/v4 career automatically
try {
  const saved = localStorage.getItem(STORAGE);
  if (saved) {
    game = restoreGame(saved);
    setMuted(game.muted);
  } else {
    const legacy = localStorage.getItem(LEGACY_STORAGE);
    if (legacy) {
      game = migrateLegacyV2(legacy);
      setMuted(game.muted);
      try { localStorage.setItem(STORAGE, JSON.stringify(game)); } catch {}
    }
  }
} catch (error) {
  bootError = `Your saved career could not be loaded: ${error.message} A fresh session is shown. Your existing save will not be overwritten until you choose Reset career.`;
  saveError = bootError;
}

selectedTicketId = game.tickets[0]?.id || '';

const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16m6-16v16M5.5 9h1m5-1h1m5 5h1"/>',
  matrix: '<path d="M4 20V4m0 16h16M8 16l4-5 4 2 4-7"/><path d="m16 6h4v4"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  server: '<rect x="4" y="3" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="7" rx="2"/><path d="M8 6.5h.01M8 17.5h.01M12 6.5h5m-5 11h5"/>',
  book: '<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-4-2-7-1-10 1Zm0 0v15"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  back: '<path d="M19 12H5m5 5-5-5 5-5"/>',
  shield: '<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z"/><path d="m8 12 3 3 5-6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-1 .5-1 1-1 2M12 17h.01"/>',
  flag: '<path d="M5 22V3m0 1c5-5 9 5 15 0v10c-6 5-10-5-15 0"/>',
  expand: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
  sound: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/>',
  mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6m0-6 6 6"/>',
  bulb: '<path d="M9 18h6m-5 4h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',
};

const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.grid}</svg>`;
const button = (text, action, cls = 'btn', extra = '') => `<button class="${cls}" data-action="${action}" ${extra}>${text}</button>`;

const navs = [
  ['office', 'grid', 'Office Floor', '1'],
  ['board', 'board', 'Sprint Board', '2'],
  ['code', 'terminal', 'Code & CLI', '3'],
  ['tradeoff', 'matrix', 'Trade-Off Lab', '4'],
  ['stations', 'server', 'Station Hub', '5'],
  ['academy', 'book', 'SDE Academy', '6'],
  ['shadow', 'eye', 'Shadow Mode', '7'],
  ['profile', 'user', 'Profile', '8'],
];

const selectedTicket = () => game.tickets.find(t => t.id === selectedTicketId) || game.tickets[0];
const sevBadge = sev => `<span class="severity sev-${sev}">S${sev}</span>`;

function save() {
  if (bootError) return;
  try {
    localStorage.setItem(STORAGE, JSON.stringify(game));
    if (saveError) { saveError = ''; render(); }
  } catch (error) {
    if (!saveError) {
      saveError = `Autosave unavailable: ${error.message} Keep this tab open to retain progress.`;
      render();
    }
  }
}

function toast(message, error = false) {
  const el = $('#toast');
  el.textContent = message;
  el.className = `toast ${error ? 'error' : ''}`;
  el.hidden = false;
  $('#announcer').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4800);
}

function flashEmote(who, glyph, ms = 2400) {
  emotes[who] = glyph;
  if (view === 'office') render();
  setTimeout(() => {
    if (emotes[who] === glyph) {
      delete emotes[who];
      if (view === 'office') render();
    }
  }, ms);
}

function dialog(title, body, footer = '', extraClass = '') {
  const modal = $('#modal');
  modal.className = extraClass;
  modal.innerHTML = `<div class="modal-head"><span class="eyebrow">SDE ARENA / CAREER SIMULATOR</span><button class="icon-btn" data-action="close-modal" aria-label="Close dialog">${icon('close')}</button></div><h2 id="modal-title">${escape(title)}</h2>${body}<div class="modal-footer">${footer || button('Continue ' + icon('arrow'), 'close-modal', 'btn primary')}</div>`;
  if (!modal.open) modal.showModal();
}

function showPromotionModal(promoted) {
  playSfx('levelup');
  flashEmote('player', '★', 3200);
  const { from, to, wonNow } = promoted;
  const confettiColors = ['#1ed1b2', '#f5b056', '#38bdf8', '#a78bfa', '#f472b6', '#ffffff'];
  const confetti = Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 4.2) % 100}%;background:${confettiColors[i % confettiColors.length]};animation-delay:${(i % 6) * 0.1}s"></i>`).join('');
  dialog(
    `PROMOTION — ${to.name}`,
    `<div class="promo-confetti">${confetti}</div>
     <div class="promo-card">
       <span class="eyebrow">${escape(from.name)} → ${escape(to.name)}</span>
       <h3>Welcome to ${escape(to.office)} (${escape(to.floorCode)})</h3>
       <p>${escape(to.focus)}.</p>
       ${wonNow ? '<div class="callout"><strong>You reached Principal SDE!</strong> You climbed the entire engineering career ladder. Keep playing anytime to master every concept, quiz, and badge.</div>' : ''}
     </div>`,
    button('Enter your new office ' + icon('arrow'), 'close-modal', 'btn primary'),
    'promo-dialog',
  );
}

function showSummary() {
  const m = metrics(game);
  const learned = game.learnedToday.length
    ? game.learnedToday.map(t => `<span class="concept-tag">${escape(t)}</span>`).join(' ')
    : '<span class="muted">No new concepts logged today — visit SDE Academy or ship tickets tomorrow.</span>';
  dialog(
    `Day ${game.day} Complete`,
    `<div class="summary-grid">
      <div class="summary-stat"><span>TICKETS SHIPPED</span><strong>${game.todayClosed}</strong></div>
      <div class="summary-stat"><span>XP EARNED TODAY</span><strong>+${game.todayXp}</strong></div>
      <div class="summary-stat"><span>REPUTATION</span><strong>${game.rep}/100</strong></div>
      <div class="summary-stat"><span>CONCEPTS MASTERED</span><strong>${m.concepts}</strong></div>
    </div>
    <div class="workflow-box"><span>TODAY YOU LEARNED</span><div class="tag-row">${learned}</div></div>
    <p class="debrief-text">${game.rep < 40 ? 'Reputation is running low — revisit the SOP Handbook in SDE Academy before tomorrow’s sprint.' : `Strong work in ${m.level.office}. Your sprint board and daily station tasks refresh on Day ${game.day + 1}.`}</p>`,
    button('Review profile', 'go-profile', 'btn secondary') + button(`Prepare Day ${game.day + 1} ` + icon('arrow'), 'next-day', 'btn primary'),
  );
}

function showEventModal() {
  if (!game.activeEvent) {
    toast('No active alert right now.');
    return;
  }
  const ev = EVENTS.find(e => e.id === game.activeEvent.id);
  const left = Math.max(0, game.activeEvent.deadline - game.tick);
  dialog(
    ev.t,
    `<p class="modal-meta">SEV-${ev.sev} LIVE ALERT · ${left} min left · Station: ${escape(ev.station.toUpperCase())}</p>
     <p class="debrief-text">${escape(ev.d)}</p>
     <div class="choice-stack">${ev.c.map((ch, idx) => `<button class="choice-btn" data-action="resolve-event" data-value="${idx}"><strong>Option ${idx + 1}</strong><span>${escape(ch[0])}</span></button>`).join('')}</div>`,
    button('Handle later', 'close-modal', 'btn secondary'),
  );
}

function syncOnboardingProgress() {
  if (!onboarding.active) return;
  if (onboarding.step === 0 && game.phase === 'running') onboarding.step = 1;
  if (onboarding.step === 1 && game.tickets.some(t => t.stage === 'In Review' || t.stage === 'Done')) onboarding.step = 2;
  if (onboarding.step === 2 && game.todayClosed >= 1) onboarding.step = 3;
  if (onboarding.step === 3 && (game.codeDone.length > 0 || game.termDone.length > 0)) onboarding.step = 4;
}

function handleResult(res) {
  save();
  syncOnboardingProgress();
  render();
  if (res.badges?.length) {
    playSfx('badge');
    toast(`Badge unlocked: ${res.badges.map(b => b.name).join(', ')}`);
  }
  if (res.promoted) {
    showPromotionModal(res.promoted);
    return;
  }
  if (res.summary) {
    playSfx('levelup');
    showSummary();
    return;
  }
  if (res.debrief) {
    playSfx(res.ok ? 'success' : 'warn');
    const d = res.debrief;
    dialog(
      d.title,
      `<p class="modal-meta">${escape(d.incident)} · ${escape(d.concept)}</p>
       <p class="debrief-text">${escape(d.explanation).replace(/\n\n/g, '</p><div class="thought-box"><span>CONCEPT LESSON</span><p>') + (d.explanation.includes('\n\n') ? '</p></div>' : '')}</p>
       ${d.workflow ? `<div class="workflow-box"><span>DECISION SUMMARY</span><p>${escape(d.workflow)}</p></div>` : ''}`,
    );
    return;
  }
  playSfx(res.ok ? 'click' : 'warn');
  toast(res.message, !res.ok);
}

function act(action, value, targetId = selectedTicket()?.id) {
  const res = command(game, targetId, action, value);
  handleResult(res);
}

function navigate(nextView) {
  if (view === 'shadow' && nextView !== 'shadow') stopShadowPlay();
  view = nextView;
  render();
}

function stopShadowPlay() {
  shadowState.playing = false;
  if (shadowTimer) { clearInterval(shadowTimer); shadowTimer = null; }
}

function toggleShadowPlay() {
  if (shadowState.playing) { stopShadowPlay(); render(); return; }
  const level = SHADOW_LEVELS.find(l => l.id === shadowState.levelId) || SHADOW_LEVELS[0];
  if (shadowState.stepIndex >= level.steps.length - 1) shadowState.stepIndex = 0;
  shadowState.playing = true;
  render();
  shadowTimer = setInterval(() => {
    if (view !== 'shadow') { stopShadowPlay(); return; }
    const activeLevel = SHADOW_LEVELS.find(l => l.id === shadowState.levelId) || SHADOW_LEVELS[0];
    if (shadowState.stepIndex < activeLevel.steps.length - 1) {
      shadowState.stepIndex++;
      playSfx('click');
      render();
    } else {
      stopShadowPlay();
      playSfx('success');
      render();
    }
  }, 3200);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => toast('Fullscreen blocked by browser policy.', true));
  else document.exitFullscreen?.();
}

function render() {
  const focused = document.activeElement;
  const preserveFocus = focused?.closest('#app');
  const focusId = preserveFocus ? focused.id : '';
  const m = metrics(game);
  const lv = m.level;

  $('#app').innerHTML = `
    <div class="game-shell">
      <header class="hud">
        <div class="hud-left">
          <a class="brand" href="#office" data-view="office" aria-label="SDE ARENA office floor">
            <span class="brand-mark">S<span>›</span></span>
            <span>sde<span class="brand-arena">ARENA<span class="brand-dot">.</span></span></span>
          </a>
          <div class="shift-pill">
            <span class="tiny-dot"></span>
            <span>DAY ${String(game.day).padStart(2, '0')} · ${escape(lv.office.toUpperCase())}</span>
          </div>
          <button class="career-pill" data-view="profile" title="Open Profile & Career Ladder">
            <div class="career-top"><strong>${escape(lv.name)}</strong><span>${game.xp} XP</span></div>
            <div class="progress"><span style="width:${m.levelPct}%"></span></div>
          </button>
        </div>

        <div class="hud-kpis" aria-label="Live career metrics">
          <div class="kpi" title="Team Reputation (0–100): rises on strong engineering calls, drops on costly shortcuts or missed alerts"><span>REP</span><strong><b data-stat="rep">${game.rep}</b>/100</strong></div>
          <div class="kpi" title="Distinct software engineering concepts mastered from tickets & events"><span>CONCEPTS</span><strong data-stat="concepts">${m.concepts}</strong></div>
          <div class="kpi" title="Tickets shipped to Done today"><span>SHIPPED</span><strong data-stat="shipped">${m.done}/${m.totalTickets}</strong></div>
        </div>

        <div class="hud-right">
          <div class="shift-clock" title="Workday runs 9:00 AM to 5:00 PM. Toggle speed anytime.">${icon('clock')} <strong data-clock>${formatClock(game.tick)}</strong><span>– 5:00 PM</span></div>
          <button class="speed-btn" data-action="toggle-speed" title="Toggle workday clock speed">${speedMode === 1 ? '1x · Real' : '5x · Fast'}</button>
          ${game.phase === 'ready'
            ? button(icon('play') + ' Start workday', 'briefing', 'btn primary')
            : game.phase === 'ended'
              ? button('Daily recap ' + icon('arrow'), 'summary', 'btn primary')
              : `${button(icon(game.paused ? 'play' : 'pause') + (game.paused ? ' Resume' : ' Pause'), 'pause', 'btn secondary')}${button('End day', 'end-confirm', 'text-btn nowrap')}`}
          <button class="beginner-toggle ${beginnerMode ? 'on' : ''}" data-action="toggle-beginner" aria-pressed="${beginnerMode}" title="Toggle Plain-English analogies and step-by-step progress guides">${icon('book')} <span>${beginnerMode ? 'Plain English: ON' : 'Plain English: OFF'}</span></button>
          <button class="icon-btn" data-action="sound" aria-label="${isMuted() ? 'Unmute sound effects' : 'Mute sound effects'}" title="${isMuted() ? 'Unmute SFX' : 'Mute SFX'}">${icon(isMuted() ? 'mute' : 'sound')}</button>
          <button class="icon-btn" data-action="fullscreen" aria-label="Toggle fullscreen" title="Toggle Fullscreen (F)">${icon('expand')}</button>
          <button class="icon-btn" data-action="how-to" aria-label="How to play" title="How to play">${icon('help')}</button>
        </div>
      </header>

      <main id="main" class="game-stage ${view === 'office' ? 'floor-mode' : 'workstation-mode'}" tabindex="-1">
        ${saveError ? `<div class="save-error" role="alert">${escape(saveError)} ${button('Reset career', 'reset', 'text-btn')}</div>` : ''}
        ${game.phase === 'running' && game.paused ? `<div class="pause-banner">${icon('pause')} Workday paused. Clock, alerts, and drills are frozen. ${button('Resume workday', 'pause', 'text-btn')}</div>` : ''}
        ${onboarding.active ? onboardingBannerMarkup(onboarding.step, icon, button) : ''}

        ${view === 'office' ? officeStage(m) : workstationStage()}
      </main>

      <nav class="game-dock" aria-label="Main navigation">
        ${navs.map(([id, glyph, label, key]) => `<button data-view="${id}" class="dock-btn ${view === id ? 'active' : ''}" ${view === id ? 'aria-current="page"' : ''}>
          <kbd>${key}</kbd>
          ${icon(glyph)}
          <span>${label}</span>
          ${id === 'board' && m.open ? `<span class="dock-badge">${m.open}</span>` : ''}
          ${id === 'stations' && game.activeEvent ? '<span class="dock-badge alert-badge">!</span>' : ''}
        </button>`).join('')}
      </nav>
      ${assistantMarkup(assistantState, icon)}
    </div>`;

  if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
}

function officeStage(m) {
  const ev = game.activeEvent;
  const evLeft = ev ? Math.max(0, ev.deadline - game.tick) : 0;
  const openTickets = game.tickets.filter(t => !ticketFinished(t));
  return `<div class="floor-world ${ev && ev.sev <= 2 ? 'sev-active' : ''}">
    <div class="floor-canvas-wrap">
      ${ev && game.phase === 'running' ? `<button class="pager-pill" data-action="open-event"><span class="pager-dot"></span><strong>ALERT · ${escape(ev.t)}</strong> <span>(${evLeft}m left)</span> ${icon('arrow')}</button>` : ''}
      ${officeFloorMarkup(game, player, emotes)}
      <div class="floor-controls-hint">
        <span><kbd>WASD</kbd> / <kbd>Arrows</kbd> or <strong>Click</strong> to walk</span>
        <span><kbd>E</kbd> Interact</span>
        <span><kbd>1</kbd>–<kbd>8</kbd> Stations</span>
        <span><kbd>F</kbd> Fullscreen</span>
      </div>
      <div class="floor-legend">
        <span><i class="legend-dot green"></i> ${escape(m.level.office)}</span>
        <span><i class="legend-dot orange"></i> ${m.open} Open Tickets</span>
        <span>${Math.round((game.tick / DAY_LENGTH) * 100)}% DAY</span>
      </div>
    </div>

    <aside class="floor-drawer ${drawerOpen ? 'open' : 'collapsed'}">
      <button class="drawer-toggle" data-action="toggle-drawer" aria-label="${drawerOpen ? 'Collapse mission panel' : 'Expand mission panel'}">${drawerOpen ? '›' : '‹'}</button>
      <div class="drawer-inner">
        <div class="drawer-hero">
          <span class="eyebrow"><span class="tiny-dot"></span> SDET TO PRINCIPAL</span>
          <h1>Ship with judgment.</h1>
          <p>Walk your engineering floor, close sprint tickets, review PRs, survive live Sevs, and earn your next office.</p>
        </div>

        <div class="drawer-section">
          <div class="drawer-head"><h2>Sprint queue <span class="count-badge">${openTickets.length}</span></h2><button class="text-btn" data-view="board">Sprint Board ${icon('arrow')}</button></div>
          ${openTickets.length ? `<div class="queue-list">${openTickets.slice(0, 4).map(item => {
            const info = ticketInfo(item);
            return `<button class="queue-row" data-open-ticket="${item.id}">
              <div class="queue-row-top">${sevBadge(info.sev)} <span class="priority-label">P${info.pri}</span> <span class="mono muted">${item.id}</span> <span class="sla-cell">${escape(item.stage)}</span></div>
              <strong>${escape(info.t)}</strong>
              <small>${escape(info.cat)} · ${escape(info.conceptTerm)}</small>
            </button>`;
          }).join('')}</div>` : `<div class="empty-state">${icon('check')}<h3>Sprint queue clear!</h3><p>Try Code &amp; CLI Lab, Trade-Off Lab, or End Day for your recap.</p></div>`}
        </div>

        <div class="drawer-section">
          <div class="drawer-head"><h2>On the radar</h2><button class="text-btn" data-action="journal">Journal ${icon('arrow')}</button></div>
          <div class="activity-feed">${game.events.slice(0, 4).map(entry => `<div class="activity-entry"><span class="activity-marker ${entry.tone}"></span><div><p>${escape(entry.text)}</p><small>${formatClock(entry.tick)}</small></div></div>`).join('')}</div>
        </div>

        <div class="drawer-footer">
          <div class="drawer-cta-row">
            ${button(icon('bulb') + (game.academy?.onboardingDone ? ' Replay Tour' : ' Onboarding Tour'), 'ob-start', 'btn secondary')}
            <button class="btn secondary" data-view="shadow">${icon('eye')} Shadow Mode</button>
          </div>
          <button class="btn secondary full-w" data-view="academy">${icon('book')} Visual Concept Atlas &amp; Academy</button>
        </div>
      </div>
    </aside>
  </div>`;
}

function workstationStage() {
  const titles = {
    board: ['Every ticket teaches a principle.', 'Move tickets through Backlog -> In Progress -> In Review -> Done. Make high-leverage engineering calls.'],
    code: ['Code Craft & Developer CLI.', 'Run simulated engineering commands and catch real security, performance, and reliability defects in PRs.'],
    tradeoff: ['Trade-Off Lab · Timed Decisions.', 'Practice senior engineering judgment under a 25-second clock (+15 XP per unique scenario).'],
    stations: ['Office Station Hub & Live Alerts.', 'Handle sudden Sev incidents, pair with teammates, run whiteboard design reviews, and recharge at office props.'],
    academy: ['All-in-One SDE Concept Atlas & Academy.', 'Visual diagrams for DSA, System Design, Data Modeling, SQL, Protocols, DevOps, AI/LLMs & Security — plus interactive DSA Sandbox, 20 quizzes, 80-term glossary & 100% free resources.'],
    shadow: ['Shadow Mode · Watch SDET, Senior & Principal Mentors.', 'Step through real scenarios with mentor thought bubbles, CLI playback, and +15 XP Shadow Checks.'],
    profile: ['Engineer Profile & Career Ladder.', 'Your complete career ladder, promotion progress, reputation history, achievements, and learning journal.'],
  };
  const [heading, subtitle] = titles[view] || titles.board;
  return `<div class="workstation-shell">
    <div class="ws-header">
      <div>
        <h1>${heading}</h1>
        <p>${subtitle}</p>
      </div>
      <div class="ws-actions">
        ${game.activeEvent ? button('Handle Live Alert ' + icon('arrow'), 'open-event', 'btn danger-btn') : ''}
        ${button(icon('back') + ' Back to Office (Esc)', 'go-office', 'btn secondary')}
      </div>
    </div>
    <div class="ws-body">
      ${({ board: boardView, code: codeView, tradeoff: tradeoffView, stations: stationsView, academy: academyView, shadow: shadowView, profile: profileView })[view]()}
    </div>
  </div>`;
}

function boardView() {
  const item = selectedTicket();
  const info = item ? ticketInfo(item) : null;
  const stepNum = !item ? 0 : item.stage === 'Done' ? 3 : item.stage === 'In Review' ? 2 : item.stage === 'In Progress' ? 1 : 0;
  const plainSteps = ['1. Start Ticket', '2. Make Engineering Call', '3. Review & Ship to Done'];

  return `<div class="tool-toolbar">
      <div class="toolbar-left">${icon('board')}<span>SPRINT BOARD · ${escape(levelFor(game.xp).name.toUpperCase())} QUEUE</span></div>
      <div class="toolbar-right">
        <label class="sr-only" for="ticket-picker">Select ticket</label>
        <select id="ticket-picker">${game.tickets.map(t => `<option value="${t.id}" ${t.id === item?.id ? 'selected' : ''}>${t.id} · ${escape(ticketInfo(t).t)} [${t.stage}]</option>`).join('')}</select>
        ${button(icon('bulb') + ' Coach Hint', 'coach-hint', 'btn secondary hint-btn')}
      </div>
    </div>

    <div class="board-help">
      <span>${icon('board')} Drag cards across columns, or select any card and use the action workbench below.</span>
      <span>BACKLOG → IN PROGRESS → IN REVIEW → DONE</span>
    </div>

    <div class="kanban kanban-4">
      ${STAGES.map(stage => `<section class="kanban-column" data-stage="${stage}" aria-label="${stage} tickets">
        <div class="column-title"><span class="stage-dot stage-${stage.toLowerCase().replace(/\s+/g, '-')}"></span><h2>${stage}</h2><span>${game.tickets.filter(t => t.stage === stage).length}</span></div>
        <div class="column-cards">
          ${game.tickets.filter(t => t.stage === stage).map(t => {
            const ti = ticketInfo(t);
            return `<button draggable="true" data-ticket="${t.id}" class="ticket ${t.id === item?.id ? 'selected' : ''}" aria-label="Select ${t.id}: ${escape(ti.t)}">
              <div><span class="mono">${t.id}</span>${sevBadge(ti.sev)}</div>
              <h3>${escape(ti.t)}</h3>
              <p>${escape(ti.cat)} · ${escape(ti.service)}</p>
              <footer><span>P${ti.pri}</span><span>${escape(ti.conceptTerm)}</span></footer>
            </button>`;
          }).join('') || '<div class="column-empty">Clear</div>'}
        </div>
      </section>`).join('')}
    </div>

    ${item && info ? `<section class="incident-context panel">
      <div class="context-head">
        <div class="tag-row">
          ${sevBadge(info.sev)}
          <span class="priority-label">P${info.pri}</span>
          <span class="status-tag">${escape(item.stage)}</span>
          <span class="jira-tag">${escape(item.id)}</span>
          <span class="concept-tag">${escape(info.conceptTerm)}</span>
          <span class="muted small">Reporter: ${escape(info.reporter)} · Service: <code>${escape(info.service)}</code></span>
        </div>
        <span class="energy">${icon('clock')} 30–60 min effort</span>
      </div>
      <h2>${escape(info.t)}</h2>
      <p>${escape(info.d)}</p>

      ${beginnerMode ? `<div class="beginner-strip">
        <div class="plain-steps" aria-label="Plain-English ticket steps">${plainSteps.map((lbl, idx) => `<span class="${idx < stepNum ? 'done' : idx === stepNum ? 'active' : ''}">${lbl}</span>`).join('')}</div>
        <p class="analogy-line">${icon('bulb')} <strong>In everyday terms:</strong> ${escape(info.analogy)} <span class="next-nudge">Next: ${escape(getHint(game, item.id))}</span></p>
      </div>` : ''}

      <div class="context-actions">
        ${item.stage === 'Backlog' ? button('Start ticket (In Progress) ' + icon('arrow'), 'move-ticket', 'btn primary', 'data-value="In Progress"') : ''}
        ${item.stage === 'In Review' ? button(icon('check') + ' Approve & Ship to Done (+3 XP)', 'move-ticket', 'btn primary', 'data-value="Done"') : ''}
        ${item.stage === 'Done' ? `<span class="success-text">${icon('check')} Shipped at ${formatClock(item.doneAt || game.tick)} · Earned +${item.earnedXp + 3} XP</span>` : ''}
        <button class="btn secondary" data-view="code">${icon('terminal')} Open Code &amp; CLI</button>
      </div>

      ${item.stage === 'In Progress' ? `<div class="ticket-decisions">
        <span class="eyebrow">CHOOSE YOUR ENGINEERING ACTION</span>
        <div class="choice-stack">
          ${info.c.map((ch, idx) => `<button class="choice-btn" data-action="decide-ticket" data-value="${idx}"><strong>Option ${idx + 1}</strong><span>${escape(ch[0])}</span></button>`).join('')}
        </div>
      </div>` : ''}

      ${item.decision !== null ? `<div class="thought-box" style="margin-top:12px">
        <span>WHAT YOU LEARNED · ${escape(info.conceptTerm.toUpperCase())}</span>
        <p>${escape(info.c[item.decision][3])}</p>
        <p style="margin-top:6px"><strong>Core Principle:</strong> ${escape(info.conceptLesson)}</p>
      </div>` : ''}
    </section>` : ''}`;
}

function codeView() {
  const item = selectedTicket();
  const lv = levelFor(game.xp);
  return `<div class="diagnostic-grid">
    <section class="terminal-panel panel">
      <div class="terminal-title"><span class="terminal-dots"><i></i><i></i><i></i></span><span>${escape(lv.name.toLowerCase().replace(/\s+/g, '-'))}@sde-arena:~ · interactive engineering CLI</span>${icon('terminal')}</div>
      <div class="terminal-output" id="terminal-scroll">
        <div class="terminal-welcome">WORKOS SHELL <span>v5.0 Interactive Engineering CLI</span><br><span class="terminal-muted">Type commands below (try <code>help</code>, <code>npm test</code>, <code>git bisect</code>, <code>explain query</code>, <code>kubectl get pods</code>, <code>sop Production</code>, <code>explain strangler</code>). First run of core tools pays +2 XP/day!</span></div>
        ${cliHistory.map(entry => `<div class="terminal-block"><p><b>dev@sde-arena</b><span>:~$</span> ${escape(entry.cmd)}</p><pre class="${entry.ok ? '' : 'cli-err'}">${escape(entry.out)}</pre></div>`).join('')}
      </div>
      <form id="cli-form" class="cli-form" autocomplete="off">
        <span class="cli-prompt">dev@sde-arena:~$</span>
        <label class="sr-only" for="cli-input">Simulated engineering CLI command</label>
        <input id="cli-input" type="text" placeholder="Type command (help, status, npm test, git bisect, explain query, explain rfc)...">
        <button type="submit" class="cli-run">Run</button>
      </form>
      <div class="cli-chips">
        ${['help', 'status', 'npm test', 'git bisect', 'explain query', 'kubectl get pods', 'atlas rag', 'atlas heap', 'hint'].map(cmd => `<button type="button" class="cli-chip" data-cli-chip="${cmd}">${cmd}</button>`).join('')}
      </div>
    </section>

    <section class="panel tool-panel">
      <div class="context-head">
        <div>
          <span class="eyebrow">PR CODE REVIEW PRACTICE · ${game.codeDone.length}/${CODE_TASKS.length} TODAY</span>
          <h2>Catch bugs before they merge.</h2>
        </div>
      </div>
      <p>Review realistic pull request snippets for performance, security, and reliability smells. Each best catch earns <strong>+15 XP</strong> &amp; reputation.</p>

      <div class="code-review-list">
        ${CODE_TASKS.map(task => {
          const done = game.codeDone.includes(task.id);
          return `<article class="code-card ${done ? 'done' : ''}">
            <div class="code-card-head">
              <div><span class="lesson-cat">${escape(task.tag)}</span> <strong>${escape(task.title)}</strong></div>
              <span class="lesson-xp">${done ? '✓ REVIEWED' : '+15 XP'}</span>
            </div>
            <pre class="code-snippet">${escape(task.code)}</pre>
            <p class="code-q">${escape(task.q)}</p>
            ${done
              ? '<p class="success-text">' + icon('check') + ' Reviewed today — resets tomorrow.</p>'
              : `<div class="check-options">${task.c.map((ch, idx) => `<button class="check-opt" data-code-pick="${task.id}" data-choice="${idx}">${escape(ch[0])}</button>`).join('')}</div>`}
          </article>`;
        }).join('')}
      </div>
      ${item ? `<div class="callout">${icon('board')} Active ticket on your board: <strong>${item.id} (${escape(ticketInfo(item).t)})</strong>.</div>` : ''}
    </section>
  </div>`;
}

function tradeoffView() {
  const card = TRADEOFF_CARDS[game.tradeoff.index] || TRADEOFF_CARDS[0];
  const mastered = game.tradeoff.answered.length;
  const pct = Math.round((game.tradeoff.remaining / 25) * 100);
  return `<div class="tradeoff-grid">
    <section class="panel tool-panel tradeoff-main">
      <div class="context-head">
        <div>
          <span class="eyebrow">TIMED ENGINEERING DRILL · ${mastered}/${TRADEOFF_CARDS.length} MASTERED</span>
          <h2>${escape(card.tag)}</h2>
        </div>
        <div class="timer-pill ${game.tradeoff.active && game.tradeoff.remaining <= 8 ? 'urgent' : ''}">
          ${icon('clock')} <strong data-tradeoff-timer>${game.tradeoff.remaining}s</strong>
        </div>
      </div>
      <div class="progress" style="margin:10px 0 14px"><span style="width:${pct}%"></span></div>
      <p class="tradeoff-prompt">${escape(card.prompt)}</p>

      ${!game.tradeoff.active ? `<div class="button-row">
        ${button(icon('play') + ' Start 25s round', 'tradeoff-start', 'btn primary')}
        ${button('Next scenario ' + icon('arrow'), 'tradeoff-next', 'btn secondary')}
      </div>` : `<div class="choice-stack">
        ${card.options.map((opt, idx) => `<button class="choice-btn" data-action="tradeoff-answer" data-value="${idx}"><strong>Call ${idx + 1}</strong><span>${escape(opt.label)}</span></button>`).join('')}
      </div>`}
      <div class="callout">${icon('bulb')} Each unique scenario pays <strong>+15 XP</strong> once per career — sharpen senior instincts without XP farming.</div>
    </section>

    <aside class="panel tool-panel">
      <span class="eyebrow">RECENT DRILL HISTORY</span>
      <h2>Your judgment log</h2>
      <p>Fast, calm decisions under time pressure mirror live architecture reviews and Sev bridges.</p>
      <div class="drill-history">
        ${game.tradeoff.results.length
          ? game.tradeoff.results.map(r => `<div class="drill-row ${r.correct ? 'ok' : 'bad'}"><span>${r.correct ? icon('check') : icon('close')}</span><div><strong>${escape(r.tag)}</strong><small>${escape(r.title)}</small></div></div>`).join('')
          : '<div class="empty-state"><h3>No rounds played yet.</h3><p>Start a 25-second round to test your instincts.</p></div>'}
      </div>
    </aside>
  </div>`;
}

function stationsView() {
  const helpTask = HELP_TASKS[game.day % HELP_TASKS.length];
  const designTask = DESIGN_TASKS[game.day % DESIGN_TASKS.length];
  const ev = game.activeEvent ? EVENTS.find(e => e.id === game.activeEvent.id) : null;
  const lv = levelFor(game.xp);

  const stationCard = (key, tag, title, desc, choices, taskId = '') => {
    const done = game.usedStations[key];
    return `<article class="panel tool-panel station-card ${done ? 'done' : ''}">
      <div class="code-card-head">
        <span class="lesson-cat">${escape(tag)}</span>
        <span class="lesson-xp">${done ? '✓ DONE TODAY' : 'ONCE / DAY'}</span>
      </div>
      <h2>${escape(title)}</h2>
      <p>${escape(desc)}</p>
      ${done
        ? '<p class="success-text" style="margin-top:12px">' + icon('check') + ' Completed today — refreshes tomorrow.</p>'
        : `<div class="check-options" style="margin-top:12px">${choices.map((ch, idx) => `<button class="check-opt" data-station-pick="${key}" data-task-id="${escape(taskId)}" data-choice="${idx}">${escape(ch[0])}</button>`).join('')}</div>`}
    </article>`;
  };

  return `<div class="stations-shell">
    ${ev ? `<section class="panel live-event-panel">
      <div class="context-head">
        <div><span class="eyebrow danger">URGENT LIVE EVENT · SEV-${ev.sev}</span><h2>${escape(ev.t)}</h2></div>
        <span class="severity sev-1">${Math.max(0, game.activeEvent.deadline - game.tick)}m left</span>
      </div>
      <p>${escape(ev.d)}</p>
      <div class="choice-stack" style="margin-top:12px">
        ${ev.c.map((ch, idx) => `<button class="choice-btn" data-action="resolve-event" data-value="${idx}"><strong>Response ${idx + 1}</strong><span>${escape(ch[0])}</span></button>`).join('')}
      </div>
    </section>` : ''}

    <div class="two-col">
      ${stationCard('help', 'TEAMMATE DESK', helpTask.t, helpTask.d, helpTask.c, helpTask.id)}
      ${stationCard('design', 'WHITEBOARD SESSION', designTask.t, designTask.d, designTask.c, designTask.id)}
      ${stationCard('server', 'SERVER ROOM', 'Server Room — Health Check', 'Dashboards show 0.2% error rate, healthy p95 latency, and one cache node climbing to 78% memory.', [
        ['Log the cache node memory trend (78%) and set an alert at 90% before it becomes a page'],
        ['Restart the cache node immediately to clear memory'],
        ['Ignore it — 78% is not 100%'],
      ])}
      ${stationCard('manager', "MANAGER'S OFFICE", '1:1 With Your Manager', `Current rank: ${lv.name} (${game.xp} XP). Your manager asks how the sprint is going and what growth scope you are targeting next.`, [
        ['Share your wins, one honest blocker, and the growth area you are targeting'],
        ["Say 'all good' to everything and end early"],
        ['Spend the entire meeting venting about flaky tests without a proposal'],
      ])}
    </div>

    <section class="panel tool-panel" style="margin-top:16px">
      <span class="eyebrow">OFFICE PROPS &amp; RECHARGE (ONCE PER DAY)</span>
      <h2>Take care of your energy and your team.</h2>
      <div class="props-row">
        ${[
          ['coffee', 'Coffee Machine', '+3 Reputation · Focus boost (3 days -> Coffee Powered badge)'],
          ['printer', 'SOP Printer', '+3 XP · Prints a laminated SOP cheat sheet'],
          ...(lv.sofa ? [['sofa', 'Break Sofa', '+4 Reputation · Costs 20 game minutes (deliberate rest trade)']] : []),
          ['plant', 'Office Plant', '+1 Reputation · Care for the shared office'],
        ].map(([id, title, sub]) => {
          const used = game.propsUsed[id] === game.day;
          return `<button class="prop-card ${used ? 'used' : ''}" data-action="use-prop" data-value="${id}" ${used ? 'disabled' : ''}>
            <strong>${escape(title)}</strong>
            <small>${used ? 'Used today' : escape(sub)}</small>
          </button>`;
        }).join('')}
      </div>
    </section>
  </div>`;
}

function academyView() {
  return academyMarkup(game, academyState, icon, button);
}

function shadowView() {
  return shadowModeMarkup(game, shadowState, icon, button);
}

function profileView() {
  const m = metrics(game);
  const lv = m.level;
  const next = m.nextLevel;
  const rh = game.repHistory || [];

  return `<div class="profile-grid">
    <section class="panel tool-panel">
      <span class="eyebrow">CAREER PROFILE &amp; LADDER</span>
      <h2>${escape(lv.name)} · ${escape(lv.office)}</h2>
      <p>${next ? `${game.xp} XP total · ${next.xp - game.xp} XP to reach ${next.name} (${next.office}).` : `${game.xp} XP total · Principal SDE — top of the ladder!`}</p>
      <div class="progress" style="height:8px;margin:12px 0 18px"><span style="width:${m.levelPct}%"></span></div>

      <h3 style="margin-top:0">Career Ladder (SDET → Principal)</h3>
      <div class="rank-list">
        ${LEVELS.map((rung, idx) => `<div class="rank-row ${game.xp >= rung.xp ? 'earned' : ''} ${rung.id === lv.id ? 'current' : ''}">
          <span>${game.xp >= rung.xp ? icon('check') : '0' + (idx + 1)}</span>
          <div><strong>${escape(rung.name)}</strong><small>${rung.xp} XP · ${escape(rung.office)} — ${escape(rung.focus)}</small></div>
        </div>`).join('')}
      </div>

      <h3>Reputation History</h3>
      ${rh.length
        ? `<div class="rep-chart">${rh.slice(-14).map((val, idx) => `<div class="rep-bar-wrap" title="Day ${idx + 1}: ${val}/100"><span class="rep-bar-col" style="height:${Math.max(10, Math.round(val * 0.7))}px"></span><small>${val}</small></div>`).join('')}</div>`
        : '<p class="muted small">Complete Day 1 to begin charting your day-end reputation history.</p>'}
    </section>

    <div class="profile-right-col">
      <section class="panel tool-panel">
        <span class="eyebrow">CAREER METRICS</span>
        <h2>Engineering Scorecard</h2>
        <div class="stat-grid-6">
          <div class="stat-box"><strong>${game.closed}</strong><small>Tickets Shipped</small></div>
          <div class="stat-box"><strong>${game.concepts.length}</strong><small>Concepts Mastered</small></div>
          <div class="stat-box"><strong>${game.badges.length}/${ACHIEVEMENTS.length}</strong><small>Badges Earned</small></div>
          <div class="stat-box"><strong>${game.day}</strong><small>Workdays</small></div>
          <div class="stat-box"><strong>${game.stats.eventsResolved}</strong><small>Alerts Handled</small></div>
          <div class="stat-box"><strong>${game.promos}</strong><small>Promotions</small></div>
        </div>
        <div class="button-row">
          ${button('Open Learning Journal ' + icon('arrow'), 'journal', 'btn secondary')}
          ${button('Replay Onboarding Tour', 'ob-start', 'btn secondary')}
          ${button('Reset career', 'reset', 'text-btn danger')}
        </div>
      </section>

      <section class="panel tool-panel">
        <span class="eyebrow">ACHIEVEMENTS · ${game.badges.length}/${ACHIEVEMENTS.length}</span>
        <h2>Career Badges</h2>
        <div class="badge-grid">
          ${ACHIEVEMENTS.map(b => {
            const got = game.badges.includes(b.id);
            return `<article class="badge-card ${got ? 'got' : ''}">
              <span class="badge-icon">${got ? icon('check') : icon('flag')}</span>
              <div><strong>${escape(b.name)}</strong><small>${escape(b.desc)}</small></div>
            </article>`;
          }).join('')}
        </div>
      </section>
    </div>
  </div>`;
}

function handleCliCommand(raw) {
  const res = runCli(game, selectedTicket()?.id, raw);
  cliHistory.push({ cmd: raw, out: res.output || res.message, ok: res.ok });
  cliHistory = cliHistory.slice(-16);
  save();
  syncOnboardingProgress();
  if (res.promoted) {
    render();
    showPromotionModal(res.promoted);
    return;
  }
  playSfx(res.ok ? 'click' : 'warn');
  render();
  const box = $('#terminal-scroll');
  if (box) box.scrollTop = box.scrollHeight;
  $('#cli-input')?.focus();
}

function handleAssistantQuestion(question) {
  const q = String(question || '').trim();
  if (!q) return;
  assistantState.open = true;
  assistantState.messages.push({ role: 'user', text: q });
  const reply = askAssistant(game, selectedTicket()?.id, view, q);
  assistantState.messages.push({ role: 'bot', text: reply.answer, actions: reply.actions });
  assistantState.messages = assistantState.messages.slice(-20);
  playSfx('click');
  render();
  const box = $('#assistant-scroll');
  if (box) box.scrollTop = box.scrollHeight;
  $('#assistant-input')?.focus();
}

// Event delegation
document.addEventListener('click', event => {
  const nav = event.target.closest('[data-view]');
  if (nav) { event.preventDefault(); playSfx('click'); navigate(nav.dataset.view); return; }

  const openTicket = event.target.closest('[data-open-ticket]');
  if (openTicket) {
    playSfx('click');
    selectedTicketId = openTicket.dataset.openTicket;
    navigate('board');
    return;
  }

  const ticketBtn = event.target.closest('[data-ticket]');
  if (ticketBtn) {
    playSfx('click');
    selectedTicketId = ticketBtn.dataset.ticket;
    render();
    return;
  }

  const station = event.target.closest('[data-station]');
  if (station) {
    playSfx('click');
    if (game.activeEvent && station.dataset.station === 'stations') showEventModal();
    else navigate(station.dataset.station);
    return;
  }

  const propEl = event.target.closest('[data-prop]');
  if (propEl) { act('use-prop', propEl.dataset.prop); return; }

  const npcEl = event.target.closest('[data-npc]');
  if (npcEl) {
    const id = npcEl.dataset.npc;
    flashEmote(id, '✎', 2000);
    act('talk-npc', id);
    return;
  }

  const academyTab = event.target.closest('[data-academy-tab]');
  if (academyTab) {
    playSfx('click');
    academyState.tab = academyTab.dataset.academyTab;
    if (academyTab.dataset.atlasDomain) {
      academyState.atlasDomain = academyTab.dataset.atlasDomain;
      const first = ATLAS_CONCEPTS.find(c => academyState.atlasDomain === 'all' || c.domain === academyState.atlasDomain);
      if (first) academyState.atlasId = first.id;
    }
    render();
    return;
  }

  const atlasDomainBtn = event.target.closest('[data-atlas-domain]');
  if (atlasDomainBtn) {
    playSfx('click');
    academyState.atlasDomain = atlasDomainBtn.dataset.atlasDomain;
    const first = ATLAS_CONCEPTS.find(c => academyState.atlasDomain === 'all' || c.domain === academyState.atlasDomain);
    if (first) academyState.atlasId = first.id;
    render();
    return;
  }

  const atlasItemBtn = event.target.closest('[data-atlas-id]');
  if (atlasItemBtn) {
    playSfx('click');
    academyState.atlasId = atlasItemBtn.dataset.atlasId;
    render();
    return;
  }

  const atlasStepBtn = event.target.closest('[data-atlas-step]');
  if (atlasStepBtn) {
    const q = academyState.atlasQuery.trim().toLowerCase();
    const list = ATLAS_CONCEPTS.filter(c => {
      const domOk = academyState.atlasDomain === 'all' || c.domain === academyState.atlasDomain;
      const textOk = !q || c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q) || c.domain.toLowerCase().includes(q) || c.interview.toLowerCase().includes(q);
      return domOk && textOk;
    });
    const idx = list.findIndex(c => c.id === academyState.atlasId);
    const nextIdx = atlasStepBtn.dataset.atlasStep === 'next' ? idx + 1 : idx - 1;
    if (list[nextIdx]) {
      playSfx('click');
      academyState.atlasId = list[nextIdx].id;
      render();
    }
    return;
  }

  const atlasStudyBtn = event.target.closest('[data-atlas-study]');
  if (atlasStudyBtn) {
    const res = command(game, null, 'atlas-study', { conceptId: atlasStudyBtn.dataset.atlasStudy });
    handleResult(res);
    return;
  }

  const dsaKindBtn = event.target.closest('[data-dsa-kind]');
  if (dsaKindBtn) {
    playSfx('click');
    runDsaSandboxOp(academyState.dsaSandbox, 'switch', dsaKindBtn.dataset.dsaKind);
    render();
    return;
  }

  const dsaOpBtn = event.target.closest('[data-dsa-op]');
  if (dsaOpBtn) {
    playSfx('click');
    const rawVal = $('#dsa-input')?.value || '';
    runDsaSandboxOp(academyState.dsaSandbox, dsaOpBtn.dataset.dsaOp, rawVal);
    render();
    return;
  }

  const archLayerBtn = event.target.closest('[data-arch-layer]');
  if (archLayerBtn) { playSfx('click'); academyState.archLayer = archLayerBtn.dataset.archLayer; render(); return; }

  const openLessonBtn = event.target.closest('[data-open-lesson]');
  if (openLessonBtn) {
    playSfx('click');
    academyState.tab = 'lessons';
    academyState.openLessonId = openLessonBtn.dataset.openLesson;
    navigate('academy');
    setTimeout(() => document.getElementById(openLessonBtn.dataset.openLesson)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 40);
    return;
  }

  const materialBtn = event.target.closest('[data-material]');
  if (materialBtn) {
    try {
      const mat = JSON.parse(materialBtn.dataset.material);
      playSfx('click');
      if (mat.tab) academyState.tab = mat.tab;
      if (mat.atlasDomain) academyState.atlasDomain = mat.atlasDomain;
      if (mat.atlasId) academyState.atlasId = mat.atlasId;
      if (mat.archLayer) academyState.archLayer = mat.archLayer;
      if (mat.lessonId) academyState.openLessonId = mat.lessonId;
      if (mat.glossaryQuery !== undefined) academyState.glossaryQuery = mat.glossaryQuery;
      navigate('academy');
    } catch { navigate('academy'); }
    return;
  }

  const glossaryCat = event.target.closest('[data-glossary-cat]');
  if (glossaryCat) { playSfx('click'); academyState.glossaryCategory = glossaryCat.dataset.glossaryCat; render(); return; }

  const lessonBtn = event.target.closest('[data-lesson-check]');
  if (lessonBtn) {
    const res = command(game, null, 'lesson-check', { lessonId: lessonBtn.dataset.lessonCheck, choice: Number(lessonBtn.dataset.choice) });
    academyState.lessonFeedback[lessonBtn.dataset.lessonCheck] = res;
    save();
    render();
    if (res.promoted) showPromotionModal(res.promoted);
    else { playSfx(res.ok ? 'success' : 'warn'); toast(res.message, !res.ok); }
    return;
  }

  const quizBtn = event.target.closest('[data-quiz-answer]');
  if (quizBtn) {
    const res = command(game, null, 'quiz-answer', { quizId: quizBtn.dataset.quizAnswer, choice: Number(quizBtn.dataset.choice) });
    academyState.quizFeedback[quizBtn.dataset.quizAnswer] = res;
    save();
    render();
    if (res.promoted) showPromotionModal(res.promoted);
    else { playSfx(res.ok ? 'success' : 'warn'); toast(res.message, !res.ok); }
    return;
  }

  const codeBtn = event.target.closest('[data-code-pick]');
  if (codeBtn) {
    act('resolve-code', { codeId: codeBtn.dataset.codePick, choice: Number(codeBtn.dataset.choice) });
    return;
  }

  const stationPick = event.target.closest('[data-station-pick]');
  if (stationPick) {
    act('resolve-station', {
      station: stationPick.dataset.stationPick,
      taskId: stationPick.dataset.taskId,
      choice: Number(stationPick.dataset.choice),
    });
    return;
  }

  const cliChip = event.target.closest('[data-cli-chip]');
  if (cliChip) { handleCliCommand(cliChip.dataset.cliChip); return; }

  const assistantChip = event.target.closest('[data-assistant-q]');
  if (assistantChip) { handleAssistantQuestion(assistantChip.dataset.assistantQ); return; }

  const shadowLevel = event.target.closest('[data-shadow-level]');
  if (shadowLevel) { stopShadowPlay(); shadowState.levelId = shadowLevel.dataset.shadowLevel; shadowState.stepIndex = 0; playSfx('click'); render(); return; }

  const shadowStep = event.target.closest('[data-shadow-step]');
  if (shadowStep) { stopShadowPlay(); shadowState.stepIndex = Number(shadowStep.dataset.shadowStep); playSfx('click'); render(); return; }

  const shadowCheck = event.target.closest('[data-shadow-check]');
  if (shadowCheck) {
    const lvl = SHADOW_LEVELS.find(l => l.id === shadowCheck.dataset.shadowCheck);
    const res = command(game, null, 'shadow-check', {
      levelId: lvl.id,
      choice: Number(shadowCheck.dataset.choice),
      correctAnswer: lvl.check.answer,
      explanation: lvl.check.explanation,
    });
    shadowState.feedback[lvl.id] = res;
    save();
    render();
    if (res.promoted) showPromotionModal(res.promoted);
    else { playSfx(res.ok ? 'success' : 'warn'); toast(res.message, !res.ok); }
    return;
  }

  // Click-to-walk on the isometric office floor
  if (view === 'office' && event.target.closest('.walkable-map') && !event.target.closest('[data-station], [data-prop], [data-npc]')) {
    const svg = $('.walkable-map');
    const pt = svg.createSVGPoint();
    pt.x = event.clientX; pt.y = event.clientY;
    const mapped = pt.matrixTransform(svg.getScreenCTM().inverse());
    player.tx = Math.max(85, Math.min(775, mapped.x));
    player.ty = Math.max(105, Math.min(410, mapped.y));
    playSfx('step');
    return;
  }

  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action, value } = target.dataset;

  if (action === 'close-modal') { $('#modal').close(); return; }
  if (action === 'toggle-drawer') { drawerOpen = !drawerOpen; render(); return; }
  if (action === 'sound') {
    game.muted = toggleMute();
    save();
    render();
    toast(game.muted ? 'Sound effects muted.' : 'Sound effects enabled.');
    return;
  }
  if (action === 'toggle-speed') {
    speedMode = speedMode === 1 ? 5 : 1;
    playSfx('click');
    render();
    toast(speedMode === 1 ? 'Standard pace: 1 real sec = 1 game minute.' : 'Fast Sprint pace (5x): 5 game minutes per second.');
    return;
  }
  if (action === 'toggle-beginner') {
    beginnerMode = !beginnerMode;
    playSfx('click');
    render();
    toast(beginnerMode ? 'Plain-English Guide enabled: analogies & step trackers shown.' : 'Plain-English Guide hidden for pro view.');
    return;
  }
  if (action === 'fullscreen') { toggleFullscreen(); return; }
  if (action === 'assistant-toggle') {
    assistantState.open = !assistantState.open;
    playSfx('click');
    render();
    if (assistantState.open) $('#assistant-input')?.focus();
    return;
  }
  if (action === 'ob-start') { onboarding = { active: true, step: 0 }; syncOnboardingProgress(); playSfx('click'); render(); return; }
  if (action === 'ob-prev') { onboarding.step = Math.max(0, onboarding.step - 1); playSfx('click'); render(); return; }
  if (action === 'ob-next') { onboarding.step = Math.min(ONBOARDING_STEPS.length - 1, onboarding.step + 1); playSfx('click'); render(); return; }
  if (action === 'ob-skip') { onboarding.active = false; render(); return; }
  if (action === 'ob-finish') { onboarding.active = false; act('onboarding-complete'); return; }
  if (action === 'shadow-toggle-play') { toggleShadowPlay(); return; }
  if (action === 'shadow-prev') { stopShadowPlay(); shadowState.stepIndex = Math.max(0, shadowState.stepIndex - 1); playSfx('click'); render(); return; }
  if (action === 'shadow-next') {
    stopShadowPlay();
    const lvl = SHADOW_LEVELS.find(l => l.id === shadowState.levelId) || SHADOW_LEVELS[0];
    shadowState.stepIndex = Math.min(lvl.steps.length - 1, shadowState.stepIndex + 1);
    playSfx('click'); render(); return;
  }
  if (action === 'open-event') { showEventModal(); return; }
  if (action === 'coach-hint') {
    dialog('SDE Coach Hint', `<p class="debrief-text">${escape(getHint(game, selectedTicket()?.id))}</p><div class="callout">${icon('bulb')} Hints are always free — focus on understanding the engineering trade-off.</div>`);
    return;
  }
  if (action.startsWith('go-')) {
    if ($('#modal').open) $('#modal').close();
    playSfx('click');
    navigate(action.slice(3));
    return;
  }
  if (action === 'briefing') {
    const lv = levelFor(game.xp);
    dialog(
      `Day ${game.day} · ${lv.office}`,
      `<p class="debrief-text">Welcome to <strong>SDE ARENA</strong>. You are currently <strong>${escape(lv.name)}</strong> (${game.xp} XP). Close sprint tickets with strong judgment, review code, survive sudden alerts, and climb to Principal SDE.</p>
       <div class="briefing-list">
         <p>${icon('board')} <span><strong>Sprint Board (2):</strong> Move tickets Backlog -> In Progress -> Decide -> In Review -> Done. Every ticket teaches an engineering concept.</span></p>
         <p>${icon('terminal')} <span><strong>Code &amp; CLI Lab (3):</strong> Run simulated dev commands (<code>npm test</code>, <code>git bisect</code>, <code>explain query</code>) and catch bugs in 6 PR snippets.</span></p>
         <p>${icon('matrix')} <span><strong>Trade-Off Lab (4) &amp; SDE Academy (6):</strong> Beat 25-second drills (+15 XP), explore the 6-layer stack, and ace 15 lessons &amp; 12 certification quizzes.</span></p>
         <p>${icon('user')} <span><strong>Walkable Isometric Office (1):</strong> Use WASD/Arrows or click desks, coworkers, and props. Each promotion unlocks a brand-new office!</span></p>
       </div>`,
      button('Start Day ' + game.day + ' ' + icon('arrow'), 'start', 'btn primary'),
    );
    return;
  }
  if (action === 'how-to') {
    dialog(
      'How to play SDE ARENA',
      `<div class="briefing-list">
        <p>${icon('play')} <span><strong>Walk the Office:</strong> Use WASD/Arrows or click anywhere on the isometric floor. Press <strong>E</strong> near stations, coworkers, or props.</span></p>
        <p>${icon('board')} <span><strong>Ship Tickets:</strong> Claim Backlog tickets, make strong engineering calls, read "What you learned", and ship to Done.</span></p>
        <p>${icon('bolt')} <span><strong>Beat Live Alerts:</strong> Sudden outages, broken builds, and urgent pings appear in a pulsing top pill. Handle them fast for bonus XP.</span></p>
        <p>${icon('book')} <span><strong>Learn &amp; Climb:</strong> Reach <strong>700 XP</strong> (Principal SDE) across 6 roles and 6 offices. Wrong calls never fire you — they coach you.</span></p>
      </div>
      <div class="callout">${icon('help')} Shortcuts: 1–8 switch views · Space pause · Esc return to office · F fullscreen.</div>`,
    );
    return;
  }
  if (action === 'journal') {
    dialog(
      'Engineering Learning Journal',
      game.journal.length
        ? `<div class="journal-entries">${game.journal.map(entry => `<article><span class="eyebrow">DAY ${entry.day} · ${formatClock(entry.tick)} · ${escape(entry.concept || entry.ticket)}</span><h3>${escape(entry.title)}</h3><p>${escape(entry.explanation)}</p></article>`).join('')}</div>`
        : '<div class="empty-state"><h3>No notes logged yet.</h3><p>Your ticket decisions, code reviews, and alert responses build your career journal here.</p></div>',
    );
    return;
  }
  if (action === 'summary') { showSummary(); return; }
  if (action === 'end-confirm') {
    dialog(
      'Wrap up the workday early?',
      '<p class="debrief-text">Your daily recap will summarize tickets shipped, XP earned, and concepts mastered today. All career XP and badges are preserved.</p>',
      button('Keep working', 'close-modal', 'btn secondary') + button('End workday', 'end-day', 'btn primary'),
    );
    return;
  }
  if (action === 'reset') {
    dialog(
      'Start a fresh career?',
      '<p class="debrief-text">This clears your saved SDE ARENA progress, XP, badges, and learning journal in this browser. This cannot be undone.</p>',
      button('Keep my career', 'close-modal', 'btn secondary') + button('Reset career', 'reset-confirm', 'btn danger-btn'),
    );
    return;
  }
  if (action === 'reset-confirm') {
    try { localStorage.removeItem(STORAGE); } catch (error) { toast('Cannot clear storage: ' + error.message, true); return; }
    game = newGame();
    selectedTicketId = game.tickets[0]?.id || '';
    bootError = '';
    saveError = '';
    view = 'office';
    cliHistory = [];
    academyState = {
      tab: 'atlas',
      atlasDomain: 'all',
      atlasId: 'dsa-array',
      atlasQuery: '',
      resourcesQuery: '',
      dsaSandbox: createDsaSandboxState(),
      archLayer: 'quality',
      openLessonId: '',
      glossaryQuery: '',
      glossaryCategory: 'All',
      quizFeedback: {},
      lessonFeedback: {},
    };
    $('#modal').close();
    save();
    render();
    toast('Fresh career started in the QA Lab. Good luck!');
    return;
  }

  if (['start', 'end-day', 'next-day', 'resolve-event'].includes(action) && $('#modal').open) {
    $('#modal').close();
  }
  if (action === 'next-day') {
    view = 'office';
    cliHistory = [];
  }
  act(action, value);
  if (action === 'next-day') {
    selectedTicketId = game.tickets[0]?.id || '';
    render();
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'glossary-search') {
    academyState.glossaryQuery = event.target.value;
    render();
    const input = $('#glossary-search');
    if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
  } else if (event.target.id === 'atlas-search') {
    academyState.atlasQuery = event.target.value;
    render();
    const input = $('#atlas-search');
    if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
  } else if (event.target.id === 'resources-search') {
    academyState.resourcesQuery = event.target.value;
    render();
    const input = $('#resources-search');
    if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
  }
});

document.addEventListener('change', event => {
  if (event.target.id === 'ticket-picker') {
    selectedTicketId = event.target.value;
    render();
  }
});

document.addEventListener('submit', event => {
  if (event.target.id === 'cli-form') {
    event.preventDefault();
    const input = $('#cli-input');
    const cmd = input?.value.trim();
    if (cmd) { input.value = ''; handleCliCommand(cmd); }
  } else if (event.target.id === 'assistant-form') {
    event.preventDefault();
    const input = $('#assistant-input');
    const q = input?.value.trim();
    if (q) { input.value = ''; handleAssistantQuestion(q); }
  }
});

// Drag & Drop for Sprint Board
document.addEventListener('dragstart', event => {
  const ticket = event.target.closest('[data-ticket]');
  if (ticket) {
    event.dataTransfer.setData('text/plain', ticket.dataset.ticket);
    event.dataTransfer.effectAllowed = 'move';
  }
});
document.addEventListener('dragover', event => {
  if (event.target.closest('[data-stage]')) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }
});
document.addEventListener('drop', event => {
  const col = event.target.closest('[data-stage]');
  if (!col) return;
  event.preventDefault();
  const id = event.dataTransfer.getData('text/plain');
  if (!game.tickets.some(t => t.id === id)) return;
  selectedTicketId = id;
  act('move-ticket', col.dataset.stage, id);
});

// Keyboard shortcuts
document.addEventListener('keydown', event => {
  const inInput = ['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName);
  if (inInput || $('#modal').open) return;
  const k = event.key.toLowerCase();

  if (view === 'office' && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    event.preventDefault();
    keys.add(k);
    return;
  }
  if (k === 'e' && view === 'office') {
    const near = nearestOfficeTarget(game, player);
    if (near) {
      playSfx('click');
      if (near.type === 'station') {
        if (game.activeEvent && near.id === 'stations') showEventModal();
        else navigate(near.id);
      } else if (near.type === 'prop') {
        act('use-prop', near.id);
      } else if (near.type === 'npc') {
        flashEmote(near.id, '✎', 2000);
        act('talk-npc', near.id);
      }
    }
    return;
  }
  if (event.key === 'Escape' && assistantState.open) { assistantState.open = false; render(); return; }
  if (event.key === 'Escape' && view !== 'office') { navigate('office'); return; }
  if (k === 'f' && !event.ctrlKey && !event.metaKey) { toggleFullscreen(); return; }
  if (['BUTTON', 'SUMMARY'].includes(event.target.tagName)) return;

  const focusableFloor = event.target.closest('[data-station], [data-prop], [data-npc]');
  if (focusableFloor && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    focusableFloor.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return;
  }
  if (event.key >= '1' && event.key <= '8') {
    navigate(navs[Number(event.key) - 1][0]);
    return;
  }
  if (event.code === 'Space') {
    event.preventDefault();
    act('pause');
  }
});

document.addEventListener('keyup', event => { keys.delete(event.key.toLowerCase()); });

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.phase === 'running' && !game.paused) {
    game.paused = true;
    save();
    render();
  }
});
window.addEventListener('beforeunload', save);

// Smooth avatar movement on the isometric office floor
function syncAvatarDom(moving) {
  const avatar = document.getElementById('player-avatar');
  if (avatar) {
    avatar.setAttribute('transform', `translate(${player.x.toFixed(1)} ${player.y.toFixed(1)})`);
    avatar.classList.toggle('walking', moving);
  }
}

function movementLoop() {
  if (view === 'office' && !$('#modal').open) {
    let dx = 0; let dy = 0;
    if (keys.has('w') || keys.has('arrowup')) dy -= 4;
    if (keys.has('s') || keys.has('arrowdown')) dy += 4;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 4;
    if (keys.has('d') || keys.has('arrowright')) dx += 4;
    if (dx || dy) {
      player.x = Math.max(85, Math.min(775, player.x + dx));
      player.y = Math.max(105, Math.min(410, player.y + dy));
      player.tx = player.x; player.ty = player.y;
      syncAvatarDom(true);
    } else {
      const dist = Math.hypot(player.tx - player.x, player.ty - player.y);
      if (dist > 3) {
        const step = Math.min(dist, 4.5);
        player.x += ((player.tx - player.x) / dist) * step;
        player.y += ((player.ty - player.y) / dist) * step;
        syncAvatarDom(true);
      } else {
        syncAvatarDom(false);
      }
    }
  }
  requestAnimationFrame(movementLoop);
}

// 1-second simulation ticker (freezes while modal is open or paused)
setInterval(() => {
  if (game.phase !== 'running' || game.paused || $('#modal').open) return;

  if (game.tradeoff.active) {
    const expiredDrill = tickTradeoff(game);
    const timerEl = $('[data-tradeoff-timer]');
    if (timerEl) timerEl.textContent = `${game.tradeoff.remaining}s`;
    if (expiredDrill) {
      playSfx('warn');
      save();
      render();
      toast('Trade-Off Lab: Time expired! Review the debrief in your journal.', true);
    }
  }

  const outcome = advance(game, speedMode);
  save();
  const clockEl = $('[data-clock]');
  if (clockEl) clockEl.textContent = formatClock(game.tick);

  if (outcome.fired) {
    playSfx('alert');
    flashEmote('player', '!', 3000);
    toast(`Live Alert: ${outcome.fired.t}`, true);
    render();
  } else if (outcome.expired) {
    playSfx('warn');
    toast(`Alert expired: ${outcome.expired.t} (-7 Rep)`, true);
    render();
  } else if (outcome.ended) {
    playSfx('levelup');
    render();
    showSummary();
  }
}, 1000);

render();
requestAnimationFrame(movementLoop);
