# SDE ARENA — SDET to Principal

An original pixel-art browser game about climbing the software-engineering career ladder — one workday, one ticket, one office at a time. It plays like a job and teaches like a course.

**Play it live:** https://unigalactix.github.io/SDE-ARENA/

## The idea

Inspired by helpdesk-simulator games generally: you start at the bottom of the ladder in a shared QA lab, and how you handle the work decides how fast you rise. Instead of printers and password resets, your world is flaky tests, code reviews, production outages, design reviews, and executive trade-offs — in a living pixel office you walk around in, with coworkers who wander off for coffee and windows that change with the time of day.

## What's new in v4 — a full-screen game with a pill + hamburger UX

- **Full-screen office.** The game fills the whole viewport — no page scroll, no side panels, no page chrome. The office scales to your screen, and a fullscreen toggle (top bar, or in the menu) uses the real Fullscreen API. The start screen is full-screen too.
- **Pills, not panels.** A slim floating top bar carries the hamburger button, the wordmark, and compact pill chips — Day, Clock, current Role, XP (with a mini progress bar inside the pill), Reputation, Concepts. A single floating pill at the bottom shows context hints. Toasts are small corner pills.
- **Hamburger menu.** Everything else lives in a slide-in drawer: Profile, SOP Handbook, Badges, Learn Academy, How to Play, station shortcuts, Settings (pause, sound, fullscreen, replay tutorial, reset save) — and the Event Log.
- **Career info lives in your Profile only.** The ladder, progress to the next role, stats, badges, and your day-end reputation history are in the Profile view (menu, or tap the Role pill). The main screen shows just your current role — promotions are occasional milestones, never a nagging banner.
- **Popups only for promotions and emotes.** Promotion gets a celebration popup with confetti and a new-office reveal. Everything else is in-world: NPCs react with emote bubbles over their heads (`!` when an outage hits, `★` when it's handled), sudden events arrive as a slim pulsing alert pill (plus a red screen-edge glow for Sevs) that you walk to resolve, station tasks open as a bottom action sheet, and talking to a coworker is a speech moment plus a log entry — no dialog boxes.
- Everything from v3 — the living office, the laptop, the education layer — is unchanged underneath.

## What's in v3 — professional, smooth, immersive, interactive, educational

- **A proper start screen** — logo, the pitch, New Game / Continue, a how-to-play summary, and the full career ladder before you take a step.
- **A living office.** Your character walks smoothly (accelerating, decelerating, turning in 4 directions, routed around the desks) while a camera glides after you. Coworkers type at their desks, stroll to the coffee machine or whiteboard, and chat. Monitors scroll code, server lights blink, the wall clock shows game time, and the light through the windows shifts from morning to golden evening.
- **Sound, synthesized live.** Tiny WebAudio blips — clicks, success chimes, alert stings, footsteps — with a Sound On/Off toggle in the top bar. No audio files.
- **Everything is clickable.** Beyond the 5 stations, the coffee machine (focus boost, once a day), the break sofa (a real rest with a real time cost), the printer (an SOP cheat sheet), and the office plant all do something. Click any coworker to walk over and talk — they give tips, hints about live alerts, and gossip.
- **A guided first day.** A 4-step tutorial (walk to your desk → open the laptop → close a ticket → watch for alerts) that new players can finish or skip.
- **Achievements.** 9 badges — First Steps, Incident Hero, Flawless Day, Climber, Coffee Powered, Mentor, Bookworm, Quiz Ace, Scholar — in the Badges panel.

## The education layer (new in v3)

- **Learn-as-you-play tickets.** Every one of the 36 tickets ends with a **"What you learned"** box: a short concept lesson (flaky tests, idempotency thinking, caching, CAP-style trade-offs, incident command, tech-debt pricing…) plus its key term.
- **SDE Academy (the Learn app in your laptop).** 15 bite-size lessons organized by level — test pyramid and bug reports (SDET); Git workflow, bisect debugging, Big-O (SDE I); API contracts, indexes, caching (SDE II); system design and incident command (Senior); paved roads and build-vs-buy (Staff); technology strategy, RFCs, org design (Principal). Each takes under a minute and ends with a 1-question quiz worth +5 XP once.
- **Glossary.** 40 engineering terms in plain language, searchable from the Learn app.
- **Interview Corner.** A rotating interview question per day with a model-answer outline — the game's content doubles as interview prep.
- **Learning recap.** The day summary lists what you learned that day, and the HUD tracks **Concepts mastered** across your whole career.

## How to play

- **Walk** by clicking stations, people, and objects (or the GO TO shortcuts in the menu), with **WASD / arrow keys**; press **E** to interact, **L** to head to your laptop, **M** to open the menu, **Space** to pause, **Esc** to close. Tap works on mobile.
- **Tickets** live in the laptop's Ticket app. Each has 3 possible actions — one is best; the others are plausible but weaker or costly. Every answer gives XP, a Reputation effect, coaching feedback, and a concept lesson.
- **Stations:** your laptop desk, teammate desk (help & review requests), whiteboard (design sessions), server room (health checks and incidents), manager's office (1:1s and promotion reviews).
- **Sudden events.** Production outages and Sev incidents (get to the server room — fast), security alerts, urgent VP chat pings, broken builds, surprise demo requests, blocked teammates, and exec walkthroughs moved up — announced by an alert pill on response timers, for bonus XP and reputation.
- **The day** runs 9 AM–5 PM in real time (1 game hour ≈ 60 real seconds, pausable, auto-paused while menus and the laptop are open). A standup briefing opens each morning (in the menu's Event Log); the day summary closes it with your learning recap.
- Stuck? Consult the **SOP Handbook** or the **Learn** app — both in the hamburger menu and the laptop. Wrong answers never end the game — they cost time and reputation and come with coaching. This is a learning loop, not a firing simulator.

## The career ladder

| Level | XP to reach | Ticket flavour |
|---|---|---|
| SDET | 0 | Flaky tests, test automation, bug reproduction |
| SDE I | 100 | Small features, bug fixes, code review basics |
| SDE II | 220 | Feature delivery, API design, debugging production |
| Senior SDE | 360 | System design, mentoring, incident leadership |
| Staff SDE | 520 | Cross-team architecture, tech strategy, org patterns |
| Principal SDE | 700 | Org-wide design reviews, multi-year roadmap, executive trade-offs |

Reach **Principal SDE** to win. The game contains **36 original tickets** (6 per level), **8 random event scenarios**, **15 lessons**, and a **40-term glossary**. Progress is saved automatically in your browser via `localStorage` (the v2 save key is kept — v3 reads and extends your existing save).

## Tech

Vanilla HTML, CSS, and JavaScript — no build step, no dependencies, no external images, fonts, or audio. `index.html` loads `arena4.css` and `arena4.js` (versioned filenames, so GitHub Pages never serves a stale mix). The office, characters, and lighting are drawn with canvas pixel art generated in code; movement runs on a `requestAnimationFrame` loop with delta timing and grid pathfinding. It runs on GitHub Pages and works on mobile.

## Credits

Game, code, ticket writing, lessons, and design by Rajesh Kodaganti ([Unigalactix](https://github.com/Unigalactix)). All scenarios, text, art, and styling are original. The concept was inspired by helpdesk-simulator games as a genre.
