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
