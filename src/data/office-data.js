/* SDE ARENA — Career Ladder, 36 Engineering Tickets, SOP Handbook,
   Original Sitcom-Office Cast (Playable Tim/Dale, Penny at Reception, Mitch as Boss),
   Stations, Props, Code Reviews, Events & Achievements. */

export const LEVELS = [
  { name: 'SDET', xp: 0 },
  { name: 'SDE I', xp: 300 },
  { name: 'SDE II', xp: 750 },
  { name: 'Senior SDE', xp: 1400 },
  { name: 'Staff SDE', xp: 2300 },
  { name: 'Principal SDE', xp: 3500 },
];

/* Visual Guide modules required to graduate out of each role (all 17 modules mapped!) */
export const ROLE_GUIDE_MODULES = [
  ['quality', 'foundations'],                                  // SDET -> SDE I
  ['dsa', 'data-sql'],                                         // SDE I -> SDE II
  ['protocols', 'system', 'devops'],                           // SDE II -> Senior SDE
  ['llm', 'agents', 'mcp', 'memory', 'patterns', 'aiops'],     // Senior -> Staff SDE
  ['azure-ai', 'azure-platform', 'architecture', 'leadership'],// Staff -> Principal SDE
];

export const PLAYABLE_PERSONAS = {
  tim: {
    id: 'tim',
    name: 'Tim',
    tagline: 'Laid-Back Prankster Dev',
    email: 'tim@sde-arena',
    hair: '#4a3525',
    hairStyle: 'shaggy',
    skin: '#ebc2a2',
    shirt: '#8FB8DE',
    tie: '#2F465E',
    pants: '#2d3346',
    outfit: 'buttondown',
    glasses: false,
    mood: 'smirk',
  },
  dale: {
    id: 'dale',
    name: 'Dale',
    tagline: 'SOP & Uptime Enforcer',
    email: 'dale@sde-arena',
    hair: '#3a2b1c',
    hairStyle: 'parted',
    skin: '#e6ba98',
    shirt: '#D9A744',
    tie: '#5C3B24',
    pants: '#342f2a',
    outfit: 'buttondown',
    glasses: true,
    mood: 'focused',
  },
};

export const CAST = [
  {
    id: 'penny', name: 'Penny', role: 'Reception & Office Glue',
    home: { x: 100, y: 266 }, homeDir: 'down', stationary: true,
    hair: '#9c5b3b', hairStyle: 'bob', skin: '#edd0b6', shirt: '#D88EA3', tie: null, pants: '#5A626A', outfit: 'cardigan', skirt: true, clipboard: true, glasses: false, mood: 'smile',
    lines: [
      'Morning! Mitch left three sticky notes on your monitor and one says "URGENT: biscuits".',
      'Tip from Reception: the Visual Guide button at the top has 90 animated diagrams — and every single topic has a live sandbox.',
      'Someone from leadership asked if we have a "five-year cloud bet". I told them to check the Whiteboard.',
      'If a Sev alert rings, the pulsing top pill tells you exactly which room needs you.',
    ],
  },
  {
    id: 'mitch', name: 'Mitch', role: 'Engineering Manager · World’s #1 Boss Mug',
    home: { x: 152, y: 80 }, homeDir: 'down', stationary: true,
    hair: '#2a2420', hairStyle: 'swept', skin: '#e8bc9a', shirt: '#3B485A', tie: '#8C3B44', pants: '#272936', outfit: 'suit', glasses: false, mood: 'smile',
    lines: [
      'Would I rather be feared or loved? Easy. Both. I want the team to be afraid of how much they love clean PRs.',
      'I declared "Agile Bankruptcy" once. Turns out you just have to cut scope honestly.',
      'Stop by my office once a day for your 1:1 — sharing real wins and blockers is how promotions happen.',
      'I just promised the VP a live demo. Totally fine. Probably. Bring a recorded fallback.',
    ],
  },
  {
    id: 'renee', name: 'Renee', role: 'QA Lead & Flaky-Test Hunter',
    home: { x: 458, y: 356 }, homeDir: 'right', stationary: false,
    hair: '#221c1d', hairStyle: 'bun', skin: '#c88d68', shirt: '#9C6D9B', tie: null, pants: '#2e2b3d', outfit: 'cardigan', skirt: true, glasses: true, mood: 'focused',
    lines: [
      "Repro is everything. If you can't make it fail on demand, you're not fixing it yet.",
      'Quarantine is a tourniquet, not a cure: ticket it, owner it, deadline it.',
      'The Visual Guide has animated Testing, SQL, and DSA diagrams — worth two minutes before release.',
    ],
  },
  {
    id: 'kev', name: 'Kev', role: 'Backend Dev & Snack Strategist',
    home: { x: 238, y: 500 }, homeDir: 'right', stationary: false,
    hair: '#5c4636', hairStyle: 'balding', skin: '#e2b797', shirt: '#6F685A', tie: '#385240', pants: '#2e313d', outfit: 'suit', clipboard: true, glasses: false, mood: 'smile',
    lines: [
      'Why run many small queries when one batched query do trick?',
      'Small PRs, honest estimates, ship before lunch. And never drop the chili pot in staging.',
      'Your laptop Code app has review practice — I run one snippet right after coffee.',
    ],
  },
  {
    id: 'omar', name: 'Omar', role: 'Staff Systems Architect',
    home: { x: 485, y: 558 }, homeDir: 'up', stationary: false,
    hair: '#1e1b22', hairStyle: 'short', skin: '#9d6b48', shirt: '#C6B79B', tie: null, pants: '#2b2a3b', outfit: 'vest', glasses: true, mood: 'focused',
    lines: [
      'Check the EXPLAIN plan before you check your feelings. Query plans do not lie.',
      'Backoff with jitter. Say it in your sleep. Future-you at 3 AM says thanks.',
      'Actually, design docs are decisions your future team can read. Write the trade-offs down.',
    ],
  },
  {
    id: 'terry', name: 'Terry', role: 'Security & Compliance Lead',
    home: { x: 738, y: 186 }, homeDir: 'up', stationary: false,
    hair: '#7a6049', hairStyle: 'parted', skin: '#e8c1a0', shirt: '#9A856D', tie: '#4a4032', pants: '#2e2d38', outfit: 'suit', glasses: false, mood: 'neutral',
    lines: [
      'Hey… just a friendly reminder to parameterize your SQL queries and check object ownership.',
      'Mitch hates my security reviews, which usually means they are catching real risks.',
      'The Server Room health check is free XP once a day — and keeps the 3 AM pager quiet.',
    ],
  },
  {
    id: 'priya', name: 'Priya', role: 'Data Platform Lead',
    home: { x: 485, y: 458 }, homeDir: 'down', stationary: false,
    hair: '#1e191c', hairStyle: 'wavy', skin: '#b97b56', shirt: '#4B828E', tie: null, pants: '#2F3640', outfit: 'blazer', clipboard: true, glasses: false, mood: 'smile',
    lines: [
      'Model your data in 3NF for OLTP integrity, then project Star Schemas for fast analytics.',
      'Before adding an index, check cardinality and read-vs-write amplification first.',
      'The Data Modeling & SQL track has live Join and MVCC sandboxes — try toggling REPEATABLE READ!',
    ],
  },
  {
    id: 'marcus', name: 'Marcus', role: 'Site Reliability Engineer',
    home: { x: 834, y: 186 }, homeDir: 'up', stationary: false,
    hair: '#221d1a', hairStyle: 'curly', skin: '#8a593c', shirt: '#526A7E', tie: null, pants: '#2C313A', outfit: 'hoodie', beard: true, glasses: false, mood: 'smile',
    lines: [
      'Alert on SLO burn rates, never noisy CPU spikes. Your sleep schedule will thank you.',
      'Untested disaster recovery is just a hopeful rumor — run the 60-second War Room drill!',
      'Keep rollback under 60 seconds and feature flags ready on every risky launch.',
    ],
  },
  {
    id: 'chloe', name: 'Chloe', role: 'Frontend & UX Architect',
    home: { x: 338, y: 500 }, homeDir: 'left', stationary: false,
    hair: '#a64d32', hairStyle: 'bob', skin: '#f1ccb0', shirt: '#5F8F6E', tie: null, pants: '#3E434D', outfit: 'cardigan', scarf: '#E8B44B', glasses: false, mood: 'smile',
    lines: [
      'Every extra click in an incident UI costs precious minutes — design for clarity under stress.',
      'Test desktop ultrawide AND 390px mobile early so responsive layouts never overflow.',
      'Have you tried the Interactive System Design Whiteboard Lab in the Conference Room yet?',
    ],
  },
  {
    id: 'devon', name: 'Devon', role: 'DevOps & Cloud Engineer',
    home: { x: 558, y: 356 }, homeDir: 'left', stationary: false,
    hair: '#4a3726', hairStyle: 'short', skin: '#e8bfa0', shirt: '#6C7D99', tie: '#8C4A3B', pants: '#3A3E48', outfit: 'vest', glasses: false, mood: 'smirk',
    lines: [
      'If a cloud change was clicked in the portal and not in Git, it does not exist.',
      'Canary at 10%, watch 5xx and p95, and automate rollback before you even touch coffee.',
      'Private Endpoints + Managed Identity eliminate static DB passwords across every environment.',
    ],
  },
  {
    id: 'neil', name: 'Neil', role: 'HR Representative · Payroll & Policy',
    home: { x: 906, y: 536 }, homeDir: 'left', stationary: true,
    hair: '#876d56', hairStyle: 'balding', skin: '#edd0b6', shirt: '#B5A184', tie: '#6E5A47', pants: '#4A443C', outfit: 'suit', clipboard: true, glasses: false, mood: 'neutral',
    lines: [
      'Hi there… just sent a quick payroll reminder to your WorkOS Email. No rush, whenever you have a minute.',
      'Friendly HR note: Mitch cannot officially declare "Casual Fridays" on a Tuesday without a policy addendum.',
      'Please remember to check your WorkOS Email for birthday cards, benefits updates, and ergonomic chair forms.',
    ],
  },
];

export const HR_EMAILS = [
  { id: 'hr-greet', from: 'neil.hr@somehowwemanage', tag: 'GREETING', subj: 'Warm Welcome & Weekly HR Hello', body: 'Hi Tim & Dale — hope your sprint is going smoothly! Fresh herbal tea is in the Break Room and my Annex door is always open if you need anything.' },
  { id: 'hr-payroll', from: 'neil.hr@somehowwemanage', tag: 'PAYROLL', subj: 'Bi-Weekly Payroll & Paystub Ready', body: 'Direct deposit for Pay Period #14 has been processed! Please review your withholdings in WorkOS. (Reminder: bonus XP is deeply appreciated by leadership but not taxable.)' },
  { id: 'hr-bday', from: 'neil.hr@somehowwemanage', tag: 'GREETING', subj: 'Team Birthday Card — Sign Before 3 PM', body: 'It is Renee’s work anniversary! Please sign the card at Reception before Mitch writes another six-stanza poem on the front cover.' },
  { id: 'hr-ergo', from: 'neil.hr@somehowwemanage', tag: 'WELLNESS', subj: 'Desk Ergonomics & Posture Check-In', body: 'Friendly reminder: keep monitors at eye level, take a 5-minute sofa break, and please stop using thick SQL textbooks as makeshift monitor risers.' },
  { id: 'hr-pto', from: 'neil.hr@somehowwemanage', tag: 'BENEFITS', subj: 'PTO Balance & Learning Stipend Reminder', body: 'You have 4 unused PTO days and $150 left in your Engineering Learning Stipend. Remember to recharge — rested engineers cause fewer 2 AM pages.' },
  { id: 'hr-policy', from: 'neil.hr@somehowwemanage', tag: 'POLICY', subj: 'Quick 1-Click Policy Acknowledgment', body: 'Annual reminder: never commit API keys to Git, never deploy right before a 3-day weekend without a rollback plan, and always keep postmortems blameless.' },
  { id: 'hr-payroll-bonus', from: 'neil.hr@somehowwemanage', tag: 'PAYROLL', subj: 'On-Call Stipend Added to Next Paycheck', body: 'Your Sev-1 on-call readiness stipend has been approved and added to Friday’s payroll run. Thanks for keeping production steady!' },
  { id: 'hr-snacks', from: 'neil.hr@somehowwemanage', tag: 'GREETING', subj: 'Break Room Snack Survey Results', body: 'Thank you for voting! Pretzels and dark-roast coffee won by a landslide. Kev’s write-in vote for "giant chili vat" is still under safety review.' },
];

export const PROMO_INTERVIEWS = [
  {
    lv: 0, target: 'SDE I',
    tim: { q: 'Tim’s SDE I Interview: A flaky checkout test fails 1 in 20 runs on CI. What is your engineering plan?', o: ['Delete it to keep CI green', 'Reproduce in a loop with fixed seed, quarantine with an owner, and replace sleep() with deterministic waits', 'Click Retry until it passes'], a: 1, x: 'Deterministic reproduction + isolating shared state/clocks earns SDE I readiness!' },
    dale: { q: 'Dale’s SDE I Interview: Your teammate opens a 950-line PR mixing a bug fix and a style refactor. How do you review it?', o: ['Rubber-stamp it to be polite', 'Ask to split the bug fix from the refactor with clear context, then review correctness thoroughly', 'Close the PR with no explanation'], a: 1, x: 'Small, single-purpose PRs keep reviews sharp and rollbacks safe — Dale passes!' },
  },
  {
    lv: 1, target: 'SDE II',
    tim: { q: 'Tim’s SDE II Interview: A dashboard query does 1 list query + 200 per-row lookups (9s load). Best fix?', o: ['Add a 1-hour cache over stale data', 'Batch into one indexed query (WHERE id = ANY($1)) and verify with EXPLAIN ANALYZE', 'Double the web server RAM'], a: 1, x: 'Eliminating N+1 round trips + verifying with EXPLAIN is classic SDE II craftsmanship!' },
    dale: { q: 'Dale’s SDE II Interview: Checkout 5xx jumps to 25% ten minutes after a feature-flagged deploy. First move?', o: ['Flip the feature flag OFF to mitigate users immediately, then investigate calmly offline', 'Tail prod logs for 40 minutes while users fail', 'Wait for traffic to slow down'], a: 0, x: 'Mitigate first, root-cause second — Dale nails SDE II production judgment!' },
  },
  {
    lv: 2, target: 'Senior SDE',
    tim: { q: 'Tim’s Senior SDE Interview: Twelve product teams want to build separate notification senders. Your design call?', o: ['Let all 12 teams build independent senders', 'Design one shared notification service with templates, per-team quotas, backoff queues & opt-out registry', 'Forbid notifications'], a: 1, x: 'Centralizing regulated cross-team plumbing with clear contracts is Senior-level design!' },
    dale: { q: 'Dale’s Senior SDE Interview: Clients retry in lockstep after a 5-second blip and knock the API down twice. Fix?', o: ['Add exponential backoff with random jitter and a circuit breaker in the shared client SDK', 'Email teams asking them to retry less', 'Remove timeouts'], a: 0, x: 'Jitter + circuit breakers break thundering herds cleanly — Dale passes Senior!' },
  },
  {
    lv: 3, target: 'Staff SDE',
    tim: { q: 'Tim’s Staff SDE Interview: Leadership wants to migrate a revenue-critical monolith billing flow. Safest architecture?', o: ['Freeze features for 18 months for a big-bang rewrite', 'Strangler Fig behind a routing facade: shadow reads, dual-write reconcile, incremental per-flow cutover', 'Leave it untouched forever'], a: 1, x: 'Incremental reversible cutovers eliminate big-bang rewrite risk — Tim passes Staff!' },
    dale: { q: 'Dale’s Staff SDE Interview: Updating Orders DB + publishing Kafka events in two calls occasionally drops events. Fix?', o: ['Use the Transactional Outbox pattern (write domain + outbox row in 1 ACID TX) with idempotent consumers', 'Add try/catch and ignore Kafka errors', 'Run a manual script Fridays'], a: 0, x: 'Transactional Outbox + idempotent consumers eliminate dual-write loss — Dale passes Staff!' },
  },
  {
    lv: 4, target: 'Principal SDE',
    tim: { q: 'Tim’s Principal Interview: Three critical services each have bus factor = 1 and rising executive pressure. Strategy?', o: ['Hire 10 juniors tomorrow', 'Restructure into paired ownership, walkthroughs, paved roads & crisp 1-page decision RFCs with named deciders', 'Write a 90-page wiki nobody reads'], a: 1, x: 'Principal engineers fix org boundaries, ownership, and decision velocity — Tim is Principal-ready!' },
    dale: { q: 'Dale’s Principal Interview: Designing multi-region DR for a global platform — how do you frame the decision?', o: ['Always force Active-Active everywhere regardless of cost', 'Define explicit business RPO/RTO targets, isolate blast radius with cells, and prove recovery via live GameDays', 'Skip failover testing'], a: 1, x: 'Explicit RPO/RTO budgets + cell isolation + tested GameDays — Dale is Principal-ready!' },
  },
];

export const AMBIENT_LINES = [
  'Coffee first, then code.',
  'That deploy went suspiciously well…',
  'Did Mitch book a "mandatory fun" retro?',
  'Who put Dale’s stapler in staging?',
  'The 3 AM flake struck again.',
  'Actually, EXPLAIN shows a Seq Scan.',
  'Standup could have been a Slack message.',
  'Ship small, ship reversible.',
];

/* Daytime 2D cartoon corporate office palettes: sage walls (#8B9A7B), soft paper/carpet floors */
export const OFFICES = [
  { name: 'QA Lab', wall: '#8B9A7B', floor: '#E8E3D7', carpet: '#D8DDD2', accent: '#8FB8DE', desks: 3, racks: 1, plants: 1, sofa: false, meeting: false, pods: false },
  { name: 'Open-Plan Dev Floor', wall: '#8B9A7B', floor: '#EDE7DA', carpet: '#DCE0D6', accent: '#E8B44B', desks: 4, racks: 1, plants: 2, sofa: false, meeting: false, pods: false },
  { name: 'Team Pod — Platform', wall: '#84979A', floor: '#E8E4DA', carpet: '#D6DEE3', accent: '#8FB8DE', desks: 4, racks: 2, plants: 3, sofa: true, meeting: false, pods: true },
  { name: 'Senior Corner Office Row', wall: '#9A8F7B', floor: '#EEE7DB', carpet: '#DFD9CC', accent: '#E8B44B', desks: 3, racks: 2, plants: 3, sofa: true, meeting: true, pods: true },
  { name: 'Staff Floor — Architecture Wing', wall: '#7F9485', floor: '#EBE6DB', carpet: '#D7E0D8', accent: '#6CA679', desks: 4, racks: 3, plants: 4, sofa: true, meeting: true, pods: true },
  { name: 'Principal Executive Office', wall: '#8793A2', floor: '#F0EAE0', carpet: '#DDD9D0', accent: '#E8B44B', desks: 2, racks: 2, plants: 5, sofa: true, meeting: true, pods: false },
];

export const STATIONS = [
  { id: 'laptop', label: 'Your Laptop Desk', short: 'Your desk', x: 280, y: 300 },
  { id: 'reception', label: 'Reception (Penny)', short: 'Reception', x: 112, y: 345 },
  { id: 'teammate', label: 'Teammate Desk (Renee)', short: 'Teammate', x: 450, y: 356 },
  { id: 'server', label: 'Server Room', short: 'Server room', x: 800, y: 178 },
  { id: 'whiteboard', label: 'Whiteboard (Design)', short: 'Whiteboard', x: 470, y: 158 },
  { id: 'manager', label: "Mitch's Office (1:1)", short: "Mitch's office", x: 152, y: 192 },
];

export const PROPS = [
  { id: 'coffee', label: 'Coffee Machine', x: 840, y: 400, icon: 'brew' },
  { id: 'sofa', label: 'Break Sofa', x: 652, y: 412, icon: 'rest' },
  { id: 'printer', label: 'Printer', x: 645, y: 515, icon: 'print' },
  { id: 'plant', label: 'Office Plant', x: 96, y: 540, icon: 'leaf' },
];

export const SOP = {
  Testing: ["Reproduce first, fix second — a flake you can't reproduce is a flake you'll meet again.", 'Quarantine is a tourniquet, not a cure: ticket it, owner it, deadline it.', 'A good test fails for exactly one reason and reads like a sentence.'],
  Debugging: ["Start from the last known-good state and bisect; don't guess in production.", 'Logs before theories. Timestamps before opinions.', 'Fix the cause, then add the check that would have caught it.'],
  Delivery: ['Small, reviewed, reversible changes ship faster than heroic ones.', 'Write the test with the code, not after the deadline.', "If it isn't in the tracker, it didn't happen — update the ticket."],
  'Code Review': ['Review the code, not the author. Ask questions instead of issuing verdicts.', 'Block on correctness and security; suggest on style.', 'Every comment should teach or prevent a bug — ideally both.'],
  Production: ['During an incident: communicate first, mitigate second, root-cause third.', 'Prefer rollback over heroics when users are hurting.', 'Blameless postmortems: fix systems, not people.'],
  Design: ['Write it down. A design doc is a decision your future team can read.', 'Design for the second team that will own this, not just yours.', 'Prefer boring technology for exciting problems.'],
  Leadership: ['Mentoring multiplies: one unblocked engineer beats ten heroic hours.', 'Disagree in the doc, commit in the meeting, support in public.', 'Your calendar is a strategy document — audit it like one.'],
  Strategy: ["Optimize for the org's bottleneck, not your team's comfort.", 'A roadmap is a set of bets with owners and dates, not a wish list.', 'Say no clearly and early; a slow maybe is the most expensive answer.'],
};

export const TICKETS = [
  /* ---------- SDET ---------- */
  { lv: 0, cat: 'Testing', t: 'The 3 AM Flake', d: 'A checkout test fails about one run in twenty, always at night. The team wants it deleted before the release.', c: [['Delete the test — it is blocking the release', 3, -6, 'Deleting it ships the release and the bug. Flakes are signals: this one smells like a timing or shared-state problem.'], ['Quarantine it, file a ticket with the failure logs, and start reproducing it locally in a loop', 20, 4, 'Best move. The suite stays trustworthy, the release is unblocked, and the flake now has an owner, evidence, and a deadline.'], ['Re-run CI until it goes green and move on', 8, -2, 'Green by luck is not green. The flake will return during a demo, a release, or a holiday — it always does.']] },
  { lv: 0, cat: 'Testing', t: "Reproduce This (You Can't)", d: "A customer reports the app 'sometimes loses my cart'. No steps, no logs, no version. Support wants you to confirm it's a bug today.", c: [['Confirm it as a bug so support can close their ticket', 5, -4, 'Confirming an unreproduced bug sends engineering hunting a ghost and teaches everyone that evidence is optional.'], ['Ask for the app version, device, and a screen recording, and meanwhile try the top cart flows on the same build', 20, 4, 'You moved the report forward without faking certainty — and your own sweep of the likely flows is real reproduction work.'], ["Close it as 'cannot reproduce' immediately", 8, -2, "Closing with zero effort loses a real user problem. 'Cannot reproduce yet, here is what I tried' is a very different answer."]] },
  { lv: 0, cat: 'Testing', t: 'Automate Everything?', d: 'Your lead asks which of the 40 manual regression steps to automate first. The full list takes a tester two days per release.', c: [['Automate them in list order, top to bottom', 10, 0, 'Order by list position is easy to explain but wastes effort on rare, low-risk flows while the checkout path waits.'], ['Automate the highest-risk, most-frequently-run flows first — login, checkout, payments — and keep exploratory testing manual', 20, 4, 'Automation pays back where runs are frequent and failures are expensive. Judgment work like exploratory testing stays human.'], ['Automate the easiest ones first to show quick progress', 10, -1, 'Easy wins look good in a demo and save almost no time. The two-day regression stays two days where it hurts.']] },
  { lv: 0, cat: 'Debugging', t: 'The Test That Lies', d: 'A unit test passes, but the feature it covers is visibly broken in staging. The test mocks everything, including the thing it claims to verify.', c: [['Leave it — a passing test is a passing test', 3, -5, 'A test that cannot fail is worse than no test: it manufactures confidence. This is how broken features ship with green dashboards.'], ['Rewrite the test to exercise the real integration point, watch it fail, then raise the bug it exposes', 20, 5, 'You fixed the safety net and found a real bug with it. That is the entire job of an SDET in one ticket.'], ['Mark the test as skipped until someone has time', 8, -2, 'Skipping hides the lie instead of fixing it. If you must skip, file the follow-up and name the risk out loud.']] },
  { lv: 0, cat: 'Delivery', t: 'Test Data Chaos', d: "Every test run creates users named 'test12345' in the shared staging database. Other teams keep tripping over your data, and cleanup is manual.", c: [["Keep going — staging is everyone's mess", 5, -3, 'Shared environments are a commons. Leaving your test data behind is littering in a system other teams pay for.'], ['Make tests create uniquely-named data and clean up after themselves in a teardown step', 20, 4, 'Self-cleaning, uniquely-scoped test data ends the collisions permanently and makes failures reproducible per run.'], ['Ask the platform team to wipe staging every night', 10, 0, 'A nightly wipe helps everyone a little, but your tests still collide all day. Fix your own footprint first.']] },
  { lv: 0, cat: 'Testing', t: 'Coverage Theater', d: "Management asks for 100% code coverage. Your team's coverage is 72%, including honest tests of the risky payment module.", c: [['Write quick tests for trivial getters until the number hits 100%', 8, -3, 'Coverage of trivia inflates the metric and protects nothing. The next outage will not be in a getter.'], ["Explain what coverage does and doesn't prove, and propose covering the untested high-risk paths first", 20, 4, "You defended the metric's meaning and redirected effort to risk. Numbers serve the work — not the other way round."], ['Refuse — coverage targets are pointless', 8, -2, "Coverage is a useful flashlight even if it's a bad target. Refusing outright loses the chance to aim it at real risk."]] },
  /* ---------- SDE I ---------- */
  { lv: 1, cat: 'Delivery', t: 'Your First Feature', d: 'You are assigned a small feature: let users export their order history as CSV. The ticket has no acceptance criteria.', c: [['Start coding — CSV export is obvious', 8, -2, "'Obvious' features are where scope hides: which orders? which columns? how large a file? You'll rebuild it twice."], ['Ask the PM three questions — date range, columns, and file-size limits — then write the acceptance criteria into the ticket before coding', 20, 4, 'Twenty minutes of questions saves days of rework, and the written criteria become your test plan for free.'], ['Build the most complete export imaginable, just in case', 6, -2, 'Gold-plating an unclear ticket delays the thing users actually asked for and buries review in unrequested scope.']] },
  { lv: 1, cat: 'Code Review', t: 'The 900-Line Review', d: 'A teammate sends you a pull request with 900 changed lines, no description, mixing a bug fix with a refactor. You have an hour.', c: [["Approve it — they probably know what they're doing", 3, -5, 'An unreviewed 900-line approval is how bugs and security holes get a rubber stamp with your name on it.'], ['Ask them to split it: the bug fix alone first, the refactor separately, with a description of what changed and why', 20, 4, 'Small, single-purpose PRs get real reviews and safe rollbacks. You protected the codebase and taught a habit the whole team benefits from.'], ["Reject it with a one-line comment: 'too big'", 10, -1, 'Right instinct, poor delivery. Explain the split you need and offer to pair on it — reviewers teach, not just gatekeep.']] },
  { lv: 1, cat: 'Debugging', t: 'It Works on My Machine', d: 'Your fix works locally but fails in CI. The CI logs show a timezone-related assertion error that never happens on your laptop.', c: [["Change CI's timezone to match your laptop", 5, -4, 'Bending the environment to match your machine hides a real bug that users in other timezones will meet in production.'], ['Reproduce locally by setting your machine to UTC, fix the test to use an explicit timezone, and note the gotcha for the team', 20, 5, 'You found the class of bug, not just the instance — and the explicit-timezone fix protects every future test too.'], ['Retry the CI job until it passes', 6, -3, 'Retrying teaches the pipeline to cry wolf. Timezone failures are deterministic once you look at them honestly.']] },
  { lv: 1, cat: 'Delivery', t: 'The Helpful Shortcut', d: 'To hit a deadline, you could copy-paste a validation function into three places instead of extracting it into the shared module your team maintains.', c: [['Copy-paste it — the deadline matters more', 8, -3, 'Three copies means three places to patch the next validation bug. Deadline debt like this compounds quietly and expensively.'], ['Extract it into the shared module, update the callers, and note the small delay to your lead with the reason', 20, 3, 'A short, explained delay now prevents a triple bug-fix later. Leads respect engineers who surface trade-offs early.'], ['Skip validation entirely for this release', 2, -6, 'Shipping without validation to save an hour trades a deadline for user data corruption. Never the right trade.']] },
  { lv: 1, cat: 'Code Review', t: 'Reviewer Said No', d: 'A senior engineer leaves twelve comments on your PR, two of which you believe are wrong. The rest are fair.', c: [['Argue every comment in the thread until they give in', 5, -3, 'Winning a thread war costs you a mentor and still might not ship. Pick the hill that matters and bring evidence.'], ['Fix the ten fair ones, and on the two you dispute, reply with your reasoning and a small benchmark or doc link, asking to discuss live', 20, 4, 'You showed coachability and backbone in the right proportions — and data settles design arguments better than persistence.'], ['Quietly ignore the two comments and merge', 4, -4, "Merging over a reviewer's open concern without discussion breaks the trust code review runs on."]] },
  { lv: 1, cat: 'Production', t: 'Your First On-Call Page', d: '2 AM. An alert fires: error rate on the login service is slightly above normal but users can still log in. You are the new on-call.', c: [['Ignore it — users are fine and it will probably recover', 4, -5, 'Alerts you ignore train you to ignore the real one. Acknowledge, look, and decide with evidence — that is the job.'], ['Acknowledge the page, check the dashboard and recent deploys, and post what you find in the incident channel', 20, 4, 'Calm, visible, evidence-first. Even if it self-recovers, your notes are the trail the next engineer will thank you for.'], ['Restart the whole login service immediately', 8, -3, 'Restarting without diagnosis can turn a wobble into an outage and destroys the evidence you needed to find the cause.']] },
  /* ---------- SDE II ---------- */
  { lv: 2, cat: 'Production', t: 'The Deploy That Broke Checkout', d: 'Ten minutes after your deploy, checkout errors spike to 30%. The change was behind a feature flag, and a rollback build also exists.', c: [['Debug the new code live in production while errors climb', 4, -6, 'Users are failing now. Every minute of live debugging is paid for in lost orders and trust.'], ['Turn off the feature flag immediately, confirm errors recover, then debug the disabled code with the pressure off', 20, 5, 'Mitigate first, root-cause second — the flag existed for exactly this moment. Now you can debug like a scientist instead of a firefighter.'], ['Wait — it might be a coincidence or a traffic spike', 3, -5, 'Correlation with your deploy plus a 30% error rate is not a coincidence to gamble checkout revenue on.']] },
  { lv: 2, cat: 'Delivery', t: 'API for a Partner Team', d: "Another team needs an endpoint from your service. They ask for 'all the user data, we'll filter on our side' to save time.", c: [['Send everything — it is an internal team, and it is faster', 4, -5, 'Over-sharing data is how internal tools become breach headlines. Data minimization is not optional just because the caller is friendly.'], ['Design a scoped endpoint returning only the fields they need, with auth, rate limits, and a versioned contract you both sign off on', 20, 4, "A narrow, versioned contract protects users, performs better, and won't break them silently when your schema evolves."], ['Refuse until they file a formal architecture review', 8, -2, 'Governance matters, but a flat refusal stalls a partner for weeks. Offer the scoped design and review in parallel.']] },
  { lv: 2, cat: 'Debugging', t: 'The Slow Query', d: 'A dashboard page takes 9 seconds to load. Profiling shows one database query doing a full table scan over 4 million rows, once per row in a list.', c: [["Add caching on top so users don't notice", 10, -1, "Cache hides today's pain and adds tomorrow's stale-data bugs. An N+1 full-scan pattern will outgrow any cache."], ['Fix the query: batch the lookup, add the missing index, and verify with EXPLAIN before and after', 20, 5, 'You removed the cause and proved it with the query plan. The page, the database, and every future caller all get faster.'], ['Scale up the database instance', 6, -3, 'Bigger hardware makes a bad query a more expensive bad query. Fix the access pattern first; then size honestly.']] },
  { lv: 2, cat: 'Delivery', t: 'Estimate Pressure', d: 'Your PM asks if a two-week feature can be done in one week for a launch. Your honest estimate is two weeks, maybe ten days if nothing goes wrong.', c: [['Say yes — something usually works out', 4, -4, 'Hope is not a plan, and a blown launch date discovered at day six is far worse than an honest day-one conversation.'], ['Show the breakdown, offer a scoped one-week version with the risky part phased to week two, and let the PM choose the trade-off', 20, 4, "You gave options instead of a wall or a lie. That is what 'senior-level communication' looks like before you hold the title."], ['Say no and offer no alternatives', 10, -1, 'A bare no protects your estimate and strands the launch. Bring the trade-offs; let the business own the choice.']] },
  { lv: 2, cat: 'Code Review', t: 'Security Comment, Awkward Silence', d: "Reviewing a teammate's PR, you spot user input flowing into a SQL string. They are senior to you and the PR is already a day old.", c: [["Let it go — surely they know what they're doing", 2, -6, 'Injection flaws do not care about seniority. Staying silent makes you a co-author of the vulnerability.'], ['Comment respectfully with a concrete exploit example and the parameterized-query fix, offering to pair on it', 20, 5, 'Specific, kind, and unignorable. Showing the exploit makes it a technical fact, not a status contest — and pairing spreads the fix.'], ['Escalate straight to your manager without talking to them', 8, -2, 'Escalation without a direct conversation first burns trust. Talk to the author; escalate only if they dismiss a real risk.']] },
  { lv: 2, cat: 'Production', t: 'Retry Storm', d: "After a brief outage, your service's clients all retry at once and knock it over again — twice. It is stable now, barely.", c: [['Add more servers and hope the next outage is shorter', 6, -3, "Capacity doesn't fix synchronized retries; the storm just gets bigger. This pattern has a known cure."], ['Implement exponential backoff with jitter and a circuit breaker, and add a load test that replays the retry pattern', 20, 5, 'Backoff with jitter desynchronizes the herd, the breaker stops the pile-up, and the load test proves it before production does.'], ["Tell client teams to 'retry less' in an email", 8, -2, "Advice without mechanism changes nothing at 3 AM. Put the behavior in the shared client library where it can't be forgotten."]] },
  /* ---------- Senior SDE ---------- */
  { lv: 3, cat: 'Design', t: 'Design Review: The Notification System', d: 'Your team must send email, push, and SMS for 12 product teams. A junior proposes building a separate sender inside each product. You are leading the design review.', c: [['Approve it — each team moves fastest on its own', 5, -4, 'Twelve senders means twelve unsubscribe bugs, twelve rate-limit incidents, and one very bad day with an email provider.'], ['Propose one shared notification service with templates, per-team quotas, and an opt-out registry, and write the design doc for review', 20, 5, 'Centralizing the risky, regulated parts and standardizing the contract is the senior move — and the doc makes the decision durable.'], ["Build it yourself over the weekend so it's done right", 6, -3, "Heroics don't scale and teach the team nothing. Your leverage now is design and review, not weekend code."]] },
  { lv: 3, cat: 'Leadership', t: 'The Struggling Teammate', d: "A mid-level engineer on your team has missed two deadlines. In 1:1s they say everything is 'fine'. Their PRs show they are stuck on the hardest part of the project.", c: [['Reassign their work to a stronger engineer quietly', 6, -3, 'Quiet reassignment protects the date and abandons the engineer. They learn they are failing from the rumor mill instead of from you.'], ["Have a direct, kind conversation: name what you're seeing, break the stuck work into smaller pieces together, and pair on the first one", 20, 5, "Specific support plus smaller steps fixes both the project and the engineer's trajectory. Most 'performance problems' at this level are stuck problems."], ['Wait for the formal review cycle to raise it', 4, -4, 'Six months of silence helps no one. Feedback delayed is growth denied — for them and for the project.']] },
  { lv: 3, cat: 'Production', t: 'Incident Lead', d: 'A Severity-1 outage: payments are down. Forty people are in the bridge call, three theories are flying, and the exec team wants an update in 10 minutes.', c: [['Jump in and start debugging the most popular theory yourself', 8, -2, "The incident lead's keyboard is the incident channel, not the codebase. If you're heads-down debugging, nobody is coordinating."], ['Assign clear roles — one debugger per theory, one comms owner — post a status update with what is known, unknown, and next, and set a 15-minute update cadence', 20, 5, 'Structure beats heroics at Sev-1. Executives calm down when updates arrive on cadence, and parallel theories get tested without stepping on each other.'], ['Wait for the service owner to appear and lead', 5, -4, 'Leadership in an incident belongs to whoever brings structure first. Waiting wastes the most expensive minutes of the outage.']] },
  { lv: 3, cat: 'Design', t: 'Build vs Buy: Auth', d: "The team wants to build its own authentication system 'because our needs are special'. A mature, audited identity platform exists and integrates in about two weeks.", c: [['Let them build it — owning auth gives full control', 4, -5, "Auth is where 'special needs' go to become breach reports. Password storage, MFA, and token rotation are solved, audited problems."], ['Recommend adopting the platform, document the trade-offs, and spend the saved months on the product features that actually differentiate you', 20, 4, "Senior judgment is knowing which problems deserve your team's invention. Undifferentiated heavy lifting is not one of them."], ['Build a prototype of both and race them', 8, -2, 'Racing a prototype against a production platform compares a sketch to a building. Decide on criteria, not on demo polish.']] },
  { lv: 3, cat: 'Leadership', t: 'Tech Debt Negotiation', d: "Your service's error budget is burning on toil. You want 20% of next quarter for reliability work. The PM wants all of it for features.", c: [['Take the time anyway and label the work as features', 3, -5, "Mislabeling work destroys trust when it's discovered — and it always is. You also lose the data that proves reliability matters."], ['Bring the numbers: incident hours, toil time, and churn risk, and propose a trade — 20% reliability in exchange for named feature commitments you will protect', 20, 4, 'Data plus a fair trade turns an argument into a plan. Reliability framed as feature insurance is a language product partners respect.'], ['Escalate to your director to overrule the PM', 8, -2, 'Winning by escalation wins once and costs you the partnership every quarter after. Negotiate first, with evidence.']] },
  { lv: 3, cat: 'Design', t: 'The Migration Nobody Wants', d: "Your monolith's billing module must move to a new service. A big-bang rewrite would take 3 months of frozen features; the business cannot freeze billing.", c: [['Plan the big-bang rewrite and ask the business to pause billing changes', 4, -4, 'Frozen quarters and flag-day cutovers are how migrations become multi-year legends. Billing cannot pause, and neither can risk.'], ['Use the strangler pattern: route one billing flow at a time to the new service behind flags, running both in parallel until each flow proves out', 20, 5, 'Incremental cutover with parallel runs keeps revenue flowing and makes every step reversible. This is the textbook senior answer because it survives contact with reality.'], ['Delay the migration indefinitely — the monolith works', 6, -3, "'Works' is doing heavy lifting. The module's risk grows monthly; a planned migration beats a forced one during an outage."]] },
  /* ---------- Staff SDE ---------- */
  { lv: 4, cat: 'Strategy', t: 'Three Teams, One Platform', d: 'Three teams are each building their own event pipeline. Costs are tripling and on-call pages cross team boundaries confusingly. You are the Staff engineer for the org.', c: [['Let each team keep its pipeline — autonomy is sacred', 5, -3, 'Autonomy without alignment is how orgs pay three times for the same system and page the wrong team at 3 AM.'], ['Convene the teams, agree on one shared platform with a small platform team, and write the RFC covering migration, ownership, and on-call boundaries', 20, 5, 'You aligned incentives instead of issuing orders: one platform, clear ownership, and a migration path each team helped design.'], ['Pick the best pipeline and mandate it by email, effective immediately', 8, -2, 'A mandate without buy-in gets quiet non-compliance. The RFC process is slower this week and faster every week after.']] },
  { lv: 4, cat: 'Design', t: 'The Cross-Team RFC Nobody Reads', d: 'Your architecture RFC has been open for three weeks with two comments. The decision affects five teams and the deadline is Friday.', c: [['Extend the deadline until everyone comments', 6, -3, 'Silence is not review. Extending teaches the org that RFCs are where decisions go to wait.'], ['Book a 45-minute decision meeting with one required reader per team, walk the trade-offs, and record the decision and dissent in the doc', 20, 4, 'Staff work is making decisions actually happen: named deciders, a deadline, and a written record that survives the meeting.'], ['Decide alone and announce it', 8, -2, "A unilateral call is fast and fragile — teams re-litigate decisions they weren't part of. Bring them into the room, then close."]] },
  { lv: 4, cat: 'Leadership', t: "Sponsor, Don't Solve", d: 'A Senior engineer brings you a thorny cross-service problem. You can see the solution immediately. They are trying to grow into Staff-scope work.', c: [["Give them the solution — it's fastest and you're sure it's right", 8, -2, 'Fast for this problem, fatal for their growth. Staff leverage comes from making other engineers more capable, not from being the answer key.'], ['Ask the questions that lead where you were heading, offer to review their design, and publicly credit them when it lands', 20, 5, 'Sponsorship: your questions, their design, their credit. The org gains a stronger engineer and you gain a reputation that attracts the best problems.'], ['Stay out of it completely — struggle builds character', 5, -3, "Abandonment isn't mentorship either. Guidance without takeover is the balance: available, questioning, and clearly in their corner."]] },
  { lv: 4, cat: 'Strategy', t: 'The Shiny Rewrite Proposal', d: "A team proposes rewriting a working, revenue-critical service in a new language 'for developer happiness'. It would take two quarters and freeze their roadmap.", c: [['Approve it — happy engineers are productive engineers', 4, -4, 'Two quarters of freeze on a revenue system for morale is a trade no one priced honestly. Happiness built on a risky rewrite curdles fast.'], ['Ask for the problem statement: what is actually slow, unsafe, or unhireable about the current system — and fund targeted fixes for the real pain first', 20, 4, 'Rewrites are the most expensive way to buy most improvements. Naming the true pain usually reveals a two-week fix hiding inside a two-quarter proposal.'], ['Ban all rewrites org-wide by policy', 6, -3, 'Blanket bans are as lazy as blanket approvals. Some systems do need replacing — the discipline is in the evidence bar, not the rule.']] },
  { lv: 4, cat: 'Production', t: 'Org-Wide Postmortem Pattern', d: 'Reviewing a quarter of postmortems, you notice the same root cause in six incidents across four teams: deploys with no automated rollback.', c: [['Email all four teams reminding them to be careful with deploys', 5, -3, "'Be careful' is not a control. The pattern survived six incidents because the system allows it, not because engineers are careless."], ['Propose a paved-road change: make automated rollback the default in the shared deploy pipeline, and track adoption as an org reliability goal', 20, 5, 'You fixed the system that produces the incidents, not the six incidents. Platform-level prevention is exactly Staff-scope work.'], ['Write a seventh postmortem about the pattern', 8, -1, 'Documenting a pattern is a start, but a meta-postmortem changes nothing by itself. Pair the insight with a mechanism.']] },
  { lv: 4, cat: 'Strategy', t: 'Hiring Signal vs Roadmap', d: "Your org missed two roadmap dates. Leadership suggests lowering the interview bar 'just for this quarter' to fill seats faster.", c: [['Agree — empty seats ship nothing', 4, -5, 'A lowered bar fills seats with tomorrow’s performance problems and burns out your strong engineers who carry them. The quarter after is worse.'], ['Push back with data on ramp and attrition costs, and propose attacking the real bottleneck: fewer parallel projects and a sharper top-3 priority list', 20, 4, "Headcount wasn't the constraint — focus was. Protecting the bar while fixing prioritization is the Staff answer leadership actually needs."], ["Quietly keep your own team's bar high and let other teams lower theirs", 6, -3, "Hoarding quality for your team while the org dilutes its bar is local optimization. The org's bar is your bar at this level."]] },
  /* ---------- Principal SDE ---------- */
  { lv: 5, cat: 'Strategy', t: 'The Five-Year Bet', d: "The CTO asks you to recommend the company's core data platform direction for the next five years: consolidate on one cloud's stack, or stay multi-cloud at higher cost.", c: [['Recommend whichever cloud gives the biggest discount this year', 4, -4, 'A five-year architecture decided by a one-year discount is procurement driving strategy. The switching costs dwarf the rebate.'], ['Write a decision paper comparing total cost, talent pool, regulatory exposure, and exit cost per option, with a recommendation and the conditions that would change it', 20, 5, 'Principal work: making an irreversible-feeling decision legible — options, trade-offs, a clear recommendation, and honest reversal triggers.'], ["Recommend deciding next year when there's more information", 5, -3, 'Some uncertainty never resolves. Delay is itself a decision — usually for the most expensive option, chosen by default.']] },
  { lv: 5, cat: 'Design', t: 'Org-Wide Design Review', d: 'Two divisions have independently designed incompatible identity systems. Merging products next year requires one identity model. Both teams believe theirs should win.', c: [['Pick the technically prettier system and direct both teams to adopt it', 8, -2, "'Prettier' loses to installed base, migration cost, and team trust. A dictated winner invites a year of passive resistance."], ['Run a joint design review scored against published criteria — migration cost, security posture, user impact — and commit publicly to whichever design wins on the criteria', 20, 5, 'Published criteria turn a turf war into an engineering decision. Both teams can lose gracefully to a scorecard they saw in advance.'], ['Let both systems coexist and build a translation layer forever', 5, -4, 'A permanent translation layer between two identity systems is a security incident with a roadmap. Some duplication must end, not be managed.']] },
  { lv: 5, cat: 'Leadership', t: 'The Executive Trade-Off', d: "The CEO wants a launch date announced publicly. Engineering's honest range is 6–10 weeks depending on a vendor integration nobody controls.", c: [['Give the CEO the 6-week date to keep the announcement on track', 3, -6, 'A public date built on the optimistic end of an uncontrolled dependency is a promise engineered to be broken — in public.'], ['Present the range with its drivers, propose announcing the date only after the vendor milestone lands, and offer a launch event decoupled from general availability', 20, 5, "You protected the company's credibility and still gave the CEO a workable plan. Principals translate engineering reality into executive options, not wishes."], ['Refuse to give any date until the work is done', 6, -3, 'Executives must plan; refusing all estimates abdicates your seat at the table. Ranges with named risks are the honest middle.']] },
  { lv: 5, cat: 'Strategy', t: 'Succession and Bus Factor', d: 'You realize three critical systems in the company each have exactly one person who understands them — including one system only you understand.', c: [['Document your own system when you find time, and trust the other two owners to do the same', 6, -3, "'When I find time' is how bus-factor risk lives forever. And a problem you can see org-wide is yours to raise org-wide."], ['Raise it as an org risk with a concrete plan: paired ownership, recorded walkthroughs, and rotation through on-call for every critical system, starting with yours', 20, 5, 'You named a company-level risk and modeled the fix on your own system first. That is leadership without a title doing the talking.'], ['Hire three senior engineers as backups', 8, -2, 'Hiring without knowledge-transfer structure gives you six people who half-know things. Fix ownership and documentation first; then hire into a system that teaches.']] },
  { lv: 5, cat: 'Design', t: 'AI Platform, Build the Rails', d: 'Every product team is experimenting with LLMs separately: six vendors, no shared evaluation, and legal is asking hard questions about data handling.', c: [["Let a thousand flowers bloom — it's too early to standardize", 6, -3, "Experimentation is healthy; six ungoverned vendor contracts with customer data is not experimentation, it's exposure."], ['Stand up a thin internal AI platform: one gateway, shared evaluation harness, and data-handling guardrails — while keeping model choice open to teams', 20, 5, 'You standardized the risky, undifferentiated layers (access, evaluation, compliance) and preserved team freedom where it matters. Rails, not cages.'], ['Pick the single best model vendor and mandate it for all teams', 8, -2, 'Model leadership changes quarterly. Mandating one vendor swaps governance risk for lock-in risk — govern the interface, not the choice.']] },
  { lv: 5, cat: 'Leadership', t: 'The Hard No', d: 'A major customer demands a custom one-off architecture that would fork your platform, require a dedicated team forever, and set a precedent for every future deal. Sales is strongly in favor.', c: [['Say yes — the customer is paying, and engineering serves the business', 4, -5, 'Some revenue costs more than it pays: a permanent fork taxes every future feature and every future customer. Short-term yes, long-term anchor.'], ["Quantify the true cost — build, maintenance, opportunity cost, precedent — present it to leadership with alternatives that meet the customer's underlying need on the shared platform", 20, 5, "A Principal's no comes with math and an alternative. You reframed the customer's need so the business can say yes to the need and no to the fork."], ['Say no flatly and let Sales deal with the fallout', 8, -2, 'A flat no without cost analysis or alternatives makes engineering the department of no. Bring the numbers and a path — then hold the line.']] },
  /* ---------- Expanded Tasks (+2 per level -> 48 tickets total, 8 per role) ---------- */
  { lv: 0, cat: 'Testing', t: 'Contract Drift Before Launch', d: 'The payments API team renamed a JSON field in staging and broke mobile checkout. QA only caught it during manual release verification.', c: [['Add consumer-driven contract tests in CI so schema breaks fail the provider PR in seconds', 25, 4, 'Contract tests catch breaking API field renames fast before staging is ever touched.'], ['Ask mobile engineers to manually check every staging deploy', 8, -2, 'Manual checks miss silent field changes and slow every launch.'], ['Tell mobile to ignore missing JSON fields silently', 4, -5, 'Silent null fallbacks turn checkout bugs into ghost orders.']] },
  { lv: 0, cat: 'Debugging', t: 'Midnight Memory Creep', d: 'A service passes 5-minute load tests easily, yet crashes with Out-Of-Memory every 36 hours in production.', c: [['Run a multi-hour soak test with heap snapshots to spot retained objects and unclosed listeners', 25, 5, 'Soak testing + heap diffing catches gradual memory leaks that short bursts completely hide.'], ['Schedule a cron job to reboot the server every 12 hours forever', 7, -3, 'Cron reboots hide leaks until a traffic spike doubles the leak rate.'], ['Double the server RAM and close the ticket', 5, -3, 'More RAM just postpones the exact same crash by a day.']] },
  { lv: 1, cat: 'Debugging', t: 'The Silent Deadlock', d: 'Two background workers transfer balances between accounts and occasionally freeze forever when transferring A->B and B->A at the same millisecond.', c: [['Enforce one strict global lock ordering (always lock lower account ID first) and add a concurrency test', 25, 5, 'Global lock ordering breaks circular wait mathematically and eliminates the deadlock.'], ['Add a random 200ms sleep before locking', 6, -3, 'Sleeps shrink the race window without fixing the deadlock — it will return under load.'], ['Remove the locks entirely', 2, -7, 'Removing locks introduces lost-update balance corruption.']] },
  { lv: 1, cat: 'Delivery', t: 'Git Bisect Mystery', d: 'A subtle rounding bug appeared sometime in the last 64 commits. Nobody remembers touching pricing.', c: [['Run git bisect with a 5-line automated repro script to pinpoint the exact commit in 6 steps', 25, 4, 'Binary search across commit history finds the exact culprit in O(log n) steps with zero guesswork.'], ['Read all 64 diffs manually from newest to oldest', 9, -1, 'Linear manual reading wastes hours when git bisect finds it in 2 minutes.'], ['Guess the author based on who committed last Friday', 4, -4, 'Guessing blames innocent commits and stalls the real fix.']] },
  { lv: 2, cat: 'Production', t: 'Cache Stampede at Noon', d: 'When a popular homepage cache key expires at 12:00 PM sharp, 4,000 concurrent requests miss simultaneously and crush the primary database.', c: [['Add single-flight request coalescing, jittered TTLs, and serve stale-while-revalidate on refresh', 25, 5, 'Request coalescing + jittered TTLs ensure only one DB query refreshes the key while 3,999 callers stay fast.'], ['Remove caching altogether', 5, -4, 'Dropping the cache pushes all 4,000 RPS permanently onto the database.'], ['Set TTL to 10 years', 6, -3, 'Never expiring causes permanent stale data bugs.']] },
  { lv: 2, cat: 'Delivery', t: 'Canary Gone Sideways', d: 'Your new 10% Kubernetes canary rollout shows p95 latency doubling and 5xx rising to 4%, while 90% v1 pods stay spotless.', c: [['Halt the rollout and trigger automated rollback to 100% v1 immediately, then diff canary traces', 25, 5, 'Canaries exist to cap blast radius at 10% and roll back in seconds before 100% of users feel pain.'], ['Push to 100% anyway so all pods run the same version', 2, -7, 'Promoting a failing canary turns a 10% blip into a full Sev-1 outage.'], ['Wait two hours to gather more error samples', 5, -4, 'Ten percent of customers failing for two hours burns your entire monthly error budget.']] },
  { lv: 3, cat: 'Design', t: 'Dual-Write Event Loss', d: 'Your checkout service commits to Postgres and then publishes an OrderPaid event to Kafka. During broker blips, orders commit without ever sending receipts.', c: [['Implement the Transactional Outbox pattern (commit order + outbox row in 1 ACID TX) with idempotent consumers', 25, 5, 'Atomic local DB commits + outbox relay guarantee reliable event delivery with zero dual-write loss.'], ['Wrap the Kafka publish in try/catch and log a warning', 6, -3, 'Swallowing publish failures still loses customer receipts silently.'], ['Remove Postgres transactions', 2, -6, 'Dropping ACID guarantees corrupts financial records.']] },
  { lv: 3, cat: 'Production', t: 'LLM Agent Runaway Bill', d: 'An internal AI troubleshooting agent got stuck retrying a 503 tool call 90 times in a loop and burned $400 of tokens on one ticket.', c: [['Enforce hard max-step & token budgets, deterministic loop detection, and route through an AI Gateway with TPM limits', 25, 5, 'Bounded step/token caps + AI Gateway quotas make runaway spend impossible.'], ['Ask the LLM in the system prompt "please do not spend much money"', 5, -4, 'Cost controls belong in deterministic code and gateway limits, never prompt wishes.'], ['Turn off all logging so nobody sees the bill', 2, -7, 'Hiding telemetry turns a $400 bug into a $40,000 invoice.']] },
  { lv: 4, cat: 'Design', t: 'Multi-Tenant RAG Leak', d: 'A pilot AI assistant answered Tenant A’s question using a policy PDF uploaded by Tenant B because both lived in one shared vector index.', c: [['Enforce mandatory tenant_id partition filters in the database query layer before retrieval plus PII/secret scrubbing', 25, 6, 'Deterministic DB-level tenant isolation guarantees zero cross-tenant leakage — never trust prompts for security.'], ['Add "do not mention other companies" to the system prompt', 3, -7, 'Prompt instructions are easily bypassed and cannot enforce tenant isolation.'], ['Disable search completely', 6, -2, 'Fixing the mandatory query filter preserves the feature securely.']] },
  { lv: 4, cat: 'Strategy', t: 'Alert Fatigue & Burn Rates', d: 'On-call engineers received 140 CPU > 70% pages last week, and 96% self-resolved without user impact. Morale is cratering.', c: [['Replace noisy cause-based CPU pages with multi-window SLO error-budget burn-rate alerts tied to real user impact', 25, 5, 'Paging on symptoms (SLO burn) cuts noise 95% while keeping dashboards ready for fast diagnosis.'], ['Tell on-call engineers to toughen up and mute notifications', 3, -6, 'Burnout causes people to miss the one real Sev-1 hiding in the noise.'], ['Raise the CPU alert from 70% to 71%', 5, -3, 'Tweaking a bad metric by 1% still pages on harmless load spikes.']] },
  { lv: 5, cat: 'Strategy', t: 'Global Active-Active Reality Check', d: 'An executive asks for "100% zero-downtime Active-Active across 5 continents" for an internal reporting app with 400 users.', c: [['Align on realistic RPO/RTO targets, price Active-Active replication complexity honestly, and propose Warm Standby with tested failover GameDays', 25, 5, 'Matching topology to actual business RPO/RTO avoids massive operational complexity and cost where Warm Standby shines.'], ['Say yes immediately and start building 5-region multi-master Postgres', 4, -5, 'Multi-region conflict resolution for a 400-user internal app burns years of engineering leverage.'], ['Say high availability is impossible', 6, -3, 'Principals present right-sized reliability options with clear costs and recovery guarantees.']] },
  { lv: 5, cat: 'Leadership', t: 'Funding Critical Debt Paydown', d: 'Legacy deploy tooling costs 40 engineering hours every week, yet product leadership keeps rejecting "refactor the pipeline" requests.', c: [['Quantify delivery drag in dollars/lead-time/outage risk and propose an incremental 20% paved-road roadmap with measurable milestones', 25, 5, 'Translating technical drag into business outcomes and incremental milestones wins lasting executive sponsorship.'], ['Demand a 6-month feature freeze with zero metrics', 5, -4, 'Unmeasured feature freezes get rejected — tie paydown to visible business risk and velocity gains.'], ['Refactor secretly on weekends', 4, -4, 'Heroic weekend rewrites do not scale and hide organizational investment trade-offs.']] },
];

export const HELP_TASKS = [
  { t: 'Blocked on a Flaky Test', d: "Renee's pipeline is red for the third time today on a test she didn't touch. She's about to re-run it a fourth time.", c: [['Tell her to keep re-running until it passes', 4, -4, 'A fourth blind re-run teaches the pipeline to cry wolf. Flakes need evidence, not luck.'], ['Pair for 15 minutes: pull the failure logs, check for shared state and timing assumptions, and quarantine it with a ticket if it reproduces', 15, 4, "You unblocked her and attacked the flake properly — reproduce, evidence, owner. That's the help she actually needed."], ["Fix it yourself tonight so her sprint isn't affected", 8, -1, 'Kind, but it hides the problem and makes you the permanent flake department. Pairing beats rescuing.']] },
  { t: "Review Request: 'Quick Look?'", d: "Kev's PR is 40 lines but touches the payment retry logic. He wants a fast approve before lunch.", c: [["Approve quickly — it's only 40 lines", 3, -5, "Small diffs in payment logic are exactly where careful reviews pay rent. 'Quick look' is how retry storms get merged."], ['Read it now, focus on idempotency and retry caps, and leave one specific question about the timeout value', 15, 4, "Fast and rigorous aren't opposites. You reviewed the risk surface, not the line count."], ['Defer it to Omar — payments are above your pay grade', 7, -2, "Deferring everything risky means never growing into it. Review what you can and name what you'd want a second pair of eyes on."]] },
  { t: 'Stuck on a Merge Conflict', d: 'A new teammate has been fighting a merge conflict for two hours and is quietly panicking.', c: [['Resolve it for them in five minutes and move on', 8, -1, "Fast rescue, slow learning — they'll panic again next sprint. Doing it with them costs ten minutes and pays back forever."], ['Sit with them, talk through both versions, and let them drive the resolution while you narrate the checks', 15, 4, 'They kept ownership, learned the workflow, and now trust the team enough to ask earlier next time.'], ['Suggest they restart the branch from scratch', 5, -3, 'Restarting throws away context and teaches avoidance. Conflicts are information about parallel work, not failures.']] },
  { t: "'Can You Just Check My Query?'", d: "Kev's dashboard query is slow and he wants a second opinion before Mitch's surprise demo.", c: [['Rewrite it completely and send it back', 8, -1, 'A full rewrite without explanation is a dead end for learning and a review risk for you.'], ['Run EXPLAIN together, spot the sequential scan, and suggest the index and the batched lookup', 15, 4, 'You taught the diagnostic, not just the fix — and the demo now loads on evidence, not hope.'], ['Say it looks fine — the demo data is small anyway', 4, -4, 'Demo data hides production pain. The query will meet real data eventually, in front of a bigger audience.']] },
];

export const DESIGN_TASKS = [
  { t: 'Whiteboard: Cache or Not?', d: 'Omar is sketching a hot product page. Someone proposes caching everything for an hour to make it fast.', c: [['Cache everything — speed first', 5, -3, 'An hour of stale prices and stock is a correctness bug wearing a performance costume.'], ['Cache the slow-changing parts (descriptions, images), keep price and stock live, and set a short TTL with invalidation on updates', 15, 4, "You split the page by change-rate — the classic move. Fast where it's safe, fresh where it matters."], ['No caching at all — correctness only', 8, -1, 'Safe but slow, and the page stays a top latency offender. The right answer is selective, not absolute.']] },
  { t: 'Whiteboard: Split the Monolith?', d: 'A sketch shows the billing module circled in red. The question: extract it now, or wait?', c: [['Extract it this sprint, big-bang', 4, -5, 'Big-bang extraction of billing is how quarters disappear. Revenue code moves in slices, behind flags, with parallel runs.'], ['Strangler approach: route one billing flow at a time to the new service, run both in parallel, cut over per flow', 15, 5, 'Incremental, reversible, revenue-safe. The whiteboard now shows a migration, not a leap of faith.'], ['Wait forever — the monolith works', 5, -3, "'Works' ages badly. A planned migration beats a forced one during an outage."]] },
  { t: 'Whiteboard: API Versioning', d: 'Two client teams consume your API. A breaking change is needed. The board has three arrows and a question mark.', c: [['Ship the breaking change and tell teams to upgrade', 3, -6, 'Breaking consumers silently is how platform teams lose the room for a year.'], ['Add v2 alongside v1, publish a migration guide and a deprecation date, and track adoption before removing v1', 15, 4, 'Versioning with a sunset path respects consumers and still moves the API forward.'], ['Never change the API again', 5, -3, 'Freezing the API freezes the product. Evolve it — with a contract and a clock.']] },
  { t: 'Whiteboard: Where Does This State Live?', d: 'A design sketch needs session state. Options on the board: in-memory per server, a shared cache, or the database.', c: [["In-memory — it's fastest", 5, -3, 'In-memory state dies with the instance and breaks behind a load balancer. The first deploy becomes a logout storm.'], ['Shared cache with the database as source of truth, and TTLs matched to how stale a session may be', 15, 4, 'You placed state by its consistency and lifetime needs — the actual design question — not by raw speed.'], ['Put everything in the database, always', 8, -1, 'Correct but heavy for hot session reads. Right tool per access pattern is the senior instinct.']] },
];

export const CODE_TASKS = [
  { code: 'for (const u of users) {\n  u.orders = await db.ordersFor(u.id);\n}', q: "This loop loads a user list page. What's the core problem?", c: [["Nothing — it's readable and correct", 4, -3, 'Readable, yes. It also fires one query per user — the classic N+1 that melts databases at scale.'], ['N+1 queries: batch the order lookup into one query keyed by user ids', 15, 4, 'One batched query replaces hundreds of round trips. Same output, fraction of the load.'], ['The variable name `u` is too short', 7, 0, 'Style points are real but minor. The production fire is the query pattern, not the naming.']] },
  { code: "if (user.role == 'admin') grantAccess();", q: 'Spot the security smell in this access check.', c: [['Loose equality `==` can coerce unexpected values — use strict checks and a central authorization helper', 15, 4, 'Authorization scattered and loosely typed is how privilege bugs happen. Strict, central, tested.'], ['The function name grantAccess is too long', 5, 0, "Naming isn't the risk here. The check guarding admin access is."], ['It should be a switch statement', 6, -1, "Restyling the check doesn't harden it. The issue is coercion and scattered auth logic."]] },
  { code: 'try { await chargeCard(order); }\ncatch (e) { /* ignore */ }', q: 'What happens when payments fail with this code?', c: [['Failures are swallowed: log, surface an error state, and make the charge idempotent before any retry', 15, 5, "Silent catch blocks turn failed payments into 'successful' orders. Observability plus idempotency is the fix."], ["Nothing bad — try/catch means it's handled", 3, -5, "An empty catch is not handling; it's hiding. The order proceeds as if money moved."], ['Add three automatic retries inside the catch', 7, -2, 'Retrying a charge without an idempotency key can double-charge customers. Fix visibility first, then retry safely.']] },
  { code: 'const total = items.reduce((a,i)=>a+i.price,0);\n// TODO: add tax later', q: 'The TODO shipped six months ago. Tax was never added. Best next step?', c: [['Leave it — totals are close enough', 2, -6, "Undercharging tax is a compliance problem, not a rounding error. 'Close enough' compounds daily."], ['Raise it today as a tracked bug with the revenue impact estimated, and add the tax calculation behind tests', 15, 4, "You surfaced a sleeping liability with numbers attached and a tested fix path. That's ownership."], ['Quietly add tax in your next unrelated PR', 6, -3, 'Sneaking financial logic into unrelated changes skips review exactly where review matters most.']] },
  { code: 'setTimeout(()=>{ submitForm(); }, 2000);', q: 'A test uses this fixed sleep to wait for a form. Why is it flaky?', c: [['Fixed sleeps race the real work: wait on a condition (element visible / request done) with a timeout instead', 15, 4, "Condition-based waits are fast when things are fast and honest when they're slow. Sleeps are neither."], ['Increase the sleep to 5000 to be safe', 6, -3, 'Longer sleeps make suites slower and still flaky on a bad day. You treated the symptom, not the race.'], ['The test framework is just buggy', 4, -2, 'Blaming the framework skips the actual race in the test. Deterministic waits fix it.']] },
  { code: "app.get('/user/:id', (req,res)=>{\n  db.query('SELECT * FROM users WHERE id=' + req.params.id);\n});", q: 'Review this endpoint. The headline issue?', c: [['SQL injection: user input is concatenated into the query — parameterize it', 15, 5, 'This is the textbook injection hole. Parameterized queries make the input data, never code.'], ['It should use POST instead of GET', 5, -2, 'Method choice is a style point here; the exploitable query is the emergency.'], ['SELECT * is slightly wasteful', 7, -1, 'True and minor. Column lists matter — after the endpoint stops being injectable.']] },
];

export const TERM_CMDS = [
  { cmd: 'git status', out: ['On branch feature/checkout-fix', "Your branch is up to date with 'origin/main'.", 'nothing to commit, working tree clean'] },
  { cmd: 'npm test', out: ['Running 214 tests…', '✓ 213 passed', "✗ 1 failed: checkout.spec — 'applies discount'", 'Tip: check the Visual Guide -> Quality & Testing.'] },
  { cmd: 'kubectl get pods', out: ['api-server-7d9f   1/1   Running   0   3d', 'worker-5c21       1/1   Running   2   3d', 'cache-0           1/1   Running   0   5d'] },
  { cmd: 'EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id=42;', out: ['Seq Scan on orders  (rows=4012000)  actual time=8912.4ms', 'Recommendation: CREATE INDEX idx_orders_user ON orders(user_id);'] },
  { cmd: 'tail -n 3 app.log', out: ['10:02:11 INFO  request completed 200 /health', '10:02:14 WARN  slow query 1.2s /orders', '10:02:15 INFO  deploy v482 finished'] },
  { cmd: 'whoami', out: ['future-principal — keep shipping clean decisions.'] },
];

export const CHAT_SEED = [
  { from: 'Penny (Reception)', text: 'Morning! Mitch brought donuts for standup and then accidentally ate half before 9:05.' },
  { from: 'Renee (QA Lead)', text: 'Checkout suite went green overnight — still watching that 3 AM flake.' },
  { from: 'On-call bot', text: 'Reminder: API error budget is at 82% for the month.' },
];

export const CODE_CHALLENGES = [
  {
    id: 'chal-sqli',
    title: 'Spot & Fix: Parameterized SQL',
    lang: 'SQL / Node',
    lessonId: 'sec-owasp',
    lines: [
      'export async function findInvoice(db, invoiceId) {',
      '  const sql = "SELECT id, total FROM invoices WHERE id = " + invoiceId;',
      '  const rows = await db.query(sql);',
      '  return rows[0] || null;',
      '}',
    ],
    bugLine: 1,
    prompt: 'Click the vulnerable line above, then choose the safest fix:',
    options: [
      'Use parameterized placeholder: db.query("SELECT id, total FROM invoices WHERE id = $1", [invoiceId])',
      'Wrap invoiceId in .trim() so spaces are stripped',
      'Rename the table to invoices_v2',
    ],
    correct: 0,
    explain: 'Parameterized queries separate SQL syntax from user data, stopping SQL injection completely.',
  },
  {
    id: 'chal-n1',
    title: 'Spot & Fix: N+1 Query Loop',
    lang: 'TypeScript',
    lessonId: 'indexes',
    lines: [
      'async function loadTeamSummaries(db, teamIds) {',
      '  const out = [];',
      '  for (const id of teamIds) {',
      '    out.push(await db.query("SELECT * FROM tickets WHERE team_id = $1", [id]));',
      '  }',
      '  return out;',
      '}',
    ],
    bugLine: 3,
    prompt: 'Click the line causing an N+1 database round-trip storm, then pick the fix:',
    options: [
      'Batch with one query: WHERE team_id = ANY($1) and group in memory',
      'Add console.log(id) inside the loop',
      'Wrap the for-loop in setTimeout()',
    ],
    correct: 0,
    explain: 'Batching with WHERE team_id = ANY($1) collapses 100 round trips into 1 indexed query.',
  },
  {
    id: 'chal-deadlock',
    title: 'Spot & Fix: Circular Lock Deadlock',
    lang: 'JavaScript',
    lessonId: 'concurrency-async',
    lines: [
      'async function transfer(fromAcct, toAcct, amount) {',
      '  await lock(fromAcct.id);',
      '  await lock(toAcct.id); // Thread B calls transfer(B, A) simultaneously!',
      '  fromAcct.balance -= amount; toAcct.balance += amount;',
      '}',
    ],
    bugLine: 2,
    prompt: 'Click the line where opposite-order locking creates a deadlock, then pick the fix:',
    options: [
      'Always lock accounts in one strict global order (lower ID first, higher ID second)',
      'Retry forever inside a while(true) loop',
      'Delete both lock() calls',
    ],
    correct: 0,
    explain: 'Global lock ordering breaks the circular-wait condition mathematically.',
  },
  {
    id: 'chal-leftjoin',
    title: 'Spot & Fix: Accidental INNER JOIN',
    lang: 'SQL',
    lessonId: 'sql-joins',
    lines: [
      'SELECT u.name, COUNT(o.id) AS order_count',
      'FROM users u',
      'LEFT JOIN orders o ON o.user_id = u.id',
      'WHERE o.status = \'PAID\'',
      'GROUP BY u.name;',
    ],
    bugLine: 3,
    prompt: 'This query drops users with 0 orders! Click the buggy line and pick the fix:',
    options: [
      'Move o.status = \'PAID\' into the ON clause so unmatched users stay with count 0',
      'Change LEFT JOIN to CROSS JOIN',
      'Remove GROUP BY u.name',
    ],
    correct: 0,
    explain: 'Filtering a right-table column in WHERE turns a LEFT JOIN into an INNER JOIN because NULL != \'PAID\'.',
  },
];

export const QUESTS = [
  {
    id: 'penny_demo',
    npcId: 'penny',
    title: "Penny's Live Demo Rescue",
    summary: 'Penny overheard the VP moving the product demo up by two hours. Help prep a bulletproof golden path.',
    rewardXp: 25,
    rewardRep: 5,
    collectible: 'Golden Demo Clicker',
    steps: [
      { station: 'reception', label: 'Brief with Penny at Reception', prompt: 'Penny whispers: "Mitch promised live real-time charts, and staging Wi-Fi just flickered. What should we prep first?"', choices: [['Pre-seed deterministic demo data + record a crisp 90s fallback video', true, 'Smart! Golden-path data + fallback video beats praying to staging Wi-Fi.'], ['Hope staging holds and improvise live queries', false, 'Penny winces — improvised demos always hit the one broken filter.']] },
      { station: 'whiteboard', label: 'Lock the 3-box story at the Whiteboard', prompt: 'You and Penny sketch the 3-minute exec story at the Whiteboard. What headline leads slide 1?', choices: [['Customer problem, latency win (p95 -62%), and safe rollout plan', true, 'Execs immediately nod — clear outcome first, internals on demand!'], ['47 microservice names in 8pt font', false, 'Too noisy — keep exec decks centered on decisions and impact.']] },
    ],
  },
  {
    id: 'mitch_stapler',
    npcId: 'mitch',
    title: 'Mitch’s "AI-Powered Stapler" Pitch',
    summary: 'Mitch wants to announce an autonomous AI agent before lunch. Guide him toward grounded RAG + guardrails.',
    rewardXp: 25,
    rewardRep: 5,
    collectible: 'World’s Okayest Architecture Mug',
    steps: [
      { station: 'manager', label: 'De-risk the scope in Mitch’s Office', prompt: 'Mitch beams: "Let’s give the AI agent root SQL write access so it feels magical!" Your calm counter-proposal?', choices: [['Start with read-only Hybrid RAG + cited docs + human approval for any writes', true, 'Mitch loves it: "Citations AND zero accidental table drops! Brilliant!"'], ['Sure, ship root SQL access straight to prod', false, 'That is how a chatbot drops the billing table before lunch.']] },
      { station: 'laptop', label: 'Verify guardrails & evals on WorkOS', prompt: 'Before the pilot ships, what single gate proves the AI assistant is actually ready?', choices: [['A 50-case golden eval set checking groundedness, JSON schema validity, and token caps', true, 'Measurable quality beats vibes — Mitch has real numbers for his slide!'], ['Ask it one friendly question and call it shipped', false, 'One happy-path prompt hides hallucinations and prompt injection edge cases.']] },
    ],
  },
  {
    id: 'dale_uptime',
    npcId: 'terry',
    title: "Dale & Terry's Zero-Trust Audit",
    summary: 'Compliance audit week! Lock down database network exposure and verify Sev-1 recovery readiness.',
    rewardXp: 30,
    rewardRep: 6,
    collectible: 'Uptime Shield Trophy',
    steps: [
      { station: 'server', label: 'Inspect Private Endpoints in the Server Room', prompt: 'Terry points at a flashing amber alert: "Staging SQL still allows public IPs with a shared password." Best fix?', choices: [['Disable public access, enable Private Endpoint + Managed Identity RBAC', true, 'Defense-in-depth locked in! Terry gives a rare approving nod.'], ['Change the shared password from admin123 to admin124', false, 'Public exposure + static shared passwords will fail any security audit.']] },
      { station: 'server', label: 'Run a Sev-1 War Room Drill', prompt: 'Time to prove our runbook actually works before audit sign-off. How do you validate DR?', choices: [['Run a timed GameDay failover / War Room drill and log exact RTO', true, 'Untested DR is not DR — your drill passed with 90-second recovery!'], ['Sign the checklist without testing failover', false, 'Paper compliance breaks the minute a real zone goes dark.']] },
    ],
  },
  {
    id: 'omar_rfc',
    npcId: 'omar',
    title: "Omar's Cross-Team RFC Sprint",
    summary: 'Three teams built incompatible queues. Co-author a crisp RFC and align everyone on a paved road.',
    rewardXp: 30,
    rewardRep: 6,
    collectible: 'Framed Blueprint Plaque',
    steps: [
      { station: 'teammate', label: 'Gather constraints at the Teammate Desk', prompt: 'Three teams disagree on the shared event bus. What unlocks alignment fastest?', choices: [['Meet each team lead 1:1 to list real constraints & migration costs before proposing one paved road', true, 'Listening first surfaced two hidden SLA requirements — everyone buys in!'], ['Publish a surprise mandate banning their existing queues Monday', false, 'Mandates without discovery trigger silent workarounds.']] },
      { station: 'whiteboard', label: 'Close the RFC decision at the Whiteboard', prompt: 'Comments on the RFC stalled for 10 days. How do you get a real decision?', choices: [['Book a 45-min decision review with named deciders and write both decision + dissent into the doc', true, 'Clean Staff+ execution: clear record, shared ownership, zero lingering ambiguity!'], ['Leave the doc open indefinitely until everyone replies', false, 'Silence is not review — named deciders and a deadline move orgs forward.']] },
    ],
  },
];

export const MAIL_SEED = [
  { from: 'eng-all@', subj: 'Deploy freeze Friday 2–4 PM', body: 'Platform maintenance window. Plan deploys around it.' },
  { from: 'learning@', subj: '90 Visual Diagrams & Live Sandboxes open!', body: 'Animated lessons + interactive sandboxes for DSA, SQL, Protocols, DevOps, AI, MCP & Principal strategy are live.' },
  { from: 'penny@reception', subj: 'Office snacks restocked', body: 'Break room on floor 3. Kev is already on his way.' },
  { from: 'mitch@mgr', subj: 'Great work this sprint!', body: 'Your ticket judgment has been noticed. Swing by my office for our 1:1!' },
];

export const EVENTS = [
  { type: 'outage', minLv: 0, station: 'server', timer: 75, t: 'SEV-2: API Error Spike', d: 'Monitoring just lit up: API error rate is 18% and climbing. Users are hitting failures. Get to the SERVER ROOM.', c: [['Post in the incident channel, check the last deploy, and roll back the suspect change first', 25, 6, 'Textbook: communicate, mitigate, then root-cause. Errors fall within minutes and the postmortem has a clean timeline.'], ['Start reading application logs line by line on your laptop', 8, -3, 'Logs matter — after mitigation. While you read, users kept failing. Incident order: comms, mitigate, diagnose.'], ['Wait 10 minutes to see if it recovers on its own', 2, -7, "It didn't. Error budgets and user trust burned while the dashboard screamed. Sev events pay for speed."]] },
  { type: 'outage', minLv: 2, station: 'server', timer: 75, t: 'SEV-1: Database Primary Down', d: 'The primary database just failed over — and the replica is lagging badly. Writes are erroring. SERVER ROOM, now.', c: [['Declare the incident, page the DBA rotation, and switch reads to the replica while writes queue safely', 25, 6, 'You contained user impact and got specialists moving in parallel. Declaring early is what makes Sev-1s short.'], ['Restart the primary yourself immediately', 5, -5, 'Restarting a failed primary without diagnosis can corrupt the failover you already have. Heroics are not a runbook.'], ["Tell users it's 'scheduled maintenance'", 2, -8, 'Lying in a status update destroys more trust than the outage. Honest, timed updates are the job.']] },
  { type: 'security', minLv: 1, station: 'server', timer: 60, t: 'Security Alert: Impossible Login', d: 'Terry flags an admin account logging in from two continents within ten minutes. Head to the SERVER ROOM.', c: [['Freeze the account, preserve the session logs, and hand the timeline to the security team', 25, 6, "Contain first, preserve evidence, escalate with facts. The account can be restored; a breach window can't be un-happened."], ["Message the account owner asking if they're travelling", 10, -2, "Polite, but if it's an attacker you've just tipped them off while the session stays live. Freeze first, ask second."], ['Ignore it — probably a VPN quirk', 2, -7, "'Probably' is not a security posture for an admin account. This alert existed precisely for this pattern."]] },
  { type: 'chat', minLv: 0, station: 'laptop', timer: 45, t: 'Urgent Ping: VP of Product', d: 'Your laptop buzzes: the VP of Product needs the launch metric definition confirmed before a board call. Open your LAPTOP -> Chat.', c: [['Reply with the definition, the dashboard link, and the exact date range it uses', 20, 5, 'Precise, sourced, and fast — the reply she can paste into the board deck without a follow-up.'], ["Reply 'looks good to me'", 4, -4, 'A vague approval on a board metric is how wrong numbers get presented to directors.'], ['Wait until after standup to reply', 6, -3, "The board call didn't wait. Urgent pings with deadlines get deadline-speed answers."]] },
  { type: 'build', minLv: 0, station: 'laptop', timer: 60, t: 'Build Broken on Main', d: 'CI just went red on main after the last merge — the whole team is blocked. Open your LAPTOP and fix it in Tickets/Code.', c: [['Revert the breaking merge first to unblock the team, then fix forward with the author', 20, 5, "Revert restores the team's flow in minutes; the fix gets proper time and review instead of panic-patching."], ['Hot-fix directly on main without review to save time', 7, -3, 'Unreviewed fixes to a broken main break it in new, exciting ways. Unblock first, fix properly second.'], ['Announce that whoever broke it should fix it, and wait', 4, -4, 'Ownership beats blame. The team stayed blocked while the message did nothing.']] },
  { type: 'demo', minLv: 1, station: 'manager', timer: 60, t: 'Surprise Demo Request', d: "Mitch just promised leadership a live demo of the new feature — in one hour. Go to MITCH'S OFFICE to prep.", c: [['Agree a tight script: the golden path only, pre-loaded data, and a recorded fallback if the network misbehaves', 20, 5, 'Great demos are engineered: one path, rehearsed data, and a plan B. Leadership sees confidence, not gambling.'], ['Wing it — you know the feature well enough', 6, -3, 'Live demos punish improvisation. The one untested path is the one the VP will ask about.'], ['Decline — demos are not engineering work', 3, -5, "Visibility is part of the job at every level. Declining hands your team's work to someone else's narrative."]] },
  { type: 'review', minLv: 0, station: 'teammate', timer: 45, t: 'Teammate Blocked: Release Gate', d: 'Renee is blocked: her release needs a review in the next hour or the launch slips. Get to the TEAMMATE DESK.', c: [['Drop your current ticket, review hers carefully now, and note your context switch in your own ticket', 20, 4, 'Unblocking a launch outranks your queue order — and the note keeps your own work resumable.'], ["Tell her you're mid-ticket and she should find someone else", 5, -3, 'Someone else is also mid-ticket. Teams that pass blocked work around ship late together.'], ["Skim-approve it so the release isn't blocked", 3, -6, 'A rubber stamp at a release gate is how incidents get scheduled. Fast review does not mean shallow review.']] },
  { type: 'design', minLv: 3, station: 'whiteboard', timer: 60, t: 'Exec Walkthrough Moved Up', d: 'The architecture review you expected next week is happening this afternoon. Leadership wants the diagram and trade-offs at the WHITEBOARD.', c: [['Re-draw the diagram around decisions and trade-offs, with the rejected options and why on the side', 20, 5, 'Executives fund decisions they understand. Showing the road not taken — and its price — is what makes your road credible.'], ['Reuse the most detailed engineering diagram you have', 7, -2, "A 40-box internals diagram answers questions leadership isn't asking. Audience first, detail on demand."], ['Ask to postpone until the design is final', 4, -4, "Designs are never 'final'. Walking leaders through current thinking early is how big reviews go well."]] },
];

export const EVENT_LEARN = {
  outage: 'Incident command',
  security: 'Incident command',
  chat: 'Estimation',
  build: 'Rollback',
  demo: 'Design review',
  review: 'Code review',
  design: 'Design review',
};

export const ACHIEVEMENTS = [
  { id: 'first_ticket', name: 'First Steps', desc: 'Close your first ticket.' },
  { id: 'incident_hero', name: 'Incident Hero', desc: 'Resolve 3 sudden events.' },
  { id: 'flawless_day', name: 'Flawless Day', desc: 'Close 3+ tickets in a day with no costly answers.' },
  { id: 'climber', name: 'Climber', desc: 'Earn 3 promotions.' },
  { id: 'coffee_powered', name: 'Coffee Powered', desc: 'Use the coffee machine on 3 different days.' },
  { id: 'mentor', name: 'Mentor', desc: 'Help teammates at their desk 3 times.' },
  { id: 'bookworm', name: 'Bookworm', desc: 'Complete 5 Visual Guide lessons.' },
  { id: 'quiz_ace', name: 'Quiz Ace', desc: 'Answer 5 lesson quizzes correctly.' },
  { id: 'scholar', name: 'Scholar', desc: 'Master 10 concepts from tickets and events.' },
  { id: 'diagram_reader', name: 'Diagram Reader', desc: 'Complete 10 animated visual lessons.' },
  { id: 'systems_thinker', name: 'Systems Thinker', desc: 'Complete 25 animated visual lessons.' },
  { id: 'streak_keeper', name: 'Standup Streak', desc: 'Complete Morning Standup flashcards on 3 days.' },
  { id: 'whiteboard_architect', name: 'Whiteboard Architect', desc: 'Pass an interactive System Design Whiteboard review.' },
  { id: 'war_room_commander', name: 'War Room Commander', desc: 'Win a 60-second Sev-1 Incident War Room drill.' },
];

export const CONCEPTS = {
  'The 3 AM Flake': { term: 'Flaky test', c: 'A flaky test passes and fails on the same code due to shared mutable state, fixed sleeps, or order dependence. Log seeds & timing, reproduce in a loop, and remove nondeterminism.' },
  "Reproduce This (You Can't)": { term: 'Bug report', c: 'A reproducible bug report includes build version, environment, exact steps, expected vs actual behavior, and logs or a recording.' },
  'Automate Everything?': { term: 'Test pyramid', c: 'Automate frequent, high-risk, deterministic checks at the bottom (unit) and keep slow judgment-heavy exploration human.' },
  'The Test That Lies': { term: 'Mock', c: "Mock at external boundaries you don't own (networks, clocks, payments), never the behavior under test." },
  'Test Data Chaos': { term: 'Test isolation', c: 'Isolated tests create uniquely-named data and clean up in teardown so runs never collide.' },
  'Coverage Theater': { term: 'Code coverage', c: 'Coverage is a flashlight to spot untested high-risk paths, never a vanity percentage target.' },
  'Your First Feature': { term: 'Acceptance criteria', c: 'Written testable conditions agreed up front eliminate rework and become your test plan for free.' },
  'The 900-Line Review': { term: 'Code review', c: 'Small, single-purpose PRs with clear context get real review, safer rollbacks, and faster merges.' },
  'It Works on My Machine': { term: 'Environment parity', c: 'Pin timezones, locales, seeds, and dependency versions so CI and local tests mean the same thing.' },
  'The Helpful Shortcut': { term: 'Technical debt', c: 'Take technical debt deliberately and record it; extract shared logic when the cost is small.' },
  'Reviewer Said No': { term: 'Code review', c: 'Fix fair comments quickly and bring benchmarks or docs — not heat — to design disagreements.' },
  'Your First On-Call Page': { term: 'On-call', c: 'Acknowledge fast, inspect dashboards and recent deploys, post evidence, and escalate with facts.' },
  'The Deploy That Broke Checkout': { term: 'Feature flag', c: 'Feature flags decouple deploy from release: mitigate customer pain in seconds, then debug safely.' },
  'API for a Partner Team': { term: 'Data minimization', c: 'Return only the fields a caller needs behind a scoped, versioned contract with auth and rate limits.' },
  'The Slow Query': { term: 'Database index', c: 'Batch N+1 lookups, add the missing B-Tree index, and prove the improvement with EXPLAIN.' },
  'Estimate Pressure': { term: 'Estimation', c: 'Expose scope, quality, and date trade-offs honestly by proposing phased options.' },
  'Security Comment, Awkward Silence': { term: 'SQL injection', c: 'Always parameterize SQL queries regardless of author seniority — data must never execute as code.' },
  'Retry Storm': { term: 'Exponential backoff', c: 'Combine exponential backoff with random jitter and a circuit breaker in shared client libraries.' },
  'Design Review: The Notification System': { term: 'Shared platform', c: 'Centralize risky, regulated cross-team capabilities (quotas, opt-outs, templates) once.' },
  'The Struggling Teammate': { term: 'Mentoring', c: 'Address stuck projects early with direct kindness, smaller milestones, and pairing — not silent reassignment.' },
  'Incident Lead': { term: 'Incident command', c: 'The Incident Commander coordinates parallel investigators, comms cadence, and known/unknown/next — without debugging solo.' },
  'Build vs Buy: Auth': { term: 'Build vs buy', c: 'Build what differentiates your product; adopt audited platforms for high-risk undifferentiated plumbing.' },
  'Tech Debt Negotiation': { term: 'Error budget', c: 'Frame reliability work in business numbers (incident hours, toil, churn) paired with clear feature trades.' },
  'The Migration Nobody Wants': { term: 'Strangler fig pattern', c: 'Migrate revenue-critical monoliths incrementally one flow at a time behind flags with parallel validation.' },
  'Three Teams, One Platform': { term: 'Paved road', c: 'Align teams via an RFC onto one supported paved-road platform with clear ownership and on-call boundaries.' },
  'The Cross-Team RFC Nobody Reads': { term: 'RFC', c: 'Name deciders, set a deadline, hold the decision meeting, and write both decision and dissent into the doc.' },
  "Sponsor, Don't Solve": { term: 'Sponsorship', c: 'Use guiding questions, design review, and public credit so other engineers grow into Staff scope.' },
  'The Shiny Rewrite Proposal': { term: 'Rewrite risk', c: 'Demand a concrete problem statement first — targeted fixes often solve 90% of pain in weeks instead of quarters.' },
  'Org-Wide Postmortem Pattern': { term: 'Blameless postmortem', c: 'Fix systemic platform defaults (like automated rollback) so an entire class of incidents stops recurring.' },
  'Hiring Signal vs Roadmap': { term: 'Hiring bar', c: 'Protect long-term hiring quality and solve delivery bottlenecks by sharpening top priorities.' },
  'The Five-Year Bet': { term: 'Decision paper', c: 'Make irreversible-feeling bets legible: options, TCO, exit cost, recommendation, and reversal triggers.' },
  'Org-Wide Design Review': { term: 'Design review', c: 'Publish objective scoring criteria before reviewing competing designs so the best trade-offs win transparently.' },
  'The Executive Trade-Off': { term: 'Estimation', c: 'Give executives ranges with named dependency drivers and decoupled launch options rather than optimistic promises.' },
  'Succession and Bus Factor': { term: 'Bus factor', c: 'Eliminate single-person knowledge silos via paired ownership, walkthroughs, and on-call rotation starting with your own systems.' },
  'AI Platform, Build the Rails': { term: 'Platform guardrails', c: 'Standardize risky layers (access, evals, data safety, cost visibility) while keeping model choice open.' },
  'The Hard No': { term: 'Total cost of ownership', c: 'Price the true lifetime cost and precedent of a fork, and offer a shared-platform alternative.' },
  'Contract Drift Before Launch': { term: 'API versioning', c: 'Consumer-driven contract tests catch breaking schema/field renames in CI before staging or production.' },
  'Midnight Memory Creep': { term: 'Test isolation', c: 'Sustained soak tests with heap profiling uncover slow memory and socket leaks missed by short bursts.' },
  'The Silent Deadlock': { term: 'Code review', c: 'Enforcing a strict global lock acquisition order eliminates circular-wait deadlocks mathematically.' },
  'Git Bisect Mystery': { term: 'Acceptance criteria', c: 'Git bisect pairs a small automated check with binary search to pinpoint the exact regressing commit in O(log n).' },
  'Cache Stampede at Noon': { term: 'Caching', c: 'Single-flight request coalescing, jittered TTLs, and stale-while-revalidate prevent thundering herds on key expiry.' },
  'Canary Gone Sideways': { term: 'Rollback', c: 'Canaries cap blast radius to a small traffic slice and automate fast rollback on error or latency spikes.' },
  'Dual-Write Event Loss': { term: 'Exponential backoff', c: 'The Transactional Outbox commits domain state and event rows in one ACID transaction for reliable at-least-once delivery.' },
  'LLM Agent Runaway Bill': { term: 'Platform guardrails', c: 'Deterministic max-step/token budgets and AI Gateway TPM limits bound agent spend and retry loops.' },
  'Multi-Tenant RAG Leak': { term: 'Data minimization', c: 'Enforce mandatory tenant_id partition filters inside storage queries before retrieved data ever reaches an LLM.' },
  'Alert Fatigue & Burn Rates': { term: 'Error budget', c: 'Multi-window SLO burn-rate alerts page on real user impact instead of noisy self-resolving CPU spikes.' },
  'Global Active-Active Reality Check': { term: 'Decision paper', c: 'Right-size DR topology (Warm Standby vs Active-Active) to real business RPO/RTO targets and test via GameDays.' },
  'Funding Critical Debt Paydown': { term: 'Technical debt', c: 'Translate high-churn tech debt into delivery lead-time, outage risk, and incremental milestones to win funding.' },
};

export const WEATHER = [
  'Soft morning light through the blinds — good day for deep engineering work.',
  'Light rain on the glass. The office hums calm and steady.',
  'Overcast sky over the business park. Ideal debugging weather.',
  'Breezy afternoon — someone pinned a fresh sequence diagram to the whiteboard.',
];

export const STANDUPS = [
  'Standup: Renee is reproducing the 3 AM checkout flake; Kev promises a small PR before lunch.',
  'Standup: API error budget is at 82% — team agrees on feature flags for all risky rollouts.',
  'Standup: Omar is running a whiteboard session at 2 PM. Penny reminds everyone there are biscuits at Reception.',
  'Standup: Mitch says "work smarter, not harder" and points to the 58 animated diagrams in the Visual Guide.',
];
