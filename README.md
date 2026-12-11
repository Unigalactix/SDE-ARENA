# Somehow We Manage — SDET to Principal

**An interactive workplace-comedy engineering career simulator & all-in-one animated visual learning guide.**

Start as an **SDET** (choose to play as **Tim** or **Dale**), walk a warm, living multi-room office with **Penny** at Reception, **Mitch** in his corner office, and lively coworkers strolling between desks, the conference room, and the coffee nook — while exploring **58 animated visual diagrams** (moving arrows, traveling data packets & an interactive DSA Sandbox) covering everything from CS fundamentals to Principal architecture.

**Play it live:** https://unigalactix.github.io/Somehow-We-Manage/

## Highlights (v7)

- **Light-Theme 2D Cartoon Casual-Game Aesthetic:** Inspired by modern 2D casual paper-office games — sage-green walls (`#8B9A7B`), warm wood-brown desks (`#6E4730`), slate filing cabinets (`#5A626A`), warm paper off-white cards (`#F4F1EA`), dusty-blue accents (`#8FB8DE`), crisp `2–3px #1A1A1A` ink outlines with `4px` hard comic offset shadows, `#141414` corporate door-sign placards, pill controls, and colorful pastel cel-shaded visual learning blocks shared identically across the Office, WorkOS Laptop, and Visual Learning Guide.
- **Authentic Multi-Room Office & Lively 2D Cartoon Cast:** Glass-walled manager's office, conference room with whiteboard & oval table, reception lobby with waiting chairs, wooden desk pods with Venetian window blinds, framed certificates, filing cabinets, tiled break nook with steaming coffee & bubbling water cooler, and a blinking server room. Choose **Tim** or **Dale**; chat with **Penny** at Reception, **Mitch** in his office, plus **Renee**, **Kev**, **Omar**, and **Terry** — all rendered as expressive cel-shaded 2D cartoon characters blinking, typing, waving, and strolling around the floor across **6 evolving offices** (`QA Lab` → `Principal Executive Office`).
- **58 Animated Visual Diagrams (`17 Modules · 7 Layouts`):** Watch data, pointers, SQL joins, handshakes, packets, and LLM tokens travel smoothly along moving arrows across:
  - **Data Structures & Algorithms (8):** Contiguous Arrays, Linked Lists, Stacks & Queues, Hash Maps, BST & B+ Trees, Heaps, Graphs/Dijkstra/Topo Sort, Tries & Bloom Filters.
  - **Data Modeling & SQL (6):** 3NF ERDs, OLAP Star Schema, B+ Tree vs LSM-Tree + WAL, Visual SQL Joins, Window Functions & CTEs, ACID/MVCC Isolation.
  - **Networking, Protocols & Security (5):** TCP 3-Way + TLS 1.3, DNS & HTTP/1-3 QUIC, REST vs GraphQL vs gRPC vs SSE, OAuth 2.0 (PKCE) & JWT, OWASP Top 10 & Zero Trust.
  - **Modern Engineering, Cloud, DevOps & AI (39):** Quality & Testing, Git & Bisect, System Design, CI/CD & Canary, Containers & Kubernetes, LLM Foundations, RAG, AI Agents, MCP, Agent Memory, Agentic Patterns, Azure AI & Platform, Incidents/AIOps, Architecture & Principal Strategy.
- **Interactive DSA Visual Sandbox:** Live SVG playground inside the Visual Guide to push, pop, enqueue, search, and step through **Dynamic Arrays, Stacks, Queues, Hash Maps, Binary Search Trees, and Min-Heaps**.
- **100% Free Reference Library & 80-Term Glossary:** Zero-paywall links to VisuAlgo, NeetCode, MIT OCW, System Design Primer, Google SRE Book, Use The Index Luke, PostgreSQL Docs, High Performance Browser Networking, Kubernetes Docs, OWASP, Hugging Face Free Courses, MCP Docs, and roadmap.sh.
- **Real SDE Career Simulation:** 36 original tickets, PR code review practice, simulated terminal, sudden timed Sev alerts, 11 achievements, day summaries, and automatic `localStorage` persistence (`sde-arena-save-v2`).

## Run & verify locally

Pure native ES modules, HTML, CSS, Canvas 2D, and inline SVG — zero build step and zero runtime dependencies.

```powershell
npm ci
npm start
```

Open http://127.0.0.1:4174.

```powershell
npm test
npm run test:browser
```

`npm test` runs Node's built-in unit tests; `npm run test:browser` runs Playwright E2E regression tests using locally installed **Microsoft Edge** (`channel: 'msedge'`).

## Folder structure

```text
index.html
assets/favicon.svg
styles/
  theme.css                # Light-theme 2D cartoon paper-office design tokens
  office.css               # Full-screen office HUD, persona picker, drawer & WorkOS laptop
  academy.css              # Visual Learning Guide, animated diagrams, DSA sandbox & free refs
src/
  main.js                  # Entry point, input, 60fps loop & UI orchestration
  core/
    state.js               # Career state, persistence, promotions, XP & badges
    sfx.js                 # Optional WebAudio sound effects
  data/
    office-data.js         # Career ladder, 36 tickets, SOPs, cast, events, offices & props
    curriculum.js          # 58 animated lessons (17 modules), 80-term glossary & 24 free refs
  features/
    characters.js          # Expressive human-proportioned Canvas characters
    office-canvas.js       # 60fps multi-room office renderer, Reception & BFS pathfinding
    academy.js             # Animated diagram player (7 templates) & Visual Guide UI
    dsa-sandbox.js         # Interactive live SVG DSA visualizer
tools/serve.mjs
tests/
  engine.test.mjs
  browser/game.spec.js
```

## Credits

Created by [Unigalactix](https://github.com/Unigalactix). All scenarios, characters, artwork, animated diagrams, and educational content are original.
