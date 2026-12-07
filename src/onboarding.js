const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to SDE ARENA',
    badge: 'Step 1 of 5 · Orientation',
    body: 'Climb the software engineering ladder from SDET to Principal SDE. Walk the isometric office floor with WASD/Arrows or click desks, coworkers, and stations — or use keys 1–8.',
    goal: 'Click "Start workday" in the top HUD to open Day 1.',
    ctaLabel: 'Open Workday Briefing',
    ctaAction: 'briefing',
  },
  {
    id: 'board',
    title: 'Work the Sprint Board (Kanban)',
    badge: 'Step 2 of 5 · Delivery Flow',
    body: 'Tickets flow cleanly from Backlog -> In Progress -> In Review -> Done. Drag cards or use the action buttons, and read the Plain-English analogy whenever you want quick context.',
    goal: 'Open Sprint Board (2), pick an In Progress ticket, and make your engineering call.',
    ctaLabel: 'Open Sprint Board (2)',
    ctaView: 'board',
  },
  {
    id: 'ship',
    title: 'Review & Ship to Done',
    badge: 'Step 3 of 5 · Verification',
    body: 'Every decision unlocks a "What you learned" concept lesson and moves the ticket to In Review. Verify and ship it to Done to bank XP and build your Concepts Mastered streak.',
    goal: 'Click "Approve & Ship to Done" on your reviewed ticket.',
    ctaLabel: 'Back to Sprint Board',
    ctaView: 'board',
  },
  {
    id: 'code-cli',
    title: 'Practice Code Review & Dev CLI',
    badge: 'Step 4 of 5 · Engineering Craft',
    body: 'Open Code & CLI Lab (3) to run real simulated commands (`npm test`, `git bisect`, `explain query`, `kubectl get pods`) and spot production bugs in 6 PR review snippets.',
    goal: 'Run a CLI command or review one code snippet in Code & CLI Lab.',
    ctaLabel: 'Open Code & CLI (3)',
    ctaView: 'code',
  },
  {
    id: 'shadow',
    title: 'Watch Experts in Shadow Mode',
    badge: 'Step 5 of 5 · Mastery',
    body: 'Want to see how an SDET, Senior SDE, and Principal SDE think through real trade-offs? Explore Shadow Mode (7) and SDE Academy (6) — and graduate onboarding for +20 XP!',
    goal: 'Graduate onboarding now (+20 XP) or watch a mentor walkthrough.',
    ctaLabel: 'Open Shadow Mode (7)',
    ctaView: 'shadow',
  },
];

export const SHADOW_LEVELS = [
  {
    id: 'sdet',
    rank: 'Track 1 · SDET -> SDE I',
    mentor: 'Priya Nair',
    role: 'Staff QA & Test Architect · QA Lab',
    scenario: 'QA-101: The 3 AM Flake & Clean Bug Reproduction',
    focus: 'Deterministic Testing, Quarantine Discipline & Evidence-First Triage',
    steps: [
      {
        station: 'Sprint Board · Backlog -> In Progress',
        stage: 'In Progress',
        action: 'Claims QA-101 instead of letting the team delete the failing checkout test',
        cmd: 'npm test -- checkout.spec.ts --repeat=20',
        output: 'PASS 19/20 | FAIL 1/20: Timeout waiting for promo badge (fixed setTimeout 2000ms)',
        thought: 'Flakes are signals, never noise to delete. Running in a loop with seed logging exposes a fixed-sleep race condition.',
        mistake: 'Deleting a flaky test ships the release AND the underlying race bug straight to customers.',
        metrics: { xp: '+20 XP', rep: '+4 Rep', concept: 'Flaky test' },
      },
      {
        station: 'Code & CLI Lab · Dev Terminal',
        stage: 'In Progress',
        action: 'Checks git bisect and replaces hardcoded sleep with a condition-based wait',
        cmd: 'git bisect start && git status',
        output: 'Isolated timing assumption in checkout.spec.ts:42. Replaced setTimeout(2000) with waitForSelector.',
        thought: 'Condition-based waits finish in 40ms when fast and give honest timeouts when genuinely broken.',
        mistake: 'Bumping setTimeout(2000) to setTimeout(5000) just makes CI slower and still flaky under load.',
        metrics: { xp: '+15 XP', rep: '+4 Rep', concept: 'Test isolation' },
      },
      {
        station: 'Sprint Board · In Review -> Done',
        stage: 'Done',
        action: 'Quarantines with owner + deadline if deep fix takes longer, then ships verified PR',
        cmd: 'status',
        output: 'QA-101 shipped to Done! 20/20 green runs, zero shared staging collisions.',
        thought: 'Quarantine is a tourniquet, not a cure — always attach a ticket, owner, and deadline.',
        mistake: 'Blindly clicking "Re-run CI" until green trains the team to distrust the test suite.',
        metrics: { xp: '+23 XP', rep: '+4 Rep', concept: 'Test pyramid' },
      },
    ],
    check: {
      question: 'When a checkout test fails 1 in 20 runs right before a release, what is Priya’s disciplined move?',
      options: [
        'Quarantine it with a tracked ticket, logs, owner, and deadline while reproducing it locally in a loop',
        'Delete the test so the release ships cleanly',
        'Re-run CI until a lucky green build appears',
      ],
      answer: 0,
      explanation: 'Quarantining with evidence and an owner unblocks delivery without destroying the safety net.',
    },
  },
  {
    id: 'senior',
    rank: 'Track 2 · SDE II -> Senior SDE',
    mentor: 'Ana Morales',
    role: 'Senior SDE · Systems & Incident Lead',
    scenario: 'PLAT-301 Checkout Spike + SYS-403 Sev-1 Incident Command',
    focus: 'Feature Flag Mitigation, Query Plans & Calm Sev-1 Coordination',
    steps: [
      {
        station: 'Server Room · Live Sev-1 Alert',
        stage: 'In Progress',
        action: 'Checkout errors hit 30% ten minutes after release v482',
        cmd: 'feature-flag status && tail app.log',
        output: 'checkout_v2 ENABLED (100%, kill-switch READY) | ERROR 500 spike correlates with deploy v482',
        thought: 'Mitigate FIRST, root-cause SECOND. Flipping the feature flag off stops customer harm in under 5 seconds.',
        mistake: 'Debugging live in production while 30% of real customer orders fail every minute.',
        metrics: { xp: '+25 XP', rep: '+6 Rep', concept: 'Feature flag' },
      },
      {
        station: 'Whiteboard · Sev-1 Bridge Command',
        stage: 'In Progress',
        action: 'Assigns parallel hypothesis owners & a 15-minute executive comms cadence',
        cmd: 'sop Production',
        output: 'IC: Ana | Comms: Marco (15m updates) | Track A: DB EXPLAIN | Track B: Retry jitter',
        thought: 'The Incident Commander’s keyboard is the incident channel, not the code editor. Structure beats heroics.',
        mistake: 'Forty engineers debugging the same theory with zero stakeholder updates.',
        metrics: { xp: '+20 XP', rep: '+5 Rep', concept: 'Incident command' },
      },
      {
        station: 'Code & CLI Lab · Root Cause & Prevention',
        stage: 'Done',
        action: 'Runs EXPLAIN ANALYZE, adds targeted B-tree index, and ships backoff + jitter',
        cmd: 'explain query',
        output: 'Seq Scan (8912ms) -> Index Scan on orders(user_id) (4.2ms). Load test verified.',
        thought: 'Fix the access pattern and prove it with EXPLAIN before throwing bigger hardware at a bad query.',
        mistake: 'Doubling database instance size or wrapping an N+1 scan in a stale cache.',
        metrics: { xp: '+23 XP', rep: '+5 Rep', concept: 'Database index' },
      },
    ],
    check: {
      question: 'Ten minutes after a flagged deploy, checkout errors jump to 30%. What does Ana do FIRST?',
      options: [
        'Disable the feature flag to restore checkout immediately, then debug safely offline',
        'Read production logs line by line for 20 minutes while errors climb',
        'Wait to see if traffic normalizes on its own',
      ],
      answer: 0,
      explanation: 'Mitigate customer impact first; investigate root cause once production is healthy.',
    },
  },
  {
    id: 'principal',
    rank: 'Track 3 · Staff -> Principal SDE',
    mentor: 'David Chen',
    role: 'Principal SDE · Executive Architecture Office',
    scenario: 'STF-505 Paved Roads & EXC-601 The Five-Year Bet',
    focus: 'Org-Wide Platform Defaults, Criteria-First Reviews & Decision Papers',
    steps: [
      {
        station: 'Architecture Wing · Quarterly Reliability Audit',
        stage: 'In Progress',
        action: 'Spots 6 incidents across 4 teams caused by missing automated canary rollbacks',
        cmd: 'sop Strategy',
        output: 'Pattern detected: 4 independent pipelines lack automated rollback defaults.',
        thought: 'Fixing one incident is SDE work; fixing the paved-road default so the next six never happen is Staff/Principal leverage.',
        mistake: 'Sending an all-hands email reminding teams to "be more careful when deploying".',
        metrics: { xp: '+20 XP', rep: '+5 Rep', concept: 'Paved road' },
      },
      {
        station: 'Whiteboard · Org-Wide Design Review',
        stage: 'In Progress',
        action: 'Publishes scoring criteria BEFORE comparing competing division architectures',
        cmd: 'explain design review',
        output: 'Criteria locked: Migration Cost (35%), Security Posture (35%), User Impact (30%).',
        thought: 'Criteria first, designs second — so every team sees a fair scorecard instead of politics.',
        mistake: 'Maintaining two incompatible identity systems forever behind a brittle translation layer.',
        metrics: { xp: '+20 XP', rep: '+5 Rep', concept: 'Design review' },
      },
      {
        station: 'Executive Office · Five-Year Decision Paper',
        stage: 'Done',
        action: 'Delivers options, TCO, exit cost, clear recommendation & reversal triggers to CTO',
        cmd: 'explain decision paper',
        output: 'Decision paper approved: thin AI/cloud rails, paired ownership (bus factor >= 2), range-based dates.',
        thought: 'Principals make hard, multi-year trade-offs legible — pricing total cost of ownership and naming what would reverse the bet.',
        mistake: 'Choosing a 5-year platform based on a 1-year vendor discount or saying "no" without math and alternatives.',
        metrics: { xp: '+23 XP', rep: '+5 Rep', concept: 'Decision paper' },
      },
    ],
    check: {
      question: 'How does a Principal engineer prevent a cross-division architecture review from turning into a political turf war?',
      options: [
        'Publish objective scoring criteria in advance (migration cost, security, UX) and commit publicly to the winning score',
        'Pick whichever system looks cleaner without documenting trade-offs',
        'Build a permanent translation proxy so neither team has to change',
      ],
      answer: 0,
      explanation: 'Pre-published evaluation criteria make decisions transparent, fair, and durable.',
    },
  },
];

export function onboardingBannerMarkup(stepIndex, icon, button) {
  const step = ONBOARDING_STEPS[stepIndex] || ONBOARDING_STEPS[0];
  const isLast = stepIndex >= ONBOARDING_STEPS.length - 1;
  const pct = Math.round(((stepIndex + 1) / ONBOARDING_STEPS.length) * 100);
  return `<div class="onboarding-banner" role="region" aria-label="Interactive Onboarding Tutorial">
    <div class="ob-left">
      <span class="ob-badge">${icon('bulb')} ${escape(step.badge)}</span>
      <strong>${escape(step.title)}</strong>
      <p>${escape(step.body)} <span class="ob-goal">Goal: ${escape(step.goal)}</span></p>
      <div class="ob-bar"><span style="width:${pct}%"></span></div>
    </div>
    <div class="ob-actions">
      ${step.ctaAction ? button(step.ctaLabel, step.ctaAction, 'btn primary') : `<button class="btn primary" data-view="${step.ctaView}">${escape(step.ctaLabel)}</button>`}
      ${stepIndex > 0 ? button('Back', 'ob-prev', 'btn secondary') : ''}
      ${isLast ? button('Finish Tour (+20 XP)', 'ob-finish', 'btn primary') : button('Next step', 'ob-next', 'btn secondary')}
      ${button('Skip', 'ob-skip', 'text-btn')}
    </div>
  </div>`;
}

export function shadowModeMarkup(game, shadowState, icon, button) {
  const level = SHADOW_LEVELS.find(l => l.id === shadowState.levelId) || SHADOW_LEVELS[0];
  const stepIdx = Math.min(shadowState.stepIndex, level.steps.length - 1);
  const step = level.steps[stepIdx];
  const mastered = game.academy?.shadowed || [];
  const fb = shadowState.feedback[level.id];

  return `<div class="shadow-shell">
    <div class="shadow-tabs" role="tablist" aria-label="Shadow mode career tracks">
      ${SHADOW_LEVELS.map(lvl => `<button role="tab" aria-selected="${lvl.id === level.id}" class="shadow-tab ${lvl.id === level.id ? 'active' : ''}" data-shadow-level="${lvl.id}">
        <span class="shadow-rank">${escape(lvl.rank)}</span>
        <strong>${escape(lvl.mentor)}</strong>
        <small>${escape(lvl.focus)}</small>
        ${mastered.includes(lvl.id) ? '<span class="shadow-done">✓ MASTERED</span>' : '<span class="shadow-xp">+15 XP Check</span>'}
      </button>`).join('')}
    </div>

    <div class="shadow-grid">
      <section class="panel shadow-stage">
        <div class="shadow-stage-head">
          <div>
            <span class="eyebrow">${escape(level.role)} · LIVE SHADOW REPLAY</span>
            <h2>${escape(level.scenario)}</h2>
          </div>
          <div class="shadow-playback">
            ${button(icon('back') + ' Prev', 'shadow-prev', 'btn secondary', stepIdx === 0 ? 'disabled' : '')}
            ${button((shadowState.playing ? icon('pause') + ' Pause' : icon('play') + ' Auto-Play'), 'shadow-toggle-play', 'btn primary')}
            ${button('Next ' + icon('arrow'), 'shadow-next', 'btn secondary', stepIdx >= level.steps.length - 1 ? 'disabled' : '')}
          </div>
        </div>

        <div class="shadow-timeline">
          ${level.steps.map((s, idx) => `<button class="timeline-dot ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}" data-shadow-step="${idx}">
            <span>${idx + 1}</span><small>${escape(s.stage)}</small>
          </button>`).join('')}
        </div>

        <div class="shadow-action-card">
          <div class="shadow-meta">
            <span class="status-tag">${escape(step.station)}</span>
            <span class="concept-tag">Stage: ${escape(step.stage)}</span>
            <span class="mono muted">Step ${stepIdx + 1} of ${level.steps.length}</span>
          </div>
          <h3>${escape(step.action)}</h3>
          <div class="shadow-terminal">
            <p><b>${escape(level.mentor.split(' ')[0].toLowerCase())}@sde-arena</b>:~$ ${escape(step.cmd)}</p>
            <pre>${escape(step.output)}</pre>
          </div>
          <div class="shadow-metrics">
            <span>XP Impact: <strong>${escape(step.metrics.xp)}</strong></span>
            <span>Reputation: <strong>${escape(step.metrics.rep)}</strong></span>
            <span>Key Concept: <strong>${escape(step.metrics.concept)}</strong></span>
          </div>
        </div>
      </section>

      <aside class="shadow-mentor-col">
        <section class="panel mentor-card">
          <div class="mentor-head">
            <div class="mentor-avatar">${escape(level.mentor.split(' ').map(w => w[0]).join(''))}</div>
            <div><strong>${escape(level.mentor)}</strong><small>${escape(level.role)}</small></div>
          </div>
          <div class="thought-box">
            <span>MENTOR THOUGHT BUBBLE</span>
            <p>"${escape(step.thought)}"</p>
          </div>
          <div class="mistake-box">
            <span>COMMON MISTAKE TO AVOID</span>
            <p>${escape(step.mistake)}</p>
          </div>
        </section>

        <section class="panel shadow-check-card">
          <span class="eyebrow">SHADOW CHECK · ${mastered.includes(level.id) ? 'MASTERED' : '+15 XP'}</span>
          <h3>${escape(level.check.question)}</h3>
          <div class="check-options">
            ${level.check.options.map((opt, idx) => `<button class="check-opt" data-shadow-check="${level.id}" data-choice="${idx}">${escape(opt)}</button>`).join('')}
          </div>
          ${fb ? `<div class="quiz-feedback ${fb.ok ? 'ok' : 'bad'}"><strong>${escape(fb.message)}</strong><p>${escape(fb.explanation || '')}</p></div>` : ''}
        </section>
      </aside>
    </div>
  </div>`;
}
