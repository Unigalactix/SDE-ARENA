import { ATLAS_CONCEPTS, ATLAS_DOMAINS, FREE_RESOURCE_TRACKS } from './atlas.js';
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
import { conceptVisualSvg, dsaSandboxSvg } from './visuals.js';

const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function academyMarkup(game, state, icon, button) {
  const {
    tab = 'atlas',
    atlasDomain = 'all',
    atlasId = 'dsa-array',
    atlasQuery = '',
    resourcesQuery = '',
    dsaSandbox,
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
  const studiedAtlas = game.academy?.atlasStudied || [];

  const aq = atlasQuery.trim().toLowerCase();
  const filteredAtlas = ATLAS_CONCEPTS.filter(c => {
    const domOk = atlasDomain === 'all' || c.domain === atlasDomain;
    const textOk = !aq
      || c.title.toLowerCase().includes(aq)
      || c.summary.toLowerCase().includes(aq)
      || c.domain.toLowerCase().includes(aq)
      || c.interview.toLowerCase().includes(aq);
    return domOk && textOk;
  });
  const activeConcept = filteredAtlas.find(c => c.id === atlasId) || filteredAtlas[0] || ATLAS_CONCEPTS[0];
  const activeDomainMeta = ATLAS_DOMAINS.find(d => d.id === activeConcept.domain) || ATLAS_DOMAINS[0];
  const activeConceptIdx = filteredAtlas.findIndex(c => c.id === activeConcept.id);
  const conceptStudied = studiedAtlas.includes(activeConcept.id);

  const categories = ['All', ...new Set(GLOSSARY.map(item => item.category))];
  const filteredGlossary = GLOSSARY.filter(item => {
    const catOk = glossaryCategory === 'All' || item.category === glossaryCategory;
    const q = glossaryQuery.trim().toLowerCase();
    const textOk = !q || item.term.toLowerCase().includes(q) || item.short.toLowerCase().includes(q) || item.detail.toLowerCase().includes(q);
    return catOk && textOk;
  });

  const rq = resourcesQuery.trim().toLowerCase();
  const totalFreeResources = FREE_RESOURCE_TRACKS.reduce((sum, t) => sum + t.items.length, 0);
  const filteredResources = FREE_RESOURCE_TRACKS.map(track => ({
    ...track,
    items: track.items.filter(it => !rq || it.title.toLowerCase().includes(rq) || it.note.toLowerCase().includes(rq) || track.category.toLowerCase().includes(rq)),
  })).filter(t => t.items.length > 0);

  return `<div class="academy-shell">
    <div class="academy-header">
      <div class="academy-tabs" role="tablist" aria-label="SDE Academy sections">
        <button role="tab" aria-selected="${tab === 'atlas'}" class="academy-tab ${tab === 'atlas' ? 'active' : ''}" data-academy-tab="atlas">${icon('grid')} Concept Atlas <span class="tab-pill">${studiedAtlas.length}/${ATLAS_CONCEPTS.length}</span></button>
        <button role="tab" aria-selected="${tab === 'sandbox'}" class="academy-tab ${tab === 'sandbox' ? 'active' : ''}" data-academy-tab="sandbox">${icon('bolt')} DSA Sandbox <span class="tab-pill">LIVE</span></button>
        <button role="tab" aria-selected="${tab === 'architecture'}" class="academy-tab ${tab === 'architecture' ? 'active' : ''}" data-academy-tab="architecture">${icon('server')} 6-Layer Stack <span class="tab-pill">${ENG_ARCHITECTURE.length}</span></button>
        <button role="tab" aria-selected="${tab === 'sop'}" class="academy-tab ${tab === 'sop' ? 'active' : ''}" data-academy-tab="sop">${icon('shield')} SOP &amp; Interview <span class="tab-pill">${INTERVIEW.length}</span></button>
        <button role="tab" aria-selected="${tab === 'lessons'}" class="academy-tab ${tab === 'lessons' ? 'active' : ''}" data-academy-tab="lessons">${icon('book')} Lessons <span class="tab-pill">${masteredLessons.length}/${LESSONS.length}</span></button>
        <button role="tab" aria-selected="${tab === 'quiz'}" class="academy-tab ${tab === 'quiz' ? 'active' : ''}" data-academy-tab="quiz">${icon('flag')} Cert Quiz <span class="tab-pill">${masteredQuizzes.length}/${QUIZZES.length}</span></button>
        <button role="tab" aria-selected="${tab === 'glossary'}" class="academy-tab ${tab === 'glossary' ? 'active' : ''}" data-academy-tab="glossary">${icon('terminal')} Glossary <span class="tab-pill">${GLOSSARY.length}</span></button>
        <button role="tab" aria-selected="${tab === 'resources'}" class="academy-tab ${tab === 'resources' ? 'active' : ''}" data-academy-tab="resources">${icon('play')} Free Resources <span class="tab-pill">${totalFreeResources}</span></button>
      </div>
      <div class="academy-actions">
        ${button('Learning journal ' + icon('arrow'), 'journal', 'btn secondary')}
        ${button('Reset career', 'reset', 'text-btn danger')}
      </div>
    </div>

    ${tab === 'atlas' ? `<div class="academy-body atlas-shell">
      <section class="panel atlas-toolbar">
        <div class="atlas-toolbar-top">
          <div>
            <span class="eyebrow">ALL-IN-ONE VISUAL SDE CONCEPT ATLAS · 100% FREE</span>
            <h2>Graphical Explanations for Every Modern Software Engineering Domain</h2>
          </div>
          <label class="sr-only" for="atlas-search">Search software engineering concepts</label>
          <input id="atlas-search" type="search" placeholder="Search ${ATLAS_CONCEPTS.length} visual guides (Heap, Kafka, Star Schema, SQL Joins, TLS 1.3, K8s, RAG, MCP, OWASP...)" value="${escape(atlasQuery)}">
        </div>
        <div class="glossary-filters">
          <button class="filter-pill ${atlasDomain === 'all' ? 'active' : ''}" data-atlas-domain="all">All Domains (${ATLAS_CONCEPTS.length})</button>
          ${ATLAS_DOMAINS.map(d => {
            const cnt = ATLAS_CONCEPTS.filter(c => c.domain === d.id).length;
            return `<button class="filter-pill ${atlasDomain === d.id ? 'active' : ''}" data-atlas-domain="${d.id}">${escape(d.short)} (${cnt})</button>`;
          }).join('')}
        </div>
      </section>

      <div class="atlas-grid">
        <aside class="panel atlas-list-panel" aria-label="Concept list">
          <div class="atlas-list-head">
            <span>${filteredAtlas.length} VISUAL GUIDE${filteredAtlas.length === 1 ? '' : 'S'}</span>
            <span>${studiedAtlas.length}/${ATLAS_CONCEPTS.length} STUDIED</span>
          </div>
          <div class="atlas-list">
            ${filteredAtlas.length ? filteredAtlas.map(c => {
              const dm = ATLAS_DOMAINS.find(d => d.id === c.domain) || ATLAS_DOMAINS[0];
              const done = studiedAtlas.includes(c.id);
              return `<button class="atlas-item ${c.id === activeConcept.id ? 'active' : ''}" data-atlas-id="${c.id}" style="--layer-color:${dm.color}">
                <div class="atlas-item-top">
                  <span class="atlas-domain-tag" style="color:${dm.color}">${escape(dm.short)}</span>
                  <span class="atlas-lvl">${done ? '✓ Studied' : escape(c.level)}</span>
                </div>
                <strong>${escape(c.title)}</strong>
              </button>`;
            }).join('') : '<div class="empty-state"><h3>No matching concepts.</h3><p>Clear your search or select All Domains.</p></div>'}
          </div>
        </aside>

        <section class="panel atlas-detail-panel">
          <div class="atlas-detail-head" style="border-left: 4px solid ${activeDomainMeta.color}">
            <div class="tag-row">
              <span class="eyebrow">${escape(activeDomainMeta.label)} · ${escape(activeConcept.level)}</span>
              <span class="lesson-xp">${conceptStudied ? '✓ STUDIED' : '+5 XP'}</span>
            </div>
            <h2>${escape(activeConcept.title)}</h2>
            <p>${escape(activeConcept.summary)}</p>
          </div>

          <div class="visual-stage">
            ${conceptVisualSvg(activeConcept.id)}
          </div>

          <div class="thought-box">
            <span>PLAIN-ENGLISH ANALOGY</span>
            <p>${escape(activeConcept.analogy)}</p>
          </div>

          <div class="atlas-facts-grid">
            ${activeConcept.facts.map(([k, v]) => `<div class="atlas-fact"><span>${escape(k)}</span><strong>${escape(v)}</strong></div>`).join('')}
          </div>

          <div class="atlas-code-box">
            <span>PRODUCTION PATTERN / CODE / QUERY</span>
            <pre>${escape(activeConcept.snippet)}</pre>
          </div>

          <div class="mistake-box">
            <span>WHAT MODERN SDE INTERVIEWERS LISTEN FOR</span>
            <p>${escape(activeConcept.interview)}</p>
          </div>

          <div class="atlas-refs">
            <span>100% FREE CURATED REFERENCES (NO PAYWALLS)</span>
            <div class="atlas-ref-links">
              ${activeConcept.refs.map(r => `<a class="ref-chip" href="${escape(r.url)}" target="_blank" rel="noopener noreferrer">${escape(r.label)} ↗</a>`).join('')}
            </div>
          </div>

          <div class="atlas-footer-actions">
            <div class="button-row" style="margin-top:0">
              <button class="btn primary" data-atlas-study="${activeConcept.id}" ${conceptStudied ? 'disabled' : ''}>${icon('check')} ${conceptStudied ? 'Concept Mastered' : 'Mark Studied (+5 XP)'}</button>
              ${activeConcept.domain === 'dsa' ? '<button class="btn secondary" data-academy-tab="sandbox">' + icon('bolt') + ' Try Live DSA Sandbox</button>' : ''}
            </div>
            <div class="button-row" style="margin-top:0">
              <button class="btn secondary" data-atlas-step="prev" ${activeConceptIdx <= 0 ? 'disabled' : ''}>${icon('back')} Prev</button>
              <button class="btn secondary" data-atlas-step="next" ${activeConceptIdx < 0 || activeConceptIdx >= filteredAtlas.length - 1 ? 'disabled' : ''}>Next ${icon('arrow')}</button>
            </div>
          </div>
        </section>
      </div>
    </div>` : ''}

    ${tab === 'sandbox' && dsaSandbox ? `<div class="academy-body sandbox-shell">
      <section class="panel sandbox-hero">
        <div class="context-head">
          <div>
            <span class="eyebrow">INTERACTIVE DATA STRUCTURE VISUALIZER · REAL-TIME SVG</span>
            <h2>Hands-On DSA Visual Sandbox</h2>
            <p>Manipulate live data structures and watch contiguous memory cells, LIFO/FIFO pointers, hash buckets, BST paths, and binary heap arrays update instantaneously.</p>
          </div>
          <button class="btn secondary" data-academy-tab="atlas" data-atlas-domain="dsa">${icon('book')} Browse All 8 DSA Guides</button>
        </div>
        <div class="glossary-filters" style="margin-top:12px">
          ${[
            ['array', 'Dynamic Array'],
            ['stack', 'Stack (LIFO)'],
            ['queue', 'Queue (FIFO)'],
            ['hashmap', 'Hash Map'],
            ['bst', 'Binary Search Tree'],
            ['heap', 'Min-Heap'],
          ].map(([k, lbl]) => `<button class="filter-pill ${dsaSandbox.kind === k ? 'active' : ''}" data-dsa-kind="${k}">${lbl}</button>`).join('')}
        </div>
      </section>

      <section class="panel sandbox-stage-panel">
        <div class="visual-stage">
          ${dsaSandboxSvg(dsaSandbox)}
        </div>
        <div class="sandbox-controls">
          <label class="sr-only" for="dsa-input">Value or key for operation</label>
          <input id="dsa-input" type="text" placeholder="${dsaSandbox.kind === 'hashmap' ? 'Key name (e.g. redis, api, auth)' : 'Number 1–99 (blank = random)'}">
          <button class="btn primary" data-dsa-op="push">${dsaSandbox.kind === 'stack' ? 'Push' : dsaSandbox.kind === 'queue' ? 'Enqueue' : dsaSandbox.kind === 'hashmap' ? 'Put Key' : 'Insert / Append'}</button>
          ${dsaSandbox.kind !== 'bst' ? `<button class="btn secondary" data-dsa-op="pop">${dsaSandbox.kind === 'stack' ? 'Pop Top' : dsaSandbox.kind === 'queue' ? 'Dequeue Front' : dsaSandbox.kind === 'heap' ? 'Extract Min' : dsaSandbox.kind === 'hashmap' ? 'Delete Key' : 'Pop End'}</button>` : ''}
          ${['array', 'hashmap', 'bst'].includes(dsaSandbox.kind) ? `<button class="btn secondary" data-dsa-op="search">${dsaSandbox.kind === 'hashmap' ? 'Get Key' : 'Search'}</button>` : ''}
          <button class="text-btn" data-dsa-op="reset">Reset</button>
        </div>
        <div class="callout" role="status">${icon('terminal')} <span><strong>Step Explanation:</strong> ${escape(dsaSandbox.log)}</span></div>
      </section>
    </div>` : ''}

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
        <div><span class="eyebrow">INTERACTIVE CERTIFICATION ARENA · ${QUIZZES.length} MARKET SCENARIOS</span><h2>Test your full-stack SDE judgment.</h2><p>Covers Testing, Code Review, Production, DSA, System Design, Data Modeling, SQL, Protocols, Kubernetes, AI/RAG, and Security (+10 XP per mastered topic).</p></div>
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
        <input id="glossary-search" type="search" placeholder="Search ${GLOSSARY.length} engineering terms (e.g., Flaky test, Binary Heap, LSM-Tree, MVCC, TLS 1.3, RAG, MCP, IDOR)..." value="${escape(glossaryQuery)}">
        <div class="glossary-filters">
          ${categories.map(cat => `<button class="filter-pill ${glossaryCategory === cat ? 'active' : ''}" data-glossary-cat="${escape(cat)}">${escape(cat)}</button>`).join('')}
        </div>
      </div>
      <div class="glossary-grid">
        ${filteredGlossary.length ? filteredGlossary.map(item => `<article class="panel glossary-card">
          <div class="glossary-head"><h3>${escape(item.term)}</h3><span class="lesson-cat">${escape(item.category)}</span></div>
          <strong>${escape(item.short)}</strong>
          <p>${escape(item.detail)}</p>
        </article>`).join('') : '<div class="panel empty-state"><h3>No matching terms found.</h3><p>Try searching for Heap, Kafka, MVCC, RAG, Strangler, or switch to All categories.</p></div>'}
      </div>
    </div>` : ''}

    ${tab === 'resources' ? `<div class="academy-body study-shell">
      <section class="panel study-hero">
        <div class="atlas-toolbar-top">
          <div>
            <span class="eyebrow">100% FREE SDE MARKET REFERENCE LIBRARY · ZERO PAYWALLS</span>
            <h2>Curated Free Books, Interactive Labs, Official Docs &amp; Courses</h2>
            <p>Every link below is completely free and widely trusted by top software engineers — covering DSA, System Design, SQL, Data Modeling, Protocols, DevOps/K8s, Security, and Modern AI/LLMs.</p>
          </div>
          <label class="sr-only" for="resources-search">Filter free SDE resources</label>
          <input id="resources-search" type="search" placeholder="Filter free resources (VisuAlgo, Postgres, K8s, OWASP, Hugging Face...)" value="${escape(resourcesQuery)}">
        </div>
      </section>

      <div class="resource-tracks-grid">
        ${filteredResources.length ? filteredResources.map(track => `<section class="panel resource-track-card">
          <div class="code-card-head">
            <h3>${escape(track.category)}</h3>
            <span class="lesson-xp">${escape(track.badge)}</span>
          </div>
          <div class="resource-links">
            ${track.items.map(it => `<a class="resource-row" href="${escape(it.url)}" target="_blank" rel="noopener noreferrer">
              <div>
                <strong>${escape(it.title)}</strong>
                <small>${escape(it.source)} · ${escape(it.note)}</small>
              </div>
              <span class="ext-arrow">↗</span>
            </a>`).join('')}
          </div>
        </section>`).join('') : '<div class="panel empty-state"><h3>No matching free resources.</h3><p>Try clearing the filter box.</p></div>'}
      </div>
    </div>` : ''}
  </div>`;
}
