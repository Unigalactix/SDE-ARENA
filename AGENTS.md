# AGENTS.md — SDE ARENA — SDET to Principal

Standing design/product decisions for this project. Per Rajesh's rule, record every
standing instruction or design decision here as part of the same change — never
leave decisions only in chat.

## Decisions (2026-12-06, initial build)

- **Originality:** Original game inspired by helpdesk-simulator games as a genre
  (Rajesh shared an Instagram reel about a helpdesk ticket game and asked for a
  software-engineering version). Do NOT copy any other game's name, art, text, or
  assets. All ticket scenarios, wording, and styling here are original.
- **Name:** "SDE ARENA — SDET to Principal". Repo: `SDE-ARENA`.
  (Renamed 2026-12-06 at Rajesh's instruction from the working title
  "Ship It!" — the game title in the UI, README, and repo is SDE ARENA.
  Live URL: https://unigalactix.github.io/SDE-ARENA/)
- **Career ladder (fixed):** SDET → SDE I → SDE II → Senior SDE → Staff SDE →
  Principal SDE. XP thresholds: 0 / 100 / 220 / 360 / 520 / 700.
- **Format:** Single self-contained `index.html`, vanilla HTML/CSS/JS, no build
  step, no external images or dependencies — so GitHub Pages serves it as-is and
  it works offline/mobile.
- **Core loop:** Workday clock 9 AM–5 PM; closing a ticket costs 30 min (best
  answer), 45 min (workable), or 60 min (costly). Day summary at 5 PM, then a
  new day. Win = reach Principal SDE. No game over — wrong answers cost time and
  Reputation and return coaching (soft fail / learning loop).
- **Meters:** XP (promotion), Reputation 0–100 starting at 70 (low reputation
  triggers an in-game coaching warning, never a firing).
- **Content bar:** At least 5 tickets per level (shipped with 6 per level, 36
  total), each with 3 choices, per-choice feedback explaining why the best
  answer is best, and an SOP handbook entry per category (Testing, Debugging,
  Delivery, Code Review, Production, Design, Leadership, Strategy).
- **Persistence:** Progress in `localStorage` under key `sde-arena-save-v1`.
  Restart button clears it after confirmation.
- **Hosting:** GitHub Pages for `Unigalactix/SDE-ARENA`.
  Files are pushed to both `main` and `gh-pages` (same snapshot) via the GitHub
  connector's snapshot push, because Pages source could not be configured via
  API from this environment — the `gh-pages` branch guarantees a Pages source.
  If Pages is later switched to main/root in repo settings, keep this file
  updated. Known quirk from other projects: Pages can serve stale assets after
  a push; if that happens on a future update, version-bump asset filenames
  (the game is a single index.html, so bump a query/version comment instead).

## Decisions (2026-12-06, v2 — pixel-office upgrade)

Rajesh's direction: the game should play like the reel's helpdesk simulator —
pixel game, a character who walks desk to desk, offices that change, a
simulated laptop, very interactive with real-time experience and sudden
outages. All art/code/text remains original (no other game's assets or wording).

- **File split (v2):** `index.html` is now a shell loading `arena2.css` and
  `arena2.js` (versioned filenames, per the Pages stale-cache quirk above).
  The old inline v1 game is removed from index.html. Future big upgrades
  should bump the asset version (arena3.*) rather than reuse names.
- **Office:** A 960×600 canvas, top-down pixel office drawn in code (desks,
  monitors, server racks, whiteboard, plants, sofa, coffee machine, meeting
  room). The player is a code-drawn pixel sprite with a 2-frame walk cycle;
  movement is click-to-walk, the GO TO station buttons, WASD/arrows (+ E to
  interact), and tap on mobile.
- **Stations (fixed set):** laptop desk, teammate desk, server room,
  whiteboard, manager's office. Each has its own activity; station mini-tasks
  (help / design / server check / 1:1) are once per in-game day to prevent
  XP farming.
- **Offices per level (fixed mapping):** SDET = QA Lab, SDE I = Open-Plan Dev
  Floor, SDE II = Team Pod, Senior = Senior Corner Office Row, Staff = Staff
  Floor / Architecture Wing, Principal = Principal Executive Office. Promotion
  shows a "moving office" transition and respawns the player at their new desk.
- **Simulated laptop:** WorkOS overlay with five apps — Tickets (the v1 36
  tickets, unchanged), Code (6 review-practice snippets), Terminal (flavor
  commands, +2 XP first run each per day), Chat, Email. Ticket/event work that
  belongs on a computer happens inside this UI.
- **Real-time clock:** 1 real second = 1 game minute (a day ≈ 8 real minutes),
  replacing v1's pay-time-per-ticket as the primary clock — ticket choices
  still add their 30/45/60-minute cost on top. Clock auto-pauses while any
  dialog/laptop/modal is open and via the Pause button.
- **Random events:** A timer fires an event roughly every 55–105 real seconds
  (never while one is active). 8 scenarios across 7 types — outage (×2,
  server room), security alert (server room), urgent chat ping (laptop Chat),
  broken build (laptop Code/Tickets), surprise demo (manager), blocked
  teammate (teammate desk), exec walkthrough (whiteboard, Senior+). Each has a
  game-minute deadline shown in the alert banner; expiry costs −7 Reputation;
  resolving works like a ticket choice (best answer pays bonus XP 20–25).
- **Persistence:** New save key `sde-arena-save-v2`; v1 saves are deliberately
  not migrated (different game shape) and are left untouched.
- **NPCs:** Three seated coworkers with rotating ambient speech bubbles;
  flavor only, no interaction beyond the teammate-desk station tasks.

## Decisions (2026-12-06, v3 — polish + education layer)

Rajesh's direction: "Make it look more professional, smooth, immersive and
interactive" — plus "And educational": a real learning layer, not just flavor.

- **File bump (v3):** assets are now `arena3.css` / `arena3.js`; `index.html`
  references only those. `arena2.*` were deleted from the local project in
  this change (the snapshot push does not delete remote files, so copies may
  linger unused in the GitHub repo until removed by another route — they are
  not referenced by the site).
- **Design system:** one palette (deep slate/indigo panels, warm amber
  accent, soft paper text), consistent 3px pixel borders, hard offset
  shadows, 6–12px radii, system-ui typography for UI text (mono kept for the
  logo/canvas). No emoji iconography in the v3 UI — text/CSS glyphs only.
  A title/start screen (logo, pitch, New Game/Continue, how-to-play, ladder
  preview) gates the game; a status bar closes the page.
- **Movement/camera:** all motion runs on one `requestAnimationFrame` loop
  with delta timing (the 1s interval now only advances the game clock).
  Player has velocity with acceleration/deceleration, 4-direction sprite
  frames, and BFS grid pathfinding (20px cells) around desk/meeting/sofa
  obstacle blocks — click-to-walk never crosses furniture. The world renders
  through a lerped camera (800×500 view of the 960×600 office at 1.2 zoom).
- **Ambience:** NPCs type (keyboard bob), take trips to the coffee machine /
  whiteboard / printer and return; monitors animate code, server lights
  blink, a wall clock shows game time, window sky + office light shift
  morning → noon → golden evening with a vignette. Sound is WebAudio-synth
  only (click/success/alert/footsteps), toggle in the HUD, default on,
  persisted in the save. Each day opens with a weather line + standup note
  in the log; the day summary is the wrap-up.
- **Interactivity:** hover highlights + cursor labels for stations, props,
  and NPCs. Four interactive props beyond the 5 stations, each once/day:
  coffee machine (+3 Rep, Coffee Powered badge at 3 days), sofa (rest:
  +20 min, +4 Rep — a deliberate time trade), printer (+3 XP + a random SOP
  tip), plant (+1 Rep). Clicking a coworker walks you over for a chat
  (rotating lines per NPC, alert hints during events, +2 XP first chat per
  NPC per day). Keys: WASD/arrows, E interact, L laptop, Space pause,
  Esc close. A 4-step first-day tutorial (skippable, new players only)
  teaches walk → laptop → ticket → alerts.
- **Achievements:** 9 badges (First Steps, Incident Hero, Flawless Day,
  Climber, Coffee Powered, Mentor, Bookworm, Quiz Ace, Scholar) tracked in
  the save and shown in the Badges panel.
- **Education layer:** every ticket carries a Concept lesson + Key term
  (the CONCEPTS table, keyed by ticket title), shown in the feedback panel
  as "What you learned"; mastered terms accumulate in `S.concepts` and the
  day's new terms in `S.learnedToday`, which the day summary recaps.
  The laptop gains a **Learn** app (SDE Academy): 15 lessons (2–3 per
  level, <1 minute each) each with a 1-question quiz paying +5 XP once, a
  searchable 40-term glossary (every concept key term is in it — enforced
  by the sanity check), and an Interview Corner rotating one question per
  day with a model-answer outline. HUD shows "Concepts mastered: N".
- **Persistence:** save key stays `sde-arena-save-v2` on purpose — v3 loads
  a v2 save and merges in the new fields (badges, stats, concepts, props,
  tutorial, mute) with defaults, so existing careers survive the upgrade.
- **Verification (v3):** `node --check`, a DOM-stub sanity harness (36
  tickets / concepts for all 36 / 15 lessons / 40 glossary terms / 8 events /
  6 offices / pathing avoids obstacles / day-recap renders), and a local
  HTTP serve returning 200 for /, arena3.css, arena3.js. Visual layout was
  verified by code, not by a browser screenshot.

## Decisions (2026-12-06, v4 — full-screen pill + hamburger UX)

Rajesh's direction: "Make UX more professional. I need full screen office,
Role promotes once in a while, keep it in profile only, only show pop up when
promotes or emotes. In short make it a full screen game. Use hamburger menus,
pills etc UI designs."

- **File bump (v4):** assets are now `arena4.css` / `arena4.js`; `index.html`
  references only those. `arena3.*` were deleted from the local project in
  this change (parent removes the remote copies too — the snapshot push does
  not delete files by itself).
- **Full-screen game:** `#app` is `position:fixed; inset:0`, body never
  scrolls, and there is no page chrome or side panel. The canvas is fitted by
  JS (`fitCanvas`, on resize) to the largest 8:5 box inside the viewport over
  a professional radial backdrop (letterbox). A fullscreen toggle (top bar
  pill + drawer Settings) uses the Fullscreen API. The start screen is a
  full-screen overlay too.
- **Pills + hamburger are the whole chrome:** the top bar is a floating
  overlay (pointer-events only on its controls): hamburger button, wordmark
  pill, and status pills — Day, Clock, Role (current role ONLY), XP (mini
  progress bar inside the pill, pulses on change), Reputation, Concepts, and
  the fullscreen button. One floating pill at the bottom carries the context
  hint (nearest station/prop/NPC, else the controls summary). Toasts are
  small floating pills, bottom-right, auto-dismissing.
- **Hamburger drawer:** slide-in from the left with a backdrop; opening it
  pauses the game clock (it sets `modalOpen`). It holds Profile, SOP
  Handbook, Badges, Learn Academy (walks you to the laptop and opens the
  Learn app), How to Play, GO TO station shortcuts, Settings (pause, sound,
  fullscreen, replay tutorial, reset save), and the Event Log. SOP / Badges /
  Profile / How-to open as right slide-over panels.
- **Profile-only career info:** the Profile view (drawer, or tapping the
  Role pill) is the ONLY place with the career ladder, next-role progress,
  and stats (tickets, concepts, badges, days, events, lessons, quizzes,
  promotions, reputation). It also charts reputation history — `S.repHistory`
  (new save field, day-end reputation, last 30 kept, chart shows last 14).
  The always-visible ladder panel and the HUD "next role at N XP" text are
  GONE from the main screen; promotions are occasional milestones with no
  persistent nagging. The start screen's ladder preview was removed too.
- **Popups only for promotions and emotes:** the promotion celebration
  (with CSS confetti + new-office note; the win sheet follows at Principal)
  is the only centered popup besides the start screen and the full-screen
  day-summary state. Emotes are the other popup form: brief glyph bubbles
  over heads (`!` on event fire for player + NPCs, `★` on resolve/promotion,
  ambient ♪/?/♥/Zzz emotes on NPCs). Sudden-event alerts are a slim pulsing
  pill at the top (+ red screen-edge glow for outage/security Sevs), never a
  modal. Station tasks, props, and event resolution use a bottom-docked
  action sheet with the office visible behind it (light scrim), not a
  centered modal. NPC talk no longer opens a dialog: it shows an emote on
  the NPC, the line as a toast pill, and a log entry (+2 XP first chat/day
  as before). NPC ambient speech is emote-first and occasional (17–32s
  cadence); short text bubbles are the minority case.
- **Tutorial:** the banner is now a floating pill above the hint pill with
  the same 4 steps; replayable from drawer Settings.
- **Laptop:** restyled as a full-screen app window (min(1120px, 98vw) ×
  min(94dvh, 860px)); all six apps and content unchanged.
- **Persistence:** save key stays `sde-arena-save-v2`; v4 only ADDS
  `repHistory` (defaulted by the existing freshState merge in `load()`), so
  v2/v3 saves load unchanged and keep their careers.
- **Verification (v4):** `node --check arena4.js`; a DOM-stub harness
  (29/29: 36 tickets with concepts + glossary terms, 15 lessons with
  quizzes, 40 glossary terms, 8 events, 6 offices, thresholds, 5 stations,
  4 props, 9 badges, 6 interview entries, 8 SOP categories, save key,
  plus updateHUD/renderProfile/renderAlert/renderTutorial/fitCanvas/
  startGame/drawer/fireEvent/showEmote smoke tests); grep confirms
  index.html references arena4.* only and has no main-screen ladder
  element (CAREER LADDER exists only inside the Profile panel); local HTTP
  serve returns 200 for /, arena4.css, arena4.js. Visual layout verified
  by code, not by a browser screenshot.

## Decisions (2026-12-07, v5 — Triage-ARENA gameplay & professional architecture upgrade)

Rajesh's direction: "Update this Game play based on Triage-ARENA. make it more
professional" (and commit/push as `Unigalactix`).

- **Modular ES-module architecture (zero build step, zero runtime deps):**
  Replaced monolithic `arena4.css` / `arena4.js` with `index.html`,
  `styles.css`, `assets/favicon.svg`, and `src/{content,engine,office,academy,
  onboarding,assistant,sfx,app}.js`. Local tooling (`tools/serve.mjs`,
  `playwright.config.js`, `tests/engine.test.mjs`, `tests/browser/game.spec.js`,
  `.github/workflows/pages.yml`) matches `Triage-ARENA`'s verification standard.
- **Full-screen command-center & workstation shell:** `100vw × 100dvh` layout
  with a dark slate/teal command HUD, collapsible right Office Mission & Queue
  drawer, bottom 8-station dock (`1`–`8`), native Fullscreen (`F`), Plain-English
  beginner toggle, WebAudio SFX toggle, reduced-motion support, accessible
  landmarks, `aria-live` announcer, and native `<dialog>` modals.
- **Isometric walkable SVG office (`src/office.js`):** Crisp vector isometric
  office floor transforming visually across all 6 career ranks (QA Lab ->
  Principal Executive Office), animated SVG avatars for the player and 3
  coworkers (Priya, Marco, Ana) with emotes, 5 clickable/walk-to stations
  (WASD/Arrows + click-to-walk + `E` to interact), and 4 interactive office props.
- **Gameplay upgrades modeled on Triage-ARENA:**
  - **Sprint Board Kanban (`Backlog -> In Progress -> In Review -> Done`):**
    Drag-and-drop plus accessible buttons, workflow guards with coaching debriefs,
    Plain-English step tracker & everyday analogies, and concept mastery on all
    36 preserved tickets.
  - **Code & CLI Lab:** Interactive simulated developer CLI (`help`, `status`,
    `npm test`, `git status`, `git bisect`, `explain query`, `kubectl get pods`,
    `tail app.log`, `feature-flag status`, `sop <cat>`, `explain <term>`, `hint`)
    paired with all 6 PR Code Review practice snippets.
  - **Trade-Off Lab:** 25-second timed engineering decision drills (8 scenarios,
    +15 XP once per career, no XP farming).
  - **5-Tab SDE Academy:** Interactive 6-Layer Engineering Stack blueprint
    (L1 SDET -> L6 Principal), SOP Handbook + Cheat Sheets + Interview Corner,
    15 interactive lessons (+5 XP checks), 12 Certification Quizzes (+10 XP each),
    and searchable 40-term glossary.
  - **Onboarding Tour & Multi-Level Shadow Mode:** 5-step interactive onboarding
    (+20 XP) and 3-track Shadow Mode (Priya SDET, Ana Senior SDE, David Principal
    SDE) with Auto-Play, mentor thought bubbles, common mistakes, and +15 XP
    Shadow Checks.
  - **Live SDE Mentor:** Floating context-aware assistant watching the live
    workday, active ticket, promotion gap, and glossary/architecture links.
- **Persistence & compatibility:** Primary save key `sde-arena.career.v5` with
  strict corrupt-save validation (never overwrites corrupt saves) and automatic
  non-destructive migration from legacy `sde-arena-save-v2` careers. Restored
  active workdays pause automatically until resumed.
- **Verification (v5):** 9/9 Node unit tests (`npm test`) and 8/8 Playwright
  Microsoft Edge (`channel: 'msedge'`) E2E tests (`npm run test:browser`),
  covering desktop and mobile (`390×844`) zero-overflow rendering plus visual
  screenshot inspection.

## Decisions (2026-12-10, v6 — All-in-One Visual Concept Atlas & DSA Sandbox)

Rajesh's direction: "Update this repo with Data Structure concepts with
graphical visual explantions, system design concepts, data modeling concepts,
SQL, Devops, AI concepts, Protocol concepts (Reference make everything free
though) etc etc everything needed for Today's market for SDE. Make this a all
in one place to learn all software concepts. and in the end commit and pus as
Unigalactix."

- **All-in-One Visual SDE Concept Atlas (`src/atlas.js` + `src/visuals.js`):**
  Added 37 inline-SVG graphical visual concept deep dives across 8 modern SDE
  market domains — Data Structures & Algorithms (8), System Design (6), Data
  Modeling & Storage Engines (4), SQL & Databases (4), Networking & Protocols
  (4), DevOps, Cloud & Kubernetes (4), Modern AI, LLMs & Agents (4), and
  Security, Concurrency & Clean Architecture (3). Every card pairs a bespoke
  SVG diagram with a plain-English analogy, complexity/trade-off facts, a
  production code/SQL/YAML snippet, interviewer rubric, and 100% free
  curated reference links (zero paywalls).
- **Interactive DSA Visual Sandbox (`src/visuals.js`):** Added a real-time SVG
  playground inside SDE Academy supporting live operations (`Insert/Push`,
  `Pop/Dequeue/Extract-Min`, `Search/Get`, `Reset`) on 6 core structures:
  Dynamic Array, Stack (LIFO), Queue (FIFO), Hash Map (Chaining), Binary Search
  Tree, and Min-Heap (synchronized tree + backing array view).
- **Expanded Curriculum, Rewards & Free Resources:**
  - Upgraded **SDE Academy** to 8 tabs with **Concept Atlas** as the default
    landing tab, plus **DSA Sandbox** and **Free Resources** (24 curated zero-cost
    books, interactive labs, official docs, and open courses across 6 tracks).
  - Expanded **Glossary** from 40 to 80 terms and **Certification Quizzes**
    from 12 to 20 covering all modern SDE market topics.
  - Added `+5 XP` once per studied Concept Atlas guide (`atlas-study`, persisted
    in `game.academy.atlasStudied`, backward-compatible with v5 saves) and the
    10th badge (**Atlas Explorer** at 8 studied visual concepts).
  - Enhanced CLI (`atlas <topic>`) and **Live SDE Mentor** to deep-link
    directly to matching Concept Atlas visual diagrams and the DSA Sandbox.
- **Verification (v6):** 11/11 Node unit tests (`npm test`) and 8/8 Playwright
  Microsoft Edge (`channel: 'msedge'`) E2E tests (`npm run test:browser`),
  plus visual screenshot verification of Concept Atlas (DSA & AI/RAG), DSA
  Sandbox (Min-Heap), and Free Resources. Pushed to both `main` and `gh-pages`
  as `Unigalactix`.
