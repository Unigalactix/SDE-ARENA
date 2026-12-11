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

## Decisions (2026-12-10, v6 — animated-diagram Academy, Atlas-style)

Rajesh's direction: "I want my SDE Arena something similar to this, update my
AGENTS.md and code according to this" — "this" being AI Atlas
(aiatlas.codefirsttech.ai), a free course where every lesson is an animated,
narrated, interactive diagram in the browser. The education layer is rebuilt
in that format; the game around it is unchanged. Rajesh renumbered this
release to **v6** ("It's V6 now", 2026-12-10) — assets are `arena6.*`;
any earlier v5 naming in chat/commits refers to this same release.

- **Originality (hard rule):** the FORMAT is inspired-by (short modules,
  animated narrated diagrams, packets/tokens moving between components step
  by step); all lesson text, narration scripts, diagrams, branding, and
  assets are original to SDE ARENA. Do NOT copy AI Atlas (or any course's)
  text, scripts, or assets. Generic topic names (agent loop, MCP, RAG…) are
  facts and fine.
- **File bump (v6):** assets are now `arena6.css` / `arena6.js`; `index.html`
  references only those. `arena4.*` were deleted from the local project in
  this change (parent removes the remote copies too — the snapshot push does
  not delete files by itself).
- **Diagram lesson engine:** data-driven. A lesson is
  `{id, module, lv, t, blurb, minutes, template, concept, nodes, steps, q, o,
  a, x, b}`; nodes are labeled component boxes with glyph icons and a one-line
  role (tap a node to see it); each step has 1–2 sentence narration, active
  node(s), and an optional edge along which a glowing packet animates (SVG +
  rAF, eased, looping). Five templates: pipeline, loop, hub, stack, sequence
  (actors + lifelines). Controls are pills: Play/Pause (auto-advance timed to
  narration length), Prev/Next, Restart, 1×/1.5× speed, step dots + progress
  bar. Keyboard: arrows = steps, Space = play/pause, Esc = close.
- **Narration:** optional `speechSynthesis` voice-over of the caption text,
  **default OFF**, persisted in the save (`academyNarrate`), cancelled on
  close/step change, guarded when the browser lacks it. Captions always show.
- **Curriculum:** 39 lessons across 14 modules (Quality & Testing,
  Engineering Foundations, LLM Foundations, AI Agents, MCP, Agent Memory,
  Agentic Patterns, Azure AI, Azure Platform, DevOps & Delivery, System
  Design, Incidents & AIOps, Architecture & Platforms, Leadership &
  Strategy). The 15 v3 career lessons are converted to diagram lessons
  (same titles/quizzes; original text kept as "Read the lesson notes");
  24 new original lessons cover LLMs/tokens/context/RAG, agent loop, tool
  calling, multi-agent, MCP architecture + primitives, memory types +
  pipeline, ReAct/planning, guardrails/HITL, Azure OpenAI/Foundry, AI Search
  RAG, Azure compute/data/identity-observability, CI/CD, deployment
  strategies, containers/Kubernetes, alert correlation, root-cause analysis,
  queues, and load balancing. Every lesson ends with the 1-question quiz.
- **Academy home:** full-screen; module cards with progress pills and bars,
  search, module + role-level filter pills, "Continue where you left off"
  and role-based recommended-next pills. Glossary (40 terms) and Interview
  Corner live on the Academy home. Opened from the hamburger drawer AND the
  laptop Learn app — both go straight to the full-screen Academy (no walk).
- **Rewards/integration:** completing a lesson pays +5 XP once and its quiz
  +5 XP once (+10 total), masters the lesson's concept, and records the
  lesson in `lessonsToday` for the day summary's "Today you learned".
  Ticket/event feedback gains a "See it animated" pill linking to the
  matching diagram lesson (`CONCEPT_LESSON` map). Profile shows Academy
  progress (total + per-module mini-bars). Badges: Bookworm (5 lessons),
  Quiz Ace (5 quizzes), Scholar (10 concepts) keep working; two new —
  Diagram Reader (10 lessons) and Systems Thinker (25 lessons); 11 total.
  Lesson completion is a toast pill, never a modal (v4 popup rule intact;
  promotion popup still outranks the Academy if XP crosses a threshold).
- **Persistence:** save key stays `sde-arena-save-v2`. v6 adds `academyDone`,
  `academyQuiz` (lesson-id arrays), `academyLast`, `academyNarrate`,
  `academySpeed`, `lessonsToday` — all defaulted by the freshState merge.
  `load()` migrates old index-based `stats.lessonsRead`/`quizDone` into
  lesson ids via `LEGACY_LESSON_IDS`, so v3/v4 lesson progress survives.
- **Verification (v6):** `node --check arena6.js`; a DOM-stub harness
  (53/53: 39 lessons, 14 modules incl. all required topic modules, 5
  templates, every lesson ≥3 steps with valid node/edge references and quiz
  schema, unique ids, 36 tickets + concepts + glossary terms, 40 glossary
  terms, 8 events, 11 badges, save key, narration default-off, feedback
  "See it animated" link, lesson completion +10 XP with no double-pay,
  badge awards at 5/10 lessons, profile/HUD render, and v4-save migration
  preserving career + lesson progress); grep confirms zero `arena4`
  references in index.html/arena6.css/arena6.js (historical mentions in this
  file remain); local HTTP serve returns 200 for /, arena6.css, arena6.js.
  Visual layout verified by code, not by a browser screenshot.

## Decisions (2026-12-10, v7 — "Somehow We Manage" · Modular Structure, Soft Studio Theme, Expressive Cast & 58 Visual Lessons)

Rajesh's direction: expand visual learning concepts from fundamentals to
professional with graphical moving arrows & packets, keep our own soft
dark-slate & warm-paper theme identically across both Office and Academy
(less vibrant, human-crafted, NOT Triage-ARENA teal and NOT AI slop), make
employees more human and expressive with a workplace-comedy office feel,
fix and document the folder structure in `AGENTS.md`, and rename the repo
and app to **"Somehow We Manage"** (without using "The Office" branding),
committed & pushed as `Unigalactix`.

- **Name & Repo:** Renamed from `SDE-ARENA` to **`Somehow-We-Manage`**
  (UI title: **Somehow We Manage**; live URL:
  `https://unigalactix.github.io/Somehow-We-Manage/`). Zero copyrighted TV
  show names, likenesses, art, or text are used — all workplace-comedy
  characters, dialogue, diagrams, and assets remain 100% original.
- **Standing Folder Structure (required for all future changes):**
  ```
  index.html                 # Clean shell loading styles/* and src/main.js
  assets/
    favicon.svg              # Vector icon matching soft slate/ochre palette
  styles/
    theme.css                # Single source of truth for palette tokens & base controls
    office.css               # Office stage, HUD pills, persona picker, drawer, laptop & modals
    academy.css              # Visual Learning Guide, animated diagrams, DSA sandbox & free refs
  src/
    main.js                  # App entry point, input, 60fps loop, HUD & event wiring
    core/
      state.js               # Save/load (sde-arena-save-v2 preserved), XP, badges, persona
      sfx.js                 # Gentle optional WebAudio feedback
    data/
      office-data.js         # Career ladder, 36 tickets, SOPs, events, sitcom cast, offices, props
      curriculum.js          # 90 animated diagram lessons (17 modules, 5-8 each), 80-term glossary, 24 free refs
    features/
      characters.js          # Expressive human-proportioned Canvas characters (blinking, glasses, mugs, expressions)
      office-canvas.js       # 60fps walkable studio office, Reception desk, BFS pathfinding & daylight
      academy.js             # Animated SVG diagram player (7 templates, moving arrows + labeled packets)
      dsa-sandbox.js         # Interactive 9-structure DSA Visualizer embedded right inside the DSA module
      topic-sandbox.js       # Per-topic live Interactive Visual Sandbox mounted inside EVERY single lesson (all 90 topics)
      whiteboard-lab.js      # Interactive System Design Whiteboard Lab (URL Shortener, Chat, Enterprise RAG)
      war-room.js            # 60-Second Live Sev-1 Incident War Room Triage Mini-Game
      share-card.js          # Shareable 2D Cartoon PNG Career & Mastery Card Exporter
  manifest.json / sw.js      # Offline PWA manifest + network-first Service Worker
  tools/serve.mjs            # Zero-dependency local static dev server
  tests/
    engine.test.mjs          # Node built-in unit tests (content, state, sandbox, pathfinding)
    browser/game.spec.js     # Playwright E2E regression tests using local Microsoft Edge (channel: 'msedge')
  ```
  Legacy monolithic `arena6.*` and flat `src/*.js` duplicates were removed.
  Never add new monolithic root JS/CSS files — place new data in `src/data/`,
  pure logic in `src/core/`, UI/renderers in `src/features/`, and tokens/styles
  in `styles/`.
- **Design System (Light-Theme 2D Cartoon Casual-Game Paper-Office Aesthetic):**
  - Both the Office Home and the Visual Learning Guide MUST share the exact
    same **light-theme 2D cartoon casual-game paper-office palette** defined
    in `styles/theme.css`: sage-green walls (`#8B9A7B`), warm wood-brown desks
    (`#6E4730`), slate grays (`#5A626A`), soft paper off-whites (`#F4F1EA`),
    and dusty blue accents (`#8FB8DE`), contrasted against crisp charcoal/black
    (`#1A1A1A`) outlines.
  - **Borders & Comic Shadows:** Apply solid `2px`–`3px` `#1A1A1A` outlines to
    cards, pills, buttons, inputs, and containers with hard offset shadows
    (`4px 4px 0px #1A1A1A`) — no blurry soft drop shadows.
  - **Header & Signage:** Style primary titles, room labels, and module headers
    like corporate office door signs/placards (`#141414` rounded rectangles
    with bold white geometric sans-serif labels).
  - **Interactive Elements:** Pill-shaped (`9999px`) buttons and search inputs
    with bold dark borders, high-contrast labels, and snappy press-down hover
    states.
  - **Colorful Visual Concept Blocks:** Animated diagram nodes (`c0`–`c5`),
    Guide Home lesson cards (`lc0`–`lc5`), and DSA Sandbox cells use cheerful
    cel-shaded light pastel fills (sky blue `#BBD8F2`, sage mint `#BBE0C2`,
    sticky-note gold `#F9DF9B`, soft lavender `#D8CBF2`, coral peach `#F6C3B8`,
    fresh aqua `#B3E2E0`) paired with `#1A1A1A` ink outlines and comic offset
    shadows for instant visual hierarchy in light theme.
- **2D Vector Cartoon Workplace-Comedy Cast (`src/features/characters.js`):**
  - Playable persona choice on Start Screen & Profile: **Tim** (laid-back
    prankster dev, shaggy hair, dusty-blue shirt & tie) or **Dale** (SOP &
    uptime enforcer, wire-frame glasses, mustard shirt & tie). Persisted in
    `S.persona`.
  - Interactive cast: **Penny** at the **Reception Desk** station, **Mitch** in
    his glass-walled **Manager's Office** (with coffee mug), plus **Renee** (QA
    Lead), **Kev** (Backend), **Omar** (Staff Architect), and **Terry**
    (Security & Compliance).
  - Rendered as flat cel-shaded 2D vector cartoon characters with thick
    `#1A1A1A` ink outlines, semi-caricatured slightly oversized heads, white
    cartoon eyes with blinking, distinct nose shapes, expressive eyebrows &
    mouths (`smile`, `smirk`, `focused`, `surprised` during live Sevs), lively
    walking/typing/waving animations, and sage-green (`#8B9A7B`) waist-up
    UI portraits.
- **Multi-Room Daytime 2D Office (`src/features/office-canvas.js`):**
  - Bright daytime corporate office interior featuring sage-green walls
    (`#8B9A7B`), Venetian window blinds, framed wall certificates, slate-gray
    filing cabinets (`#5A626A`), warm wood desks (`#6E4730`) with monitors &
    swivel chairs, glass Manager's Office, Conference Room + whiteboard,
    Reception Lobby, Server Room, Break Nook (steaming coffee & bubbling water
    cooler), `#141414` room placards, BFS obstacle pathfinding, and frequent
    lively coworker trips.
- **Expanded Animated Visual Learning Guide (`90 lessons · 17 modules · 5–8 per module · 7 templates`):**
  - Expanded all sparse tracks so every single one of the 17 modules has **5 to 8 rich animated diagram lessons** (90 total): Data Structures & Algorithms (8), Data Modeling & SQL (6), Networking/Protocols/Security (5), Quality & Testing (5), Engineering Foundations (5), System Design (6), DevOps & Delivery (5), LLM Foundations (5), AI Agents (5), MCP (5), Agent Memory (5), Agentic Patterns (5), Azure AI (5), Azure Platform (5), Incidents & AIOps (5), Architecture & Platforms (5), and Leadership & Strategy (5).
  - **Interactive Visual Sandboxes Everywhere:** The 9-structure **Interactive DSA Visual Sandbox** (Array, Linked List, Stack, Queue, Hash Map, BST, Min-Heap, Weighted Graph BFS/Dijkstra, Prefix Trie + Bloom Filter) lives directly **inside the DSA module card itself** on Guide Home, AND `src/features/topic-sandbox.js` mounts a dedicated **Live Interactive Visual Sandbox** inside **every single one of the 90 topics** (SQL Joins, B+Tree/LSM/MVCC, TCP/TLS/DNS, OAuth/OWASP, LRU Cache, Cluster LB/Queue, Canary/K8s Rollout, LLM Token Budget, Hybrid RAG RRF, Agent/MCP Stepper, Test Pyramid, Git Bisect/Big-O, Alert Storm/SLO, and Architecture Tradeoffs).
- **Persistence:** Keeps save key `sde-arena-save-v2` (non-destructive upgrade;
  adds `persona` & `usedReception` with defaults so existing careers survive).
- **Verification (v7):** 5/5 Node unit tests (`npm test`) and 4/4 Playwright
  Microsoft Edge E2E tests (`npm run test:browser`), plus visual screenshot
  inspection of Start Screen, Expressive Office, Visual Guide Home, and
  Animated Diagram Player.
