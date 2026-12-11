# Somehow We Manage — SDET to Principal

**An interactive workplace-comedy engineering career simulator & all-in-one animated visual learning guide.**

Start as an **SDET** (choose to play as **Tim** or **Dale**), walk a bright daytime 2D cartoon multi-room office with **Penny** at Reception, **Mitch** in his corner office, and lively coworkers strolling between desks, the conference room, and the coffee nook — while exploring **90 animated visual diagrams (5–8 topics in every module)** with moving arrows, traveling data packets, and a **Live Interactive Visual Sandbox inside every single topic**.

**Play it live:** https://unigalactix.github.io/Somehow-We-Manage/

## Highlights (v7)

- **Light-Theme 2D Cartoon Casual-Game Aesthetic:** Inspired by modern 2D casual paper-office games — sage-green walls (`#8B9A7B`), warm wood-brown desks (`#6E4730`), slate filing cabinets (`#5A626A`), warm paper off-white cards (`#F4F1EA`), dusty-blue accents (`#8FB8DE`), crisp `2–3px #1A1A1A` ink outlines with `4px` hard comic offset shadows, `#141414` corporate door-sign placards, pill controls, and colorful pastel cel-shaded visual learning blocks shared identically across the Office, WorkOS Laptop, and Visual Learning Guide.
- **Authentic Multi-Room Office & Lively 2D Cartoon Cast:** Glass-walled manager's office, conference room with whiteboard & oval table, reception lobby with waiting chairs, wooden desk pods with Venetian window blinds, framed certificates, filing cabinets, tiled break nook with steaming coffee & bubbling water cooler, and a blinking server room. Choose **Tim** or **Dale**; chat with **Penny** at Reception, **Mitch** in his office, plus **Renee**, **Kev**, **Omar**, and **Terry** — all rendered as expressive cel-shaded 2D cartoon characters blinking, typing, waving, and strolling around the floor across **6 evolving offices** (`QA Lab` → `Principal Executive Office`).
- **90 Animated Visual Diagrams (`17 Modules · 5–8 Topics Each · 7 Layouts`):** Watch data, pointers, SQL joins, handshakes, packets, and LLM tokens travel smoothly along moving arrows across:
  - **Data Structures & Algorithms (8):** Contiguous Arrays, Linked Lists, Stacks & Queues, Hash Maps, BST & B+ Trees, Heaps, Graphs/Dijkstra/Topo Sort, Tries & Bloom Filters — with the **9-structure Interactive DSA Sandbox** embedded right inside the DSA module.
  - **Data Modeling & SQL (6):** 3NF ERDs, OLAP Star Schema, B+ Tree vs LSM-Tree + WAL, Visual SQL Joins, Window Functions & CTEs, ACID/MVCC Isolation.
  - **Networking, Protocols & Security (5):** TCP 3-Way + TLS 1.3, DNS & HTTP/1-3 QUIC, REST vs GraphQL vs gRPC vs SSE, OAuth 2.0 (PKCE) & JWT, OWASP Top 10 & Zero Trust.
  - **Modern Engineering, Cloud, DevOps, AI & Leadership (71):** 5–6 topics per module across Quality & Testing, Engineering Foundations, System Design, DevOps & Delivery, LLM Foundations, AI Agents, MCP, Agent Memory, Agentic Patterns, Azure AI, Azure Platform, Incidents/AIOps, Architecture & Platforms, and Leadership & Strategy.
- **Interactive Visual Sandbox for Every Topic:** Every single one of the 90 topics opens with its own hands-on SVG playground (DSA structures, SQL Joins, B+Tree/LSM/MVCC, TCP/TLS/DNS, OAuth/OWASP, LRU Cache, Cluster Load Balancer/Queues, Canary/K8s Auto-Heal, LLM Token Budget, Hybrid RAG RRF, Agent/MCP Stepper, Test Pyramid, Git Bisect/Big-O, Alert Storm/SLO, and Architecture Tradeoffs).
- **Interview & Gameplay Labs:** 4 curated **Role Roadmaps**, **Morning Standup Flashcards** with daily streaks, an **Interactive System Design Whiteboard Lab**, **Spot-the-Bug Code/SQL Line Challenges**, 4 multi-step **Character Storylines**, a **60-Second Sev-1 Incident War Room Drill**, visible **2D Desk Collectibles**, a floating **Quick-Jump Room Bar**, **PNG Mastery Card Export**, and **Offline PWA Support** (`manifest.json` + `sw.js`).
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
    curriculum.js          # 90 animated lessons (17 modules, 5-8 each), 80-term glossary & 24 free refs
  features/
    characters.js          # Expressive human-proportioned Canvas characters
    office-canvas.js       # 60fps multi-room office renderer, Reception & BFS pathfinding
    academy.js             # Animated diagram player (7 templates) & Visual Guide UI
    dsa-sandbox.js         # Interactive 9-structure DSA visualizer inside the DSA module
    topic-sandbox.js       # Live Interactive Visual Sandbox for every single one of the 90 topics
tools/serve.mjs
tests/
  engine.test.mjs
  browser/game.spec.js
```

## Credits

Created by [Unigalactix](https://github.com/Unigalactix). All scenarios, characters, artwork, animated diagrams, and educational content are original.
