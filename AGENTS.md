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
