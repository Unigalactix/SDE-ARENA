import {
  ENG_ARCHITECTURE,
  GLOSSARY,
  INTERVIEW,
  LESSONS,
  LEVELS,
  QUIZZES,
  SOP,
  STUDY_SHEETS,
} from './content.js';

const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function academyMarkup(game, state, icon, button) {
  const {
    tab = 'architecture',
    archLayer = 'quality',
    openLessonId = '',
    glossaryQuery = '',
    glossaryCategory = 'All',
    quizFeedback = {},
    lessonFeedback = {},
  } = state;

  const activeLayer = ENG_ARCHITECTURE.find(l => l.id === archLayer) || ENG_ARCHITECTURE[0];
  const masteredLessons = game.academy?.lessons || [];
  const masteredQuizzes = game.academy?.quizzes || [];
  const categories = ['All', ...new Set(GLOSSARY.map(item => item.category))];
  const filteredGlossary = GLOSSARY.filter(item => {
    const catOk = glossaryCategory === 'All' || item.category === glossaryCategory;
    const q = glossaryQuery.trim().toLowerCase();
    const textOk = !q || item.term.toLowerCase().includes(q) || item.short.toLowerCase().includes(q) || item.detail.toLowerCase().includes(q);
    return catOk && textOk;
  });

  return `<div class="academy-shell">
    <div class="academy-header">
      <div class="academy-tabs" role="tablist" aria-label="SDE Academy sections">
        <button role="tab" aria-selected="${tab === 'architecture'}" class="academy-tab ${tab === 'architecture' ? 'active' : ''}" data-academy-tab="architecture">${icon('server')} Engineering Stack <span class="tab-pill">${ENG_ARCHITECTURE.length}</span></button>
        <button role="tab" aria-selected="${tab === 'sop'}" class="academy-tab ${tab === 'sop' ? 'active' : ''}" data-academy-tab="sop">${icon('shield')} SOP &amp; Interview Prep <span class="tab-pill">${INTERVIEW.length}</span></button>
        <button role="tab" aria-selected="${tab === 'lessons'}" class="academy-tab ${tab === 'lessons' ? 'active' : ''}" data-academy-tab="lessons">${icon('book')} Interactive Lessons <span class="tab-pill">${masteredLessons.length}/${LESSONS.length}</span></button>
        <button role="tab" aria-selected="${tab === 'quiz'}" class="academy-tab ${tab === 'quiz' ? 'active' : ''}" data-academy-tab="quiz">${icon('flag')} Certification Quiz <span class="tab-pill">${masteredQuizzes.length}/${QUIZZES.length}</span></button>
        <button role="tab" aria-selected="${tab === 'glossary'}" class="academy-tab ${tab === 'glossary' ? 'active' : ''}" data-academy-tab="glossary">${icon('terminal')} SDE Glossary <span class="tab-pill">${GLOSSARY.length}</span></button>
      </div>
      <div class="academy-actions">
        ${button('Learning journal ' + icon('arrow'), 'journal', 'btn secondary')}
        ${button('Reset career', 'reset', 'text-btn danger')}
      </div>
    </div>

    ${tab === 'architecture' ? `<div class="academy-body arch-grid">
      <section class="panel arch-stack-panel">
        <span class="eyebrow">SDET TO PRINCIPAL · 6-LAYER ENGINEERING STACK</span>
        <h2>Click any layer to explore how modern software orgs scale.</h2>
        <p>Every promotion widens your blast radius — from deterministic tests (L1) and clean PRs (L2) to distributed reliability (L4), paved roads (L5), and five-year bets (L6).</p>
        <div class="arch-stack" role="list">
          ${[...ENG_ARCHITECTURE].reverse().map(layer => `<button class="arch-layer-btn ${layer.id === activeLayer.id ? 'active' : ''}" data-arch-layer="${layer.id}" style="--layer-color:${layer.color}">
            <span class="layer-pill">${escape(layer.layer)}</span>
            <div><strong>${escape(layer.title)}</strong><small>${escape(layer.summary)}</small></div>
            ${icon('arrow')}
          </button>`).join('')}
        </div>
      </section>

      <section class="panel arch-detail-panel">
        <div class="arch-detail-head" style="border-left: 4px solid ${activeLayer.color}">
          <span class="eyebrow">${escape(activeLayer.layer)} · ARCHITECTURE DEEP DIVE</span>
          <h2>${escape(activeLayer.title)}</h2>
          <p>${escape(activeLayer.summary)}</p>
        </div>

        <div class="thought-box">
          <span>EVERYDAY ANALOGY</span>
          <p>${escape(activeLayer.analogy)}</p>
        </div>

        <div class="arch-info-grid">
          <div class="arch-box">
            <span>KEY BUILDING BLOCKS</span>
            <ul>${activeLayer.components.map(c => `<li>${escape(c)}</li>`).join('')}</ul>
          </div>
          <div class="arch-box warn-box">
            <span>WHAT BREAKS AT THIS LAYER</span>
            <p>${escape(activeLayer.breaks)}</p>
            <span class="sub-kicker">HOW STRONG ENGINEERS DETECT IT</span>
            <p>${escape(activeLayer.detect)}</p>
          </div>
        </div>

        <div class="button-row">
          <button class="btn primary" data-view="${activeLayer.practiceView}">${icon('play')} ${escape(activeLayer.practiceLabel)}</button>
          <button class="btn secondary" data-open-lesson="${activeLayer.lessonId}">${icon('book')} Open Matching Lesson (+5 XP)</button>
          <button class="btn secondary" data-view="shadow">${icon('eye')} Watch in Shadow Mode</button>
        </div>
      </section>
    </div>` : ''}

    ${tab === 'sop' ? `<div class="academy-body study-shell">
      <section class="panel study-hero">
        <span class="eyebrow">SOP HANDBOOK, CHEAT SHEETS &amp; INTERVIEW CORNER</span>
        <h2>Engineering Standards &amp; Speak-Out-Loud Prep</h2>
        <p>Every ticket, code review, and Sev incident in SDE ARENA follows these 8 Standard Operating Procedures. Use the Interview Corner to practice framing answers from SDET to Principal.</p>
      </section>

      <div class="study-sheets-grid">
        ${STUDY_SHEETS.map(sheet => `<article class="panel study-sheet">
          <span class="lesson-cat">${escape(sheet.tag)}</span>
          <h3>${escape(sheet.title)}</h3>
          <ul>${sheet.points.map(p => `<li>${escape(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>')}</li>`).join('')}</ul>
        </article>`).join('')}
      </div>

      <section class="panel interview-qa-panel">
        <div class="qa-head">
          <div><span class="eyebrow">INTERVIEW CORNER · ALL 6 LEVELS</span><h3>Practice Questions &amp; Model-Answer Outlines</h3></div>
          <small class="muted">Answer out loud before expanding the structured rubric.</small>
        </div>
        <div class="qa-list">
          ${INTERVIEW.map((item, idx) => `<details class="qa-card" ${idx === (game.day - 1) % INTERVIEW.length ? 'open' : ''}>
            <summary><span>${escape(LEVELS[item.lv].name)}</span> <strong>${escape(item.q)}</strong></summary>
            <ul>${item.o.map(pt => `<li>${escape(pt)}</li>`).join('')}</ul>
          </details>`).join('')}
        </div>
      </section>

      <div class="sop-grid">
        ${Object.entries(SOP).map(([cat, rules]) => `<article class="panel sop-card">
          <span class="lesson-cat">${escape(cat)}</span>
          <ul>${rules.map(r => `<li>${escape(r)}</li>`).join('')}</ul>
        </article>`).join('')}
      </div>
    </div>` : ''}

    ${tab === 'lessons' ? `<div class="academy-body">
      <section class="panel beginner-primer">
        <span class="eyebrow">NEW TO SOFTWARE ENGINEERING? START HERE (60-SECOND PRIMER)</span>
        <h2>How do engineers climb from SDET to Principal?</h2>
        <div class="primer-grid">
          <div class="primer-card"><strong>1. Evidence Over Guessing</strong><p>Whether hunting a 3 AM flaky test or a 9-second database query, reproduce first and verify with logs or EXPLAIN before rewriting code.</p></div>
          <div class="primer-card"><strong>2. Small, Reversible Delivery</strong><p>Clear acceptance criteria, small single-purpose PRs, and feature flags turn risky launches into calm, reversible changes.</p></div>
          <div class="primer-card"><strong>3. Mitigate First in Incidents</strong><p>When checkout is broken, flip the flag or roll back in seconds to protect users — then debug thoroughly with the pressure off.</p></div>
          <div class="primer-card"><strong>4. Multiply Through Systems</strong><p>Senior, Staff, and Principal engineers scale beyond their own keyboard via design docs, paved roads, mentoring, and honest trade-offs.</p></div>
        </div>
      </section>

      <div class="lessons-grid">
        <aside class="panel academy-sidebar">
          <span class="eyebrow">CURRICULUM PROGRESS</span>
          <h2>15 bite-size lessons.<br>Real craft.</h2>
          <p>Each lesson includes an engineering pattern, a real-world pitfall, and a comprehension check worth <strong>+5 XP</strong> once.</p>
          <div class="rank-list">
            ${LEVELS.map((lv, idx) => `<div class="rank-row ${game.xp >= lv.xp ? 'earned' : ''}"><span>${game.xp >= lv.xp ? icon('check') : '0' + (idx + 1)}</span><div><strong>${escape(lv.name)}</strong><small>${lv.xp} XP · ${escape(lv.office)}</small></div></div>`).join('')}
          </div>
          <div class="callout">${icon('bulb')} Complete 5 lessons to unlock the <strong>Bookworm</strong> badge and 5 checks/quizzes for <strong>Quiz Ace</strong>.</div>
        </aside>

        <section class="lessons-list">
          ${LESSONS.map((lesson, idx) => {
            const done = masteredLessons.includes(lesson.id);
            const fb = lessonFeedback[lesson.id];
            return `<details id="${lesson.id}" class="panel lesson-card" ${(openLessonId ? openLessonId === lesson.id : idx === 0) ? 'open' : ''}>
              <summary>
                <span class="lesson-num ${done ? 'done' : ''}">${done ? icon('check') : String(idx + 1).padStart(2, '0')}</span>
                <div><span class="lesson-cat">${escape(LEVELS[lesson.lv].name)} · ${escape(lesson.category)}</span><h3>${escape(lesson.t)}</h3></div>
                <span class="lesson-xp">${done ? 'MASTERED' : '+5 XP'}</span>
              </summary>
              <div class="lesson-content">
                <p>${escape(lesson.b)}</p>
                <div class="lesson-meta-grid">
                  <div class="lesson-box cmd-box"><span>ENGINEERING PATTERN</span><code>${escape(lesson.pattern)}</code></div>
                  <div class="lesson-box pitfall-box"><span>COMMON PITFALL</span><p>${escape(lesson.pitfall)}</p></div>
                </div>
                <div class="lesson-check">
                  <strong>Check your understanding:</strong>
                  <p>${escape(lesson.q)}</p>
                  <div class="check-options">
                    ${lesson.o.map((opt, optIdx) => `<button class="check-opt" data-lesson-check="${lesson.id}" data-choice="${optIdx}">${escape(opt)}</button>`).join('')}
                  </div>
                  ${fb ? `<div class="quiz-feedback ${fb.ok ? 'ok' : 'bad'}"><strong>${escape(fb.message)}</strong><p>${escape(fb.explanation || '')}</p></div>` : ''}
                </div>
              </div>
            </details>`;
          }).join('')}
        </section>
      </div>
    </div>` : ''}

    ${tab === 'quiz' ? `<div class="academy-body quiz-grid">
      <div class="quiz-banner panel">
        <div><span class="eyebrow">INTERACTIVE CERTIFICATION ARENA</span><h2>Test your engineering judgment.</h2><p>Answer realistic scenarios across Testing, Code Review, Production, Design, and Strategy to earn <strong>+10 XP</strong> per mastered topic.</p></div>
        <div class="quiz-score-pill"><strong>${masteredQuizzes.length} / ${QUIZZES.length}</strong><span>MASTERED</span></div>
      </div>
      <div class="quiz-cards">
        ${QUIZZES.map((quiz, idx) => {
          const done = masteredQuizzes.includes(quiz.id);
          const fb = quizFeedback[quiz.id];
          return `<article class="panel quiz-card ${done ? 'mastered' : ''}">
            <div class="quiz-head"><span class="lesson-cat">${escape(quiz.category)}</span><span class="lesson-xp">${done ? '✓ MASTERED' : `Q${idx + 1} · +10 XP`}</span></div>
            <h3>${escape(quiz.question)}</h3>
            <div class="check-options">
              ${quiz.options.map((opt, optIdx) => `<button class="check-opt" data-quiz-answer="${quiz.id}" data-choice="${optIdx}">${escape(opt)}</button>`).join('')}
            </div>
            ${fb ? `<div class="quiz-feedback ${fb.ok ? 'ok' : 'bad'}"><strong>${escape(fb.message)}</strong><p>${escape(fb.explanation || '')}</p></div>` : ''}
          </article>`;
        }).join('')}
      </div>
    </div>` : ''}

    ${tab === 'glossary' ? `<div class="academy-body glossary-shell">
      <div class="glossary-controls panel">
        <label class="sr-only" for="glossary-search">Search glossary terms</label>
        <input id="glossary-search" type="search" placeholder="Search 40 engineering terms (e.g., Flaky test, Strangler fig, RFC, Backoff, Bus factor)..." value="${escape(glossaryQuery)}">
        <div class="glossary-filters">
          ${categories.map(cat => `<button class="filter-pill ${glossaryCategory === cat ? 'active' : ''}" data-glossary-cat="${escape(cat)}">${escape(cat)}</button>`).join('')}
        </div>
      </div>
      <div class="glossary-grid">
        ${filteredGlossary.length ? filteredGlossary.map(item => `<article class="panel glossary-card">
          <div class="glossary-head"><h3>${escape(item.term)}</h3><span class="lesson-cat">${escape(item.category)}</span></div>
          <strong>${escape(item.short)}</strong>
          <p>${escape(item.detail)}</p>
        </article>`).join('') : '<div class="panel empty-state"><h3>No matching terms found.</h3><p>Try searching for Flaky test, RFC, Index, Backoff, or switch to All categories.</p></div>'}
      </div>
    </div>` : ''}
  </div>`;
}
