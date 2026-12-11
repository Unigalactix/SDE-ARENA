/* Full-Screen Visual Learning Guide & SDE Academy Engine.
   - 7 animated SVG diagram layouts: pipeline, loop, hub, stack, sequence, memory, tree
   - Smooth moving directional arrows & labeled traveling packets via rAF
   - Interactive DSA Visual Sandbox, 24 100% Free Resources, 80-term Glossary, Interview Corner
   - Cohesive soft warm-slate & muted amber theme identical to the office home. */

import { sBad, sClick, sGood } from '../core/sfx.js';
import {
  academyDoneCount,
  academyModuleProgress,
  completeAcademyLesson,
  esc,
  levelIdxFor,
  passAcademyQuiz,
  recordStandupFlashcard,
} from '../core/state.js';
import {
  FREE_RESOURCES,
  GLOSSARY,
  INTERVIEW,
  LEARNING_PATHS,
  lessonById,
  LESSONS,
  moduleById,
  MODULES,
} from '../data/curriculum.js';
import { LEVELS } from '../data/office-data.js';
import { createSandboxState, DSA_KINDS, renderSandboxSvg, stepSandbox } from './dsa-sandbox.js';
import { createTopicSandbox, renderTopicSandboxSvg, stepTopicSandbox, topicSandboxButtons } from './topic-sandbox.js';

const $ = id => document.getElementById(id);

export function createAcademyController(ctx) {
  let filterModule = 'all';
  let filterLv = 'all';
  let query = '';
  let glossQuery = '';
  let glossOpen = null;
  let interviewOpen = false;
  let flashIdx = 0;
  let flashRevealed = false;
  const sandbox = createSandboxState();

  const player = {
    lesson: null,
    sandbox: null,
    step: 0,
    playing: false,
    timer: null,
    raf: null,
    phase: 'steps',
  };

  function recommended() {
    const li = levelIdxFor(ctx.state().xp);
    const open = LESSONS.filter(l => !ctx.state().academyDone.includes(l.id));
    return open.find(l => l.lv === li) || open.find(l => l.lv < li) || open[0] || null;
  }

  function continueTarget() {
    const s = ctx.state();
    const last = s.academyLast ? lessonById(s.academyLast) : null;
    if (last && !s.academyDone.includes(last.id)) return last;
    return recommended();
  }

  function stopNarration() {
    try { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); } catch { /* ignore */ }
  }

  function speak(text) {
    const s = ctx.state();
    if (!s.academyNarrate || typeof speechSynthesis === 'undefined') return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = s.academySpeed || 1;
      speechSynthesis.speak(u);
    } catch { /* ignore */ }
  }

  function stopPlayback() {
    player.playing = false;
    if (player.timer) { clearTimeout(player.timer); player.timer = null; }
    if (player.raf) { cancelAnimationFrame(player.raf); player.raf = null; }
    const pb = $('acadPlayBtn');
    if (pb) pb.textContent = '▶ Play';
  }

  function open(lessonId = null) {
    ctx.onBeforeOpen();
    $('academy').classList.remove('hidden');
    requestAnimationFrame(() => $('academy').classList.add('open'));
    if (lessonId && lessonById(lessonId)) startLesson(lessonId);
    else showHome();
  }

  function openModule(modId) {
    filterModule = modId || 'all';
    filterLv = 'all';
    query = '';
    open(null);
  }

  function close() {
    stopPlayback();
    stopNarration();
    $('academy').classList.add('hidden');
    $('academy').classList.remove('open');
    player.lesson = null;
    ctx.onAfterClose();
  }

  function showHome() {
    stopPlayback();
    stopNarration();
    player.lesson = null;
    $('academyPlayer').classList.add('hidden');
    $('academyHome').classList.remove('hidden');
    renderHome();
  }

  function renderGloss() {
    const el = $('glossList');
    if (!el) return;
    const q = glossQuery.trim().toLowerCase();
    const items = GLOSSARY.filter(g => !q || g[0].toLowerCase().includes(q) || g[1].toLowerCase().includes(q));
    el.innerHTML = items.length
      ? items.map(g => `<div class="gloss-row"><button class="gloss-term" data-gt="${esc(g[0])}" type="button">${esc(g[0])}${glossOpen === g[0] ? ' ▾' : ' ▸'}</button>${glossOpen === g[0] ? `<div class="gloss-def">${esc(g[1])}</div>` : ''}</div>`).join('')
      : '<p class="muted">No terms match that search.</p>';
    el.querySelectorAll('[data-gt]').forEach(b => {
      b.onclick = () => { sClick(); glossOpen = glossOpen === b.dataset.gt ? null : b.dataset.gt; renderGloss(); };
    });
  }

  function renderSandboxSection() {
    const host = $('acadSandboxBody');
    if (!host) return;
    const k = sandbox.kind;
    const cfg = topicSandboxButtons({ type: 'dsa', dsa: sandbox });
    host.innerHTML = `
      <div class="acad-filters" style="margin-top:8px">
        ${DSA_KINDS.map(([id, lbl]) => `<button class="acad-pill small${k === id ? ' on' : ''}" data-sb-kind="${id}" type="button">${lbl}</button>`).join('')}
      </div>
      <div class="sandbox-box">${renderSandboxSvg(sandbox)}</div>
      <div class="sandbox-bar">
        ${cfg.hasInput ? `<input id="sbInput" class="gloss-input" type="text" placeholder="${esc(cfg.placeholder)}">` : ''}
        ${cfg.buttons.map(([op, lbl], i) => `<button class="btn small${i > 0 ? ' ghost' : ''}" data-sb-op="${op}" type="button">${esc(lbl)}</button>`).join('')}
      </div>
      <div class="sandbox-log"><b>Live Step:</b> ${esc(sandbox.log)}</div>`;

    host.querySelectorAll('[data-sb-kind]').forEach(b => {
      b.onclick = () => { sClick(); stepSandbox(sandbox, 'switch', b.dataset.sbKind); renderSandboxSection(); };
    });
    host.querySelectorAll('[data-sb-op]').forEach(b => {
      b.onclick = () => {
        sClick();
        const val = $('sbInput')?.value || '';
        stepSandbox(sandbox, b.dataset.sbOp, val);
        renderSandboxSection();
      };
    });
  }

  function renderTopicSandbox() {
    const host = $('acadTopicSandbox');
    if (!host || !player.sandbox) return;
    const sb = player.sandbox;
    const cfg = topicSandboxButtons(sb);
    const stackQueueSwitch = sb.lessonId === 'dsa-stack-queue'
      ? `<div class="acad-filters" style="margin-bottom:8px">
          <button class="acad-pill small${sb.dsa.kind === 'stack' ? ' on' : ''}" data-tsb-sub="stack" type="button">Stack (LIFO)</button>
          <button class="acad-pill small${sb.dsa.kind === 'queue' ? ' on' : ''}" data-tsb-sub="queue" type="button">Queue (FIFO)</button>
        </div>`
      : '';
    host.innerHTML = `
      <div class="topic-sandbox-head">
        <span class="acad-pill small primary">LIVE INTERACTIVE SANDBOX</span>
        <span class="topic-sandbox-sub">Try it hands-on for <b>${esc(sb.title)}</b> — click any control below and watch the visual react.</span>
      </div>
      ${stackQueueSwitch}
      <div class="sandbox-box">${renderTopicSandboxSvg(sb)}</div>
      <div class="sandbox-bar">
        ${cfg.hasInput ? `<input id="tsbInput" class="gloss-input" type="text" placeholder="${esc(cfg.placeholder)}">` : ''}
        ${cfg.buttons.map(([op, lbl], i) => `<button class="btn small${i > 0 ? ' ghost' : ''}" data-tsb-op="${op}" type="button">${esc(lbl)}</button>`).join('')}
      </div>
      <div class="sandbox-log"><b>Live Result:</b> ${esc(sb.log)}</div>`;

    host.querySelectorAll('[data-tsb-sub]').forEach(b => {
      b.onclick = () => {
        sClick();
        stepSandbox(sb.dsa, 'switch', b.dataset.tsbSub);
        sb.log = sb.dsa.log;
        renderTopicSandbox();
      };
    });
    host.querySelectorAll('[data-tsb-op]').forEach(b => {
      b.onclick = () => {
        sClick();
        const val = $('tsbInput')?.value || '';
        stepTopicSandbox(sb, b.dataset.tsbOp, val);
        renderTopicSandbox();
      };
    });
  }

  function renderHome() {
    const s = ctx.state();
    const done = academyDoneCount(s);
    const cont = continueTarget();
    const rec = recommended();
    $('acadProgressPill').textContent = `${done} / ${LESSONS.length} lessons · ${MODULES.length} modules`;

    let h = `<div class="acad-hero">
      <h3>Visual Software Engineering Learning Guide</h3>
      <p>Animated graphical diagrams with moving arrows, traveling data packets, and a live Interactive Visual Sandbox inside every single topic — spanning CS &amp; Data Structures, SQL, Protocols, Security, DevOps, AI/LLMs, MCP, Azure, System Design, and Principal Strategy. Complete any lesson + quiz for +10 XP.</p>
      <div class="acad-hero-pills">
        ${cont ? `<button class="acad-pill primary" data-acad-open="${cont.id}" type="button">▶ Continue: ${esc(cont.t)}</button>` : ''}
        ${rec && (!cont || rec.id !== cont.id) ? `<button class="acad-pill" data-acad-open="${rec.id}" type="button">Next for ${LEVELS[levelIdxFor(s.xp)].name}: ${esc(rec.t)}</button>` : ''}
        <button class="acad-pill" data-acad-jump="acadSandbox" type="button">DSA Live Sandbox</button>
        <button class="acad-pill" data-acad-jump="acadRoadmaps" type="button">Role Roadmaps (4)</button>
        <button class="acad-pill" data-acad-jump="acadFlashcards" type="button">Standup Flashcards</button>
        <button class="acad-pill" id="acadWbBtn" type="button">System Design Whiteboard</button>
        <button class="acad-pill" data-acad-jump="acadFreeRefs" type="button">Free Resources (24)</button>
        <button class="acad-pill" data-acad-jump="acadGlossary" type="button">Glossary (${GLOSSARY.length})</button>
        <button class="acad-pill" data-acad-jump="acadInterview" type="button">Interview Corner</button>
      </div>
      <input id="acadSearch" class="gloss-input acad-search" type="text" placeholder="Search ${LESSONS.length} visual diagrams & sandboxes (Arrays, Heaps, SQL Joins, MVCC, TLS 1.3, K8s, RAG, MCP, Outbox, RFCs…)" value="${esc(query)}">
      <div class="acad-filters"><span class="acad-filter-label">Track</span>
        <button class="acad-pill small${filterModule === 'all' ? ' on' : ''}" data-acad-mod="all" type="button">All (${LESSONS.length})</button>
        ${MODULES.map(m => `<button class="acad-pill small${filterModule === m.id ? ' on' : ''}" data-acad-mod="${m.id}" type="button">${m.g} ${esc(m.t)}</button>`).join('')}
      </div>
      <div class="acad-filters"><span class="acad-filter-label">Level</span>
        <button class="acad-pill small${filterLv === 'all' ? ' on' : ''}" data-acad-lv="all" type="button">All levels</button>
        ${LEVELS.map((L, i) => `<button class="acad-pill small${filterLv === String(i) ? ' on' : ''}" data-acad-lv="${i}" type="button">${L.name}</button>`).join('')}
      </div>
    </div>`;

    // Curated Role Roadmaps (Guided Learning Paths)
    if (!query.trim() && filterModule === 'all' && filterLv === 'all') {
      h += `<section class="acad-module" id="acadRoadmaps">
        <div class="acad-module-head">
          <span class="acad-mod-glyph">♟</span>
          <div><h4>Guided Learning Paths (Role Roadmaps)</h4><small>Structured study sequences from SDE I interviews to Staff+ architecture.</small></div>
          <span class="acad-pill small gold">4 PATHS</span>
        </div>
        <div class="roadmap-grid">
          ${LEARNING_PATHS.map((rp, rIdx) => {
            const doneCount = rp.lessons.filter(id => s.academyDone.includes(id)).length;
            const nextId = rp.lessons.find(id => !s.academyDone.includes(id)) || rp.lessons[0];
            const pct = Math.round((doneCount / rp.lessons.length) * 100);
            return `<div class="roadmap-card lc${rIdx % 6}">
              <div class="roadmap-top"><span class="acad-pill small">${esc(rp.badge)}</span><b>${doneCount}/${rp.lessons.length}</b></div>
              <h5>${esc(rp.title)}</h5>
              <p>${esc(rp.desc)}</p>
              <div class="acad-mod-bar"><span style="width:${pct}%"></span></div>
              <button class="btn small" data-acad-open="${nextId}" type="button" style="margin-top:10px">${doneCount === rp.lessons.length ? 'Review Path' : doneCount ? 'Continue Path →' : 'Start Path →'}</button>
            </div>`;
          }).join('')}
        </div>
      </section>`;
    }

    const q = query.trim().toLowerCase();
    const modColors = ['#BBD8F2', '#BBE0C2', '#F9DF9B', '#D8CBF2', '#F6C3B8', '#B3E2E0'];
    let shown = 0;
    MODULES.forEach((m, modIdx) => {
      if (filterModule !== 'all' && filterModule !== m.id) return;
      const ls = LESSONS.filter(l => l.module === m.id)
        .filter(l => filterLv === 'all' || l.lv === +filterLv)
        .filter(l => !q || `${l.t} ${l.blurb} ${l.concept} ${m.t}`.toLowerCase().includes(q));
      if (!ls.length) return;
      shown += ls.length;
      const p = academyModuleProgress(s, m.id);
      const mBg = modColors[modIdx % modColors.length];
      h += `<section class="acad-module" data-module-id="${m.id}" style="--mod-bg:${mBg}">
        <div class="acad-module-head">
          <span class="acad-mod-glyph">${m.g}</span>
          <div><h4>${esc(m.t)}</h4><small>${esc(m.d)}</small></div>
          <span class="acad-pill small progress">${p.done} / ${p.total} done</span>
        </div>
        <div class="acad-mod-bar"><span style="width:${p.total ? Math.round((p.done / p.total) * 100) : 0}%"></span></div>
        <div class="acad-lessons">
          ${ls.map((l, lIdx) => {
            const isDone = s.academyDone.includes(l.id);
            const qDone = s.academyQuiz.includes(l.id);
            return `<button class="acad-lesson lc${(modIdx + lIdx) % 6}${isDone ? ' done' : ''}" data-acad-open="${l.id}" type="button">
              <span class="acad-lesson-state">${isDone ? '✓' : '▶'}</span>
              <span class="acad-lesson-main"><b>${esc(l.t)}</b><small>${esc(l.blurb)}</small></span>
              <span class="acad-lesson-meta">
                <span class="acad-pill small">${LEVELS[l.lv].name}</span>
                <span class="acad-pill small">sandbox</span>
                ${qDone ? '<span class="acad-pill small gold">quiz ✓</span>' : ''}
              </span>
            </button>`;
          }).join('')}
        </div>
        ${m.id === 'dsa' ? `<div class="dsa-embedded-sandbox" id="acadSandbox">
          <div class="acad-module-head">
            <span class="acad-mod-glyph">⌗</span>
            <div><h4>Interactive DSA Visual Sandbox (9 Live Structures)</h4><small>Hands-on playground built right into the DSA track — insert, pop, reverse, route &amp; search live.</small></div>
            <span class="acad-pill small gold">LIVE SVG</span>
          </div>
          <div id="acadSandboxBody"></div>
        </div>` : ''}
      </section>`;
    });
    if (!shown) h += '<p class="muted acad-empty">No visual guides match that search and filter combination.</p>';

    // 100% Free Curated Reference Library
    h += `<section class="acad-module" id="acadFreeRefs">
      <div class="acad-module-head">
        <span class="acad-mod-glyph">↗</span>
        <div><h4>100% Free SDE Reference Library</h4><small>Zero paywalls — curated official docs, interactive labs, free books &amp; open university courses.</small></div>
        <span class="acad-pill small gold">ALL FREE</span>
      </div>
      <div class="free-grid">
        ${FREE_RESOURCES.map(group => `<div class="free-card">
          <h5>${esc(group.cat)}</h5>
          ${group.items.map(it => `<a class="free-item" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">
            <div><b>${esc(it.title)}</b><small>${esc(it.src)} · ${esc(it.note)}</small></div><span>↗</span>
          </a>`).join('')}
        </div>`).join('')}
      </div>
    </section>`;

    // Interview Corner
    const iv = INTERVIEW[(s.day - 1) % INTERVIEW.length];
    h += `<section class="acad-module" id="acadInterview">
      <div class="acad-module-head">
        <span class="acad-mod-glyph">?</span>
        <div><h4>Interview Corner</h4><small>Today's question · ${LEVELS[iv.lv].name}</small></div>
      </div>
      <div class="mail-row"><b>${esc(iv.q)}</b>${interviewOpen ? `<ul>${iv.o.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<br><button class="btn small" id="acadIvBtn" type="button" style="margin-top:8px">Reveal model-answer outline</button>'}</div>
    </section>`;

    // Morning Standup Spaced-Repetition Flashcards + Daily Streak
    const unmastered = GLOSSARY.filter(g => !(s.flashcardsMastered || []).includes(g[0]));
    const deck = unmastered.length ? unmastered : GLOSSARY;
    const card = deck[flashIdx % deck.length];
    h += `<section class="acad-module" id="acadFlashcards">
      <div class="acad-module-head">
        <span class="acad-mod-glyph">★</span>
        <div><h4>Morning Standup Flashcards</h4><small>60-second spaced repetition — flip concepts, build your daily streak &amp; earn +5 XP/day.</small></div>
        <span class="acad-pill small gold">Streak: ${s.streakDays || 0}d · ${(s.flashcardsMastered || []).length}/${GLOSSARY.length}</span>
      </div>
      <div class="flashcard-box">
        <div class="flashcard-term">${esc(card[0])}</div>
        ${flashRevealed ? `<p class="flashcard-def">${esc(card[1])}</p>` : '<p class="muted" style="margin:8px 0">Think through how you would explain this in an interview, then flip to check.</p>'}
        <div class="sandbox-bar">
          ${!flashRevealed
            ? '<button class="btn small" id="fcFlipBtn" type="button">Flip Card</button>'
            : '<button class="btn small" id="fcKnowBtn" type="button">Got It ✓</button><button class="btn small ghost" id="fcAgainBtn" type="button">Review Again ↻</button>'}
          <button class="btn small ghost" id="fcNextBtn" type="button">Skip →</button>
        </div>
      </div>
    </section>`;

    // 80-Term Searchable Glossary
    h += `<section class="acad-module" id="acadGlossary">
      <div class="acad-module-head">
        <span class="acad-mod-glyph">▤</span>
        <div><h4>Engineering Glossary</h4><small>${GLOSSARY.length} core concepts in plain language — DSA, SQL, Protocols, DevOps, AI &amp; Strategy.</small></div>
      </div>
      <input id="glossSearch" class="gloss-input" type="text" placeholder="Search 80 terms (Heap, LSM-Tree, MVCC, TLS 1.3, RAG, MCP, Strangler…)" value="${esc(glossQuery)}">
      <div id="glossList"></div>
    </section>`;

    const home = $('academyHome');
    home.innerHTML = h;
    home.querySelectorAll('[data-acad-open]').forEach(b => { b.onclick = () => { sClick(); startLesson(b.dataset.acadOpen); }; });
    home.querySelectorAll('[data-acad-mod]').forEach(b => { b.onclick = () => { sClick(); filterModule = b.dataset.acadMod; renderHome(); }; });
    home.querySelectorAll('[data-acad-lv]').forEach(b => { b.onclick = () => { sClick(); filterLv = b.dataset.acadLv; renderHome(); }; });
    home.querySelectorAll('[data-acad-jump]').forEach(b => {
      b.onclick = () => {
        sClick();
        const target = b.dataset.acadJump;
        if (target === 'acadSandbox' && filterModule !== 'all' && filterModule !== 'dsa') {
          filterModule = 'dsa';
          renderHome();
        }
        $(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    const search = $('acadSearch');
    search.addEventListener('input', () => {
      query = search.value;
      const pos = search.selectionStart;
      renderHome();
      const again = $('acadSearch');
      again.focus();
      try { again.setSelectionRange(pos, pos); } catch { /* ignore */ }
    });
    const ivb = $('acadIvBtn');
    if (ivb) ivb.onclick = () => { sClick(); interviewOpen = true; renderHome(); };
    const wbBtn = $('acadWbBtn');
    if (wbBtn) wbBtn.onclick = () => { sClick(); close(); if (ctx.openWhiteboardLab) ctx.openWhiteboardLab(); };
    const fcFlip = $('fcFlipBtn');
    if (fcFlip) fcFlip.onclick = () => { sClick(); flashRevealed = true; renderHome(); };
    const fcKnow = $('fcKnowBtn');
    if (fcKnow) {
      fcKnow.onclick = () => {
        sGood();
        const res = recordStandupFlashcard(s, card[0], true);
        flashIdx++; flashRevealed = false;
        ctx.save(); ctx.updateHUD();
        res.badges.forEach(b => ctx.notifyBadge(b));
        ctx.toast(res.xp ? `Standup streak ${res.streak}d! +${res.xp} XP` : `Mastered "${card[0]}"!`);
        if (res.promoted) ctx.onPromotion();
        renderHome();
      };
    }
    const fcAgain = $('fcAgainBtn');
    if (fcAgain) fcAgain.onclick = () => { sClick(); flashIdx++; flashRevealed = false; renderHome(); };
    const fcNext = $('fcNextBtn');
    if (fcNext) fcNext.onclick = () => { sClick(); flashIdx++; flashRevealed = false; renderHome(); };
    const gs = $('glossSearch');
    gs.addEventListener('input', () => { glossQuery = gs.value; renderGloss(); });
    renderSandboxSection();
    renderGloss();
  }

  /* ---- Animated Diagram Engine (7 Graphical Templates, viewBox 1000x540) ---- */
  function diagramPositions(lesson) {
    const n = lesson.nodes.length;
    const pos = {};
    if (lesson.template === 'pipeline' || lesson.template === 'sequence') {
      lesson.nodes.forEach((nd, i) => {
        pos[nd.id] = { x: n === 1 ? 500 : 115 + i * (770 / (n - 1)), y: lesson.template === 'sequence' ? 140 : 270 };
      });
    } else if (lesson.template === 'memory') {
      lesson.nodes.forEach((nd, i) => {
        pos[nd.id] = { x: n === 1 ? 500 : 120 + i * (760 / (n - 1)), y: 270 };
      });
    } else if (lesson.template === 'tree') {
      const coords = [
        [500, 95], [270, 235], [730, 235],
        [155, 395], [385, 395], [615, 395], [845, 395],
      ];
      lesson.nodes.forEach((nd, i) => {
        const c = coords[i] || [500, 440];
        pos[nd.id] = { x: c[0], y: c[1] };
      });
    } else if (lesson.template === 'loop') {
      lesson.nodes.forEach((nd, i) => {
        const a = -Math.PI / 2 + i * ((Math.PI * 2) / n);
        pos[nd.id] = { x: 500 + Math.cos(a) * 320, y: 270 + Math.sin(a) * 165 };
      });
    } else if (lesson.template === 'hub') {
      pos[lesson.nodes[0].id] = { x: 500, y: 270 };
      const rest = lesson.nodes.slice(1);
      rest.forEach((nd, i) => {
        const a = -Math.PI / 2 + i * ((Math.PI * 2) / Math.max(1, rest.length));
        pos[nd.id] = { x: 500 + Math.cos(a) * 345, y: 270 + Math.sin(a) * 175 };
      });
    } else { // stack
      lesson.nodes.forEach((nd, i) => {
        pos[nd.id] = { x: 500, y: 86 + i * (368 / Math.max(1, n - 1 || 1)) };
      });
    }
    return pos;
  }

  function diagramEdges(lesson) {
    const seen = {};
    const edges = [];
    const add = (a, b) => {
      if (!a || !b || a === b) return;
      const k = `${a}>${b}`;
      if (seen[k]) return;
      seen[k] = 1;
      edges.push([a, b]);
    };
    const ids = lesson.nodes.map(n => n.id);
    if (['pipeline', 'stack', 'sequence', 'memory'].includes(lesson.template)) {
      for (let i = 0; i < ids.length - 1; i++) add(ids[i], ids[i + 1]);
    } else if (lesson.template === 'loop') {
      for (let i = 0; i < ids.length; i++) add(ids[i], ids[(i + 1) % ids.length]);
    } else if (lesson.template === 'hub') {
      for (let i = 1; i < ids.length; i++) add(ids[0], ids[i]);
    } else if (lesson.template === 'tree') {
      for (let i = 1; i < ids.length; i++) add(ids[Math.floor((i - 1) / 2)], ids[i]);
    }
    lesson.steps.forEach(s => { if (s.e) add(s.e[0], s.e[1]); });
    return edges;
  }

  function wrapLabel(label) {
    const words = label.split(' ');
    const lines = [''];
    words.forEach(w => {
      const cur = lines[lines.length - 1];
      if (`${cur} ${w}`.trim().length > 16 && lines.length < 2) lines.push(w);
      else lines[lines.length - 1] = `${cur} ${w}`.trim();
    });
    return lines;
  }

  function edgePathData(lesson, p1, p2, idx) {
    if (lesson.template === 'sequence') {
      const y = 218 + (idx % 5) * 62;
      const dx = p2.x > p1.x ? 12 : -12;
      return `M ${p1.x + dx} ${y} L ${p2.x - dx} ${y}`;
    }
    if (lesson.template === 'memory' && Math.abs(p2.x - p1.x) > 220) {
      // Curved jump arc over contiguous memory cells!
      const mx = (p1.x + p2.x) / 2;
      const my = Math.min(p1.y, p2.y) - 135;
      return `M ${p1.x} ${p1.y - 52} Q ${mx} ${my} ${p2.x} ${p2.y - 52}`;
    }
    const dx = p2.x - p1.x; const dy = p2.y - p1.y; const d = Math.hypot(dx, dy) || 1;
    const shrink = lesson.template === 'stack' ? 42 : 76;
    const sx = p1.x + (dx / d) * shrink; const sy = p1.y + (dy / d) * shrink;
    const ex = p2.x - (dx / d) * shrink; const ey = p2.y - (dy / d) * shrink;
    if (lesson.template === 'loop') {
      const mx = (sx + ex) / 2 + (500 - (sx + ex) / 2) * 0.14;
      const my = (sy + ey) / 2 + (270 - (sy + ey) / 2) * 0.14;
      return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    }
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }

  function renderDiagram(lesson) {
    const pos = diagramPositions(lesson);
    const edges = diagramEdges(lesson);
    const wide = lesson.template === 'stack';
    let h = `<svg id="acadSvg" viewBox="0 0 1000 540" role="img" aria-label="Animated diagram for ${esc(lesson.t)}">`;
    h += `<defs>
      <marker id="acadArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="acad-arrowhead"/></marker>
      <marker id="acadArrowOn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="acad-arrowhead-active"/></marker>
    </defs>`;
    // Subtle blueprint grid lines
    for (let x = 80; x < 1000; x += 80) h += `<line class="acad-grid-bg" x1="${x}" y1="0" x2="${x}" y2="540"/>`;
    for (let y = 80; y < 540; y += 80) h += `<line class="acad-grid-bg" x1="0" y1="${y}" x2="1000" y2="${y}"/>`;

    if (lesson.template === 'sequence') {
      lesson.nodes.forEach(nd => {
        const p = pos[nd.id];
        h += `<line class="acad-lifeline" x1="${p.x}" y1="${p.y + 48}" x2="${p.x}" y2="500"/>`;
      });
    }

    edges.forEach(([a, b], idx) => {
      const d = edgePathData(lesson, pos[a], pos[b], idx);
      h += `<path class="acad-edge" data-edge="${a}>${b}" d="${d}" marker-end="url(#acadArrow)"/>`;
    });

    lesson.nodes.forEach((nd, ndIdx) => {
      const p = pos[nd.id];
      const w = wide ? 360 : lesson.template === 'memory' ? 156 : 168;
      const hh = wide ? 78 : 96;
      const lines = wrapLabel(nd.label);
      const gy = wide ? -15 : -21;
      const bw = Math.max(30, Math.min(w - 24, String(nd.glyph).length * 9 + 18));
      h += `<g class="acad-node c${ndIdx % 6}" data-node="${nd.id}" tabindex="0" transform="translate(${p.x},${p.y})">
        <rect class="acad-node-shadow" x="${-w / 2 + 4}" y="${-hh / 2 + 4}" width="${w}" height="${hh}" rx="14"/>
        <rect class="acad-node-box" x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="14"/>
        <rect class="acad-node-badge" x="${-bw / 2}" y="${gy - 12}" width="${bw}" height="24" rx="12"/>
        <text class="acad-node-glyph" y="${gy + 5}">${esc(nd.glyph)}</text>
        ${lines.map((ln, li) => `<text class="acad-node-label" y="${(wide ? 18 : 16) + li * 18}">${esc(ln)}</text>`).join('')}
      </g>`;
    });

    h += `<circle id="acadPacketGlow" r="17" cx="-50" cy="-50" class="hidden"/>
          <circle id="acadPacket" r="8" cx="-50" cy="-50" class="hidden"/>
          <g id="acadPacketTag" class="hidden" transform="translate(-100,-100)">
            <rect x="-44" y="-34" width="88" height="20" rx="6"/>
            <text y="-20"></text>
          </g>
        </svg>`;
    $('acadStage').innerHTML = h;

    $('acadStage').querySelectorAll('.acad-node').forEach(g => {
      const showRole = () => {
        const nd = lesson.nodes.find(n => n.id === g.dataset.node);
        const tip = $('acadNodeTip');
        if (!nd || !tip) return;
        tip.textContent = `${nd.label}: ${nd.role}`;
        tip.classList.remove('hidden');
      };
      g.addEventListener('click', showRole);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showRole(); } });
    });
  }

  function animatePacket(edgeKey, tagText) {
    if (player.raf) { cancelAnimationFrame(player.raf); player.raf = null; }
    const pkt = $('acadPacket');
    const glow = $('acadPacketGlow');
    const tag = $('acadPacketTag');
    if (!pkt || !glow) return;
    if (!edgeKey) {
      pkt.classList.add('hidden');
      glow.classList.add('hidden');
      tag?.classList.add('hidden');
      return;
    }
    const pathEl = $('acadStage').querySelector(`[data-edge="${edgeKey}"]`);
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') {
      pkt.classList.add('hidden');
      glow.classList.add('hidden');
      tag?.classList.add('hidden');
      return;
    }
    const len = pathEl.getTotalLength();
    pkt.classList.remove('hidden');
    glow.classList.remove('hidden');
    if (tag && tagText) {
      tag.querySelector('text').textContent = tagText;
      tag.classList.remove('hidden');
    } else {
      tag?.classList.add('hidden');
    }

    const start = performance.now();
    const speed = ctx.state().academySpeed || 1;
    const dur = Math.round(1400 / speed);
    const tick = now => {
      const raw = ((now - start) % dur) / dur;
      const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const pt = pathEl.getPointAtLength(t * len);
      pkt.setAttribute('cx', pt.x.toFixed(1));
      pkt.setAttribute('cy', pt.y.toFixed(1));
      glow.setAttribute('cx', pt.x.toFixed(1));
      glow.setAttribute('cy', pt.y.toFixed(1));
      if (tag && tagText) tag.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
      player.raf = requestAnimationFrame(tick);
    };
    player.raf = requestAnimationFrame(tick);
  }

  function startLesson(id) {
    const lesson = lessonById(id);
    if (!lesson) return;
    stopPlayback();
    stopNarration();
    player.lesson = lesson;
    player.sandbox = createTopicSandbox(lesson);
    player.step = 0;
    player.phase = 'steps';
    const s = ctx.state();
    s.academyLast = lesson.id;
    ctx.save();

    $('academyHome').classList.add('hidden');
    $('academyPlayer').classList.remove('hidden');
    $('acadQuiz').classList.add('hidden');
    $('acadNodeTip').classList.add('hidden');

    const mod = moduleById(lesson.module);
    $('acadTitlePill').textContent = lesson.t;
    $('acadMetaPill').textContent = `${mod ? mod.t : lesson.module} · ${LEVELS[lesson.lv].name} · ${lesson.template}`;
    $('acadSpeedBtn').textContent = `${s.academySpeed || 1}× speed`;
    $('acadNarrateBtn').textContent = `Narration: ${s.academyNarrate ? 'On' : 'Off'}`;

    const codeHtml = lesson.code ? `<pre>${esc(lesson.code)}</pre>` : '';
    const refsHtml = lesson.refs?.length
      ? `<div class="acad-ref-row">${lesson.refs.map(r => `<a class="acad-ref-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)} (Free) ↗</a>`).join('')}</div>`
      : '';
    $('acadNotes').innerHTML = `<summary>Reading notes, code snippet &amp; free references</summary><p>${esc(lesson.b)}</p>${codeHtml}${refsHtml}`;

    renderDiagram(lesson);
    renderTopicSandbox();
    renderStep();
    play();
  }

  function renderStep() {
    const lesson = player.lesson;
    if (!lesson) return;
    const step = lesson.steps[player.step];
    const total = lesson.steps.length;
    $('acadStepPill').textContent = `Step ${player.step + 1} of ${total}`;
    $('acadProgressFill').style.width = `${Math.round(((player.step + 1) / total) * 100)}%`;
    $('acadCaption').textContent = step.n;

    $('acadStage').querySelectorAll('.acad-node').forEach(g => {
      g.classList.toggle('active', step.a.includes(g.dataset.node));
    });
    const edgeKey = step.e ? `${step.e[0]}>${step.e[1]}` : null;
    $('acadStage').querySelectorAll('.acad-edge').forEach(p => {
      const on = p.dataset.edge === edgeKey;
      p.classList.toggle('active', on);
      p.setAttribute('marker-end', on ? 'url(#acadArrowOn)' : 'url(#acadArrow)');
    });
    animatePacket(edgeKey, step.tag);

    $('acadDots').innerHTML = lesson.steps.map((_, i) =>
      `<button class="acad-dot${i === player.step ? ' on' : i < player.step ? ' done' : ''}" data-step="${i}" type="button" aria-label="Step ${i + 1}"></button>`).join('');
    $('acadDots').querySelectorAll('.acad-dot').forEach(b => {
      b.onclick = () => { sClick(); stopPlayback(); player.step = +b.dataset.step; renderStep(); };
    });

    $('acadPrevBtn').disabled = player.step === 0;
    $('acadNextBtn').textContent = player.step === total - 1 ? 'Take Quiz →' : 'Next →';
    speak(step.n);
  }

  function scheduleNext() {
    if (!player.playing || !player.lesson) return;
    const step = player.lesson.steps[player.step];
    const speed = ctx.state().academySpeed || 1;
    const ms = Math.max(2400, Math.min(5400, 1700 + step.n.length * 36)) / speed;
    player.timer = setTimeout(() => {
      if (!player.playing || !player.lesson) return;
      if (player.step < player.lesson.steps.length - 1) {
        player.step++;
        renderStep();
        scheduleNext();
      } else {
        stopPlayback();
        finishSteps();
      }
    }, ms);
  }

  function play() {
    if (!player.lesson) return;
    if (player.phase === 'quiz') {
      player.phase = 'steps';
      player.step = 0;
      $('acadQuiz').classList.add('hidden');
      renderStep();
    }
    player.playing = true;
    $('acadPlayBtn').textContent = '❚❚ Pause';
    scheduleNext();
  }

  function finishSteps() {
    const lesson = player.lesson;
    if (!lesson) return;
    player.phase = 'quiz';
    const res = completeAcademyLesson(ctx.state(), lesson.id);
    ctx.save();
    if (res.fresh) {
      sGood();
      ctx.toast(`Visual lesson complete: ${lesson.t} (+5 XP)`);
      ctx.log(`Completed visual lesson "${lesson.t}" (+5 XP)`);
      res.badges.forEach(b => ctx.onBadge(b));
      ctx.updateHUD();
      if (res.promoted) ctx.onPromotion();
    }
    renderQuiz(lesson);
  }

  function renderQuiz(lesson) {
    const s = ctx.state();
    const passed = s.academyQuiz.includes(lesson.id);
    const idx = LESSONS.findIndex(l => l.id === lesson.id);
    const nextLesson = LESSONS[idx + 1] || null;
    const qBox = $('acadQuiz');
    qBox.classList.remove('hidden');
    qBox.innerHTML = `<div class="acad-quiz-card">
      <h4>Check your understanding: ${esc(lesson.q)}</h4>
      <div id="acadQuizOpts">
        ${passed
          ? `<div class="feedback-box"><b>Quiz already passed (+5 XP earned).</b> ${esc(lesson.x)}</div>`
          : lesson.o.map((opt, i) => `<button class="btn choice" data-aq="${i}" type="button">${esc(opt)}</button>`).join('')}
      </div>
      <div id="acadQuizFb"></div>
      <div class="acad-complete">
        ${nextLesson ? `<button class="acad-pill primary" id="acadNextLessonBtn" type="button">Next lesson: ${esc(nextLesson.t)} →</button>` : ''}
        <button class="acad-pill" id="acadBackHomeBtn" type="button">⌂ Back to Visual Guide</button>
      </div>
    </div>`;

    qBox.querySelectorAll('[data-aq]').forEach(b => {
      b.onclick = () => {
        const pick = +b.dataset.aq;
        const fb = $('acadQuizFb');
        if (pick === lesson.a) {
          const r = passAcademyQuiz(ctx.state(), lesson.id);
          ctx.save();
          sGood();
          qBox.querySelectorAll('[data-aq]').forEach(x => { x.disabled = true; });
          fb.innerHTML = `<div class="feedback-box"><b>Correct!${r.fresh ? ' +5 XP.' : ''}</b> ${esc(lesson.x)}</div>`;
          r.badges.forEach(badge => ctx.onBadge(badge));
          ctx.updateHUD();
          if (r.promoted) ctx.onPromotion();
        } else {
          sBad();
          fb.innerHTML = `<div class="feedback-box bad"><b>Not quite.</b> ${esc(lesson.x)} Try again — no penalty.</div>`;
        }
      };
    });
    const nl = $('acadNextLessonBtn');
    if (nl) nl.onclick = () => { sClick(); startLesson(nextLesson.id); };
    const bh = $('acadBackHomeBtn');
    if (bh) bh.onclick = () => { sClick(); showHome(); };
  }

  // Wire static Academy controls once
  $('acadHomeBtn').onclick = () => { sClick(); showHome(); };
  $('acadCloseBtn').onclick = () => { sClick(); close(); };
  $('acadPrevBtn').onclick = () => {
    if (!player.lesson || player.step === 0) return;
    sClick(); stopPlayback(); player.step--; renderStep();
  };
  $('acadNextBtn').onclick = () => {
    if (!player.lesson) return;
    sClick(); stopPlayback();
    if (player.step < player.lesson.steps.length - 1) { player.step++; renderStep(); }
    else finishSteps();
  };
  $('acadPlayBtn').onclick = () => {
    sClick();
    if (player.playing) stopPlayback();
    else play();
  };
  $('acadRestartBtn').onclick = () => {
    if (!player.lesson) return;
    sClick(); stopPlayback(); player.phase = 'steps'; player.step = 0;
    $('acadQuiz').classList.add('hidden');
    renderStep(); play();
  };
  $('acadSpeedBtn').onclick = () => {
    sClick();
    const s = ctx.state();
    s.academySpeed = s.academySpeed === 1 ? 1.5 : 1;
    ctx.save();
    $('acadSpeedBtn').textContent = `${s.academySpeed}× speed`;
    if (player.lesson) renderStep();
  };
  $('acadNarrateBtn').onclick = () => {
    sClick();
    const s = ctx.state();
    s.academyNarrate = !s.academyNarrate;
    ctx.save();
    $('acadNarrateBtn').textContent = `Narration: ${s.academyNarrate ? 'On' : 'Off'}`;
    if (!s.academyNarrate) stopNarration();
    else if (player.lesson) speak(player.lesson.steps[player.step].n);
  };

  function handleKey(e) {
    if ($('academy').classList.contains('hidden')) return false;
    const k = e.key.toLowerCase();
    if (k === 'escape') { close(); return true; }
    if (!player.lesson) return false;
    if (k === 'arrowright') { $('acadNextBtn').click(); e.preventDefault(); return true; }
    if (k === 'arrowleft') { $('acadPrevBtn').click(); e.preventDefault(); return true; }
    if (k === ' ') { $('acadPlayBtn').click(); e.preventDefault(); return true; }
    return false;
  }

  return { open, openModule, close, showHome, startLesson, handleKey, isOpen: () => !$('academy').classList.contains('hidden') };
}
