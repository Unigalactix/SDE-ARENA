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
