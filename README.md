# SDE ARENA — SDET to Principal

An original pixel-art browser game about climbing the software-engineering career ladder — one workday, one ticket, one office at a time.

**Play it live:** https://unigalactix.github.io/SDE-ARENA/

## The idea

Inspired by helpdesk-simulator games generally: you start at the bottom of the ladder in a shared QA lab, and how you handle the work decides how fast you rise. Instead of printers and password resets, your world is flaky tests, code reviews, production outages, design reviews, and executive trade-offs — in a pixel office you actually walk around in.

## What's new in v2

- **A pixel-art office you walk around.** Click a desk or station and your character walks there (WASD / arrow keys work too — press **E** near a station). Teammates sit at their desks and chat; there's a server room, a whiteboard, a coffee machine, and a manager's office.
- **A new office at every promotion** — QA Lab → open-plan dev floor → team pod → senior corner → staff architecture wing → a principal executive office, with a "moving office" celebration each time.
- **A simulated laptop.** Sit at your desk to open a fake desktop with apps: **Tickets** (the full 36-ticket queue), **Code** (review-practice snippets), **Terminal**, **Chat**, and **Email**.
- **A real-time day.** The 9 AM–5 PM clock ticks live (1 game hour ≈ 60 real seconds, pausable). At 5 PM you get a day summary; a fresh queue arrives next morning.
- **Sudden events.** Production outages and Sev incidents (get to the server room — fast), security alerts, urgent VP chat pings, broken builds, surprise demo requests, blocked teammates, and exec walkthroughs moved up. Handle them for bonus XP and reputation; ignore them and your reputation pays.

## How to play

- **Walk** by clicking stations (or use the GO TO buttons), WASD/arrows, or tap on mobile.
- **Tickets** live in the laptop's Ticket app. Each has 3 possible actions — one is best; the others are plausible but weaker or costly. Every answer gives XP, a Reputation effect, and coaching feedback.
- **Stations:** teammate desk (help & review requests), whiteboard (design sessions), server room (health checks and incidents), manager's office (1:1s and promotion reviews).
- Stuck? Consult the **SOP Handbook** — standard guidance for Testing, Debugging, Delivery, Code Review, Production, Design, Leadership, and Strategy.
- Wrong answers never end the game — they cost time and reputation and come with coaching. This is a learning loop, not a firing simulator.

## The career ladder

| Level | XP to reach | Ticket flavour |
|---|---|---|
| SDET | 0 | Flaky tests, test automation, bug reproduction |
| SDE I | 100 | Small features, bug fixes, code review basics |
| SDE II | 220 | Feature delivery, API design, debugging production |
| Senior SDE | 360 | System design, mentoring, incident leadership |
| Staff SDE | 520 | Cross-team architecture, tech strategy, org patterns |
| Principal SDE | 700 | Org-wide design reviews, multi-year roadmap, executive trade-offs |

Reach **Principal SDE** to win. The game contains **36 original tickets** (6 per level) and **8 random event types/scenarios**. Progress is saved automatically in your browser via `localStorage` (v2 save key — v1 saves are untouched).

## Tech

Vanilla HTML, CSS, and JavaScript — no build step, no dependencies, no external images or fonts. `index.html` loads `arena2.css` and `arena2.js` (versioned filenames, so GitHub Pages never serves a stale mix). The office and characters are drawn with canvas pixel art generated in code. It runs on GitHub Pages and works on mobile.

## Credits

Game, code, ticket writing, and design by Rajesh Kodaganti ([Unigalactix](https://github.com/Unigalactix)). All scenarios, text, art, and styling are original. The concept was inspired by helpdesk-simulator games as a genre.
