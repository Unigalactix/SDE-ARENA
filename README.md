# SDE ARENA — SDET to Principal

An original browser game about climbing the software-engineering career ladder by working support-style tickets — one workday at a time.

**Play it live:** https://unigalactix.github.io/SDE-ARENA/

## The idea

Inspired by helpdesk-simulator games generally: you start at the bottom of the ladder, a queue of tickets lands on your desk, and how you handle each one decides how fast you rise. Instead of printers and password resets, your tickets are flaky tests, code reviews, production incidents, design reviews, and executive trade-offs.

## How to play

- Your workday runs **9:00 AM to 5:00 PM**. Every ticket you close advances the clock — good decisions are also fast decisions.
- Each ticket shows a realistic scenario for your current level with 3 possible actions. One is best; the others are plausible but weaker or costly.
- Stuck? Consult the **SOP Handbook** panel — it gives the standard guidance for that ticket category (Testing, Debugging, Delivery, Code Review, Production, Design, Leadership, Strategy).
- After each choice you get feedback: **XP earned**, the effect on your **Reputation**, and a short explanation of why the best answer is best.
- At 5 PM the day ends with a summary. A new day starts with a fresh queue.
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

Reach **Principal SDE** to win. The game contains **36 original tickets** (6 per level). Progress is saved automatically in your browser via `localStorage`.

## Tech

A single self-contained `index.html` — vanilla HTML, CSS, and JavaScript. No build step, no dependencies, no external images. It runs on GitHub Pages and works on mobile.

## Credits

Game, code, ticket writing, and design by Rajesh Kodaganti ([Unigalactix](https://github.com/Unigalactix)). All scenarios, text, and styling are original. The concept was inspired by helpdesk-simulator games as a genre.
