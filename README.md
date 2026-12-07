# SDE ARENA — SDET to Principal

**Ship with judgment. Climb the ladder. Master real engineering craft.**

An original, static software-engineering career simulator inspired by the gameplay and professional command-center UX of [Triage-ARENA](https://github.com/Unigalactix/Triage-ARENA). Start as an **SDET** in the QA Lab, move sprint tickets through Kanban delivery, review PRs in an interactive developer CLI, survive live Sev alerts, and climb all the way to **Principal SDE**.

**Play it live:** https://unigalactix.github.io/SDE-ARENA/

## What's in v5 — Triage-ARENA gameplay & professional upgrade

- **Full-screen walkable isometric office (`100vw × 100dvh`):** Vector SVG isometric engineering office that upgrades visually across all 6 career levels (QA Lab → Principal Executive Office), with animated human avatars (`YOU`, `Priya`, `Marco`, `Ana`), WASD/Arrow + click-to-walk movement, `E` to interact, collapsible Mission & Sprint Queue drawer, and native Fullscreen (`F`).
- **Sprint Board Kanban (`Backlog → In Progress → In Review → Done`):** Drag-and-drop cards or accessible action buttons across all **36 original engineering tickets** (6 per level). Includes **Plain-English Beginner Mode (`Plain English: ON`)** with everyday analogies, a 3-step visual tracker, free Coach Hints, and a **"What you learned"** concept breakdown on every ticket.
- **Code & CLI Lab:** Interactive simulated developer terminal (`npm test`, `git status`, `git bisect`, `explain query`, `kubectl get pods`, `tail app.log`, `feature-flag status`, `sop <category>`, `explain <term>`, `hint`, `help`) alongside **6 PR Code Review practice snippets** catching N+1 loops, SQL injection, loose auth, fixed sleeps, and swallowed exceptions.
- **Trade-Off Lab:** 25-second timed engineering decision drills (8 scenarios, `+15 XP` once per career) testing incident order, security review, scope negotiation, strangler-fig migrations, and executive comms under pressure.
- **Station Hub & Live Sudden Events:** Pulsing top-bar pager alerts for 8 sudden scenarios (Sev-1/Sev-2 outages, impossible admin logins, broken main builds, urgent VP pings, blocked teammates, exec walkthroughs) plus once-a-day Teammate Desk, Whiteboard, Server Room, Manager 1:1, and Office Props (Coffee Bar, SOP Printer, Break Sofa, Office Plant).
- **5-Tab SDE Academy:**
  1. **Engineering Stack:** Interactive 6-layer architecture explorer (`L1 SDET` → `L6 Principal`) with everyday analogies, failure modes, and detection guides.
  2. **SOP & Interview Prep:** 8-category SOP Handbook, 3 distilled engineering cheat sheets, and 6-level Interview Corner Q&As.
  3. **Interactive Lessons:** 60-second newcomer primer + 15 level-organized lessons with real patterns, common pitfalls, and `+5 XP` checks.
  4. **Certification Quiz:** 12 realistic engineering questions worth `+10 XP` each.
  5. **SDE Glossary:** All 40 engineering terms with instant live search and category filters.
- **Interactive Onboarding Tour & Multi-Level Shadow Mode:** 5-step tracked onboarding tour (`+20 XP`) plus a 3-track **Shadow Mode** (Priya SDET, Ana Senior SDE, David Principal SDE) with Auto-Play, simulated CLI playback, mentor thought bubbles, common mistakes to avoid, and `+15 XP` Shadow Checks.
- **Live SDE Mentor Assistant:** Floating context-aware mentor watching your active workday, ticket stage, promotion gap, and deep-linking directly to matching Academy layers, lessons, and glossary entries.
- **Career Profile, Badges & Safe Persistence:** Full 6-rung Career Ladder, day-end Reputation History chart, 9 career achievements, Learning Journal, automatic migration of v2/v4 browser saves into `sde-arena.career.v5`, and non-destructive corrupt-save warnings.

## The career ladder

| Level | XP to reach | Office | Engineering Focus |
|---|---|---|---|
| SDET | 0 | QA Lab | Flaky tests, test pyramid, deterministic bug reproduction |
| SDE I | 100 | Open-Plan Dev Floor | Acceptance criteria, small PRs, bisect debugging, first on-call |
| SDE II | 220 | Team Pod — Platform | Scoped APIs, query plans & indexes, security, retry backoff |
| Senior SDE | 360 | Senior Corner Office Row | System design, mentoring, Sev-1 incident command, error budgets |
| Staff SDE | 520 | Staff Floor — Architecture Wing | Paved roads, cross-team RFCs, sponsorship, org reliability |
| Principal SDE | 700 | Principal Executive Office | Five-year bets, org design, bus factor, AI rails, executive trade-offs |

## Run & verify locally

Zero build step and zero runtime dependencies — native browser ES modules, CSS, and inline SVG ready for GitHub Pages.

```powershell
npm ci
npm start
```

Open http://127.0.0.1:4174.

```powershell
npm test
npm run test:browser
```

`npm test` runs the DOM-independent simulation engine tests with Node's built-in test runner. `npm run test:browser` runs Playwright E2E regression tests using locally installed **Microsoft Edge** (`channel: 'msedge'`).

## Project layout

- `index.html` & `styles.css`: Responsive full-screen command-center & workstation UI with reduced-motion support.
- `src/content.js`: Career ladder, 36 tickets, 6-layer stack, 15 lessons, 12 quizzes, 40 glossary terms, 8 events, code reviews, Trade-Off cards, SOPs, and badges.
- `src/engine.js`: Pure simulation engine, Sprint Board lifecycle, CLI, Trade-Off Lab, promotions, and save validation/migration.
- `src/office.js`: Interactive isometric SVG engineering office and animated avatars.
- `src/academy.js`, `src/onboarding.js`, `src/assistant.js`, `src/sfx.js`, `src/app.js`: Academy, Onboarding & Shadow Mode, Live SDE Mentor, WebAudio SFX, and application orchestration.
- `tests/`: Unit (`engine.test.mjs`) and Microsoft Edge E2E (`browser/game.spec.js`) test suites.

## Credits

Created by [Unigalactix](https://github.com/Unigalactix). All scenarios, art, code, and educational content are original.
