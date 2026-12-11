/* SDE ARENA v5 — Complete Engineering Career Content (SDET to Principal SDE).
   Original scenarios, architecture blueprints, lessons, quizzes, glossary, and drills. */

export const LEVELS = [
  { id: 0, name: 'SDET', xp: 0, office: 'QA Lab', floorCode: 'FL-01', focus: 'Flaky tests, test automation & deterministic reproduction', accent: '#26d0b1', racks: 1, desks: 3, plants: 1, sofa: false, meeting: false, pods: false },
  { id: 1, name: 'SDE I', xp: 100, office: 'Open-Plan Dev Floor', floorCode: 'FL-02', focus: 'Clean features, small PRs, debugging & first on-call', accent: '#38bdf8', racks: 1, desks: 4, plants: 2, sofa: false, meeting: false, pods: false },
  { id: 2, name: 'SDE II', xp: 220, office: 'Team Pod — Platform', floorCode: 'FL-03', focus: 'API contracts, query plans, security & resilience', accent: '#64a6ff', racks: 2, desks: 4, plants: 3, sofa: true, meeting: false, pods: true },
  { id: 3, name: 'Senior SDE', xp: 360, office: 'Senior Corner Office Row', floorCode: 'FL-04', focus: 'System design, mentoring, incident command & error budgets', accent: '#f5b056', racks: 2, desks: 4, plants: 3, sofa: true, meeting: true, pods: true },
  { id: 4, name: 'Staff SDE', xp: 520, office: 'Staff Floor — Architecture Wing', floorCode: 'FL-05', focus: 'Paved roads, cross-team RFCs, sponsorship & org reliability', accent: '#a78bfa', racks: 3, desks: 4, plants: 4, sofa: true, meeting: true, pods: true },
  { id: 5, name: 'Principal SDE', xp: 700, office: 'Principal Executive Office', floorCode: 'FL-06', focus: 'Multi-year bets, org design, executive trade-offs & AI rails', accent: '#f472b6', racks: 3, desks: 3, plants: 5, sofa: true, meeting: true, pods: true },
];

export const STAGES = ['Backlog', 'In Progress', 'In Review', 'Done'];

export const SOP = {
  Testing: [
    "Reproduce first, fix second — a flake you can't reproduce is a flake you'll meet again.",
    'Quarantine is a tourniquet, not a cure: ticket it, owner it, deadline it.',
    'A good test fails for exactly one reason and reads like a sentence.',
  ],
  Debugging: [
    "Start from the last known-good state and bisect; don't guess in production.",
    'Logs before theories. Timestamps before opinions.',
    'Fix the cause, then add the check that would have caught it.',
  ],
  Delivery: [
    'Small, reviewed, reversible changes ship faster than heroic ones.',
    'Write the test with the code, not after the deadline.',
    "If it isn't in the tracker, it didn't happen — update the ticket.",
  ],
  'Code Review': [
    'Review the code, not the author. Ask questions instead of issuing verdicts.',
    'Block on correctness and security; suggest on style.',
    'Every comment should teach or prevent a bug — ideally both.',
  ],
  Production: [
    'During an incident: communicate first, mitigate second, root-cause third.',
    'Prefer rollback over heroics when users are hurting.',
    'Blameless postmortems: fix systems, not people.',
  ],
  Design: [
    'Write it down. A design doc is a decision your future team can read.',
    'Design for the second team that will own this, not just yours.',
    'Prefer boring technology for exciting problems.',
  ],
  Leadership: [
    'Mentoring multiplies: one unblocked engineer beats ten heroic hours.',
    'Disagree in the doc, commit in the meeting, support in public.',
    'Your calendar is a strategy document — audit it like one.',
  ],
  Strategy: [
    "Optimize for the org's bottleneck, not your team's comfort.",
    'A roadmap is a set of bets with owners and dates, not a wish list.',
    'Say no clearly and early; a slow maybe is the most expensive answer.',
  ],
};

export const CONCEPTS = {
  'The 3 AM Flake': { term: 'Flaky test', c: "A flaky test passes and fails on the same code. Usual causes: shared mutable state between tests, real clocks and sleeps instead of condition waits, test-order dependence, and overloaded CI machines. The cure is evidence: log the seed, inputs and timing, reproduce in a loop, then remove the nondeterminism — never just re-run or delete." },
  "Reproduce This (You Can't)": { term: 'Bug report', c: 'A bug you cannot reproduce is a mystery, not a defect you can fix. Good reproduction needs the build version, environment, exact steps, expected vs actual behavior, and logs or a recording. Asking for those is not stalling — it is how engineering time gets spent on the real fault instead of a ghost.' },
  'Automate Everything?': { term: 'Test pyramid', c: 'Automation ROI is runs multiplied by failure cost. Automate frequent, high-risk, deterministic checks first; keep slow, judgment-heavy exploration manual. The test pyramid captures this: many fast unit tests, fewer integration tests, and a thin layer of end-to-end tests on top.' },
  'The Test That Lies': { term: 'Mock', c: "A mock replaces a collaborator with a scripted double. Mock the thing you are testing and the test can only ever pass — it verifies your assumptions, not the system. Mock at boundaries you don't own (networks, clocks, payments) and test real behavior at the integration points that matter." },
  'Test Data Chaos': { term: 'Test isolation', c: "Tests that share mutable data interfere with each other and with other teams. Isolated tests create uniquely-named data, avoid depending on other tests' leftovers, and clean up in teardown. Isolation is what makes failures reproducible: the data in the failure is exactly the data that test created." },
  'Coverage Theater': { term: 'Code coverage', c: 'Coverage measures which lines executed during tests, not whether the tests would catch a bug. 100% coverage with weak assertions proves almost nothing. Use coverage as a flashlight — find important untested paths, especially error handling and money movement — never as a target to game.' },
  'Your First Feature': { term: 'Acceptance criteria', c: "Acceptance criteria are the testable conditions that define 'done': inputs, outputs, limits, and edge cases, agreed before coding. Writing them into the ticket turns vague requests into a contract — and they become your test plan for free. Most rework is just missing criteria discovered late." },
  'The 900-Line Review': { term: 'Code review', c: 'Review quality collapses as pull requests grow: past a few hundred lines, reviewers skim and defects slip through. Small, single-purpose PRs with a clear description get real scrutiny, safer rollbacks, and faster merges. Splitting work is a review skill, not bureaucracy.' },
  'It Works on My Machine': { term: 'Environment parity', c: "'Works on my machine' usually means an uncontrolled difference: timezone, locale, dependency version, or data. Tests should pin the variables they depend on (explicit timezone, seeded data, locked versions) so a failure means the same thing on every machine, including CI." },
  'The Helpful Shortcut': { term: 'Technical debt', c: 'Copy-pasting logic creates technical debt: every future fix must be made in N places, and one will be missed. Debt is sometimes worth taking for a deadline — but take it deliberately, record it, and prefer the shared abstraction when the cost of extraction is small.' },
  'Reviewer Said No': { term: 'Code review', c: 'Good review culture separates the code from the author. Respond to the fair comments, and dispute the rest with evidence — a benchmark, a doc, a small experiment — not persistence. A reviewer you convince with data becomes an ally; one you out-argue becomes an obstacle.' },
  'Your First On-Call Page': { term: 'On-call', c: 'On-call is a discipline: acknowledge fast, look at dashboards and recent changes, communicate what you find, and escalate with facts when needed. Most pages are not catastrophes, but the habit of responding with evidence is what makes the real ones survivable.' },
  'The Deploy That Broke Checkout': { term: 'Feature flag', c: 'A feature flag decouples deploying code from releasing behavior. When a flagged change hurts users, turning the flag off mitigates in seconds — no rollback build, no redeploy. Incident order is always: mitigate first, root-cause second, with the pressure off.' },
  'API for a Partner Team': { term: 'Data minimization', c: 'Data minimization means an API returns only the fields a caller actually needs. It shrinks breach blast radius, improves performance, and keeps your schema free to evolve. A scoped, versioned contract is the professional default — even for friendly internal callers.' },
  'The Slow Query': { term: 'Database index', c: 'A full table scan reads every row; an index is a sorted lookup structure that finds matching rows directly. The N+1 pattern — one query per item in a list — multiplies scans. Batch the lookup, add the index, and prove it with EXPLAIN before and after.' },
  'Estimate Pressure': { term: 'Estimation', c: "An estimate is a range with assumptions, not a promise. When a date is squeezed, the honest move is to expose the trade-off: scope, quality, or date — the business can pick two. A scoped-down version with the risky part phased later turns a wall into a choice." },
  'Security Comment, Awkward Silence': { term: 'SQL injection', c: 'SQL injection happens when user input is concatenated into a query string, so the input is executed as code. Parameterized queries fix it structurally: the database treats parameters as data, never as SQL. Seniority is irrelevant — an injection hole is an emergency whoever wrote it.' },
  'Retry Storm': { term: 'Exponential backoff', c: "When a service hiccups, synchronized retries from thousands of clients become a second, self-inflicted outage. Exponential backoff spaces retries out over growing intervals, jitter randomizes them so clients don't move in lockstep, and a circuit breaker stops calls to a failing dependency entirely until it recovers." },
  'Design Review: The Notification System': { term: 'Shared platform', c: 'When many teams need the same risky capability — sending email, charging cards, auth — one shared service with quotas, templates, and compliance built in beats N copies. Centralize what is regulated and failure-prone; standardize the contract; leave product logic with the teams.' },
  'The Struggling Teammate': { term: 'Mentoring', c: "Most 'performance problems' at mid level are stuck problems: the work is too big, the blocker is unspoken, or feedback came too late. Direct, kind, specific conversation plus smaller steps and pairing fixes both the project and the person's trajectory — quietly moving their work fixes neither." },
  'Incident Lead': { term: 'Incident command', c: "In a major incident, the incident commander's job is coordination, not debugging: assign roles, run parallel hypotheses, keep a known/unknown/next log, and publish updates on a fixed cadence. Structure is what turns forty smart people in a call into one effective team." },
  'Build vs Buy: Auth': { term: 'Build vs buy', c: "Build what differentiates your product; buy (or adopt) what is undifferentiated and high-risk. Authentication is the classic buy: password storage, MFA, and token rotation are solved, audited problems where a home-grown bug becomes a breach headline." },
  'Tech Debt Negotiation': { term: 'Error budget', c: "Reliability work wins resources when it is argued in business numbers: incident hours, toil time, churn risk. An error budget — the amount of unreliability a service is allowed per period — turns 'engineering wants polish' into a shared, measurable trade with product." },
  'The Migration Nobody Wants': { term: 'Strangler fig pattern', c: 'The strangler fig pattern migrates a system incrementally: route one flow at a time to the new implementation behind flags, run old and new in parallel, and cut over only when each flow proves out. Every step is reversible, which is why it survives contact with revenue-critical systems.' },
  'Three Teams, One Platform': { term: 'Paved road', c: "A paved road is the org's supported, default way to build something — maintained by a platform team so product teams move fast without each reinventing infrastructure. Staff work is often aligning teams onto one paved road with clear ownership and on-call boundaries." },
  'The Cross-Team RFC Nobody Reads': { term: 'RFC', c: 'An RFC (request for comments) is a written proposal with trade-offs, written so a decision can be made and remembered. Silence is not review: name the deciders, set a deadline, hold the decision meeting, and record the decision and the dissent in the doc.' },
  "Sponsor, Don't Solve": { term: 'Sponsorship', c: "Sponsorship is using your credibility to grow someone else's: ask the questions that lead to the answer, review their design, and give them the public credit. Solving it yourself is faster today and caps the org's growth — Staff leverage is measured in other people's wins." },
  'The Shiny Rewrite Proposal': { term: 'Rewrite risk', c: 'Rewrites are the most expensive way to buy most improvements: they freeze roadmaps, re-discover old edge cases as new bugs, and usually underestimate by quarters. Demand the problem statement first — the true pain (one slow path, one unsafe module) often has a fix measured in weeks.' },
  'Org-Wide Postmortem Pattern': { term: 'Blameless postmortem', c: 'A blameless postmortem analyzes the system that allowed an incident, not the person nearest to it. When the same root cause appears across teams, the fix belongs at the platform level — a new default in the shared pipeline prevents the next six incidents, not just the last one.' },
  'Hiring Signal vs Roadmap': { term: 'Hiring bar', c: "Lowering the hiring bar trades this quarter's seats for next year's performance problems, attrition, and senior engineers burning out carrying the load. When dates slip, check the real constraint first — it is usually focus and priority count, not headcount." },
  'The Five-Year Bet': { term: 'Decision paper', c: 'A decision paper makes a big choice legible: options, total cost (including exit cost), risks, a clear recommendation, and the conditions that would change it. Principals are valued for decisions that stay defensible when the future disagrees.' },
  'Org-Wide Design Review': { term: 'Design review', c: 'A fair design review scores competing designs against criteria published in advance — migration cost, security, user impact — so the losing team loses to a scorecard, not to politics. Criteria first, then designs: that order is what makes the outcome stick.' },
  'The Executive Trade-Off': { term: 'Estimation', c: "Executives need ranges with named drivers, not single dates built on the optimistic end of someone else's dependency. Translating engineering reality into options — announce after the vendor milestone, decouple the event from availability — protects credibility without refusing to plan." },
  'Succession and Bus Factor': { term: 'Bus factor', c: 'Bus factor is how many people could be hit by a bus before a system becomes unmaintainable. A factor of one on a critical system is an org risk, fixed by paired ownership, recorded walkthroughs, documentation, and on-call rotation — starting with your own systems, to model it.' },
  'AI Platform, Build the Rails': { term: 'Platform guardrails', c: 'Healthy platform strategy standardizes the risky, undifferentiated layers — access control, evaluation, data handling, cost visibility — and leaves teams free where experimentation matters. Govern the interface and the guardrails, not every choice behind them.' },
  'The Hard No': { term: 'Total cost of ownership', c: "Saying no well means pricing the yes: build cost, maintenance, opportunity cost, and precedent, presented with an alternative that meets the underlying need. A Principal's no protects the platform's future; a flat no without math just makes engineering the department of no." },
};

const LEVEL_PREFIX = ['QA', 'DEV', 'PLAT', 'SYS', 'STF', 'EXC'];

const RAW_TICKETS = [
  /* ---------- SDET (lv 0) ---------- */
  {
    lv: 0, cat: 'Testing', sev: 2, pri: 1, reporter: 'Release Eng', service: 'checkout-e2e',
    t: 'The 3 AM Flake',
    d: 'A checkout test fails about one run in twenty, always at night. The team wants it deleted before the release.',
    analogy: 'Like a smoke alarm that chirps every few nights — ripping out the battery silences the noise, but leaves the kitchen unprotected.',
    c: [
      ['Delete the test — it is blocking the release', 3, -6, 'Deleting it ships the release and the bug. Flakes are signals: this one smells like a timing or shared-state problem.'],
      ['Quarantine it, file a ticket with the failure logs, and start reproducing it locally in a loop', 20, 4, 'Best move. The suite stays trustworthy, the release is unblocked, and the flake now has an owner, evidence, and a deadline.'],
      ['Re-run CI until it goes green and move on', 8, -2, 'Green by luck is not green. The flake will return during a demo, a release, or a holiday — it always does.'],
    ],
  },
  {
    lv: 0, cat: 'Testing', sev: 3, pri: 2, reporter: 'Customer Support', service: 'cart-web',
    t: "Reproduce This (You Can't)",
    d: "A customer reports the app 'sometimes loses my cart'. No steps, no logs, no version. Support wants you to confirm it's a bug today.",
    analogy: "Like a mechanic being told 'my car makes a weird noise sometimes' without bringing the car — you need exact symptoms before tearing down the engine.",
    c: [
      ['Confirm it as a bug so support can close their ticket', 5, -4, 'Confirming an unreproduced bug sends engineering hunting a ghost and teaches everyone that evidence is optional.'],
      ['Ask for the app version, device, and a screen recording, and meanwhile try the top cart flows on the same build', 20, 4, 'You moved the report forward without faking certainty — and your own sweep of the likely flows is real reproduction work.'],
      ["Close it as 'cannot reproduce' immediately", 8, -2, "Closing with zero effort loses a real user problem. 'Cannot reproduce yet, here is what I tried' is a very different answer."],
    ],
  },
  {
    lv: 0, cat: 'Testing', sev: 3, pri: 2, reporter: 'QA Lead', service: 'regression-suite',
    t: 'Automate Everything?',
    d: 'Your lead asks which of the 40 manual regression steps to automate first. The full list takes a tester two days per release.',
    analogy: 'Like automating dishes before automating your once-a-year attic cleaning — automate what repeats often and hurts most when it breaks.',
    c: [
      ['Automate them in list order, top to bottom', 10, 0, 'Order by list position is easy to explain but wastes effort on rare, low-risk flows while the checkout path waits.'],
      ['Automate the highest-risk, most-frequently-run flows first — login, checkout, payments — and keep exploratory testing manual', 20, 4, 'Automation pays back where runs are frequent and failures are expensive. Judgment work like exploratory testing stays human.'],
      ['Automate the easiest ones first to show quick progress', 10, -1, 'Easy wins look good in a demo and save almost no time. The two-day regression stays two days where it hurts.'],
    ],
  },
  {
    lv: 0, cat: 'Debugging', sev: 2, pri: 1, reporter: 'Staging Monitor', service: 'payments-unit',
    t: 'The Test That Lies',
    d: 'A unit test passes, but the feature it covers is visibly broken in staging. The test mocks everything, including the thing it claims to verify.',
    analogy: 'Like testing a parachute by checking that the backpack zipper works — green checkmarks mean nothing if the real mechanism was bypassed.',
    c: [
      ['Leave it — a passing test is a passing test', 3, -5, 'A test that cannot fail is worse than no test: it manufactures confidence. This is how broken features ship with green dashboards.'],
      ['Rewrite the test to exercise the real integration point, watch it fail, then raise the bug it exposes', 20, 5, 'You fixed the safety net and found a real bug with it. That is the entire job of an SDET in one ticket.'],
      ['Mark the test as skipped until someone has time', 8, -2, 'Skipping hides the lie instead of fixing it. If you must skip, file the follow-up and name the risk out loud.'],
    ],
  },
  {
    lv: 0, cat: 'Delivery', sev: 3, pri: 2, reporter: 'Platform Infra', service: 'staging-db',
    t: 'Test Data Chaos',
    d: "Every test run creates users named 'test12345' in the shared staging database. Other teams keep tripping over your data, and cleanup is manual.",
    analogy: 'Like cooking in a shared office kitchen and leaving dirty pans on every burner — clean up your own uniquely labeled dishes after each run.',
    c: [
      ["Keep going — staging is everyone's mess", 5, -3, 'Shared environments are a commons. Leaving your test data behind is littering in a system other teams pay for.'],
      ['Make tests create uniquely-named data and clean up after themselves in a teardown step', 20, 4, 'Self-cleaning, uniquely-scoped test data ends the collisions permanently and makes failures reproducible per run.'],
      ['Ask the platform team to wipe staging every night', 10, 0, 'A nightly wipe helps everyone a little, but your tests still collide all day. Fix your own footprint first.'],
    ],
  },
  {
    lv: 0, cat: 'Testing', sev: 4, pri: 3, reporter: 'Eng Management', service: 'quality-metrics',
    t: 'Coverage Theater',
    d: "Management asks for 100% code coverage. Your team's coverage is 72%, including honest tests of the risky payment module.",
    analogy: 'Like measuring book quality by counting how many pages were flipped rather than checking if the story makes sense.',
    c: [
      ['Write quick tests for trivial getters until the number hits 100%', 8, -3, 'Coverage of trivia inflates the metric and protects nothing. The next outage will not be in a getter.'],
      ["Explain what coverage does and doesn't prove, and propose covering the untested high-risk paths first", 20, 4, "You defended the metric's meaning and redirected effort to risk. Numbers serve the work — not the other way round."],
      ['Refuse — coverage targets are pointless', 8, -2, "Coverage is a useful flashlight even if it's a bad target. Refusing outright loses the chance to aim it at real risk."],
    ],
  },

  /* ---------- SDE I (lv 1) ---------- */
  {
    lv: 1, cat: 'Delivery', sev: 3, pri: 2, reporter: 'Product Manager', service: 'orders-export',
    t: 'Your First Feature',
    d: 'You are assigned a small feature: let users export their order history as CSV. The ticket has no acceptance criteria.',
    analogy: "Like baking a cake when someone just says 'make dessert' — asking 3 quick questions up front avoids baking the wrong thing twice.",
    c: [
      ['Start coding — CSV export is obvious', 8, -2, "'Obvious' features are where scope hides: which orders? which columns? how large a file? You'll rebuild it twice."],
      ['Ask the PM three questions — date range, columns, and file-size limits — then write the acceptance criteria into the ticket before coding', 20, 4, 'Twenty minutes of questions saves days of rework, and the written criteria become your test plan for free.'],
      ['Build the most complete export imaginable, just in case', 6, -2, 'Gold-plating an unclear ticket delays the thing users actually asked for and buries review in unrequested scope.'],
    ],
  },
  {
    lv: 1, cat: 'Code Review', sev: 3, pri: 2, reporter: 'Marco (SDE II)', service: 'billing-api',
    t: 'The 900-Line Review',
    d: 'A teammate sends you a pull request with 900 changed lines, no description, mixing a bug fix with a refactor. You have an hour.',
    analogy: 'Like proofreading a 40-page contract mixed with a grocery list in 10 minutes — split the changes so each one gets real scrutiny.',
    c: [
      ["Approve it — they probably know what they're doing", 3, -5, 'An unreviewed 900-line approval is how bugs and security holes get a rubber stamp with your name on it.'],
      ['Ask them to split it: the bug fix alone first, the refactor separately, with a description of what changed and why', 20, 4, 'Small, single-purpose PRs get real reviews and safe rollbacks. You protected the codebase and taught a habit the whole team benefits from.'],
      ["Reject it with a one-line comment: 'too big'", 10, -1, 'Right instinct, poor delivery. Explain the split you need and offer to pair on it — reviewers teach, not just gatekeep.'],
    ],
  },
  {
    lv: 1, cat: 'Debugging', sev: 2, pri: 1, reporter: 'CI Pipeline', service: 'scheduler-svc',
    t: 'It Works on My Machine',
    d: 'Your fix works locally but fails in CI. The CI logs show a timezone-related assertion error that never happens on your laptop.',
    analogy: 'Like setting a meeting for "3 PM" without saying which time zone — pin the timezone explicitly so every computer agrees.',
    c: [
      ["Change CI's timezone to match your laptop", 5, -4, 'Bending the environment to match your machine hides a real bug that users in other timezones will meet in production.'],
      ['Reproduce locally by setting your machine to UTC, fix the test to use an explicit timezone, and note the gotcha for the team', 20, 5, 'You found the class of bug, not just the instance — and the explicit-timezone fix protects every future test too.'],
      ['Retry the CI job until it passes', 6, -3, 'Retrying teaches the pipeline to cry wolf. Timezone failures are deterministic once you look at them honestly.'],
    ],
  },
  {
    lv: 1, cat: 'Delivery', sev: 3, pri: 2, reporter: 'Sprint Board', service: 'shared-validation',
    t: 'The Helpful Shortcut',
    d: 'To hit a deadline, you could copy-paste a validation function into three places instead of extracting it into the shared module your team maintains.',
    analogy: 'Like keeping three handwritten copies of a phone number — when it changes, you will forget to update one of them.',
    c: [
      ['Copy-paste it — the deadline matters more', 8, -3, 'Three copies means three places to patch the next validation bug. Deadline debt like this compounds quietly and expensively.'],
      ['Extract it into the shared module, update the callers, and note the small delay to your lead with the reason', 20, 3, 'A short, explained delay now prevents a triple bug-fix later. Leads respect engineers who surface trade-offs early.'],
      ['Skip validation entirely for this release', 2, -6, 'Shipping without validation to save an hour trades a deadline for user data corruption. Never the right trade.'],
    ],
  },
  {
    lv: 1, cat: 'Code Review', sev: 3, pri: 2, reporter: 'Ana (Senior SDE)', service: 'search-index',
    t: 'Reviewer Said No',
    d: 'A senior engineer leaves twelve comments on your PR, two of which you believe are wrong. The rest are fair.',
    analogy: 'Like getting feedback on a draft essay — apply the clear fixes immediately, and bring facts (not heat) to discuss the two points you disagree on.',
    c: [
      ['Argue every comment in the thread until they give in', 5, -3, 'Winning a thread war costs you a mentor and still might not ship. Pick the hill that matters and bring evidence.'],
      ['Fix the ten fair ones, and on the two you dispute, reply with your reasoning and a small benchmark or doc link, asking to discuss live', 20, 4, 'You showed coachability and backbone in the right proportions — and data settles design arguments better than persistence.'],
      ['Quietly ignore the two comments and merge', 4, -4, "Merging over a reviewer's open concern without discussion breaks the trust code review runs on."],
    ],
  },
  {
    lv: 1, cat: 'Production', sev: 2, pri: 1, reporter: 'PagerBot', service: 'login-auth',
    t: 'Your First On-Call Page',
    d: '2 AM. An alert fires: error rate on the login service is slightly above normal but users can still log in. You are the new on-call.',
    analogy: 'Like a night security guard hearing a motion beep — check the cameras and log what you see before either ignoring it or pulling the fire alarm.',
    c: [
      ['Ignore it — users are fine and it will probably recover', 4, -5, 'Alerts you ignore train you to ignore the real one. Acknowledge, look, and decide with evidence — that is the job.'],
      ['Acknowledge the page, check the dashboard and recent deploys, and post what you find in the incident channel', 20, 4, 'Calm, visible, evidence-first. Even if it self-recovers, your notes are the trail the next engineer will thank you for.'],
      ['Restart the whole login service immediately', 8, -3, 'Restarting without diagnosis can turn a wobble into an outage and destroys the evidence you needed to find the cause.'],
    ],
  },

  /* ---------- SDE II (lv 2) ---------- */
  {
    lv: 2, cat: 'Production', sev: 1, pri: 1, reporter: 'Alertmanager', service: 'checkout-api',
    t: 'The Deploy That Broke Checkout',
    d: 'Ten minutes after your deploy, checkout errors spike to 30%. The change was behind a feature flag, and a rollback build also exists.',
    analogy: 'Like flipping the circuit breaker off when a new appliance sparks — stop the harm in seconds first, inspect the wiring safely afterward.',
    c: [
      ['Debug the new code live in production while errors climb', 4, -6, 'Users are failing now. Every minute of live debugging is paid for in lost orders and trust.'],
      ['Turn off the feature flag immediately, confirm errors recover, then debug the disabled code with the pressure off', 20, 5, 'Mitigate first, root-cause second — the flag existed for exactly this moment. Now you can debug like a scientist instead of a firefighter.'],
      ['Wait — it might be a coincidence or a traffic spike', 3, -5, 'Correlation with your deploy plus a 30% error rate is not a coincidence to gamble checkout revenue on.'],
    ],
  },
  {
    lv: 2, cat: 'Delivery', sev: 2, pri: 2, reporter: 'Growth Team', service: 'user-profile-api',
    t: 'API for a Partner Team',
    d: "Another team needs an endpoint from your service. They ask for 'all the user data, we'll filter on our side' to save time.",
    analogy: 'Like handing over your entire filing cabinet instead of photocopying the one form someone asked for — share only what is needed.',
    c: [
      ['Send everything — it is an internal team, and it is faster', 4, -5, 'Over-sharing data is how internal tools become breach headlines. Data minimization is not optional just because the caller is friendly.'],
      ['Design a scoped endpoint returning only the fields they need, with auth, rate limits, and a versioned contract you both sign off on', 20, 4, "A narrow, versioned contract protects users, performs better, and won't break them silently when your schema evolves."],
      ['Refuse until they file a formal architecture review', 8, -2, 'Governance matters, but a flat refusal stalls a partner for weeks. Offer the scoped design and review in parallel.'],
    ],
  },
  {
    lv: 2, cat: 'Debugging', sev: 2, pri: 1, reporter: 'Dashboard APM', service: 'analytics-db',
    t: 'The Slow Query',
    d: 'A dashboard page takes 9 seconds to load. Profiling shows one database query doing a full table scan over 4 million rows, once per row in a list.',
    analogy: 'Like reading an entire 4,000-page phone book from page 1 for every single name on a guest list instead of using the alphabetical index.',
    c: [
      ["Add caching on top so users don't notice", 10, -1, "Cache hides today's pain and adds tomorrow's stale-data bugs. An N+1 full-scan pattern will outgrow any cache."],
      ['Fix the query: batch the lookup, add the missing index, and verify with EXPLAIN before and after', 20, 5, 'You removed the cause and proved it with the query plan. The page, the database, and every future caller all get faster.'],
      ['Scale up the database instance', 6, -3, 'Bigger hardware makes a bad query a more expensive bad query. Fix the access pattern first; then size honestly.'],
    ],
  },
  {
    lv: 2, cat: 'Delivery', sev: 3, pri: 2, reporter: 'Product Manager', service: 'launch-roadmap',
    t: 'Estimate Pressure',
    d: 'Your PM asks if a two-week feature can be done in one week for a launch. Your honest estimate is two weeks, maybe ten days if nothing goes wrong.',
    analogy: 'Like being asked to build a two-story house in half the time — offer a sturdy one-story first phase instead of skipping the foundation.',
    c: [
      ['Say yes — something usually works out', 4, -4, 'Hope is not a plan, and a blown launch date discovered at day six is far worse than an honest day-one conversation.'],
      ['Show the breakdown, offer a scoped one-week version with the risky part phased to week two, and let the PM choose the trade-off', 20, 4, "You gave options instead of a wall or a lie. That is what 'senior-level communication' looks like before you hold the title."],
      ['Say no and offer no alternatives', 10, -1, 'A bare no protects your estimate and strands the launch. Bring the trade-offs; let the business own the choice.'],
    ],
  },
  {
    lv: 2, cat: 'Code Review', sev: 1, pri: 1, reporter: 'PR #418', service: 'customer-search',
    t: 'Security Comment, Awkward Silence',
    d: "Reviewing a teammate's PR, you spot user input flowing into a SQL string. They are senior to you and the PR is already a day old.",
    analogy: "Like noticing a master chef accidentally left a gas burner unlit — seniority doesn't make a safety hazard safe to ignore.",
    c: [
      ["Let it go — surely they know what they're doing", 2, -6, 'Injection flaws do not care about seniority. Staying silent makes you a co-author of the vulnerability.'],
      ['Comment respectfully with a concrete exploit example and the parameterized-query fix, offering to pair on it', 20, 5, 'Specific, kind, and unignorable. Showing the exploit makes it a technical fact, not a status contest — and pairing spreads the fix.'],
      ['Escalate straight to your manager without talking to them', 8, -2, 'Escalation without a direct conversation first burns trust. Talk to the author; escalate only if they dismiss a real risk.'],
    ],
  },
  {
    lv: 2, cat: 'Production', sev: 1, pri: 1, reporter: 'SRE Telemetry', service: 'edge-gateway',
    t: 'Retry Storm',
    d: "After a brief outage, your service's clients all retry at once and knock it over again — twice. It is stable now, barely.",
    analogy: 'Like 5,000 people rushing through a store door the exact second it unlocks — space out retries randomly so traffic enters smoothly.',
    c: [
      ['Add more servers and hope the next outage is shorter', 6, -3, "Capacity doesn't fix synchronized retries; the storm just gets bigger. This pattern has a known cure."],
      ['Implement exponential backoff with jitter and a circuit breaker, and add a load test that replays the retry pattern', 20, 5, 'Backoff with jitter desynchronizes the herd, the breaker stops the pile-up, and the load test proves it before production does.'],
      ["Tell client teams to 'retry less' in an email", 8, -2, "Advice without mechanism changes nothing at 3 AM. Put the behavior in the shared client library where it can't be forgotten."],
    ],
  },

  /* ---------- Senior SDE (lv 3) ---------- */
  {
    lv: 3, cat: 'Design', sev: 2, pri: 2, reporter: 'Architecture Guild', service: 'comms-platform',
    t: 'Design Review: The Notification System',
    d: 'Your team must send email, push, and SMS for 12 product teams. A junior proposes building a separate sender inside each product. You are leading the design review.',
    analogy: 'Like having 12 separate mailrooms each buying their own postage machines instead of one shared postal hub with rules and opt-outs.',
    c: [
      ['Approve it — each team moves fastest on its own', 5, -4, 'Twelve senders means twelve unsubscribe bugs, twelve rate-limit incidents, and one very bad day with an email provider.'],
      ['Propose one shared notification service with templates, per-team quotas, and an opt-out registry, and write the design doc for review', 20, 5, 'Centralizing the risky, regulated parts and standardizing the contract is the senior move — and the doc makes the decision durable.'],
      ["Build it yourself over the weekend so it's done right", 6, -3, "Heroics don't scale and teach the team nothing. Your leverage now is design and review, not weekend code."],
    ],
  },
  {
    lv: 3, cat: 'Leadership', sev: 3, pri: 2, reporter: 'Team 1:1 Notes', service: 'team-health',
    t: 'The Struggling Teammate',
    d: "A mid-level engineer on your team has missed two deadlines. In 1:1s they say everything is 'fine'. Their PRs show they are stuck on the hardest part of the project.",
    analogy: 'Like watching a swimmer quietly tiring in deep water — step in kindly with a float and a smaller next lap rather than pulling them from the pool behind their back.',
    c: [
      ['Reassign their work to a stronger engineer quietly', 6, -3, 'Quiet reassignment protects the date and abandons the engineer. They learn they are failing from the rumor mill instead of from you.'],
      ["Have a direct, kind conversation: name what you're seeing, break the stuck work into smaller pieces together, and pair on the first one", 20, 5, "Specific support plus smaller steps fixes both the project and the engineer's trajectory. Most 'performance problems' at this level are stuck problems."],
      ['Wait for the formal review cycle to raise it', 4, -4, 'Six months of silence helps no one. Feedback delayed is growth denied — for them and for the project.'],
    ],
  },
  {
    lv: 3, cat: 'Production', sev: 1, pri: 1, reporter: 'Sev-1 Bridge', service: 'payments-core',
    t: 'Incident Lead',
    d: 'A Severity-1 outage: payments are down. Forty people are in the bridge call, three theories are flying, and the exec team wants an update in 10 minutes.',
    analogy: 'Like an air-traffic controller during a storm — you direct the planes safely instead of jumping into one cockpit yourself.',
    c: [
      ['Jump in and start debugging the most popular theory yourself', 8, -2, "The incident lead's keyboard is the incident channel, not the codebase. If you're heads-down debugging, nobody is coordinating."],
      ['Assign clear roles — one debugger per theory, one comms owner — post a status update with what is known, unknown, and next, and set a 15-minute update cadence', 20, 5, 'Structure beats heroics at Sev-1. Executives calm down when updates arrive on cadence, and parallel theories get tested without stepping on each other.'],
      ['Wait for the service owner to appear and lead', 5, -4, 'Leadership in an incident belongs to whoever brings structure first. Waiting wastes the most expensive minutes of the outage.'],
    ],
  },
  {
    lv: 3, cat: 'Design', sev: 2, pri: 2, reporter: 'Security Review', service: 'identity-auth',
    t: 'Build vs Buy: Auth',
    d: "The team wants to build its own authentication system 'because our needs are special'. A mature, audited identity platform exists and integrates in about two weeks.",
    analogy: 'Like forging your own bank vault lock from scratch instead of installing an audited commercial lock so you can focus on running the business.',
    c: [
      ['Let them build it — owning auth gives full control', 4, -5, "Auth is where 'special needs' go to become breach reports. Password storage, MFA, and token rotation are solved, audited problems."],
      ['Recommend adopting the platform, document the trade-offs, and spend the saved months on the product features that actually differentiate you', 20, 4, "Senior judgment is knowing which problems deserve your team's invention. Undifferentiated heavy lifting is not one of them."],
      ['Build a prototype of both and race them', 8, -2, 'Racing a prototype against a production platform compares a sketch to a building. Decide on criteria, not on demo polish.'],
    ],
  },
  {
    lv: 3, cat: 'Leadership', sev: 2, pri: 2, reporter: 'Quarterly Planning', service: 'slo-reliability',
    t: 'Tech Debt Negotiation',
    d: "Your service's error budget is burning on toil. You want 20% of next quarter for reliability work. The PM wants all of it for features.",
    analogy: 'Like convincing a delivery fleet manager to schedule brake maintenance using breakdown hours and late-delivery costs instead of saying "the mechanics prefer it".',
    c: [
      ['Take the time anyway and label the work as features', 3, -5, "Mislabeling work destroys trust when it's discovered — and it always is. You also lose the data that proves reliability matters."],
      ['Bring the numbers: incident hours, toil time, and churn risk, and propose a trade — 20% reliability in exchange for named feature commitments you will protect', 20, 4, 'Data plus a fair trade turns an argument into a plan. Reliability framed as feature insurance is a language product partners respect.'],
      ['Escalate to your director to overrule the PM', 8, -2, 'Winning by escalation wins once and costs you the partnership every quarter after. Negotiate first, with evidence.'],
    ],
  },
  {
    lv: 3, cat: 'Design', sev: 2, pri: 2, reporter: 'Billing Modernization', service: 'monolith-billing',
    t: 'The Migration Nobody Wants',
    d: "Your monolith's billing module must move to a new service. A big-bang rewrite would take 3 months of frozen features; the business cannot freeze billing.",
    analogy: 'Like replacing a busy bridge one lane at a time while traffic keeps rolling across, rather than demolishing the whole bridge for 3 months.',
    c: [
      ['Plan the big-bang rewrite and ask the business to pause billing changes', 4, -4, 'Frozen quarters and flag-day cutovers are how migrations become multi-year legends. Billing cannot pause, and neither can risk.'],
      ['Use the strangler pattern: route one billing flow at a time to the new service behind flags, running both in parallel until each flow proves out', 20, 5, 'Incremental cutover with parallel runs keeps revenue flowing and makes every step reversible. This is the textbook senior answer because it survives contact with reality.'],
      ['Delay the migration indefinitely — the monolith works', 6, -3, "'Works' is doing heavy lifting. The module's risk grows monthly; a planned migration beats a forced one during an outage."],
    ],
  },

  /* ---------- Staff SDE (lv 4) ---------- */
  {
    lv: 4, cat: 'Strategy', sev: 2, pri: 2, reporter: 'VP Engineering', service: 'event-platform',
    t: 'Three Teams, One Platform',
    d: 'Three teams are each building their own event pipeline. Costs are tripling and on-call pages cross team boundaries confusingly. You are the Staff engineer for the org.',
    analogy: 'Like three departments each laying their own private railway track between the same two cities — align on one maintained main line.',
    c: [
      ['Let each team keep its pipeline — autonomy is sacred', 5, -3, 'Autonomy without alignment is how orgs pay three times for the same system and page the wrong team at 3 AM.'],
      ['Convene the teams, agree on one shared platform with a small platform team, and write the RFC covering migration, ownership, and on-call boundaries', 20, 5, 'You aligned incentives instead of issuing orders: one platform, clear ownership, and a migration path each team helped design.'],
      ['Pick the best pipeline and mandate it by email, effective immediately', 8, -2, 'A mandate without buy-in gets quiet non-compliance. The RFC process is slower this week and faster every week after.'],
    ],
  },
  {
    lv: 4, cat: 'Design', sev: 3, pri: 2, reporter: 'Architecture RFC', service: 'rfc-governance',
    t: 'The Cross-Team RFC Nobody Reads',
    d: 'Your architecture RFC has been open for three weeks with two comments. The decision affects five teams and the deadline is Friday.',
    analogy: 'Like sending an email asking five roommates where to move without setting a deadline — get one decision-maker per room together and write down the verdict.',
    c: [
      ['Extend the deadline until everyone comments', 6, -3, 'Silence is not review. Extending teaches the org that RFCs are where decisions go to wait.'],
      ['Book a 45-minute decision meeting with one required reader per team, walk the trade-offs, and record the decision and dissent in the doc', 20, 4, 'Staff work is making decisions actually happen: named deciders, a deadline, and a written record that survives the meeting.'],
      ['Decide alone and announce it', 8, -2, "A unilateral call is fast and fragile — teams re-litigate decisions they weren't part of. Bring them into the room, then close."],
    ],
  },
  {
    lv: 4, cat: 'Leadership', sev: 3, pri: 2, reporter: 'Senior Mentee', service: 'eng-growth',
    t: "Sponsor, Don't Solve",
    d: 'A Senior engineer brings you a thorny cross-service problem. You can see the solution immediately. They are trying to grow into Staff-scope work.',
    analogy: 'Like a coach calling plays from the sideline so the quarterback learns to read the field — giving the answer wins one play, asking guiding questions builds a leader.',
    c: [
      ["Give them the solution — it's fastest and you're sure it's right", 8, -2, 'Fast for this problem, fatal for their growth. Staff leverage comes from making other engineers more capable, not from being the answer key.'],
      ['Ask the questions that lead where you were heading, offer to review their design, and publicly credit them when it lands', 20, 5, 'Sponsorship: your questions, their design, their credit. The org gains a stronger engineer and you gain a reputation that attracts the best problems.'],
      ['Stay out of it completely — struggle builds character', 5, -3, "Abandonment isn't mentorship either. Guidance without takeover is the balance: available, questioning, and clearly in their corner."],
    ],
  },
  {
    lv: 4, cat: 'Strategy', sev: 2, pri: 2, reporter: 'Product Eng Team', service: 'core-services',
    t: 'The Shiny Rewrite Proposal',
    d: "A team proposes rewriting a working, revenue-critical service in a new language 'for developer happiness'. It would take two quarters and freeze their roadmap.",
    analogy: 'Like bulldozing a profitable restaurant for six months because the kitchen wants shinier pans — fix the actual bottlenecks first.',
    c: [
      ['Approve it — happy engineers are productive engineers', 4, -4, 'Two quarters of freeze on a revenue system for morale is a trade no one priced honestly. Happiness built on a risky rewrite curdles fast.'],
      ['Ask for the problem statement: what is actually slow, unsafe, or unhireable about the current system — and fund targeted fixes for the real pain first', 20, 4, 'Rewrites are the most expensive way to buy most improvements. Naming the true pain usually reveals a two-week fix hiding inside a two-quarter proposal.'],
      ['Ban all rewrites org-wide by policy', 6, -3, 'Blanket bans are as lazy as blanket approvals. Some systems do need replacing — the discipline is in the evidence bar, not the rule.'],
    ],
  },
  {
    lv: 4, cat: 'Production', sev: 2, pri: 1, reporter: 'Reliability Review', service: 'deploy-pipeline',
    t: 'Org-Wide Postmortem Pattern',
    d: 'Reviewing a quarter of postmortems, you notice the same root cause in six incidents across four teams: deploys with no automated rollback.',
    analogy: 'Like putting guardrails on a mountain curve after six cars skidded there, instead of sending drivers another reminder email.',
    c: [
      ['Email all four teams reminding them to be careful with deploys', 5, -3, "'Be careful' is not a control. The pattern survived six incidents because the system allows it, not because engineers are careless."],
      ['Propose a paved-road change: make automated rollback the default in the shared deploy pipeline, and track adoption as an org reliability goal', 20, 5, 'You fixed the system that produces the incidents, not the six incidents. Platform-level prevention is exactly Staff-scope work.'],
      ['Write a seventh postmortem about the pattern', 8, -1, 'Documenting a pattern is a start, but a meta-postmortem changes nothing by itself. Pair the insight with a mechanism.'],
    ],
  },
  {
    lv: 4, cat: 'Strategy', sev: 2, pri: 2, reporter: 'Org Leadership', service: 'hiring-bar',
    t: 'Hiring Signal vs Roadmap',
    d: "Your org missed two roadmap dates. Leadership suggests lowering the interview bar 'just for this quarter' to fill seats faster.",
    analogy: 'Like hiring untrained chefs during a dinner rush — the kitchen gets louder and slower, not faster. Trim the menu instead.',
    c: [
      ['Agree — empty seats ship nothing', 4, -5, 'A lowered bar fills seats with tomorrow’s performance problems and burns out your strong engineers who carry them. The quarter after is worse.'],
      ['Push back with data on ramp and attrition costs, and propose attacking the real bottleneck: fewer parallel projects and a sharper top-3 priority list', 20, 4, "Headcount wasn't the constraint — focus was. Protecting the bar while fixing prioritization is the Staff answer leadership actually needs."],
      ["Quietly keep your own team's bar high and let other teams lower theirs", 6, -3, "Hoarding quality for your team while the org dilutes its bar is local optimization. The org's bar is your bar at this level."],
    ],
  },

  /* ---------- Principal SDE (lv 5) ---------- */
  {
    lv: 5, cat: 'Strategy', sev: 2, pri: 1, reporter: 'CTO Office', service: 'cloud-strategy',
    t: 'The Five-Year Bet',
    d: "The CTO asks you to recommend the company's core data platform direction for the next five years: consolidate on one cloud's stack, or stay multi-cloud at higher cost.",
    analogy: 'Like buying a factory site for the next decade — never choose based solely on a first-month rent coupon; compare total cost, talent, and exit paths.',
    c: [
      ['Recommend whichever cloud gives the biggest discount this year', 4, -4, 'A five-year architecture decided by a one-year discount is procurement driving strategy. The switching costs dwarf the rebate.'],
      ['Write a decision paper comparing total cost, talent pool, regulatory exposure, and exit cost per option, with a recommendation and the conditions that would change it', 20, 5, 'Principal work: making an irreversible-feeling decision legible — options, trade-offs, a clear recommendation, and honest reversal triggers.'],
      ["Recommend deciding next year when there's more information", 5, -3, 'Some uncertainty never resolves. Delay is itself a decision — usually for the most expensive option, chosen by default.'],
    ],
  },
  {
    lv: 5, cat: 'Design', sev: 2, pri: 1, reporter: 'Product Merger', service: 'unified-identity',
    t: 'Org-Wide Design Review',
    d: 'Two divisions have independently designed incompatible identity systems. Merging products next year requires one identity model. Both teams believe theirs should win.',
    analogy: 'Like judging an architectural contest by publishing the scoring rubric BEFORE opening the blueprints — fairness makes the winning choice stick.',
    c: [
      ['Pick the technically prettier system and direct both teams to adopt it', 8, -2, "'Prettier' loses to installed base, migration cost, and team trust. A dictated winner invites a year of passive resistance."],
      ['Run a joint design review scored against published criteria — migration cost, security posture, user impact — and commit publicly to whichever design wins on the criteria', 20, 5, 'Published criteria turn a turf war into an engineering decision. Both teams can lose gracefully to a scorecard they saw in advance.'],
      ['Let both systems coexist and build a translation layer forever', 5, -4, 'A permanent translation layer between two identity systems is a security incident with a roadmap. Some duplication must end, not be managed.'],
    ],
  },
  {
    lv: 5, cat: 'Leadership', sev: 2, pri: 1, reporter: 'CEO Office', service: 'launch-comms',
    t: 'The Executive Trade-Off',
    d: "The CEO wants a launch date announced publicly. Engineering's honest range is 6–10 weeks depending on a vendor integration nobody controls.",
    analogy: 'Like promising a wedding date before the venue confirms availability — share honest dates with clear options so the announcement never backfires.',
    c: [
      ['Give the CEO the 6-week date to keep the announcement on track', 3, -6, 'A public date built on the optimistic end of an uncontrolled dependency is a promise engineered to be broken — in public.'],
      ['Present the range with its drivers, propose announcing the date only after the vendor milestone lands, and offer a launch event decoupled from general availability', 20, 5, "You protected the company's credibility and still gave the CEO a workable plan. Principals translate engineering reality into executive options, not wishes."],
      ['Refuse to give any date until the work is done', 6, -3, 'Executives must plan; refusing all estimates abdicates your seat at the table. Ranges with named risks are the honest middle.'],
    ],
  },
  {
    lv: 5, cat: 'Strategy', sev: 2, pri: 2, reporter: 'Architecture Audit', service: 'org-resilience',
    t: 'Succession and Bus Factor',
    d: 'You realize three critical systems in the company each have exactly one person who understands them — including one system only you understand.',
    analogy: 'Like having only one chef who knows the secret recipe for your top three dishes — pair up, record the recipe, and rotate the kitchen, starting with yourself.',
    c: [
      ['Document your own system when you find time, and trust the other two owners to do the same', 6, -3, "'When I find time' is how bus-factor risk lives forever. And a problem you can see org-wide is yours to raise org-wide."],
      ['Raise it as an org risk with a concrete plan: paired ownership, recorded walkthroughs, and rotation through on-call for every critical system, starting with yours', 20, 5, 'You named a company-level risk and modeled the fix on your own system first. That is leadership without a title doing the talking.'],
      ['Hire three senior engineers as backups', 8, -2, 'Hiring without knowledge-transfer structure gives you six people who half-know things. Fix ownership and documentation first; then hire into a system that teaches.'],
    ],
  },
  {
    lv: 5, cat: 'Design', sev: 2, pri: 1, reporter: 'Legal & Product', service: 'ai-gateway',
    t: 'AI Platform, Build the Rails',
    d: 'Every product team is experimenting with LLMs separately: six vendors, no shared evaluation, and legal is asking hard questions about data handling.',
    analogy: 'Like building a safe highway with speed limits and guardrails while letting drivers choose whichever car fits their trip.',
    c: [
      ["Let a thousand flowers bloom — it's too early to standardize", 6, -3, "Experimentation is healthy; six ungoverned vendor contracts with customer data is not experimentation, it's exposure."],
      ['Stand up a thin internal AI platform: one gateway, shared evaluation harness, and data-handling guardrails — while keeping model choice open to teams', 20, 5, 'You standardized the risky, undifferentiated layers (access, evaluation, compliance) and preserved team freedom where it matters. Rails, not cages.'],
      ['Pick the single best model vendor and mandate it for all teams', 8, -2, 'Model leadership changes quarterly. Mandating one vendor swaps governance risk for lock-in risk — govern the interface, not the choice.'],
    ],
  },
  {
    lv: 5, cat: 'Leadership', sev: 2, pri: 1, reporter: 'Enterprise Sales', service: 'platform-core',
    t: 'The Hard No',
    d: 'A major customer demands a custom one-off architecture that would fork your platform, require a dedicated team forever, and set a precedent for every future deal. Sales is strongly in favor.',
    analogy: 'Like a commercial airline being asked to custom-build a one-off plane for a single VIP passenger — price the true lifetime cost and offer a charter alternative on the shared fleet.',
    c: [
      ['Say yes — the customer is paying, and engineering serves the business', 4, -5, 'Some revenue costs more than it pays: a permanent fork taxes every future feature and every future customer. Short-term yes, long-term anchor.'],
      ["Quantify the true cost — build, maintenance, opportunity cost, precedent — present it to leadership with alternatives that meet the customer's underlying need on the shared platform", 20, 5, "A Principal's no comes with math and an alternative. You reframed the customer's need so the business can say yes to the need and no to the fork."],
      ['Say no flatly and let Sales deal with the fallout', 8, -2, 'A flat no without cost analysis or alternatives makes engineering the department of no. Bring the numbers and a path — then hold the line.'],
    ],
  },
];

// Enrich all 36 tickets with stable IDs, Jira keys, concept metadata, and CLI signals.
export const TICKETS = RAW_TICKETS.map((raw, idx) => {
  const perLevelIndex = (idx % 6) + 1;
  const jiraKey = `${LEVEL_PREFIX[raw.lv]}-${(raw.lv + 1) * 100 + perLevelIndex}`;
  const concept = CONCEPTS[raw.t];
  return {
    ...raw,
    id: `TKT-${String(idx + 1).padStart(2, '0')}`,
    jiraKey,
    conceptTerm: concept?.term || raw.cat,
    conceptLesson: concept?.c || '',
    bestIndex: raw.c.findIndex(choice => choice[1] >= 20),
    cliBrief: `TICKET ${jiraKey} · [${raw.cat.toUpperCase()}] S${raw.sev}/P${raw.pri} · Service: ${raw.service}\nReporter: ${raw.reporter}\nKey concept: ${concept?.term || raw.cat}\nSOP rule: ${SOP[raw.cat]?.[0] || 'Evidence first, reversible steps second.'}`,
  };
});

export const HELP_TASKS = [
  {
    id: 'help-flake', t: 'Blocked on a Flaky Test',
    d: "Priya's pipeline is red for the third time today on a test she didn't touch. She's about to re-run it a fourth time.",
    c: [
      ['Tell her to keep re-running until it passes', 4, -4, 'A fourth blind re-run teaches the pipeline to cry wolf. Flakes need evidence, not luck.'],
      ['Pair for 15 minutes: pull the failure logs, check for shared state and timing assumptions, and quarantine it with a ticket if it reproduces', 15, 4, "You unblocked her and attacked the flake properly — reproduce, evidence, owner. That's the help she actually needed."],
      ["Fix it yourself tonight so her sprint isn't affected", 8, -1, 'Kind, but it hides the problem and makes you the permanent flake department. Pairing beats rescuing.'],
    ],
  },
  {
    id: 'help-review', t: "Review Request: 'Quick Look?'",
    d: "Marco's PR is 40 lines but touches the payment retry logic. He wants a fast approve before standup.",
    c: [
      ["Approve quickly — it's only 40 lines", 3, -5, "Small diffs in payment logic are exactly where careful reviews pay rent. 'Quick look' is how retry storms get merged."],
      ['Read it now, focus on idempotency and retry caps, and leave one specific question about the timeout value', 15, 4, "Fast and rigorous aren't opposites. You reviewed the risk surface, not the line count."],
      ['Defer it to the senior engineer — payments are above your pay grade', 7, -2, "Deferring everything risky means never growing into it. Review what you can and name what you'd want a second pair of eyes on."],
    ],
  },
  {
    id: 'help-conflict', t: 'Stuck on a Merge Conflict',
    d: 'A new teammate has been fighting a merge conflict for two hours and is quietly panicking.',
    c: [
      ['Resolve it for them in five minutes and move on', 8, -1, "Fast rescue, slow learning — they'll panic again next sprint. Doing it with them costs ten minutes and pays back forever."],
      ['Sit with them, talk through both versions, and let them drive the resolution while you narrate the checks', 15, 4, 'They kept ownership, learned the workflow, and now trust the team enough to ask earlier next time.'],
      ['Suggest they restart the branch from scratch', 5, -3, 'Restarting throws away context and teaches avoidance. Conflicts are information about parallel work, not failures.'],
    ],
  },
  {
    id: 'help-query', t: "'Can You Just Check My Query?'",
    d: "Sam's dashboard query is slow and they want a second opinion before the demo.",
    c: [
      ['Rewrite it completely and send it back', 8, -1, "A full rewrite without explanation is a dead end for Sam's learning and a review risk for you."],
      ['Run EXPLAIN together, spot the sequential scan, and suggest the index and the batched lookup', 15, 4, 'You taught the diagnostic, not just the fix — and the demo now loads on evidence, not hope.'],
      ['Say it looks fine — the demo data is small anyway', 4, -4, 'Demo data hides production pain. The query will meet real data eventually, in front of a bigger audience.'],
    ],
  },
];

export const DESIGN_TASKS = [
  {
    id: 'design-cache', t: 'Whiteboard: Cache or Not?',
    d: 'The team is sketching a hot product page. Someone proposes caching everything for an hour to make it fast.',
    c: [
      ['Cache everything — speed first', 5, -3, 'An hour of stale prices and stock is a correctness bug wearing a performance costume.'],
      ['Cache the slow-changing parts (descriptions, images), keep price and stock live, and set a short TTL with invalidation on updates', 15, 4, "You split the page by change-rate — the classic move. Fast where it's safe, fresh where it matters."],
      ['No caching at all — correctness only', 8, -1, 'Safe but slow, and the page stays a top latency offender. The right answer is selective, not absolute.'],
    ],
  },
  {
    id: 'design-monolith', t: 'Whiteboard: Split the Monolith?',
    d: 'A sketch shows the billing module circled in red. The question: extract it now, or wait?',
    c: [
      ['Extract it this sprint, big-bang', 4, -5, 'Big-bang extraction of billing is how quarters disappear. Revenue code moves in slices, behind flags, with parallel runs.'],
      ['Strangler approach: route one billing flow at a time to the new service, run both in parallel, cut over per flow', 15, 5, 'Incremental, reversible, revenue-safe. The whiteboard now shows a migration, not a leap of faith.'],
      ['Wait forever — the monolith works', 5, -3, "'Works' ages badly. A planned migration beats a forced one during an outage."],
    ],
  },
  {
    id: 'design-version', t: 'Whiteboard: API Versioning',
    d: 'Two client teams consume your API. A breaking change is needed. The board has three arrows and a question mark.',
    c: [
      ['Ship the breaking change and tell teams to upgrade', 3, -6, 'Breaking consumers silently is how platform teams lose the room for a year.'],
      ['Add v2 alongside v1, publish a migration guide and a deprecation date, and track adoption before removing v1', 15, 4, 'Versioning with a sunset path respects consumers and still moves the API forward.'],
      ['Never change the API again', 5, -3, 'Freezing the API freezes the product. Evolve it — with a contract and a clock.'],
    ],
  },
  {
    id: 'design-state', t: 'Whiteboard: Where Does This State Live?',
    d: 'A design sketch needs session state. Options on the board: in-memory per server, a shared cache, or the database.',
    c: [
      ["In-memory — it's fastest", 5, -3, 'In-memory state dies with the instance and breaks behind a load balancer. The first deploy becomes a logout storm.'],
      ['Shared cache with the database as source of truth, and TTLs matched to how stale a session may be', 15, 4, 'You placed state by its consistency and lifetime needs — the actual design question — not by raw speed.'],
      ['Put everything in the database, always', 8, -1, 'Correct but heavy for hot session reads. Right tool per access pattern is the senior instinct.'],
    ],
  },
];

export const CODE_TASKS = [
  {
    id: 'code-1', title: 'N+1 Database Loop', tag: 'Performance', concept: 'N+1 problem',
    code: 'for (const u of users) {\n  u.orders = await db.ordersFor(u.id);\n}',
    q: "This loop loads a user list page. What's the core problem?",
    c: [
      ["Nothing — it's readable and correct", 4, -3, 'Readable, yes. It also fires one query per user — the classic N+1 that melts databases at scale.'],
      ['N+1 queries: batch the order lookup into one query keyed by user ids', 15, 4, 'One batched query replaces hundreds of round trips. Same output, fraction of the load.'],
      ['The variable name `u` is too short', 7, 0, 'Style points are real but minor. The production fire is the query pattern, not the naming.'],
    ],
  },
  {
    id: 'code-2', title: 'Loose Auth Check', tag: 'Security', concept: 'Code review',
    code: "if (user.role == 'admin') grantAccess();",
    q: 'Spot the security smell in this access check.',
    c: [
      ['Loose equality `==` can coerce unexpected values — use strict checks and a central authorization helper', 15, 4, 'Authorization scattered and loosely typed is how privilege bugs happen. Strict, central, tested.'],
      ['The function name grantAccess is too long', 5, 0, "Naming isn't the risk here. The check guarding admin access is."],
      ['It should be a switch statement', 6, -1, "Restyling the check doesn't harden it. The issue is coercion and scattered auth logic."],
    ],
  },
  {
    id: 'code-3', title: 'Swallowed Payment Exception', tag: 'Reliability', concept: 'On-call',
    code: 'try { await chargeCard(order); }\ncatch (e) { /* ignore */ }',
    q: 'What happens when payments fail with this code?',
    c: [
      ['Failures are swallowed: log, surface an error state, and make the charge idempotent before any retry', 15, 5, "Silent catch blocks turn failed payments into 'successful' orders. Observability plus idempotency is the fix."],
      ["Nothing bad — try/catch means it's handled", 3, -5, "An empty catch is not handling; it's hiding. The order proceeds as if money moved."],
      ['Add three automatic retries inside the catch', 7, -2, 'Retrying a charge without an idempotency key can double-charge customers. Fix visibility first, then retry safely.'],
    ],
  },
  {
    id: 'code-4', title: 'Forgotten Tax TODO', tag: 'Ownership', concept: 'Technical debt',
    code: 'const total = items.reduce((a,i)=>a+i.price,0);\n// TODO: add tax later',
    q: 'The TODO shipped six months ago. Tax was never added. Best next step?',
    c: [
      ['Leave it — totals are close enough', 2, -6, "Undercharging tax is a compliance problem, not a rounding error. 'Close enough' compounds daily."],
      ['Raise it today as a tracked bug with the revenue impact estimated, and add the tax calculation behind tests', 15, 4, "You surfaced a sleeping liability with numbers attached and a tested fix path. That's ownership."],
      ['Quietly add tax in your next unrelated PR', 6, -3, 'Sneaking financial logic into unrelated changes skips review exactly where review matters most.'],
    ],
  },
  {
    id: 'code-5', title: 'Fixed Sleep in E2E Test', tag: 'Testing', concept: 'Flaky test',
    code: 'setTimeout(()=>{ submitForm(); }, 2000);',
    q: 'A test uses this fixed sleep to wait for a form. Why is it flaky?',
    c: [
      ['Fixed sleeps race the real work: wait on a condition (element visible / request done) with a timeout instead', 15, 4, "Condition-based waits are fast when things are fast and honest when they're slow. Sleeps are neither."],
      ['Increase the sleep to 5000 to be safe', 6, -3, 'Longer sleeps make suites slower and still flaky on a bad day. You treated the symptom, not the race.'],
      ['The test framework is just buggy', 4, -2, 'Blaming the framework skips the actual race in the test. Deterministic waits fix it.'],
    ],
  },
  {
    id: 'code-6', title: 'String-Concatenated SQL', tag: 'Security', concept: 'SQL injection',
    code: "app.get('/user/:id', (req,res)=>{\n  db.query('SELECT * FROM users WHERE id=' + req.params.id);\n});",
    q: 'Review this endpoint. The headline issue?',
    c: [
      ['SQL injection: user input is concatenated into the query — parameterize it', 15, 5, 'This is the textbook injection hole. Parameterized queries make the input data, never code.'],
      ['It should use POST instead of GET', 5, -2, 'Method choice is a style point here; the exploitable query is the emergency.'],
      ['SELECT * is slightly wasteful', 7, -1, 'True and minor. Column lists matter — after the endpoint stops being injectable.'],
    ],
  },
];

export const EVENTS = [
  {
    id: 'ev-api-spike', type: 'outage', sev: 2, minLv: 0, station: 'server', timer: 75, learnTerm: 'Incident command',
    t: 'SEV-2: API Error Spike',
    d: 'Monitoring just lit up: API error rate is 18% and climbing. Users are hitting failures. Drop everything and get to the Server Room.',
    c: [
      ['Post in the incident channel, check the last deploy, and roll back the suspect change first', 25, 6, 'Textbook: communicate, mitigate, then root-cause. Errors fall within minutes and the postmortem has a clean timeline.'],
      ['Start reading application logs line by line on your laptop', 8, -3, 'Logs matter — after mitigation. While you read, users kept failing. Incident order: comms, mitigate, diagnose.'],
      ['Wait 10 minutes to see if it recovers on its own', 2, -7, "It didn't. Error budgets and user trust burned while the dashboard screamed. Sev events pay for speed."],
    ],
  },
  {
    id: 'ev-db-primary', type: 'outage', sev: 1, minLv: 2, station: 'server', timer: 75, learnTerm: 'Incident command',
    t: 'SEV-1: Database Primary Down',
    d: 'The primary database just failed over — and the replica is lagging badly. Writes are erroring. Server Room, now.',
    c: [
      ['Declare the incident, page the DBA rotation, and switch reads to the replica while writes queue safely', 25, 6, 'You contained user impact and got specialists moving in parallel. Declaring early is what makes Sev-1s short.'],
      ['Restart the primary yourself immediately', 5, -5, 'Restarting a failed primary without diagnosis can corrupt the failover you already have. Heroics are not a runbook.'],
      ["Tell users it's 'scheduled maintenance'", 2, -8, 'Lying in a status update destroys more trust than the outage. Honest, timed updates are the job.'],
    ],
  },
  {
    id: 'ev-security', type: 'security', sev: 1, minLv: 1, station: 'server', timer: 60, learnTerm: 'Incident command',
    t: 'Security Alert: Impossible Login',
    d: 'An admin account just logged in from two continents within ten minutes. Security wants eyes on it — head to the Server Room.',
    c: [
      ['Freeze the account, preserve the session logs, and hand the timeline to the security team', 25, 6, "Contain first, preserve evidence, escalate with facts. The account can be restored; a breach window can't be un-happened."],
      ["Message the account owner asking if they're travelling", 10, -2, "Polite, but if it's an attacker you've just tipped them off while the session stays live. Freeze first, ask second."],
      ['Ignore it — probably a VPN quirk', 2, -7, "'Probably' is not a security posture for an admin account. This alert existed precisely for this pattern."],
    ],
  },
  {
    id: 'ev-vp-ping', type: 'chat', sev: 2, minLv: 0, station: 'board', timer: 45, learnTerm: 'Estimation',
    t: 'Urgent Ping: VP of Product',
    d: 'The VP of Product needs the launch metric definition confirmed before a board call. Handle it from your Desk or Station Hub.',
    c: [
      ['Reply with the definition, the dashboard link, and the exact date range it uses', 20, 5, 'Precise, sourced, and fast — the reply she can paste into the board deck without a follow-up.'],
      ["Reply 'looks good to me'", 4, -4, 'A vague approval on a board metric is how wrong numbers get presented to directors.'],
      ['Wait until after standup to reply', 6, -3, "The board call didn't wait. Urgent pings with deadlines get deadline-speed answers."],
    ],
  },
  {
    id: 'ev-build-red', type: 'build', sev: 2, minLv: 0, station: 'code', timer: 60, learnTerm: 'Rollback',
    t: 'Build Broken on Main',
    d: 'CI just went red on main after the last merge — the whole team is blocked. Open Code & CLI to unblock main.',
    c: [
      ['Revert the breaking merge first to unblock the team, then fix forward with the author', 20, 5, "Revert restores the team's flow in minutes; the fix gets proper time and review instead of panic-patching."],
      ['Hot-fix directly on main without review to save time', 7, -3, 'Unreviewed fixes to a broken main break it in new, exciting ways. Unblock first, fix properly second.'],
      ['Announce that whoever broke it should fix it, and wait', 4, -4, 'Ownership beats blame. The team stayed blocked while the message did nothing.'],
    ],
  },
  {
    id: 'ev-demo', type: 'demo', sev: 3, minLv: 1, station: 'manager', timer: 60, learnTerm: 'Design review',
    t: 'Surprise Demo Request',
    d: "Your manager just got asked by leadership for a live demo of the new feature — in one hour. Go to the Manager's Office to prep.",
    c: [
      ['Agree a tight script: the golden path only, pre-loaded data, and a recorded fallback if the network misbehaves', 20, 5, 'Great demos are engineered: one path, rehearsed data, and a plan B. Leadership sees confidence, not gambling.'],
      ['Wing it — you know the feature well enough', 6, -3, 'Live demos punish improvisation. The one untested path is the one the VP will ask about.'],
      ['Decline — demos are not engineering work', 3, -5, "Visibility is part of the job at every level. Declining hands your team's work to someone else's narrative."],
    ],
  },
  {
    id: 'ev-review', type: 'review', sev: 2, minLv: 0, station: 'teammate', timer: 45, learnTerm: 'Code review',
    t: 'Teammate Blocked: Release Gate',
    d: 'Priya is blocked: her release needs a review in the next hour or the launch slips. Head to the Teammate Desk.',
    c: [
      ['Drop your current ticket, review hers carefully now, and note your context switch in your own ticket', 20, 4, 'Unblocking a launch outranks your queue order — and the note keeps your own work resumable.'],
      ["Tell her you're mid-ticket and she should find someone else", 5, -3, 'Someone else is also mid-ticket. Teams that pass blocked work around ship late together.'],
      ["Skim-approve it so the release isn't blocked", 3, -6, 'A rubber stamp at a release gate is how incidents get scheduled. Fast review does not mean shallow review.'],
    ],
  },
  {
    id: 'ev-exec-walk', type: 'design', sev: 2, minLv: 3, station: 'whiteboard', timer: 60, learnTerm: 'Design review',
    t: 'Exec Walkthrough Moved Up',
    d: 'The architecture review you expected next week is happening this afternoon. Leadership wants the diagram and trade-offs at the Whiteboard.',
    c: [
      ['Re-draw the diagram around decisions and trade-offs, with the rejected options and why on the side', 20, 5, 'Executives fund decisions they understand. Showing the road not taken — and its price — is what makes your road credible.'],
      ['Reuse the most detailed engineering diagram you have', 7, -2, "A 40-box internals diagram answers questions leadership isn't asking. Audience first, detail on demand."],
      ['Ask to postpone until the design is final', 4, -4, "Designs are never 'final'. Walking leaders through current thinking early is how big reviews go well."],
    ],
  },
];

export const LESSONS = [
  {
    id: 'lesson-pyramid', lv: 0, category: 'Testing', t: 'The Test Pyramid',
    b: 'Not all tests cost the same. Unit tests run in milliseconds and pinpoint failures, so you want many of them. Integration tests check real boundaries — databases, APIs — and are slower, so you want fewer. End-to-end tests drive the whole product and are the slowest and flakiest, so you keep a thin layer covering only critical journeys. A pyramid-shaped suite is fast, trustworthy, and cheap to maintain; an inverted one (all E2E) is slow and cries wolf.',
    pattern: '70% fast unit tests · 20% real integration tests · 10% critical-journey E2E',
    pitfall: 'Inverting the pyramid (mostly E2E tests) creates 45-minute CI builds that fail randomly and train engineers to ignore red pipelines.',
    q: 'Your suite takes 40 minutes and fails randomly. The pyramid says the first fix is…',
    o: ['Add more end-to-end tests for confidence', 'Move checks down: cover logic in unit tests, keep E2E for critical journeys only', 'Run the suite twice and accept one green run'],
    a: 1, x: 'Pushing checks down makes the suite faster and more deterministic; more E2E would make both problems worse.',
  },
  {
    id: 'lesson-bug-report', lv: 0, category: 'Testing', t: 'Anatomy of a Good Bug Report',
    b: "A great bug report answers five questions before anyone asks: What build and environment? What steps, exactly? What did you expect? What actually happened? What evidence — logs, screenshot, recording — proves it? Reports like this get fixed in hours. 'It sometimes breaks' gets a meeting. As an SDET, the reports you write (and demand) set the team's debugging speed.",
    pattern: 'Build/Env + Exact Steps + Expected vs Actual + Logs/Recording',
    pitfall: 'Filing vague tickets ("cart broke") without version or steps forces engineers to guess and delays fixes by days.',
    q: "Which addition most improves 'The app sometimes loses my cart'?",
    o: ['Marking it critical priority', 'Build version, device, exact steps, and a screen recording', 'Assigning it to the most senior engineer'],
    a: 1, x: "Reproduction evidence is what turns a mystery into a fixable defect; priority and assignee don't add information.",
  },
  {
    id: 'lesson-git', lv: 1, category: 'Delivery', t: 'Git Workflow That Keeps Teams Sane',
    b: 'Work on short-lived branches off main, one purpose per branch. Open the pull request early as a draft so CI and teammates see direction. Keep diffs small, write a description that says what and why, and respond to review like a conversation. Merge, delete the branch, repeat. Long-lived branches are where merge conflicts and surprise regressions breed — main should always be releasable.',
    pattern: 'git checkout -b fix/short-scope && small PR (<250 lines) + clear why',
    pitfall: 'Combining a 700-line refactor with a critical bug fix makes review superficial and rollbacks dangerous.',
    q: 'A branch has been open for three weeks and now conflicts everywhere. The workflow lesson is…',
    o: ['Branches should be short-lived and merged in small pieces', 'Always resolve conflicts by taking your version', 'Only senior engineers should open branches'],
    a: 0, x: 'Small, frequent merges keep conflicts tiny; marathon branches guarantee painful ones.',
  },
  {
    id: 'lesson-bisect', lv: 1, category: 'Debugging', t: "Debugging: Bisect, Don't Guess",
    b: 'Debugging is search, not inspiration. First reproduce the failure reliably. Then find the last known-good state and bisect: check the midpoint between good and bad, and repeat — each step halves the suspect space. Read logs and timestamps before forming theories, and change one variable at a time. When you find the cause, add the test or check that would have caught it, so this bug gets exactly one lifetime.',
    pattern: 'git bisect start && git bisect bad HEAD && git bisect good v480',
    pitfall: 'Changing three config flags and two files at once hides which change mattered and introduces new bugs.',
    q: 'A bug appeared sometime in the last 40 commits. The fastest systematic approach is…',
    o: ['Read all 40 diffs carefully in order', 'Bisect: test the middle commit, then halve the range each step', 'Ask who wrote the most code this sprint'],
    a: 1, x: 'Bisection finds the culprit in about 6 checks (log2 of 40) instead of 40 reads.',
  },
  {
    id: 'lesson-bigo', lv: 1, category: 'Debugging', t: 'Big-O in Five Minutes',
    b: "Big-O describes how work grows as input grows, ignoring constants. O(1) is flat (a hash lookup), O(log n) grows slowly (binary search), O(n) is proportional (one pass), O(n log n) is typical sorting, and O(n²) explodes (a loop inside a loop over the same data). You rarely need proofs — you need the instinct that turns 'why is this page slow with real data?' into 'ah, nested loop over users and orders.'",
    pattern: 'Spot O(n²) loops & N+1 DB calls early -> replace with Map/Set or batched IN query',
    pitfall: 'Code that feels instant on 10 local test rows can time out completely on 50,000 production rows.',
    q: 'Loading a page runs one database query per user in the list. As users double, queries…',
    o: ["Stay the same — it's one loop", "Double too — that's an O(n) N+1 pattern to batch", 'Become O(1) once cached'],
    a: 1, x: 'One query per item is linear growth and the classic N+1; batching makes it one query total.',
  },
  {
    id: 'lesson-apis', lv: 2, category: 'Delivery', t: 'APIs Are Contracts',
    b: 'An API is a promise other teams build on: paths, fields, status codes, and behavior under errors. Changing it carelessly breaks consumers you may never meet. Version breaking changes (v2 beside v1), publish a migration path and a deprecation date, return only the data callers need, and document error behavior as carefully as success. The contract is the product; the code behind it can change freely.',
    pattern: 'Additive changes first · /v2 alongside /v1 · published sunset date',
    pitfall: 'Renaming or dropping an "internal" JSON field breaks mobile apps and partner jobs silently in production.',
    q: 'You must rename a response field used by three other teams. The contract-respecting move is…',
    o: ['Rename it and tell teams to fix their code', 'Add the new field, deprecate the old one with a date, and remove it after adoption', "Rename it silently — it's an internal API"],
    a: 1, x: 'Additive change plus a published deprecation protects consumers while the API still evolves.',
  },
  {
    id: 'lesson-indexes', lv: 2, category: 'Debugging', t: 'Indexes & the Cost of a Scan',
    b: "Without an index, finding rows means a sequential scan: read the whole table, every time. An index is a sorted structure (usually a B-tree) mapping key values to rows, turning a scan into a lookup. Indexes cost write speed and storage, so you add them for the queries that matter and verify with EXPLAIN — the database's own account of its plan. A slow dashboard is very often one missing index plus an N+1 pattern.",
    pattern: 'EXPLAIN ANALYZE SELECT ... -> add targeted B-tree index -> re-verify plan',
    pitfall: 'Scaling up DB hardware before fixing a sequential scan wastes cloud budget and still stalls as data grows.',
    q: "EXPLAIN shows 'Seq Scan' on a 4-million-row table for your main lookup. Best first move?",
    o: ['Buy a bigger database instance', 'Add an index on the lookup column and re-check EXPLAIN', 'Cache the whole table in the app'],
    a: 1, x: 'Fix the access pattern first; hardware makes a bad plan a more expensive bad plan.',
  },
  {
    id: 'lesson-caching', lv: 2, category: 'Design', t: 'Caching Without Tears',
    b: 'A cache trades freshness for speed, so the design questions are: what may be stale, for how long, and who invalidates it? Cache slow-changing, read-heavy data (product descriptions, images) with a short TTL; keep fast-changing truth (price, stock, balances) live or invalidate on write. Every cache needs a miss path that still works — if the page dies when the cache does, you built a dependency, not an optimization.',
    pattern: 'Split by change-rate: static content cached with TTL · truth live or write-invalidated',
    pitfall: 'Caching prices, inventory, or permissions with long TTLs turns performance tweaks into billing and security bugs.',
    q: 'Which data is safest to cache for an hour with no invalidation?',
    o: ['Live stock counts', 'Product descriptions and images', 'Account balances'],
    a: 1, x: 'Slow-changing content tolerates staleness; stock and balances are correctness-critical.',
  },
  {
    id: 'lesson-sysdesign', lv: 3, category: 'Design', t: 'System Design in Four Questions',
    b: 'Strong design starts with questions, not boxes. One: what are the requirements and scale — reads vs writes, latency, consistency needs? Two: what are the core entities and access patterns? Three: where are the bottlenecks and failure modes at 10x scale? Four: what trade-offs are we choosing, and what would make us revisit them? Answer those in a written doc and the diagram mostly draws itself — and reviewers can actually review decisions.',
    pattern: '1. Scale/SLO -> 2. Access Patterns -> 3. 10x Bottlenecks -> 4. Trade-offs & Reversal Triggers',
    pitfall: 'Debating database or queue vendors before agreeing on read/write ratio and consistency requirements.',
    q: 'A design review keeps arguing about database brands. The missing step is…',
    o: ['Vote and move on', 'Agree requirements and access patterns first — the brand follows from those', 'Pick the database the loudest team uses'],
    a: 1, x: 'Tool choices are downstream of requirements; arguing brands first is designing backwards.',
  },
  {
    id: 'lesson-ic', lv: 3, category: 'Production', t: 'Incident Command Basics',
    b: "Above a certain size, an incident needs a commander who does not debug. The commander assigns roles (investigators per hypothesis, a comms owner, a scribe), keeps a running log of known / unknown / next, and publishes updates on a fixed cadence — even when the update is 'no change'. Executives don't need miracles; they need predictable information. Mitigation first, root cause second, blameless postmortem third.",
    pattern: 'IC coordinates · Comms owner updates every 15m · Parallel hypothesis owners · Mitigate first',
    pitfall: 'The Incident Commander going heads-down into code leaves 30 people duplicating work and stakeholders panicking.',
    q: 'Mid-Sev-1, three theories are flying and execs want answers. The commander should…',
    o: ['Pick the most popular theory and debug it personally', 'Assign one investigator per theory, set an update cadence, and log known/unknown/next', 'Wait quietly until the root cause is proven'],
    a: 1, x: "Coordination is the commander's keyboard work; parallel, owned hypotheses plus cadence calm the room.",
  },
  {
    id: 'lesson-paved-roads', lv: 4, category: 'Strategy', t: 'Architecture Patterns & Paved Roads',
    b: 'Mature orgs standardize recurring shapes — event pipelines, service templates, deploy pipelines — into a paved road: the supported default with docs, tooling, and on-call ownership. Teams may leave the road, but they then own what they build. This is how you get consistency without mandates: make the right way the easy way, measure adoption, and spend your influence on the exceptions that truly matter.',
    pattern: 'Supported default + golden templates + clear on-call boundary = adoption without mandates',
    pitfall: 'Issuing top-down mandates without building an easy, well-supported platform guarantees quiet workarounds.',
    q: 'Three teams are building the same event pipeline. The Staff move is…',
    o: ["Mandate one team's pipeline by email today", 'Convene the teams to agree one shared platform via RFC, with ownership and migration path', 'Let all three continue — autonomy first'],
    a: 1, x: 'Alignment with buy-in beats both mandates (ignored) and duplication (triple cost).',
  },
  {
    id: 'lesson-build-buy', lv: 4, category: 'Design', t: 'Build vs Buy, Honestly',
    b: 'Price a build honestly: initial development, maintenance forever, on-call, opportunity cost of the roadmap it displaces, and the risk that your version is worse than the audited market one. Buy when the capability is undifferentiated (auth, payments infrastructure, monitoring); build when it IS the product’s edge. Prototype only when a genuine unknown needs retiring — a demo race between your sketch and a production platform compares nothing useful.',
    pattern: 'TCO = Build + 3-yr Maintenance + On-Call + Roadmap Opportunity Cost + Security Risk',
    pitfall: 'Underestimating ongoing maintenance by 5x because engineers only price the initial v1 prototype.',
    q: "Your team wants to build its own auth 'because our needs are special'. Your first response?",
    o: ['Approve — control is worth it', "Ask what is actually special, priced against an audited platform's two-week integration", 'Build a prototype of both and race them'],
    a: 1, x: "Most 'special needs' dissolve under pricing; auth bugs become breach headlines.",
  },
  {
    id: 'lesson-strategy', lv: 5, category: 'Strategy', t: 'Technology Strategy & Bets',
    b: 'A technology strategy is a small set of explicit bets: where the company will standardize, where it will experiment, and what it will deliberately not do — each with an owner, a time horizon, and the evidence that would change the bet. It is written down, revisited on a schedule, and priced in total cost including talent pool and exit cost. A strategy that is only a discount or a vendor logo is procurement wearing a costume.',
    pattern: 'Explicit bets (Standardize / Experiment / Non-Goals) + Owner + Exit Cost + Reversal Triggers',
    pitfall: 'Treating a one-year cloud rebate as a five-year technical strategy ignores switching and talent costs.',
    q: "A five-year platform choice is being driven by this year's cloud discount. The Principal response?",
    o: ['Take the discount — money is money', 'Write a decision paper: total cost, talent, regulatory exposure, exit cost, and reversal triggers', 'Delay the decision a year for more information'],
    a: 1, x: 'Switching costs dwarf a one-year rebate; make the decision legible instead of letting delay choose.',
  },
  {
    id: 'lesson-rfcs', lv: 5, category: 'Design', t: 'RFCs and Design Docs That Decide',
    b: 'A decision document has five parts: context, options considered, trade-offs per option, a recommendation, and a record of the decision and dissent. Its job is not to be read by everyone — it is to make the decision happen and stay made. Name the deciders, set the deadline, and when comments stall, hold the 45-minute decision meeting and write the outcome into the doc. Future teams will thank the doc, not the meeting.',
    pattern: 'Context -> Options & Trade-offs -> Recommendation -> Named Deciders -> Written Outcome',
    pitfall: 'Leaving RFCs open indefinitely hoping for passive consensus turns design docs into graveyards.',
    q: 'Your RFC has sat open three weeks with two comments. The doc-culture fix is…',
    o: ['Extend the deadline until everyone comments', 'Book a decision meeting with one required reader per affected team and record the outcome in the doc', 'Decide alone and announce it'],
    a: 1, x: 'Named deciders plus a deadline plus a written record — silence is not review.',
  },
  {
    id: 'lesson-org-design', lv: 5, category: 'Leadership', t: 'Org Design for Engineers',
    b: "Teams are the unit of delivery, so org design is system design: a team's cognitive load, its ownership boundaries, and its interaction patterns with other teams shape the architecture you will get (Conway's law). Principals watch for overloaded teams, single-person critical systems, and boundaries that force three teams into every change — and they fix the org chart problem before it becomes an architecture problem.",
    pattern: 'Align team boundaries to service boundaries · eliminate bus-factor=1 · audit cognitive load',
    pitfall: 'Hiring more engineers onto a bottlenecked single-owner system without fixing ownership or knowledge transfer.',
    q: 'Three critical systems each have exactly one person who understands them. This is primarily…',
    o: ['A hiring problem — add three seniors', 'An org-design risk: paired ownership, walkthroughs, and rotation, starting with your own system', 'A documentation formatting problem'],
    a: 1, x: 'Bus-factor risk is fixed by ownership structure and knowledge transfer, not headcount alone.',
  },
];

export const QUIZZES = [
  { id: 'q1', category: 'Testing', question: 'An E2E checkout test fails 1 in 20 runs at 3 AM. What is the disciplined engineering response?', options: ['Delete it so the release ships on time', 'Quarantine it with a tracked ticket, owner, and deadline while reproducing it in a loop', 'Re-run CI three times until it turns green'], answer: 1, explanation: 'Quarantine protects release velocity while keeping the flake owned, evidenced, and scheduled for a real root-cause fix.' },
  { id: 'q2', category: 'Code Review', question: 'A teammate opens a 900-line PR mixing an urgent bug fix and an unrelated refactor. Best move?', options: ['Approve immediately to stay unblocked', 'Request splitting the bug fix from the refactor with clear descriptions so each gets real review', 'Leave a one-word "LGTM" comment'], answer: 1, explanation: 'Small, single-purpose PRs catch defects, keep rollbacks surgical, and respect reviewer cognitive load.' },
  { id: 'q3', category: 'Production', question: 'Ten minutes after deploying a flagged feature, checkout error rates hit 30%. What do you do FIRST?', options: ['Flip the feature flag off to restore checkout, then debug safely offline', 'Attach a debugger to production pods to capture the stack trace live', 'Wait 15 minutes to confirm it is not a traffic spike'], answer: 0, explanation: 'Mitigate customer impact first; root-cause second with the pressure off.' },
  { id: 'q4', category: 'Debugging', question: 'EXPLAIN shows a sequential scan on a 4M-row table inside an N+1 loop. Which fix addresses the root cause?', options: ['Double the database RAM', 'Batch the lookup and add a targeted index, verifying with EXPLAIN before and after', 'Wrap the endpoint in a 1-hour cache'], answer: 1, explanation: 'Hardware and caching mask broken access patterns; batching + indexing eliminates the root cause.' },
  { id: 'q5', category: 'Security', question: 'You spot string-concatenated user input in a SQL query written by a Staff engineer. What should you do?', options: ['Skip commenting because they are more senior', 'Comment kindly with a concrete exploit example and parameterized query fix, offering to pair', 'Merge now and file a low-priority cleanup ticket'], answer: 1, explanation: 'SQL injection is a critical vulnerability regardless of author seniority. Parameterized queries fix it structurally.' },
  { id: 'q6', category: 'Production', question: 'After a brief dip, thousands of clients retry simultaneously and knock your API down twice. Best permanent fix?', options: ['Email client teams asking them to retry less', 'Implement exponential backoff with jitter and a circuit breaker in the shared client library', 'Increase pod replicas by 20%'], answer: 1, explanation: 'Backoff + jitter breaks synchronized herds, and circuit breakers protect recovering dependencies.' },
  { id: 'q7', category: 'Design', question: 'How should you migrate a revenue-critical billing module out of a monolith without freezing features?', options: ['Run a 3-month feature freeze and big-bang cutover', 'Use the strangler fig pattern: move one flow at a time behind flags with parallel validation', 'Never migrate working code'], answer: 1, explanation: 'Incremental, reversible slices protect revenue and let each migrated flow prove out safely.' },
  { id: 'q8', category: 'Production', question: 'During a Sev-1 payments outage with 40 engineers on the bridge, what is the Incident Commander’s primary job?', options: ['Debug the most likely root cause personally', 'Assign clear roles (investigators, comms), maintain known/unknown/next, and publish timed updates', 'Wait for the original code author to join'], answer: 1, explanation: 'Structured coordination and predictable comms cadence shorten Sev-1 duration far more than individual heroics.' },
  { id: 'q9', category: 'Leadership', question: 'Your service is burning error budget on toil, and PM wants 100% feature work next quarter. Best negotiation?', options: ['Secretly label reliability fixes as feature tasks', 'Present incident hours, toil cost, and churn risk, proposing a 20% reliability trade protecting top features', 'Escalate immediately to your VP'], answer: 1, explanation: 'Data-backed error budget trade-offs build lasting product-engineering partnerships.' },
  { id: 'q10', category: 'Strategy', question: 'Six incidents across four teams share one root cause: deploys lacking automated rollback. What is the Staff-level fix?', options: ['Send an all-hands reminder to deploy carefully', 'Make automated rollback the default on the shared paved-road deploy pipeline and track adoption', 'Write a summary postmortem doc and close it'], answer: 1, explanation: 'Platform-level defaults prevent entire classes of future incidents instead of relying on vigilance.' },
  { id: 'q11', category: 'Design', question: 'Two divisions propose competing identity architectures and both insist theirs is better. How does a Principal resolve it?', options: ['Publish objective scoring criteria first (migration cost, security, UX) and commit to the winning score', 'Maintain both systems forever behind a translation proxy', 'Pick whichever team presented second'], answer: 0, explanation: 'Pre-agreed evaluation criteria replace politics with transparent engineering trade-offs.' },
  { id: 'q12', category: 'Strategy', question: 'Product teams are adopting six separate LLM vendors with no shared security or evals. Best Principal strategy?', options: ['Mandate a single LLM vendor for the next 3 years', 'Build a thin AI gateway with shared auth, data guardrails, and evals while keeping model choice open', 'Let every team manage its own vendor contracts'], answer: 1, explanation: 'Standardize risky, undifferentiated rails (security, data, evals) while preserving model flexibility.' },
  { id: 'q13', category: 'DSA', question: 'To stream 10 million events and continuously keep the Top-K (K=100) largest scores in minimal memory, which data structure fits best?', options: ['A Min-Heap of size K — O(n log k) time and O(k) space', 'Sorting all 10 million items on every arrival', 'A Singly Linked List scanned linearly'], answer: 0, explanation: 'A Min-Heap of size K lets you evict the smallest top candidate in O(log k) whenever a larger score arrives.' },
  { id: 'q14', category: 'System Design', question: 'Why does Consistent Hashing use virtual nodes on a hash ring when sharding a Redis cluster?', options: ['To eliminate TLS handshakes', 'To smooth key distribution and remap only ~K/N keys when nodes join or leave', 'To guarantee strict ACID serializability across shards'], answer: 1, explanation: 'Consistent hashing prevents massive cache stampedes during scaling, and virtual nodes prevent hot-spot skew.' },
  { id: 'q15', category: 'Data Modeling', question: 'Why do write-heavy databases like RocksDB and Cassandra prefer LSM-Trees over B+ Trees?', options: ['LSM-Trees append writes sequentially via WAL + MemTable -> SSTables instead of random in-place disk updates', 'LSM-Trees do not require disk storage', 'B+ Trees cannot store string keys'], answer: 0, explanation: 'Converting random writes into sequential log appends and background compaction maximizes write throughput.' },
  { id: 'q16', category: 'SQL', question: 'You create a composite B-Tree index on `orders(tenant_id, created_at)`. Which query CANNOT efficiently use this index?', options: ['WHERE tenant_id = 42', 'WHERE tenant_id = 42 AND created_at > now() - interval \'7 days\'', 'WHERE created_at > now() - interval \'7 days\' (without tenant_id)'], answer: 2, explanation: 'The leftmost prefix rule requires the leading column (`tenant_id`) to seek into the B-Tree efficiently.' },
  { id: 'q17', category: 'Protocols', question: 'Why does HTTP/3 run over QUIC (UDP) instead of TCP?', options: ['UDP automatically encrypts payloads without TLS', 'QUIC isolates independent multiplexed streams so one dropped packet no longer stalls every stream (TCP Head-of-Line blocking)', 'TCP cannot carry JSON'], answer: 1, explanation: 'QUIC combines transport + TLS 1.3 over UDP with independent per-stream delivery and seamless mobile connection migration.' },
  { id: 'q18', category: 'DevOps', question: 'In Kubernetes, what happens when a Pod fails its `readinessProbe` vs its `livenessProbe`?', options: ['Readiness removes the Pod from Service traffic rotation; Liveness restarts the container', 'Both immediately delete the entire Deployment', 'Readiness restarts the worker node; Liveness scales HPA up'], answer: 0, explanation: 'Readiness shields callers during startup or transient overload; Liveness recovers truly deadlocked containers.' },
  { id: 'q19', category: 'AI / LLMs', question: 'When building an enterprise RAG assistant over private company docs, what two production practices matter most?', options: ['Hybrid Search (Vector + BM25) with reranking AND enforcing user document ACL permissions before retrieval enters the prompt', 'Fine-tuning the base model every night on raw PDFs', 'Setting temperature to 1.8 for maximum creativity'], answer: 0, explanation: 'Hybrid search catches both semantic concepts and exact IDs/codes, while pre-retrieval ACL checks prevent data leaks.' },
  { id: 'q20', category: 'Security', question: 'A REST endpoint `GET /api/orders/:id` checks that the user is logged in, then returns the order by ID without checking `order.owner_id`. What vulnerability is this?', options: ['Broken Object Level Authorization (IDOR) — any authenticated user can read other customers’ orders', 'Cross-Site Scripting (XSS)', 'DNS Cache Poisoning'], answer: 0, explanation: 'Always authorize object ownership (`WHERE id = $1 AND owner_id = $2`) on the server, never rely solely on authentication.' },
];

export const GLOSSARY = [
  { term: 'Flaky test', category: 'Testing', short: 'Non-deterministic test', detail: 'A test that passes and fails on identical code, usually due to timing, shared state, or order dependence.' },
  { term: 'Test pyramid', category: 'Testing', short: 'Unit > Integration > E2E', detail: 'The idea that a healthy suite has many fast unit tests, fewer integration tests, and very few end-to-end tests.' },
  { term: 'Mock', category: 'Testing', short: 'Scripted test double', detail: 'A scripted stand-in for a real collaborator in a test. Useful at boundaries; dangerous when it replaces the thing being tested.' },
  { term: 'Code coverage', category: 'Testing', short: 'Lines executed by tests', detail: 'The percentage of code lines executed by tests. Shows what is untested, not whether tests are good.' },
  { term: 'Bug report', category: 'Testing', short: 'Structured defect evidence', detail: 'A structured account of a defect: version, environment, steps, expected vs actual behavior, and evidence.' },
  { term: 'Test isolation', category: 'Testing', short: 'Independent test data', detail: 'Tests creating their own uniquely-named data and cleaning up, so they never interfere with each other.' },
  { term: 'Acceptance criteria', category: 'Delivery', short: 'Testable definition of done', detail: 'The testable conditions, agreed up front, that define when a piece of work is done.' },
  { term: 'Code review', category: 'Code Review', short: 'Peer pre-merge scrutiny', detail: 'A teammate reading your change before it merges — for correctness, security, and shared understanding.' },
  { term: 'Technical debt', category: 'Delivery', short: 'Deferred maintenance cost', detail: 'Future work created by a shortcut taken now. Sometimes worth it — if it is deliberate and recorded.' },
  { term: 'Environment parity', category: 'Debugging', short: 'Matching dev, CI & prod', detail: 'Keeping test and production environments alike in the variables that matter, so failures mean the same thing everywhere.' },
  { term: 'Estimation', category: 'Delivery', short: 'Range with named drivers', detail: 'Forecasting work as a range with named assumptions and drivers — not a single promised date.' },
  { term: 'Feature flag', category: 'Production', short: 'Runtime release switch', detail: 'A switch that turns behavior on or off without deploying new code. Enables instant mitigation.' },
  { term: 'Rollback', category: 'Production', short: 'Revert to known-good build', detail: 'Returning production to the previous known-good version when a change hurts users.' },
  { term: 'Database index', category: 'Debugging', short: 'Sorted lookup structure', detail: 'A sorted lookup structure that lets the database find rows directly instead of scanning the whole table.' },
  { term: 'N+1 problem', category: 'Debugging', short: 'Query-per-item loop', detail: 'One query for a list, then one extra query per item in it — hundreds of round trips where one batched query would do.' },
  { term: 'Caching', category: 'Design', short: 'Fast copy trading freshness', detail: 'Storing a copy of data closer to the reader for speed, at the cost of possible staleness.' },
  { term: 'TTL', category: 'Design', short: 'Time to live', detail: 'How long a cached value may be served before it must be refreshed.' },
  { term: 'API versioning', category: 'Design', short: 'Non-breaking API evolution', detail: 'Shipping v2 beside v1 with a migration path, instead of breaking existing consumers.' },
  { term: 'Data minimization', category: 'Security', short: 'Return only needed fields', detail: 'Returning only the data a caller actually needs — less exposure, better performance.' },
  { term: 'SQL injection', category: 'Security', short: 'Input executed as SQL', detail: 'An attack where user input is concatenated into a query and executed as code. Fixed by parameterized queries.' },
  { term: 'Exponential backoff', category: 'Production', short: 'Growing retry delay + jitter', detail: 'Retrying with growing waits between attempts, plus random jitter, so clients do not retry in lockstep.' },
  { term: 'Circuit breaker', category: 'Production', short: 'Fast-fail dependency guard', detail: 'A guard that stops calls to a failing dependency for a while, so it can recover instead of being hammered.' },
  { term: 'Error budget', category: 'Production', short: 'Allowed unreliability quota', detail: 'The amount of unreliability a service is allowed in a period; spending it all means features pause for reliability work.' },
  { term: 'Incident command', category: 'Production', short: 'Structured outage leadership', detail: 'A coordination structure for big incidents: clear roles, parallel investigation, updates on a cadence.' },
  { term: 'Blameless postmortem', category: 'Production', short: 'System-focused root cause', detail: 'A written incident analysis that fixes the system conditions, not the nearest person.' },
  { term: 'On-call', category: 'Production', short: 'Active production responder', detail: 'Being the named responder for production alerts during a rotation — acknowledge, investigate, communicate.' },
  { term: 'Strangler fig pattern', category: 'Design', short: 'Incremental slice migration', detail: 'Migrating a system one flow at a time, running old and new in parallel until each flow proves out.' },
  { term: 'Shared platform', category: 'Design', short: 'Centralized common capability', detail: 'One maintained service for a capability many teams need, instead of every team building its own copy.' },
  { term: 'Design review', category: 'Design', short: 'Criteria-led architecture critique', detail: 'A structured critique of a proposed design against criteria published in advance, ending in a recorded decision.' },
  { term: 'Paved road', category: 'Strategy', short: 'Supported default path', detail: "The org's supported default way to build something, maintained so the right way is the easy way." },
  { term: 'RFC', category: 'Strategy', short: 'Request for comments', detail: 'A written proposal with trade-offs that leads to a recorded decision.' },
  { term: 'Bus factor', category: 'Leadership', short: 'Single-person knowledge risk', detail: 'How many people could disappear before a system becomes unmaintainable. One is a risk, not a compliment.' },
  { term: 'Build vs buy', category: 'Strategy', short: 'Differentiator vs commodity', detail: 'The decision between building a capability yourself or adopting an existing, usually audited, solution.' },
  { term: 'Mentoring', category: 'Leadership', short: 'Growing capability via pairing', detail: "Growing another engineer's capability through specific feedback, smaller steps, and pairing — not rescue." },
  { term: 'Sponsorship', category: 'Leadership', short: 'Advocating & crediting others', detail: "Spending your credibility on someone else's growth: your questions, their design, their public credit." },
  { term: 'Rewrite risk', category: 'Strategy', short: 'Hidden cost of full rewrites', detail: 'The danger that replacing a working system freezes roadmaps and re-discovers old edge cases as new bugs.' },
  { term: 'Hiring bar', category: 'Leadership', short: 'Long-term talent quality gate', detail: "The quality threshold for new engineers. Lowering it trades this quarter's seats for next year's problems." },
  { term: 'Decision paper', category: 'Strategy', short: 'Legible multi-year choice', detail: 'A document that makes a big choice legible: options, costs, risks, a recommendation, and reversal triggers.' },
  { term: 'Total cost of ownership', category: 'Strategy', short: 'Full lifecycle price', detail: 'The full price of a choice: build, maintenance, on-call, opportunity cost, and precedent — not just the sticker.' },
  { term: 'Platform guardrails', category: 'Strategy', short: 'Safe rails, open choice', detail: 'Shared rules and rails (access, evaluation, data handling) that keep teams safe while leaving them free to build.' },
  /* ---- Modern SDE Market Terms (DSA, System Design, Data Modeling, SQL, Protocols, DevOps, AI, Security) ---- */
  { term: 'Big-O Notation', category: 'DSA', short: 'Asymptotic growth bound', detail: 'Describes how time or space grows as input size n scales: O(1) < O(log n) < O(n) < O(n log n) < O(n²).' },
  { term: 'Amortized O(1)', category: 'DSA', short: 'Average cost over sequence', detail: 'Occasional expensive resizes (like dynamic array 2x doubling) average out to O(1) per append across n operations.' },
  { term: 'Hash Map', category: 'DSA', short: 'O(1) avg key-value lookup', detail: 'Maps keys via hash(k) % capacity to buckets; handles collisions via separate chaining or open addressing.' },
  { term: 'Binary Heap', category: 'DSA', short: 'Array-backed priority queue', detail: 'Complete binary tree keeping the min or max element at index 0 for O(1) peek and O(log n) push/pop.' },
  { term: 'Trie', category: 'DSA', short: 'Character prefix tree', detail: 'Tree indexing strings by character for O(L) autocomplete, prefix matching, and IP routing tables.' },
  { term: 'Bloom Filter', category: 'DSA', short: 'Probabilistic membership bitset', detail: 'Space-efficient bit array using k hashes: zero false negatives, small tunable false positive rate.' },
  { term: 'Union-Find (DSU)', category: 'DSA', short: 'Disjoint set connectivity', detail: 'Tracks connected components in nearly O(1) amortized time using path compression and union by rank.' },
  { term: 'Topological Sort', category: 'DSA', short: 'Linear DAG dependency order', detail: 'Orders vertices of a directed acyclic graph so every prerequisite u appears before dependent v (Kahn’s BFS or DFS).' },
  { term: 'Consistent Hashing', category: 'System Design', short: 'Minimal-move hash ring', detail: 'Places nodes (with virtual nodes) and keys on a ring so scaling only remaps ~K/N keys instead of flushing the whole cache.' },
  { term: 'CAP Theorem', category: 'System Design', short: 'CP vs AP under Partition', detail: 'When a network partition (P) splits nodes, a distributed data store must choose Consistency (CP) or Availability (AP).' },
  { term: 'PACELC', category: 'System Design', short: 'Partition vs normal Latency', detail: 'Extends CAP: during Partition trade A vs C; Else (normal operation) trade Latency vs Consistency.' },
  { term: 'Transactional Outbox', category: 'System Design', short: 'Atomic DB + event publish', detail: 'Writes domain state and an outbox event row inside ONE local database transaction so events are never lost on crash.' },
  { term: 'Idempotency Key', category: 'System Design', short: 'Safe duplicate retry token', detail: 'Unique client-generated ID sent on mutating requests (e.g., payments) so retries produce the exact same result once.' },
  { term: 'Saga Pattern', category: 'System Design', short: 'Compensating distributed flow', detail: 'Coordinates multi-service business steps via local transactions and compensating undo actions instead of blocking 2PC locks.' },
  { term: 'Token Bucket', category: 'System Design', short: 'Burst-tolerant rate limiter', detail: 'Refills tokens at a steady rate up to bucket capacity; allows short legitimate bursts while capping sustained RPS.' },
  { term: 'Cache Stampede', category: 'System Design', short: 'Thundering herd on miss', detail: 'Occurs when a hot key expires and thousands of requests hit the database simultaneously; fixed with singleflight + jittered TTL.' },
  { term: '3NF Normalization', category: 'Data Modeling', short: 'Redundancy-free OLTP schema', detail: 'Organizes relational tables so non-key attributes depend only on the full primary key, preventing update anomalies.' },
  { term: 'Star Schema', category: 'Data Modeling', short: 'OLAP Fact + Dimensions', detail: 'Analytical warehouse layout placing numeric Fact measurements at the center linked to descriptive Dimension tables.' },
  { term: 'SCD Type 2', category: 'Data Modeling', short: 'Historical dimension tracking', detail: 'Slowly Changing Dimension that preserves attribute history using effective date ranges (`valid_from`, `valid_to`).' },
  { term: 'B+ Tree', category: 'Data Modeling', short: 'Page-oriented balanced index', detail: 'High-fan-out disk tree keeping all row pointers in linked leaf pages for predictable O(log n) reads and fast range scans.' },
  { term: 'LSM-Tree', category: 'Data Modeling', short: 'Log-structured merge engine', detail: 'Writes sequentially to WAL + RAM MemTable and flushes immutable SSTables merged via compaction for massive write speed.' },
  { term: 'Write-Ahead Log (WAL)', category: 'Data Modeling', short: 'Crash-safe sequential log', detail: 'Records every database mutation sequentially on disk before updating data pages so state recovers cleanly after power loss.' },
  { term: 'Window Function', category: 'SQL', short: 'Row-preserving analytics', detail: 'Computes rankings (`ROW_NUMBER`, `DENSE_RANK`), running sums, and `LAG/LEAD` across partitions without collapsing rows.' },
  { term: 'MVCC', category: 'SQL', short: 'Multi-Version Concurrency', detail: 'Keeps row version snapshots so readers never block writers and writers never block readers.' },
  { term: 'Leftmost Prefix Rule', category: 'SQL', short: 'Composite index column order', detail: 'A composite index `(a, b, c)` accelerates lookups on `a`, `(a, b)`, or `(a, b, c)` — not `b` or `c` alone.' },
  { term: 'SARGable Query', category: 'SQL', short: 'Index-friendly WHERE predicate', detail: 'Search ARGument-able predicates avoid wrapping indexed columns in functions so the optimizer can use an Index Scan.' },
  { term: 'TLS 1.3', category: 'Protocols', short: '1-RTT encrypted transport', detail: 'Modern transport encryption establishing authenticated, forward-secret channels in a single round trip.' },
  { term: 'HTTP/3 (QUIC)', category: 'Protocols', short: 'UDP multiplexed web protocol', detail: 'Replaces TCP with QUIC over UDP to eliminate TCP Head-of-Line blocking and survive Wi-Fi-to-cellular transitions.' },
  { term: 'gRPC', category: 'Protocols', short: 'Typed binary HTTP/2 RPC', detail: 'High-performance remote procedure call framework using Protocol Buffers schemas and streaming over HTTP/2.' },
  { term: 'OAuth 2.0 + PKCE', category: 'Protocols', short: 'Secure delegated auth flow', detail: 'Authorization Code flow hardened with a cryptographic Proof Key for Code Exchange (`code_verifier` / `code_challenge`).' },
  { term: 'JWT', category: 'Protocols', short: 'Signed JSON Web Token', detail: 'Compact signed claim token (`header.payload.signature`) verifiable statelessly via JWKS public keys; signed, not encrypted.' },
  { term: 'Server-Sent Events', category: 'Protocols', short: 'One-way HTTP push stream', detail: 'Lightweight HTTP streaming protocol ideal for live dashboards, notifications, and LLM token streaming.' },
  { term: 'Kubernetes', category: 'DevOps', short: 'Declarative container orchestrator', detail: 'Reconciles desired workload YAML against live cluster nodes via Control Plane (`apiserver`, `etcd`, `scheduler`) and `kubelet`.' },
  { term: 'GitOps', category: 'DevOps', short: 'Git-driven infra reconciliation', detail: 'Uses Git as the single source of truth while an in-cluster agent continuously pulls and heals configuration drift.' },
  { term: 'OpenTelemetry', category: 'DevOps', short: 'Unified telemetry standard', detail: 'Vendor-neutral open standard and SDK for emitting correlated Metrics, Structured Logs, and Distributed Traces.' },
  { term: 'Canary Deployment', category: 'DevOps', short: 'Progressive % traffic rollout', detail: 'Exposes a new release to a tiny traffic slice (e.g., 5%) and validates SLOs before rolling out to 100%.' },
  { term: 'Transformer & Attention', category: 'AI / LLMs', short: 'Context-weighted LLM core', detail: 'Neural architecture using self-attention (`softmax(QK^T/√d)V`) over token embeddings to predict the next token.' },
  { term: 'RAG', category: 'AI / LLMs', short: 'Retrieval-Augmented Generation', detail: 'Grounds LLM responses in fresh private documents retrieved via hybrid Vector + BM25 search with ACL enforcement.' },
  { term: 'MCP (Model Context Protocol)', category: 'AI / LLMs', short: 'Open AI tool-calling standard', detail: 'Standardized protocol connecting AI agents safely to external tools, databases, and resources via typed schemas.' },
  { term: 'IDOR', category: 'Security', short: 'Broken object-level auth', detail: 'Insecure Direct Object Reference: forgetting to verify that the authenticated user actually owns the requested resource ID.' },
];

export const ENG_ARCHITECTURE = [
  {
    id: 'quality', layer: 'L1 · SDET', title: 'Testing & Quality Foundations', color: '#26d0b1',
    summary: 'Fast, deterministic test pyramids, isolated test data, and high-signal bug reports keep delivery trustworthy.',
    analogy: 'Like the brake and sensor checks on a commercial aircraft before takeoff — automated where failure is costly, honest when something rattles.',
    components: ['Test Pyramid (Unit / Integration / E2E)', 'Quarantine with Owner & Deadline', 'Self-cleaning Isolated Test Data', 'Condition-based Waits (no fixed sleeps)', 'Reproducible Bug Reports'],
    breaks: 'Flaky E2E suites, over-mocked unit tests that pass on broken builds, shared staging collisions, and vanity 100% coverage metrics.',
    detect: 'Run `npm test`, inspect CI flake rates & seeds, and verify real boundary behavior instead of mocked internals.',
    practiceView: 'board', practiceLabel: 'Open Sprint Board', lessonId: 'lesson-pyramid',
  },
  {
    id: 'delivery', layer: 'L2 · SDE I', title: 'Code Craft, Git & Delivery Flow', color: '#38bdf8',
    summary: 'Clear acceptance criteria, small single-purpose PRs, bisect debugging, and safe reversible deployments.',
    analogy: 'Like an assembly line moving small, inspected packages every hour instead of one massive unreviewed crate every month.',
    components: ['Written Acceptance Criteria', 'Short-lived Branches & Small PRs', 'Git Bisect & Deterministic Environments', 'Constructive Evidence-based Code Review', 'Feature Flags & Instant Rollbacks'],
    breaks: '900-line unreviewed PRs, timezone/env mismatches ("works on my machine"), copy-pasted validation debt, and silent catch blocks.',
    detect: 'Run `git status`, `git bisect`, and review diffs for correctness, edge cases, and security before style.',
    practiceView: 'code', practiceLabel: 'Open Code & CLI Lab', lessonId: 'lesson-git',
  },
  {
    id: 'data', layer: 'L3 · SDE II', title: 'APIs, Data & Performance Contracts', color: '#64a6ff',
    summary: 'Scoped versioned APIs, parameterized queries, B-tree indexes, batched lookups, and deliberate caching with TTLs.',
    analogy: 'Like a library with an organized card catalog (indexes), clear checkout rules (API contracts), and a quick-reference shelf (cache).',
    components: ['Versioned Scoped Contracts (/v2 alongside /v1)', 'Data Minimization & Parameterized SQL', 'Query Plans (EXPLAIN) & Targeted Indexes', 'Batched Lookups (eliminating N+1)', 'Selective Caching with TTL & Invalidation'],
    breaks: 'N+1 sequential scans, SQL injection strings, over-sharing user payloads, and stale caches serving wrong prices or permissions.',
    detect: 'Run `explain`, inspect APM p95 latency, audit PRs for raw SQL concatenation, and check cache hit/staleness rules.',
    practiceView: 'code', practiceLabel: 'Practice Code Reviews', lessonId: 'lesson-indexes',
  },
  {
    id: 'reliability', layer: 'L4 · Senior', title: 'Production Reliability & Incident Command', color: '#f5b056',
    summary: 'Error budgets, backoff with jitter, circuit breakers, calm Sev-1 coordination, and blameless postmortems.',
    analogy: 'Like an emergency room with clear triage roles, shock absorbers on incoming traffic, and a safety review after every incident.',
    components: ['Incident Commander + Comms Cadence', 'Feature Flag Mitigation & Automated Rollback', 'Exponential Backoff + Jitter + Circuit Breakers', 'SLOs & Error Budgets', 'Blameless System Postmortems'],
    breaks: 'Synchronized retry storms, uncoordinated 40-person bridge calls, live debugging while customers burn, and repeated root causes.',
    detect: 'Run `kubectl get pods`, `tail app.log`, check error-budget burn charts, and follow comms -> mitigate -> root-cause.',
    practiceView: 'stations', practiceLabel: 'Visit Server Room', lessonId: 'lesson-ic',
  },
  {
    id: 'platform', layer: 'L5 · Staff', title: 'Systems Architecture & Paved Roads', color: '#a78bfa',
    summary: 'Strangler-fig migrations, shared platforms, RFCs that decide, build-vs-buy discipline, and engineering sponsorship.',
    analogy: 'Like city planners building well-lit highways and bridges so every neighborhood can grow fast without laying its own asphalt.',
    components: ['Strangler Fig Incremental Migrations', 'Shared Paved-Road Platforms', 'Decision-Oriented RFCs with Named Deciders', 'Honest Build-vs-Buy TCO Analysis', 'Sponsorship & Cross-Team Alignment'],
    breaks: 'Three teams duplicating event pipelines, big-bang rewrites freezing roadmaps, stalled RFCs, and unmaintained platform forks.',
    detect: 'Audit quarterly postmortem patterns, track paved-road adoption, and review cross-team RFC bottlenecks.',
    practiceView: 'tradeoff', practiceLabel: 'Enter Trade-Off Lab', lessonId: 'lesson-paved-roads',
  },
  {
    id: 'strategy', layer: 'L6 · Principal', title: 'Org Design, Strategy & Executive Trade-Offs', color: '#f472b6',
    summary: 'Multi-year decision papers, criteria-first design reviews, bus-factor elimination, AI guardrails, and pricing "no".',
    analogy: 'Like the chief architect of a multi-building campus — balancing 5-year structural bets, safety rails, and honest budgets with executives.',
    components: ['5-Year Decision Papers & Reversal Triggers', 'Pre-Published Design Review Scorecards', 'Bus-Factor Elimination & Paired Ownership', 'AI Gateway & Compliance Guardrails', 'Range Estimates & TCO-Backed Trade-Offs'],
    breaks: 'One-year vendor rebates dictating 5-year architecture, single-owner critical systems, permanent customer forks, and optimistic public dates.',
    detect: 'Map single-point-of-failure ownership, audit platform forks & TCO, and review executive commitments against dependency risk.',
    practiceView: 'academy', practiceLabel: 'Study Strategy Lessons', lessonId: 'lesson-strategy',
  },
];

export const TRADEOFF_CARDS = [
  {
    id: 'to-1', tag: 'Production · Incident Order',
    prompt: 'Your release went out 8 minutes ago behind a feature flag. Checkout error rate jumped from 0.2% to 28%. What is the right immediate classification & first move?',
    options: [
      { label: 'Sev-1 · Flip feature flag OFF first, confirm recovery, then debug', correct: true },
      { label: 'Sev-2 · Tail logs in production for 15 minutes to find the exact line', correct: false },
      { label: 'Sev-3 · Wait for the next sprint to patch forward cleanly', correct: false },
    ],
    explanation: 'Active revenue/checkout failure at 28% is Sev-1. Mitigate in seconds via the feature flag before debugging.',
  },
  {
    id: 'to-2', tag: 'Code Review · Security',
    prompt: 'A Staff engineer opens a PR with `db.query("SELECT * FROM users WHERE id=" + req.params.id)`. It is blocking a demo in 2 hours.',
    options: [
      { label: 'Block PR kindly with an exploit example + parameterized query fix and offer to pair', correct: true },
      { label: 'Approve for the demo and open a follow-up security ticket for next week', correct: false },
      { label: 'Leave a style comment about `SELECT *` and approve', correct: false },
    ],
    explanation: 'SQL injection is a ship-stopping vulnerability regardless of deadline or seniority. Pair to fix it in 10 minutes.',
  },
  {
    id: 'to-3', tag: 'Testing · Flake Triage',
    prompt: 'One E2E test fails 5% of the time in CI, blocking 14 engineers from merging before a planned release.',
    options: [
      { label: 'Quarantine the test with an owner, logs, and deadline while reproducing locally in a loop', correct: true },
      { label: 'Delete the test permanently so CI stays green', correct: false },
      { label: 'Tell everyone to hit "Re-run failed jobs" until green', correct: false },
    ],
    explanation: 'Quarantine is a controlled tourniquet: it unblocks delivery while preserving accountability and reproduction evidence.',
  },
  {
    id: 'to-4', tag: 'Delivery · Scope Negotiation',
    prompt: 'Marketing wants a 2-week feature ready in 5 days for a conference booth. What is the senior engineering response?',
    options: [
      { label: 'Break down the work and offer a scoped 5-day Phase 1 with risky edge cases in Phase 2', correct: true },
      { label: 'Promise the full scope and plan to skip automated tests', correct: false },
      { label: 'Say "impossible" and end the conversation', correct: false },
    ],
    explanation: 'Expose the scope/date/quality trade-off honestly and give product a concrete Phase 1 option to choose.',
  },
  {
    id: 'to-5', tag: 'Architecture · Migration',
    prompt: 'Billing lives inside a 10-year monolith and handles $2M/day. How do you migrate it to a new service?',
    options: [
      { label: 'Strangler fig: move one billing flow at a time behind flags with parallel shadow runs', correct: true },
      { label: 'Freeze billing features for 12 weeks and cut over everything on Sunday night', correct: false },
      { label: 'Fork the monolith into two repos and let both evolve', correct: false },
    ],
    explanation: 'Incremental, reversible flows keep revenue safe and prove correctness continuously instead of gambling on a flag day.',
  },
  {
    id: 'to-6', tag: 'Staff · Reliability Pattern',
    prompt: 'Four different teams suffered outages this quarter because their pipelines lacked automated canary rollback.',
    options: [
      { label: 'Add automated rollback as the default on the shared paved-road deploy pipeline', correct: true },
      { label: 'Send a quarterly reminder email telling teams to monitor deploys more carefully', correct: false },
      { label: 'Require VP sign-off before every production deploy', correct: false },
    ],
    explanation: 'Fix the shared system default so safety happens automatically rather than relying on memory or manual gates.',
  },
  {
    id: 'to-7', tag: 'Principal · Org Alignment',
    prompt: 'Two product divisions built competing auth designs and are deadlocked in meetings. How do you break the tie?',
    options: [
      { label: 'Publish objective scoring criteria (migration cost, security, UX) first, then score both transparently', correct: true },
      { label: 'Keep both auth systems forever and build a permanent adapter between them', correct: false },
      { label: 'Let the division with higher current revenue win automatically', correct: false },
    ],
    explanation: 'Criteria agreed in advance turn political turf wars into durable, defensible engineering decisions.',
  },
  {
    id: 'to-8', tag: 'Principal · Executive Comms',
    prompt: 'The CEO wants a public launch date today, but a third-party vendor integration makes delivery 6–10 weeks.',
    options: [
      { label: 'Present the 6–10 week range with vendor drivers, decoupling the launch event from GA', correct: true },
      { label: 'Commit publicly to 6 weeks to keep momentum high', correct: false },
      { label: 'Refuse to provide any estimate until the vendor finishes', correct: false },
    ],
    explanation: 'Principals translate uncertainty into executive options — protecting public credibility while enabling planning.',
  },
];

export const STUDY_SHEETS = [
  {
    tag: 'CODE REVIEW & DELIVERY',
    title: 'High-Signal PR Checklist',
    points: [
      'Keep PRs focused (<250 lines) with a "what & why" description and rollback plan.',
      'Block on correctness, data integrity, and security (`parameterized SQL`, strict auth); suggest on style.',
      'Watch for `N+1` database loops, missing indexes (`EXPLAIN`), and swallowed `catch` blocks.',
      'Verify deterministic tests: explicit timezones, isolated data, condition waits (no `setTimeout` sleeps).',
    ],
  },
  {
    tag: 'PRODUCTION & INCIDENTS',
    title: 'Incident Command Runbook',
    points: [
      'Order of operations: **1. Communicate -> 2. Mitigate (flag/rollback) -> 3. Root-cause**.',
      'Incident Commander coordinates — assign separate owners for hypotheses, comms (15m cadence), and scribe.',
      'Prevent secondary outages: use `exponential backoff + jitter` and `circuit breakers` in shared clients.',
      'Close the loop with a **blameless postmortem** and fix systemic defaults on the paved road.',
    ],
  },
  {
    tag: 'ARCHITECTURE & STRATEGY',
    title: 'Design Doc & RFC Framework',
    points: [
      'Start with 4 questions: Scale/SLO -> Entities & Access Patterns -> 10x Bottlenecks -> Trade-offs.',
      'Every RFC names **deciders**, sets a **deadline**, and documents both the decision and dissent.',
      'Price `Build vs Buy` honestly: v1 build + 3-year maintenance + on-call + opportunity cost.',
      'Prefer `strangler fig` incremental slices over big-bang rewrites, and eliminate `bus factor = 1`.',
    ],
  },
];

export const INTERVIEW = [
  { lv: 0, q: 'How do you handle a flaky test?', o: ["Don't delete or blindly re-run it — reproduce it in a loop first", 'Gather evidence: logs, seed, timing, shared state', 'Quarantine with a ticket, an owner, and a deadline while you fix the nondeterminism'] },
  { lv: 1, q: 'Tell me about a hard bug you debugged.', o: ['State the symptom and impact in one line', 'Describe the systematic search: reproduce, last known-good, bisect', 'Name the root cause, the fix, and the check you added so it stays fixed'] },
  { lv: 2, q: 'Design a URL shortener.', o: ['Clarify scale and read/write ratio first', 'API: create (returns code), redirect (301/302); store code -> URL with an index', 'Discuss code generation (hash/base62), caching hot links, and analytics as an extension'] },
  { lv: 3, q: 'How would you design a notification system for 12 product teams?', o: ['One shared service: templates, per-team quotas, an opt-out registry', 'Queue-based sending with retries, backoff, and per-channel rate limits', 'Track delivery status; make the risky regulated parts central, product logic stays with teams'] },
  { lv: 4, q: 'Three teams are building the same platform capability. What do you do?', o: ["Convene, don't mandate: align on one shared platform via an RFC", 'Define ownership, on-call boundaries, and a migration path each team helped design', 'Measure adoption; keep an escape hatch with ownership attached'] },
  { lv: 5, q: 'How do you make a five-year technology decision?', o: ['Write a decision paper: options, total cost including exit cost, talent pool, regulatory exposure', 'Give a clear recommendation and the conditions that would change it', 'Revisit on a schedule — a strategy is a set of bets, not a monument'] },
];

export const ACHIEVEMENTS = [
  { id: 'first_ticket', name: 'First Steps', desc: 'Ship your first ticket through Done.' },
  { id: 'incident_hero', name: 'Incident Hero', desc: 'Resolve 3 live production or team events.' },
  { id: 'flawless_day', name: 'Flawless Day', desc: 'Close 3+ tickets in a day with zero costly choices.' },
  { id: 'climber', name: 'Climber', desc: 'Earn 3 promotions on the career ladder.' },
  { id: 'coffee_powered', name: 'Coffee Powered', desc: 'Grab coffee on 3 different workdays.' },
  { id: 'mentor', name: 'Mentor', desc: 'Help teammates at their desk 3 times.' },
  { id: 'bookworm', name: 'Bookworm', desc: 'Complete 5 SDE Academy lessons.' },
  { id: 'quiz_ace', name: 'Quiz Ace', desc: 'Ace 5 Academy checks or certification quizzes.' },
  { id: 'scholar', name: 'Scholar', desc: 'Master 10 engineering concepts from tickets, Atlas & events.' },
  { id: 'atlas_master', name: 'Atlas Explorer', desc: 'Study 8 visual concepts in the SDE Concept Atlas.' },
];

export const NPC_PROFILES = [
  {
    id: 'priya', name: 'Priya', role: 'QA-minded SDET', jacket: '#c04868', accent: '#fbcfe8',
    home: { x: 518, y: 262 },
    lines: [
      "Repro is everything. If you can't make it fail on demand, you're not fixing it yet.",
      'The SOP Handbook in SDE Academy has our testing rules — worth a read before a Sev hits.',
      'Quarantine is a tourniquet, not a cure. Ticket it, owner it, deadline it.',
    ],
  },
  {
    id: 'marco', name: 'Marco', role: 'SDE II · Delivery', jacket: '#25855a', accent: '#bbf7d0',
    home: { x: 315, y: 358 },
    lines: [
      "Small PRs, honest estimates, ship before lunch. That's the whole religion.",
      'If CI is red on main, everything else is a rumor. Unblock first.',
      'Code & CLI Lab has review practice — I run one snippet every morning.',
    ],
  },
  {
    id: 'ana', name: 'Ana', role: 'Senior SDE · Systems', jacket: '#7c5cbf', accent: '#ddd6fe',
    home: { x: 562, y: 342 },
    lines: [
      "Check the EXPLAIN plan before you check your feelings. Query plans don't lie.",
      'Backoff with jitter. Say it in your sleep. Future-you at 3 AM says thanks.',
      'Design docs are decisions your future team can read. Write the trade-offs down.',
    ],
  },
];

export const WEATHER = [
  'Sunny and clear over the skyline — crisp light for deep engineering work.',
  'Light rain against the glass walls. The office hums calm and focused.',
  'Overcast and quiet. Ideal weather for debugging and clean reviews.',
  'Breezy afternoon ahead — someone pinned the architecture diagram to the whiteboard.',
];

export const STANDUPS = [
  'Standup: Priya is reproducing the 3 AM checkout flake; Marco has a small PR ready before lunch.',
  'Standup: API error budget is at 82% for the month — team agrees on feature flags for all risky rollouts.',
  'Standup: Ana is reviewing the notification design doc at 2 PM. Bring trade-off questions.',
  'Standup: Clean board today. Manager notes the SDE Academy lessons & quizzes count toward growth.',
];
