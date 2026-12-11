"use strict";
/* SDE ARENA v6 — full-screen pixel-office career simulator: hamburger + pills UX,
   profile-only career info, popups only for promotions and emotes. Education core is
   the SDE Academy: original animated, narrated diagram lessons (see AGENTS.md v6).
   Original code and content. Data block (LEVELS / SOP / TICKETS / OFFICES / STATIONS /
   tasks / events) carried over from v2; engine, art direction and learning content are v3. */
const LEVELS=[
 {name:"SDET",xp:0},
 {name:"SDE I",xp:100},
 {name:"SDE II",xp:220},
 {name:"Senior SDE",xp:360},
 {name:"Staff SDE",xp:520},
 {name:"Principal SDE",xp:700}
];
const SOP={
 "Testing":["Reproduce first, fix second — a flake you can't reproduce is a flake you'll meet again.","Quarantine is a tourniquet, not a cure: ticket it, owner it, deadline it.","A good test fails for exactly one reason and reads like a sentence."],
 "Debugging":["Start from the last known-good state and bisect; don't guess in production.","Logs before theories. Timestamps before opinions.","Fix the cause, then add the check that would have caught it."],
 "Delivery":["Small, reviewed, reversible changes ship faster than heroic ones.","Write the test with the code, not after the deadline.","If it isn't in the tracker, it didn't happen — update the ticket."],
 "Code Review":["Review the code, not the author. Ask questions instead of issuing verdicts.","Block on correctness and security; suggest on style.","Every comment should teach or prevent a bug — ideally both."],
 "Production":["During an incident: communicate first, mitigate second, root-cause third.","Prefer rollback over heroics when users are hurting.","Blameless postmortems: fix systems, not people."],
 "Design":["Write it down. A design doc is a decision your future team can read.","Design for the second team that will own this, not just yours.","Prefer boring technology for exciting problems."],
 "Leadership":["Mentoring multiplies: one unblocked engineer beats ten heroic hours.","Disagree in the doc, commit in the meeting, support in public.","Your calendar is a strategy document — audit it like one."],
 "Strategy":["Optimize for the org's bottleneck, not your team's comfort.","A roadmap is a set of bets with owners and dates, not a wish list.","Say no clearly and early; a slow maybe is the most expensive answer."]
};
const TICKETS=[
/* ---------- SDET ---------- */
{lv:0,cat:"Testing",t:"The 3 AM Flake",d:"A checkout test fails about one run in twenty, always at night. The team wants it deleted before the release.",c:[
 ["Delete the test — it is blocking the release",3,-6,"Deleting it ships the release and the bug. Flakes are signals: this one smells like a timing or shared-state problem."],
 ["Quarantine it, file a ticket with the failure logs, and start reproducing it locally in a loop",20,4,"Best move. The suite stays trustworthy, the release is unblocked, and the flake now has an owner, evidence, and a deadline."],
 ["Re-run CI until it goes green and move on",8,-2,"Green by luck is not green. The flake will return during a demo, a release, or a holiday — it always does."]]},
{lv:0,cat:"Testing",t:"Reproduce This (You Can't)",d:"A customer reports the app 'sometimes loses my cart'. No steps, no logs, no version. Support wants you to confirm it's a bug today.",c:[
 ["Confirm it as a bug so support can close their ticket",5,-4,"Confirming an unreproduced bug sends engineering hunting a ghost and teaches everyone that evidence is optional."],
 ["Ask for the app version, device, and a screen recording, and meanwhile try the top cart flows on the same build",20,4,"You moved the report forward without faking certainty — and your own sweep of the likely flows is real reproduction work."],
 ["Close it as 'cannot reproduce' immediately",8,-2,"Closing with zero effort loses a real user problem. 'Cannot reproduce yet, here is what I tried' is a very different answer."]]},
{lv:0,cat:"Testing",t:"Automate Everything?",d:"Your lead asks which of the 40 manual regression steps to automate first. The full list takes a tester two days per release.",c:[
 ["Automate them in list order, top to bottom",10,0,"Order by list position is easy to explain but wastes effort on rare, low-risk flows while the checkout path waits."],
 ["Automate the highest-risk, most-frequently-run flows first — login, checkout, payments — and keep exploratory testing manual",20,4,"Automation pays back where runs are frequent and failures are expensive. Judgment work like exploratory testing stays human."],
 ["Automate the easiest ones first to show quick progress",10,-1,"Easy wins look good in a demo and save almost no time. The two-day regression stays two days where it hurts."]]},
{lv:0,cat:"Debugging",t:"The Test That Lies",d:"A unit test passes, but the feature it covers is visibly broken in staging. The test mocks everything, including the thing it claims to verify.",c:[
 ["Leave it — a passing test is a passing test",3,-5,"A test that cannot fail is worse than no test: it manufactures confidence. This is how broken features ship with green dashboards."],
 ["Rewrite the test to exercise the real integration point, watch it fail, then raise the bug it exposes",20,5,"You fixed the safety net and found a real bug with it. That is the entire job of an SDET in one ticket."],
 ["Mark the test as skipped until someone has time",8,-2,"Skipping hides the lie instead of fixing it. If you must skip, file the follow-up and name the risk out loud."]]},
{lv:0,cat:"Delivery",t:"Test Data Chaos",d:"Every test run creates users named 'test12345' in the shared staging database. Other teams keep tripping over your data, and cleanup is manual.",c:[
 ["Keep going — staging is everyone's mess",5,-3,"Shared environments are a commons. Leaving your test data behind is littering in a system other teams pay for."],
 ["Make tests create uniquely-named data and clean up after themselves in a teardown step",20,4,"Self-cleaning, uniquely-scoped test data ends the collisions permanently and makes failures reproducible per run."],
 ["Ask the platform team to wipe staging every night",10,0,"A nightly wipe helps everyone a little, but your tests still collide all day. Fix your own footprint first."]]},
{lv:0,cat:"Testing",t:"Coverage Theater",d:"Management asks for 100% code coverage. Your team's coverage is 72%, including honest tests of the risky payment module.",c:[
 ["Write quick tests for trivial getters until the number hits 100%",8,-3,"Coverage of trivia inflates the metric and protects nothing. The next outage will not be in a getter."],
 ["Explain what coverage does and doesn't prove, and propose covering the untested high-risk paths first",20,4,"You defended the metric's meaning and redirected effort to risk. Numbers serve the work — not the other way round."],
 ["Refuse — coverage targets are pointless",8,-2,"Coverage is a useful flashlight even if it's a bad target. Refusing outright loses the chance to aim it at real risk."]]},
/* ---------- SDE I ---------- */
{lv:1,cat:"Delivery",t:"Your First Feature",d:"You are assigned a small feature: let users export their order history as CSV. The ticket has no acceptance criteria.",c:[
 ["Start coding — CSV export is obvious",8,-2,"'Obvious' features are where scope hides: which orders? which columns? how large a file? You'll rebuild it twice."],
 ["Ask the PM three questions — date range, columns, and file-size limits — then write the acceptance criteria into the ticket before coding",20,4,"Twenty minutes of questions saves days of rework, and the written criteria become your test plan for free."],
 ["Build the most complete export imaginable, just in case",6,-2,"Gold-plating an unclear ticket delays the thing users actually asked for and buries review in unrequested scope."]]},
{lv:1,cat:"Code Review",t:"The 900-Line Review",d:"A teammate sends you a pull request with 900 changed lines, no description, mixing a bug fix with a refactor. You have an hour.",c:[
 ["Approve it — they probably know what they're doing",3,-5,"An unreviewed 900-line approval is how bugs and security holes get a rubber stamp with your name on it."],
 ["Ask them to split it: the bug fix alone first, the refactor separately, with a description of what changed and why",20,4,"Small, single-purpose PRs get real reviews and safe rollbacks. You protected the codebase and taught a habit the whole team benefits from."],
 ["Reject it with a one-line comment: 'too big'",10,-1,"Right instinct, poor delivery. Explain the split you need and offer to pair on it — reviewers teach, not just gatekeep."]]},
{lv:1,cat:"Debugging",t:"It Works on My Machine",d:"Your fix works locally but fails in CI. The CI logs show a timezone-related assertion error that never happens on your laptop.",c:[
 ["Change CI's timezone to match your laptop",5,-4,"Bending the environment to match your machine hides a real bug that users in other timezones will meet in production."],
 ["Reproduce locally by setting your machine to UTC, fix the test to use an explicit timezone, and note the gotcha for the team",20,5,"You found the class of bug, not just the instance — and the explicit-timezone fix protects every future test too."],
 ["Retry the CI job until it passes",6,-3,"Retrying teaches the pipeline to cry wolf. Timezone failures are deterministic once you look at them honestly."]]},
{lv:1,cat:"Delivery",t:"The Helpful Shortcut",d:"To hit a deadline, you could copy-paste a validation function into three places instead of extracting it into the shared module your team maintains.",c:[
 ["Copy-paste it — the deadline matters more",8,-3,"Three copies means three places to patch the next validation bug. Deadline debt like this compounds quietly and expensively."],
 ["Extract it into the shared module, update the callers, and note the small delay to your lead with the reason",20,3,"A short, explained delay now prevents a triple bug-fix later. Leads respect engineers who surface trade-offs early."],
 ["Skip validation entirely for this release",2,-6,"Shipping without validation to save an hour trades a deadline for user data corruption. Never the right trade."]]},
{lv:1,cat:"Code Review",t:"Reviewer Said No",d:"A senior engineer leaves twelve comments on your PR, two of which you believe are wrong. The rest are fair.",c:[
 ["Argue every comment in the thread until they give in",5,-3,"Winning a thread war costs you a mentor and still might not ship. Pick the hill that matters and bring evidence."],
 ["Fix the ten fair ones, and on the two you dispute, reply with your reasoning and a small benchmark or doc link, asking to discuss live",20,4,"You showed coachability and backbone in the right proportions — and data settles design arguments better than persistence."],
 ["Quietly ignore the two comments and merge",4,-4,"Merging over a reviewer's open concern without discussion breaks the trust code review runs on."]]},
{lv:1,cat:"Production",t:"Your First On-Call Page",d:"2 AM. An alert fires: error rate on the login service is slightly above normal but users can still log in. You are the new on-call.",c:[
 ["Ignore it — users are fine and it will probably recover",4,-5,"Alerts you ignore train you to ignore the real one. Acknowledge, look, and decide with evidence — that is the job."],
 ["Acknowledge the page, check the dashboard and recent deploys, and post what you find in the incident channel",20,4,"Calm, visible, evidence-first. Even if it self-recovers, your notes are the trail the next engineer will thank you for."],
 ["Restart the whole login service immediately",8,-3,"Restarting without diagnosis can turn a wobble into an outage and destroys the evidence you needed to find the cause."]]},
/* ---------- SDE II ---------- */
{lv:2,cat:"Production",t:"The Deploy That Broke Checkout",d:"Ten minutes after your deploy, checkout errors spike to 30%. The change was behind a feature flag, and a rollback build also exists.",c:[
 ["Debug the new code live in production while errors climb",4,-6,"Users are failing now. Every minute of live debugging is paid for in lost orders and trust."],
 ["Turn off the feature flag immediately, confirm errors recover, then debug the disabled code with the pressure off",20,5,"Mitigate first, root-cause second — the flag existed for exactly this moment. Now you can debug like a scientist instead of a firefighter."],
 ["Wait — it might be a coincidence or a traffic spike",3,-5,"Correlation with your deploy plus a 30% error rate is not a coincidence to gamble checkout revenue on."]]},
{lv:2,cat:"Delivery",t:"API for a Partner Team",d:"Another team needs an endpoint from your service. They ask for 'all the user data, we'll filter on our side' to save time.",c:[
 ["Send everything — it is an internal team, and it is faster",4,-5,"Over-sharing data is how internal tools become breach headlines. Data minimization is not optional just because the caller is friendly."],
 ["Design a scoped endpoint returning only the fields they need, with auth, rate limits, and a versioned contract you both sign off on",20,4,"A narrow, versioned contract protects users, performs better, and won't break them silently when your schema evolves."],
 ["Refuse until they file a formal architecture review",8,-2,"Governance matters, but a flat refusal stalls a partner for weeks. Offer the scoped design and review in parallel."]]},
{lv:2,cat:"Debugging",t:"The Slow Query",d:"A dashboard page takes 9 seconds to load. Profiling shows one database query doing a full table scan over 4 million rows, once per row in a list.",c:[
 ["Add caching on top so users don't notice",10,-1,"Cache hides today's pain and adds tomorrow's stale-data bugs. An N+1 full-scan pattern will outgrow any cache."],
 ["Fix the query: batch the lookup, add the missing index, and verify with EXPLAIN before and after",20,5,"You removed the cause and proved it with the query plan. The page, the database, and every future caller all get faster."],
 ["Scale up the database instance",6,-3,"Bigger hardware makes a bad query a more expensive bad query. Fix the access pattern first; then size honestly."]]},
{lv:2,cat:"Delivery",t:"Estimate Pressure",d:"Your PM asks if a two-week feature can be done in one week for a launch. Your honest estimate is two weeks, maybe ten days if nothing goes wrong.",c:[
 ["Say yes — something usually works out",4,-4,"Hope is not a plan, and a blown launch date discovered at day six is far worse than an honest day-one conversation."],
 ["Show the breakdown, offer a scoped one-week version with the risky part phased to week two, and let the PM choose the trade-off",20,4,"You gave options instead of a wall or a lie. That is what 'senior-level communication' looks like before you hold the title."],
 ["Say no and offer no alternatives",10,-1,"A bare no protects your estimate and strands the launch. Bring the trade-offs; let the business own the choice."]]},
{lv:2,cat:"Code Review",t:"Security Comment, Awkward Silence",d:"Reviewing a teammate's PR, you spot user input flowing into a SQL string. They are senior to you and the PR is already a day old.",c:[
 ["Let it go — surely they know what they're doing",2,-6,"Injection flaws do not care about seniority. Staying silent makes you a co-author of the vulnerability."],
 ["Comment respectfully with a concrete exploit example and the parameterized-query fix, offering to pair on it",20,5,"Specific, kind, and unignorable. Showing the exploit makes it a technical fact, not a status contest — and pairing spreads the fix."],
 ["Escalate straight to your manager without talking to them",8,-2,"Escalation without a direct conversation first burns trust. Talk to the author; escalate only if they dismiss a real risk."]]},
{lv:2,cat:"Production",t:"Retry Storm",d:"After a brief outage, your service's clients all retry at once and knock it over again — twice. It is stable now, barely.",c:[
 ["Add more servers and hope the next outage is shorter",6,-3,"Capacity doesn't fix synchronized retries; the storm just gets bigger. This pattern has a known cure."],
 ["Implement exponential backoff with jitter and a circuit breaker, and add a load test that replays the retry pattern",20,5,"Backoff with jitter desynchronizes the herd, the breaker stops the pile-up, and the load test proves it before production does."],
 ["Tell client teams to 'retry less' in an email",8,-2,"Advice without mechanism changes nothing at 3 AM. Put the behavior in the shared client library where it can't be forgotten."]]},

/* ---------- Senior SDE ---------- */
{lv:3,cat:"Design",t:"Design Review: The Notification System",d:"Your team must send email, push, and SMS for 12 product teams. A junior proposes building a separate sender inside each product. You are leading the design review.",c:[
 ["Approve it — each team moves fastest on its own",5,-4,"Twelve senders means twelve unsubscribe bugs, twelve rate-limit incidents, and one very bad day with an email provider."],
 ["Propose one shared notification service with templates, per-team quotas, and an opt-out registry, and write the design doc for review",20,5,"Centralizing the risky, regulated parts and standardizing the contract is the senior move — and the doc makes the decision durable."],
 ["Build it yourself over the weekend so it's done right",6,-3,"Heroics don't scale and teach the team nothing. Your leverage now is design and review, not weekend code."]]},
{lv:3,cat:"Leadership",t:"The Struggling Teammate",d:"A mid-level engineer on your team has missed two deadlines. In 1:1s they say everything is 'fine'. Their PRs show they are stuck on the hardest part of the project.",c:[
 ["Reassign their work to a stronger engineer quietly",6,-3,"Quiet reassignment protects the date and abandons the engineer. They learn they are failing from the rumor mill instead of from you."],
 ["Have a direct, kind conversation: name what you're seeing, break the stuck work into smaller pieces together, and pair on the first one",20,5,"Specific support plus smaller steps fixes both the project and the engineer's trajectory. Most 'performance problems' at this level are stuck problems."],
 ["Wait for the formal review cycle to raise it",4,-4,"Six months of silence helps no one. Feedback delayed is growth denied — for them and for the project."]]},
{lv:3,cat:"Production",t:"Incident Lead",d:"A Severity-1 outage: payments are down. Forty people are in the bridge call, three theories are flying, and the exec team wants an update in 10 minutes.",c:[
 ["Jump in and start debugging the most popular theory yourself",8,-2,"The incident lead's keyboard is the incident channel, not the codebase. If you're heads-down debugging, nobody is coordinating."],
 ["Assign clear roles — one debugger per theory, one comms owner — post a status update with what is known, unknown, and next, and set a 15-minute update cadence",20,5,"Structure beats heroics at Sev-1. Executives calm down when updates arrive on cadence, and parallel theories get tested without stepping on each other."],
 ["Wait for the service owner to appear and lead",5,-4,"Leadership in an incident belongs to whoever brings structure first. Waiting wastes the most expensive minutes of the outage."]]},
{lv:3,cat:"Design",t:"Build vs Buy: Auth",d:"The team wants to build its own authentication system 'because our needs are special'. A mature, audited identity platform exists and integrates in about two weeks.",c:[
 ["Let them build it — owning auth gives full control",4,-5,"Auth is where 'special needs' go to become breach reports. Password storage, MFA, and token rotation are solved, audited problems."],
 ["Recommend adopting the platform, document the trade-offs, and spend the saved months on the product features that actually differentiate you",20,4,"Senior judgment is knowing which problems deserve your team's invention. Undifferentiated heavy lifting is not one of them."],
 ["Build a prototype of both and race them",8,-2,"Racing a prototype against a production platform compares a sketch to a building. Decide on criteria, not on demo polish."]]},
{lv:3,cat:"Leadership",t:"Tech Debt Negotiation",d:"Your service's error budget is burning on toil. You want 20% of next quarter for reliability work. The PM wants all of it for features.",c:[
 ["Take the time anyway and label the work as features",3,-5,"Mislabeling work destroys trust when it's discovered — and it always is. You also lose the data that proves reliability matters."],
 ["Bring the numbers: incident hours, toil time, and churn risk, and propose a trade — 20% reliability in exchange for named feature commitments you will protect",20,4,"Data plus a fair trade turns an argument into a plan. Reliability framed as feature insurance is a language product partners respect."],
 ["Escalate to your director to overrule the PM",8,-2,"Winning by escalation wins once and costs you the partnership every quarter after. Negotiate first, with evidence."]]},
{lv:3,cat:"Design",t:"The Migration Nobody Wants",d:"Your monolith's billing module must move to a new service. A big-bang rewrite would take 3 months of frozen features; the business cannot freeze billing.",c:[
 ["Plan the big-bang rewrite and ask the business to pause billing changes",4,-4,"Frozen quarters and flag-day cutovers are how migrations become multi-year legends. Billing cannot pause, and neither can risk."],
 ["Use the strangler pattern: route one billing flow at a time to the new service behind flags, running both in parallel until each flow proves out",20,5,"Incremental cutover with parallel runs keeps revenue flowing and makes every step reversible. This is the textbook senior answer because it survives contact with reality."],
 ["Delay the migration indefinitely — the monolith works",6,-3,"'Works' is doing heavy lifting. The module's risk grows monthly; a planned migration beats a forced one during an outage."]]},
/* ---------- Staff SDE ---------- */
{lv:4,cat:"Strategy",t:"Three Teams, One Platform",d:"Three teams are each building their own event pipeline. Costs are tripling and on-call pages cross team boundaries confusingly. You are the Staff engineer for the org.",c:[
 ["Let each team keep its pipeline — autonomy is sacred",5,-3,"Autonomy without alignment is how orgs pay three times for the same system and page the wrong team at 3 AM."],
 ["Convene the teams, agree on one shared platform with a small platform team, and write the RFC covering migration, ownership, and on-call boundaries",20,5,"You aligned incentives instead of issuing orders: one platform, clear ownership, and a migration path each team helped design."],
 ["Pick the best pipeline and mandate it by email, effective immediately",8,-2,"A mandate without buy-in gets quiet non-compliance. The RFC process is slower this week and faster every week after."]]},
{lv:4,cat:"Design",t:"The Cross-Team RFC Nobody Reads",d:"Your architecture RFC has been open for three weeks with two comments. The decision affects five teams and the deadline is Friday.",c:[
 ["Extend the deadline until everyone comments",6,-3,"Silence is not review. Extending teaches the org that RFCs are where decisions go to wait."],
 ["Book a 45-minute decision meeting with one required reader per team, walk the trade-offs, and record the decision and dissent in the doc",20,4,"Staff work is making decisions actually happen: named deciders, a deadline, and a written record that survives the meeting."],
 ["Decide alone and announce it",8,-2,"A unilateral call is fast and fragile — teams re-litigate decisions they weren't part of. Bring them into the room, then close."]]},
{lv:4,cat:"Leadership",t:"Sponsor, Don't Solve",d:"A Senior engineer brings you a thorny cross-service problem. You can see the solution immediately. They are trying to grow into Staff-scope work.",c:[
 ["Give them the solution — it's fastest and you're sure it's right",8,-2,"Fast for this problem, fatal for their growth. Staff leverage comes from making other engineers more capable, not from being the answer key."],
 ["Ask the questions that lead where you were heading, offer to review their design, and publicly credit them when it lands",20,5,"Sponsorship: your questions, their design, their credit. The org gains a stronger engineer and you gain a reputation that attracts the best problems."],
 ["Stay out of it completely — struggle builds character",5,-3,"Abandonment isn't mentorship either. Guidance without takeover is the balance: available, questioning, and clearly in their corner."]]},
{lv:4,cat:"Strategy",t:"The Shiny Rewrite Proposal",d:"A team proposes rewriting a working, revenue-critical service in a new language 'for developer happiness'. It would take two quarters and freeze their roadmap.",c:[
 ["Approve it — happy engineers are productive engineers",4,-4,"Two quarters of freeze on a revenue system for morale is a trade no one priced honestly. Happiness built on a risky rewrite curdles fast."],
 ["Ask for the problem statement: what is actually slow, unsafe, or unhireable about the current system — and fund targeted fixes for the real pain first",20,4,"Rewrites are the most expensive way to buy most improvements. Naming the true pain usually reveals a two-week fix hiding inside a two-quarter proposal."],
 ["Ban all rewrites org-wide by policy",6,-3,"Blanket bans are as lazy as blanket approvals. Some systems do need replacing — the discipline is in the evidence bar, not the rule."]]},
{lv:4,cat:"Production",t:"Org-Wide Postmortem Pattern",d:"Reviewing a quarter of postmortems, you notice the same root cause in six incidents across four teams: deploys with no automated rollback.",c:[
 ["Email all four teams reminding them to be careful with deploys",5,-3,"'Be careful' is not a control. The pattern survived six incidents because the system allows it, not because engineers are careless."],
 ["Propose a paved-road change: make automated rollback the default in the shared deploy pipeline, and track adoption as an org reliability goal",20,5,"You fixed the system that produces the incidents, not the six incidents. Platform-level prevention is exactly Staff-scope work."],
 ["Write a seventh postmortem about the pattern",8,-1,"Documenting a pattern is a start, but a meta-postmortem changes nothing by itself. Pair the insight with a mechanism."]]},
{lv:4,cat:"Strategy",t:"Hiring Signal vs Roadmap",d:"Your org missed two roadmap dates. Leadership suggests lowering the interview bar 'just for this quarter' to fill seats faster.",c:[
 ["Agree — empty seats ship nothing",4,-5,"A lowered bar fills seats with tomorrow's performance problems and burns out your strong engineers who carry them. The quarter after is worse."],
 ["Push back with data on ramp and attrition costs, and propose attacking the real bottleneck: fewer parallel projects and a sharper top-3 priority list",20,4,"Headcount wasn't the constraint — focus was. Protecting the bar while fixing prioritization is the Staff answer leadership actually needs."],
 ["Quietly keep your own team's bar high and let other teams lower theirs",6,-3,"Hoarding quality for your team while the org dilutes its bar is local optimization. The org's bar is your bar at this level."]]},
/* ---------- Principal SDE ---------- */
{lv:5,cat:"Strategy",t:"The Five-Year Bet",d:"The CTO asks you to recommend the company's core data platform direction for the next five years: consolidate on one cloud's stack, or stay multi-cloud at higher cost.",c:[
 ["Recommend whichever cloud gives the biggest discount this year",4,-4,"A five-year architecture decided by a one-year discount is procurement driving strategy. The switching costs dwarf the rebate."],
 ["Write a decision paper comparing total cost, talent pool, regulatory exposure, and exit cost per option, with a recommendation and the conditions that would change it",20,5,"Principal work: making an irreversible-feeling decision legible — options, trade-offs, a clear recommendation, and honest reversal triggers."],
 ["Recommend deciding next year when there's more information",5,-3,"Some uncertainty never resolves. Delay is itself a decision — usually for the most expensive option, chosen by default."]]},
{lv:5,cat:"Design",t:"Org-Wide Design Review",d:"Two divisions have independently designed incompatible identity systems. Merging products next year requires one identity model. Both teams believe theirs should win.",c:[
 ["Pick the technically prettier system and direct both teams to adopt it",8,-2,"'Prettier' loses to installed base, migration cost, and team trust. A dictated winner invites a year of passive resistance."],
 ["Run a joint design review scored against published criteria — migration cost, security posture, user impact — and commit publicly to whichever design wins on the criteria",20,5,"Published criteria turn a turf war into an engineering decision. Both teams can lose gracefully to a scorecard they saw in advance."],
 ["Let both systems coexist and build a translation layer forever",5,-4,"A permanent translation layer between two identity systems is a security incident with a roadmap. Some duplication must end, not be managed."]]},
{lv:5,cat:"Leadership",t:"The Executive Trade-Off",d:"The CEO wants a launch date announced publicly. Engineering's honest range is 6–10 weeks depending on a vendor integration nobody controls.",c:[
 ["Give the CEO the 6-week date to keep the announcement on track",3,-6,"A public date built on the optimistic end of an uncontrolled dependency is a promise engineered to be broken — in public."],
 ["Present the range with its drivers, propose announcing the date only after the vendor milestone lands, and offer a launch event decoupled from general availability",20,5,"You protected the company's credibility and still gave the CEO a workable plan. Principals translate engineering reality into executive options, not wishes."],
 ["Refuse to give any date until the work is done",6,-3,"Executives must plan; refusing all estimates abdicates your seat at the table. Ranges with named risks are the honest middle."]]},
{lv:5,cat:"Strategy",t:"Succession and Bus Factor",d:"You realize three critical systems in the company each have exactly one person who understands them — including one system only you understand.",c:[
 ["Document your own system when you find time, and trust the other two owners to do the same",6,-3,"'When I find time' is how bus-factor risk lives forever. And a problem you can see org-wide is yours to raise org-wide."],
 ["Raise it as an org risk with a concrete plan: paired ownership, recorded walkthroughs, and rotation through on-call for every critical system, starting with yours",20,5,"You named a company-level risk and modeled the fix on your own system first. That is leadership without a title doing the talking."],
 ["Hire three senior engineers as backups",8,-2,"Hiring without knowledge-transfer structure gives you six people who half-know things. Fix ownership and documentation first; then hire into a system that teaches."]]},
{lv:5,cat:"Design",t:"AI Platform, Build the Rails",d:"Every product team is experimenting with LLMs separately: six vendors, no shared evaluation, and legal is asking hard questions about data handling.",c:[
 ["Let a thousand flowers bloom — it's too early to standardize",6,-3,"Experimentation is healthy; six ungoverned vendor contracts with customer data is not experimentation, it's exposure."],
 ["Stand up a thin internal AI platform: one gateway, shared evaluation harness, and data-handling guardrails — while keeping model choice open to teams",20,5,"You standardized the risky, undifferentiated layers (access, evaluation, compliance) and preserved team freedom where it matters. Rails, not cages."],
 ["Pick the single best model vendor and mandate it for all teams",8,-2,"Model leadership changes quarterly. Mandating one vendor swaps governance risk for lock-in risk — govern the interface, not the choice."]]},
{lv:5,cat:"Leadership",t:"The Hard No",d:"A major customer demands a custom one-off architecture that would fork your platform, require a dedicated team forever, and set a precedent for every future deal. Sales is strongly in favor.",c:[
 ["Say yes — the customer is paying, and engineering serves the business",4,-5,"Some revenue costs more than it pays: a permanent fork taxes every future feature and every future customer. Short-term yes, long-term anchor."],
 ["Quantify the true cost — build, maintenance, opportunity cost, precedent — present it to leadership with alternatives that meet the customer's underlying need on the shared platform",20,5,"A Principal's no comes with math and an alternative. You reframed the customer's need so the business can say yes to the need and no to the fork."],
 ["Say no flatly and let Sales deal with the fallout",8,-2,"A flat no without cost analysis or alternatives makes engineering the department of no. Bring the numbers and a path — then hold the line."]]}
];


/* ---------------- Offices (one per level) ---------------- */
const OFFICES=[
 {name:"QA Lab",wall:"#3a4a5a",floor:"#6b7f5e",carpet:"#5a6e4f",accent:"#9fd356",desks:3,racks:1,plants:1,sofa:false,meeting:false,pods:false},
 {name:"Open-Plan Dev Floor",wall:"#44507a",floor:"#7a6a55",carpet:"#66583f",accent:"#ffd23f",desks:4,racks:1,plants:2,sofa:false,meeting:false,pods:false},
 {name:"Team Pod — Platform",wall:"#4a3a6b",floor:"#5f7a72",carpet:"#4e665f",accent:"#4dabf7",desks:4,racks:2,plants:3,sofa:true,meeting:false,pods:true},
 {name:"Senior Corner Office Row",wall:"#5a3a3a",floor:"#7a6248",carpet:"#66503a",accent:"#ff9f43",desks:3,racks:2,plants:3,sofa:true,meeting:true,pods:true},
 {name:"Staff Floor — Architecture Wing",wall:"#2e4a5a",floor:"#6e6250",carpet:"#5c5344",accent:"#6bcb77",desks:4,racks:3,plants:4,sofa:true,meeting:true,pods:true},
 {name:"Principal Executive Office",wall:"#3d2e4f",floor:"#8a6d4a",carpet:"#755c3c",accent:"#e599f7",desks:2,racks:2,plants:5,sofa:true,meeting:true,pods:false}
];
/* Station stand-points on the 960x600 floor. Furniture is drawn around these. */
const STATIONS=[
 {id:"laptop",   label:"💻 Your Laptop Desk", short:"Your desk",   x:170,y:300},
 {id:"teammate", label:"🧑‍🤝‍🧑 Teammate Desk",  short:"Teammate",   x:470,y:300},
 {id:"server",   label:"🗄️ Server Room",      short:"Server room",x:800,y:170},
 {id:"whiteboard",label:"📋 Whiteboard",      short:"Whiteboard", x:470,y:150},
 {id:"manager",  label:"🚪 Manager's Office", short:"Manager",    x:150,y:150}
];
function stationById(id){return STATIONS.find(s=>s.id===id);}

/* ---------------- Extra content: station tasks, code tasks, events ---------------- */
const HELP_TASKS=[
 {t:"Blocked on a Flaky Test",d:"Priya's pipeline is red for the third time today on a test she didn't touch. She's about to re-run it a fourth time.",c:[
  ["Tell her to keep re-running until it passes",4,-4,"A fourth blind re-run teaches the pipeline to cry wolf. Flakes need evidence, not luck."],
  ["Pair for 15 minutes: pull the failure logs, check for shared state and timing assumptions, and quarantine it with a ticket if it reproduces",15,4,"You unblocked her and attacked the flake properly — reproduce, evidence, owner. That's the help she actually needed."],
  ["Fix it yourself tonight so her sprint isn't affected",8,-1,"Kind, but it hides the problem and makes you the permanent flake department. Pairing beats rescuing."]]},
 {t:"Review Request: 'Quick Look?'",d:"Marco's PR is 40 lines but touches the payment retry logic. He wants a fast approve before standup.",c:[
  ["Approve quickly — it's only 40 lines",3,-5,"Small diffs in payment logic are exactly where careful reviews pay rent. 'Quick look' is how retry storms get merged."],
  ["Read it now, focus on idempotency and retry caps, and leave one specific question about the timeout value",15,4,"Fast and rigorous aren't opposites. You reviewed the risk surface, not the line count."],
  ["Defer it to the senior engineer — payments are above your pay grade",7,-2,"Deferring everything risky means never growing into it. Review what you can and name what you'd want a second pair of eyes on."]]},
 {t:"Stuck on a Merge Conflict",d:"A new teammate has been fighting a merge conflict for two hours and is quietly panicking.",c:[
  ["Resolve it for them in five minutes and move on",8,-1,"Fast rescue, slow learning — they'll panic again next sprint. Doing it *with* them costs ten minutes and pays back forever."],
  ["Sit with them, talk through both versions, and let them drive the resolution while you narrate the checks",15,4,"They kept ownership, learned the workflow, and now trust the team enough to ask earlier next time."],
  ["Suggest they restart the branch from scratch",5,-3,"Restarting throws away context and teaches avoidance. Conflicts are information about parallel work, not failures."]]},
 {t:"'Can You Just Check My Query?'",d:"Sam's dashboard query is slow and they want a second opinion before the demo.",c:[
  ["Rewrite it completely and send it back",8,-1,"A full rewrite without explanation is a dead end for Sam's learning and a review risk for you."],
  ["Run EXPLAIN together, spot the sequential scan, and suggest the index and the batched lookup",15,4,"You taught the diagnostic, not just the fix — and the demo now loads on evidence, not hope."],
  ["Say it looks fine — the demo data is small anyway",4,-4,"Demo data hides production pain. The query will meet real data eventually, in front of a bigger audience."]]}
];
const DESIGN_TASKS=[
 {t:"Whiteboard: Cache or Not?",d:"The team is sketching a hot product page. Someone proposes caching everything for an hour to make it fast.",c:[
  ["Cache everything — speed first",5,-3,"An hour of stale prices and stock is a correctness bug wearing a performance costume."],
  ["Cache the slow-changing parts (descriptions, images), keep price and stock live, and set a short TTL with invalidation on updates",15,4,"You split the page by change-rate — the classic move. Fast where it's safe, fresh where it matters."],
  ["No caching at all — correctness only",8,-1,"Safe but slow, and the page stays a top latency offender. The right answer is selective, not absolute."]]},
 {t:"Whiteboard: Split the Monolith?",d:"A sketch shows the billing module circled in red. The question: extract it now, or wait?",c:[
  ["Extract it this sprint, big-bang",4,-5,"Big-bang extraction of billing is how quarters disappear. Revenue code moves in slices, behind flags, with parallel runs."],
  ["Strangler approach: route one billing flow at a time to the new service, run both in parallel, cut over per flow",15,5,"Incremental, reversible, revenue-safe. The whiteboard now shows a migration, not a leap of faith."],
  ["Wait forever — the monolith works",5,-3,"'Works' ages badly. A planned migration beats a forced one during an outage."]]},
 {t:"Whiteboard: API Versioning",d:"Two client teams consume your API. A breaking change is needed. The board has three arrows and a question mark.",c:[
  ["Ship the breaking change and tell teams to upgrade",3,-6,"Breaking consumers silently is how platform teams lose the room for a year."],
  ["Add v2 alongside v1, publish a migration guide and a deprecation date, and track adoption before removing v1",15,4,"Versioning with a sunset path respects consumers and still moves the API forward."],
  ["Never change the API again",5,-3,"Freezing the API freezes the product. Evolve it — with a contract and a clock."]]},
 {t:"Whiteboard: Where Does This State Live?",d:"A design sketch needs session state. Options on the board: in-memory per server, a shared cache, or the database.",c:[
  ["In-memory — it's fastest",5,-3,"In-memory state dies with the instance and breaks behind a load balancer. The first deploy becomes a logout storm."],
  ["Shared cache with the database as source of truth, and TTLs matched to how stale a session may be",15,4,"You placed state by its consistency and lifetime needs — the actual design question — not by raw speed."],
  ["Put everything in the database, always",8,-1,"Correct but heavy for hot session reads. Right tool per access pattern is the senior instinct."]]}
];
const CODE_TASKS=[
 {code:"for (const u of users) {\n  u.orders = await db.ordersFor(u.id);\n}",q:"This loop loads a user list page. What's the core problem?",c:[
  ["Nothing — it's readable and correct",4,-3,"Readable, yes. It also fires one query per user — the classic N+1 that melts databases at scale."],
  ["N+1 queries: batch the order lookup into one query keyed by user ids",15,4,"One batched query replaces hundreds of round trips. Same output, fraction of the load."],
  ["The variable name `u` is too short",7,0,"Style points are real but minor. The production fire is the query pattern, not the naming."]]},
 {code:"if (user.role == 'admin') grantAccess();",q:"Spot the security smell in this access check.",c:[
  ["Loose equality `==` can coerce unexpected values — use strict checks and a central authorization helper",15,4,"Authorization scattered and loosely typed is how privilege bugs happen. Strict, central, tested."],
  ["The function name grantAccess is too long",5,0,"Naming isn't the risk here. The check guarding admin access is."],
  ["It should be a switch statement",6,-1,"Restyling the check doesn't harden it. The issue is coercion and scattered auth logic."]]},
 {code:"try { await chargeCard(order); }\ncatch (e) { /* ignore */ }",q:"What happens when payments fail with this code?",c:[
  ["Failures are swallowed: log, surface an error state, and make the charge idempotent before any retry",15,5,"Silent catch blocks turn failed payments into 'successful' orders. Observability plus idempotency is the fix."],
  ["Nothing bad — try/catch means it's handled",3,-5,"An empty catch is not handling; it's hiding. The order proceeds as if money moved."],
  ["Add three automatic retries inside the catch",7,-2,"Retrying a charge without an idempotency key can double-charge customers. Fix visibility first, then retry safely."]]},
 {code:"const total = items.reduce((a,i)=>a+i.price,0);\n// TODO: add tax later",q:"The TODO shipped six months ago. Tax was never added. Best next step?",c:[
  ["Leave it — totals are close enough",2,-6,"Undercharging tax is a compliance problem, not a rounding error. 'Close enough' compounds daily."],
  ["Raise it today as a tracked bug with the revenue impact estimated, and add the tax calculation behind tests",15,4,"You surfaced a sleeping liability with numbers attached and a tested fix path. That's ownership."],
  ["Quietly add tax in your next unrelated PR",6,-3,"Sneaking financial logic into unrelated changes skips review exactly where review matters most."]]},
 {code:"setTimeout(()=>{ submitForm(); }, 2000);",q:"A test uses this fixed sleep to wait for a form. Why is it flaky?",c:[
  ["Fixed sleeps race the real work: wait on a condition (element visible / request done) with a timeout instead",15,4,"Condition-based waits are fast when things are fast and honest when they're slow. Sleeps are neither."],
  ["Increase the sleep to 5000 to be safe",6,-3,"Longer sleeps make suites slower and still flaky on a bad day. You treated the symptom, not the race."],
  ["The test framework is just buggy",4,-2,"Blaming the framework skips the actual race in the test. Deterministic waits fix it."]]},
 {code:"app.get('/user/:id', (req,res)=>{\n  db.query('SELECT * FROM users WHERE id=' + req.params.id);\n});",q:"Review this endpoint. The headline issue?",c:[
  ["SQL injection: user input is concatenated into the query — parameterize it",15,5,"This is the textbook injection hole. Parameterized queries make the input data, never code."],
  ["It should use POST instead of GET",5,-2,"Method choice is a style point here; the exploitable query is the emergency."],
  ["SELECT * is slightly wasteful",7,-1,"True and minor. Column lists matter — after the endpoint stops being injectable."]]}
];
const TERM_CMDS=[
 {cmd:"git status",out:["On branch feature/checkout-fix","Your branch is up to date with 'origin/main'.","nothing to commit, working tree clean"]},
 {cmd:"npm test",out:["Running 214 tests…","✓ 213 passed","✗ 1 failed: checkout.spec — 'applies discount'","Tip: that test is a known flake suspect. Check the SOP Handbook."]},
 {cmd:"kubectl get pods",out:["api-server-7d9f   1/1   Running   0   3d","worker-5c21       1/1   Running   2   3d","cache-0           1/1   Running   0   5d"]},
 {cmd:"tail -n 3 app.log",out:["10:02:11 INFO  request completed 200 /health","10:02:14 WARN  slow query 1.2s /orders","10:02:15 INFO  deploy v482 finished"]},
 {cmd:"whoami",out:["future-principal — nice. Keep closing tickets."]}
];
const CHAT_SEED=[
 {from:"Priya (teammate)",text:"Morning! The checkout suite went green overnight 🎉"},
 {from:"Marco (teammate)",text:"Standup moved to 10:15 today, FYI."},
 {from:"On-call bot",text:"Reminder: error budget for the API is at 82% for the month."}
];
const MAIL_SEED=[
 {from:"eng-all@",subj:"Deploy freeze Friday 2–4 PM",body:"Platform maintenance window. Plan deploys around it."},
 {from:"learning@",subj:"New course: Incident Command Basics",body:"A 45-minute course your manager recommended. Optional but popular."},
 {from:"facilities@",subj:"Office snacks restocked 🍪",body:"Kitchen on floor 3. The good biscuits go fast."},
 {from:"your manager",subj:"Great work this sprint",body:"Your ticket quality hasn't gone unnoticed. Keep it up — let's talk growth in our next 1:1."}
];
/* Random events: station = where it is resolved. timer = game minutes to respond. */
const EVENTS=[
 {type:"outage",minLv:0,station:"server",timer:75,t:"🚨 SEV-2: API Error Spike",d:"Monitoring just lit up: API error rate is 18% and climbing. Users are hitting failures. Drop everything and get to the SERVER ROOM.",c:[
  ["Post in the incident channel, check the last deploy, and roll back the suspect change first",25,6,"Textbook: communicate, mitigate, then root-cause. Errors fall within minutes and the postmortem has a clean timeline."],
  ["Start reading application logs line by line on your laptop",8,-3,"Logs matter — after mitigation. While you read, users kept failing. Incident order: comms, mitigate, diagnose."],
  ["Wait 10 minutes to see if it recovers on its own",2,-7,"It didn't. Error budgets and user trust burned while the dashboard screamed. Sev events pay for speed."]]},
 {type:"outage",minLv:2,station:"server",timer:75,t:"🚨 SEV-1: Database Primary Down",d:"The primary database just failed over — and the replica is lagging badly. Writes are erroring. SERVER ROOM, now.",c:[
  ["Declare the incident, page the DBA rotation, and switch reads to the replica while writes queue safely",25,6,"You contained user impact and got specialists moving in parallel. Declaring early is what makes Sev-1s short."],
  ["Restart the primary yourself immediately",5,-5,"Restarting a failed primary without diagnosis can corrupt the failover you already have. Heroics are not a runbook."],
  ["Tell users it's 'scheduled maintenance'",2,-8,"Lying in a status update destroys more trust than the outage. Honest, timed updates are the job."]]},
 {type:"security",minLv:1,station:"server",timer:60,t:"🔐 Security Alert: Impossible Login",d:"An admin account just logged in from two continents within ten minutes. Security wants eyes on it — head to the SERVER ROOM.",c:[
  ["Freeze the account, preserve the session logs, and hand the timeline to the security team",25,6,"Contain first, preserve evidence, escalate with facts. The account can be restored; a breach window can't be un-happened."],
  ["Message the account owner asking if they're travelling",10,-2,"Polite, but if it's an attacker you've just tipped them off while the session stays live. Freeze first, ask second."],
  ["Ignore it — probably a VPN quirk",2,-7,"'Probably' is not a security posture for an admin account. This alert existed precisely for this pattern."]]},
 {type:"chat",minLv:0,station:"laptop",timer:45,t:"💬 Urgent Ping: VP of Product",d:"Your laptop buzzes: the VP of Product needs the launch metric definition confirmed before a board call. Open your LAPTOP and answer in Chat.",c:[
  ["Reply with the definition, the dashboard link, and the exact date range it uses",20,5,"Precise, sourced, and fast — the reply she can paste into the board deck without a follow-up."],
  ["Reply 'looks good to me 👍'",4,-4,"A vague thumbs-up on a board metric is how wrong numbers get presented to directors."],
  ["Wait until after standup to reply",6,-3,"The board call didn't wait. Urgent pings with deadlines get deadline-speed answers."]]},
 {type:"build",minLv:0,station:"laptop",timer:60,t:"🔴 Build Broken on Main",d:"CI just went red on main after the last merge — the whole team is blocked. Open your LAPTOP and fix it in the Code app.",c:[
  ["Revert the breaking merge first to unblock the team, then fix forward with the author",20,5,"Revert restores the team's flow in minutes; the fix gets proper time and review instead of panic-patching."],
  ["Hot-fix directly on main without review to save time",7,-3,"Unreviewed fixes to a broken main break it in new, exciting ways. Unblock first, fix properly second."],
  ["Announce that whoever broke it should fix it, and wait",4,-4,"Ownership beats blame. The team stayed blocked while the message did nothing."]]},
 {type:"demo",minLv:1,station:"manager",timer:60,t:"🎤 Surprise Demo Request",d:"Your manager just got asked by leadership for a live demo of the new feature — in one hour. Go to the MANAGER'S OFFICE to prep.",c:[
  ["Agree a tight script: the golden path only, pre-loaded data, and a recorded fallback if the network misbehaves",20,5,"Great demos are engineered: one path, rehearsed data, and a plan B. Leadership sees confidence, not gambling."],
  ["Wing it — you know the feature well enough",6,-3,"Live demos punish improvisation. The one untested path is the one the VP will ask about."],
  ["Decline — demos are not engineering work",3,-5,"Visibility is part of the job at every level. Declining hands your team's work to someone else's narrative."]]},
 {type:"review",minLv:0,station:"teammate",timer:45,t:"🆘 Teammate Blocked: Release Gate",d:"Priya is blocked: her release needs a review in the next hour or the launch slips. Get to her DESK.",c:[
  ["Drop your current ticket, review hers carefully now, and note your context switch in your own ticket",20,4,"Unblocking a launch outranks your queue order — and the note keeps your own work resumable."],
  ["Tell her you're mid-ticket and she should find someone else",5,-3,"Someone else is also mid-ticket. Teams that pass blocked work around ship late together."],
  ["Skim-approve it so the release isn't blocked",3,-6,"A rubber stamp at a release gate is how incidents get scheduled. Fast review ≠ shallow review."]]},
 {type:"design",minLv:3,station:"whiteboard",timer:60,t:"📐 Exec Walkthrough Moved Up",d:"The architecture review you expected next week is happening this afternoon. Leadership wants the diagram and the trade-offs. Get to the WHITEBOARD.",c:[
  ["Re-draw the diagram around decisions and trade-offs, with the rejected options and why on the side",20,5,"Executives fund decisions they understand. Showing the road not taken — and its price — is what makes your road credible."],
  ["Reuse the most detailed engineering diagram you have",7,-2,"A 40-box internals diagram answers questions leadership isn't asking. Audience first, detail on demand."],
  ["Ask to postpone until the design is final",4,-4,"Designs are never 'final'. Walking leaders through current thinking early is how big reviews go well."]]}
];
const NPC_LINES=["☕ Coffee first, then code.","That deploy went suspiciously well…","Who ate the kitchen biscuits?","Refactoring is just tidying with tests.","The flake struck again at 3 AM.","I finally understand our caching layer. Mostly.","Standup could have been a message.","Ship small, ship often."];
const NPC_NAMES=["Priya","Marco","Sam","Ana"];

/* ================= v3 EDUCATION DATA (all original) ================= */
/* Concept lesson + key term per ticket, keyed by ticket title. */
const CONCEPTS={
"The 3 AM Flake":{term:"Flaky test",c:"A flaky test passes and fails on the same code. Usual causes: shared mutable state between tests, real clocks and sleeps instead of condition waits, test-order dependence, and overloaded CI machines. The cure is evidence: log the seed, inputs and timing, reproduce in a loop, then remove the nondeterminism — never just re-run or delete."},
"Reproduce This (You Can't)":{term:"Bug report",c:"A bug you cannot reproduce is a mystery, not a defect you can fix. Good reproduction needs the build version, environment, exact steps, expected vs actual behavior, and logs or a recording. Asking for those is not stalling — it is how engineering time gets spent on the real fault instead of a ghost."},
"Automate Everything?":{term:"Test pyramid",c:"Automation ROI is runs multiplied by failure cost. Automate frequent, high-risk, deterministic checks first; keep slow, judgment-heavy exploration manual. The test pyramid captures this: many fast unit tests, fewer integration tests, and a thin layer of end-to-end tests on top."},
"The Test That Lies":{term:"Mock",c:"A mock replaces a collaborator with a scripted double. Mock the thing you are testing and the test can only ever pass — it verifies your assumptions, not the system. Mock at boundaries you don't own (networks, clocks, payments) and test real behavior at the integration points that matter."},
"Test Data Chaos":{term:"Test isolation",c:"Tests that share mutable data interfere with each other and with other teams. Isolated tests create uniquely-named data, avoid depending on other tests' leftovers, and clean up in teardown. Isolation is what makes failures reproducible: the data in the failure is exactly the data that test created."},
"Coverage Theater":{term:"Code coverage",c:"Coverage measures which lines executed during tests, not whether the tests would catch a bug. 100% coverage with weak assertions proves almost nothing. Use coverage as a flashlight — find important untested paths, especially error handling and money movement — never as a target to game."},
"Your First Feature":{term:"Acceptance criteria",c:"Acceptance criteria are the testable conditions that define 'done': inputs, outputs, limits, and edge cases, agreed before coding. Writing them into the ticket turns vague requests into a contract — and they become your test plan for free. Most rework is just missing criteria discovered late."},
"The 900-Line Review":{term:"Code review",c:"Review quality collapses as pull requests grow: past a few hundred lines, reviewers skim and defects slip through. Small, single-purpose PRs with a clear description get real scrutiny, safer rollbacks, and faster merges. Splitting work is a review skill, not bureaucracy."},
"It Works on My Machine":{term:"Environment parity",c:"'Works on my machine' usually means an uncontrolled difference: timezone, locale, dependency version, or data. Tests should pin the variables they depend on (explicit timezone, seeded data, locked versions) so a failure means the same thing on every machine, including CI."},
"The Helpful Shortcut":{term:"Technical debt",c:"Copy-pasting logic creates technical debt: every future fix must be made in N places, and one will be missed. Debt is sometimes worth taking for a deadline — but take it deliberately, record it, and prefer the shared abstraction when the cost of extraction is small."},
"Reviewer Said No":{term:"Code review",c:"Good review culture separates the code from the author. Respond to the fair comments, and dispute the rest with evidence — a benchmark, a doc, a small experiment — not persistence. A reviewer you convince with data becomes an ally; one you out-argue becomes an obstacle."},
"Your First On-Call Page":{term:"On-call",c:"On-call is a discipline: acknowledge fast, look at dashboards and recent changes, communicate what you find, and escalate with facts when needed. Most pages are not catastrophes, but the habit of responding with evidence is what makes the real ones survivable."},
"The Deploy That Broke Checkout":{term:"Feature flag",c:"A feature flag decouples deploying code from releasing behavior. When a flagged change hurts users, turning the flag off mitigates in seconds — no rollback build, no redeploy. Incident order is always: mitigate first, root-cause second, with the pressure off."},
"API for a Partner Team":{term:"Data minimization",c:"Data minimization means an API returns only the fields a caller actually needs. It shrinks breach blast radius, improves performance, and keeps your schema free to evolve. A scoped, versioned contract is the professional default — even for friendly internal callers."},
"The Slow Query":{term:"Database index",c:"A full table scan reads every row; an index is a sorted lookup structure that finds matching rows directly. The N+1 pattern — one query per item in a list — multiplies scans. Batch the lookup, add the index, and prove it with EXPLAIN before and after."},
"Estimate Pressure":{term:"Estimation",c:"An estimate is a range with assumptions, not a promise. When a date is squeezed, the honest move is to expose the trade-off: scope, quality, or date — the business can pick two. A scoped-down version with the risky part phased later turns a wall into a choice."},
"Security Comment, Awkward Silence":{term:"SQL injection",c:"SQL injection happens when user input is concatenated into a query string, so the input is executed as code. Parameterized queries fix it structurally: the database treats parameters as data, never as SQL. Seniority is irrelevant — an injection hole is an emergency whoever wrote it."},
"Retry Storm":{term:"Exponential backoff",c:"When a service hiccups, synchronized retries from thousands of clients become a second, self-inflicted outage. Exponential backoff spaces retries out over growing intervals, jitter randomizes them so clients don't move in lockstep, and a circuit breaker stops calls to a failing dependency entirely until it recovers."},
"Design Review: The Notification System":{term:"Shared platform",c:"When many teams need the same risky capability — sending email, charging cards, auth — one shared service with quotas, templates, and compliance built in beats N copies. Centralize what is regulated and failure-prone; standardize the contract; leave product logic with the teams."},
"The Struggling Teammate":{term:"Mentoring",c:"Most 'performance problems' at mid level are stuck problems: the work is too big, the blocker is unspoken, or feedback came too late. Direct, kind, specific conversation plus smaller steps and pairing fixes both the project and the person's trajectory — quietly moving their work fixes neither."},
"Incident Lead":{term:"Incident command",c:"In a major incident, the incident commander's job is coordination, not debugging: assign roles, run parallel hypotheses, keep a known/unknown/next log, and publish updates on a fixed cadence. Structure is what turns forty smart people in a call into one effective team."},
"Build vs Buy: Auth":{term:"Build vs buy",c:"Build what differentiates your product; buy (or adopt) what is undifferentiated and high-risk. Authentication is the classic buy: password storage, MFA, and token rotation are solved, audited problems where a home-grown bug becomes a breach headline."},
"Tech Debt Negotiation":{term:"Error budget",c:"Reliability work wins resources when it is argued in business numbers: incident hours, toil time, churn risk. An error budget — the amount of unreliability a service is allowed per period — turns 'engineering wants polish' into a shared, measurable trade with product."},
"The Migration Nobody Wants":{term:"Strangler fig pattern",c:"The strangler fig pattern migrates a system incrementally: route one flow at a time to the new implementation behind flags, run old and new in parallel, and cut over only when each flow proves out. Every step is reversible, which is why it survives contact with revenue-critical systems."},
"Three Teams, One Platform":{term:"Paved road",c:"A paved road is the org's supported, default way to build something — maintained by a platform team so product teams move fast without each reinventing infrastructure. Staff work is often aligning teams onto one paved road with clear ownership and on-call boundaries."},
"The Cross-Team RFC Nobody Reads":{term:"RFC",c:"An RFC (request for comments) is a written proposal with trade-offs, written so a decision can be made and remembered. Silence is not review: name the deciders, set a deadline, hold the decision meeting, and record the decision and the dissent in the doc."},
"Sponsor, Don't Solve":{term:"Sponsorship",c:"Sponsorship is using your credibility to grow someone else's: ask the questions that lead to the answer, review their design, and give them the public credit. Solving it yourself is faster today and caps the org's growth — Staff leverage is measured in other people's wins."},
"The Shiny Rewrite Proposal":{term:"Rewrite risk",c:"Rewrites are the most expensive way to buy most improvements: they freeze roadmaps, re-discover old edge cases as new bugs, and usually underestimate by quarters. Demand the problem statement first — the true pain (one slow path, one unsafe module) often has a fix measured in weeks."},
"Org-Wide Postmortem Pattern":{term:"Blameless postmortem",c:"A blameless postmortem analyzes the system that allowed an incident, not the person nearest to it. When the same root cause appears across teams, the fix belongs at the platform level — a new default in the shared pipeline prevents the next six incidents, not just the last one."},
"Hiring Signal vs Roadmap":{term:"Hiring bar",c:"Lowering the hiring bar trades this quarter's seats for next year's performance problems, attrition, and senior engineers burning out carrying the load. When dates slip, check the real constraint first — it is usually focus and priority count, not headcount."},
"The Five-Year Bet":{term:"Decision paper",c:"A decision paper makes a big choice legible: options, total cost (including exit cost), risks, a clear recommendation, and the conditions that would change it. Principals are valued for decisions that stay defensible when the future disagrees."},
"Org-Wide Design Review":{term:"Design review",c:"A fair design review scores competing designs against criteria published in advance — migration cost, security, user impact — so the losing team loses to a scorecard, not to politics. Criteria first, then designs: that order is what makes the outcome stick."},
"The Executive Trade-Off":{term:"Estimation",c:"Executives need ranges with named drivers, not single dates built on the optimistic end of someone else's dependency. Translating engineering reality into options — announce after the vendor milestone, decouple the event from availability — protects credibility without refusing to plan."},
"Succession and Bus Factor":{term:"Bus factor",c:"Bus factor is how many people could be hit by a bus before a system becomes unmaintainable. A factor of one on a critical system is an org risk, fixed by paired ownership, recorded walkthroughs, documentation, and on-call rotation — starting with your own systems, to model it."},
"AI Platform, Build the Rails":{term:"Platform guardrails",c:"Healthy platform strategy standardizes the risky, undifferentiated layers — access control, evaluation, data handling, cost visibility — and leaves teams free where experimentation matters. Govern the interface and the guardrails, not every choice behind them."},
"The Hard No":{term:"Total cost of ownership",c:"Saying no well means pricing the yes: build cost, maintenance, opportunity cost, and precedent, presented with an alternative that meets the underlying need. A Principal's no protects the platform's future; a flat no without math just makes engineering the department of no."}
};
/* Legacy v3 text lessons: kept as reading notes + quizzes inside the v6 diagram lessons. */
const LEGACY_LESSONS=[
{lv:0,t:"The Test Pyramid",b:"Not all tests cost the same. Unit tests run in milliseconds and pinpoint failures, so you want many of them. Integration tests check real boundaries — databases, APIs — and are slower, so you want fewer. End-to-end tests drive the whole product and are the slowest and flakiest, so you keep a thin layer covering only critical journeys. A pyramid-shaped suite is fast, trustworthy, and cheap to maintain; an inverted one (all E2E) is slow and cries wolf.",q:"Your suite takes 40 minutes and fails randomly. The pyramid says the first fix is…",o:["Add more end-to-end tests for confidence","Move checks down: cover logic in unit tests, keep E2E for critical journeys only","Run the suite twice and accept one green run"],a:1,x:"Pushing checks down makes the suite faster and more deterministic; more E2E would make both problems worse."},
{lv:0,t:"Anatomy of a Good Bug Report",b:"A great bug report answers five questions before anyone asks: What build and environment? What steps, exactly? What did you expect? What actually happened? What evidence — logs, screenshot, recording — proves it? Reports like this get fixed in hours. 'It sometimes breaks' gets a meeting. As an SDET, the reports you write (and demand) set the team's debugging speed.",q:"Which addition most improves 'The app sometimes loses my cart'?",o:["Marking it critical priority","Build version, device, exact steps, and a screen recording","Assigning it to the most senior engineer"],a:1,x:"Reproduction evidence is what turns a mystery into a fixable defect; priority and assignee don't add information."},
{lv:1,t:"Git Workflow That Keeps Teams Sane",b:"Work on short-lived branches off main, one purpose per branch. Open the pull request early as a draft so CI and teammates see direction. Keep diffs small, write a description that says what and why, and respond to review like a conversation. Merge, delete the branch, repeat. Long-lived branches are where merge conflicts and surprise regressions breed — main should always be releasable.",q:"A branch has been open for three weeks and now conflicts everywhere. The workflow lesson is…",o:["Branches should be short-lived and merged in small pieces","Always resolve conflicts by taking your version","Only senior engineers should open branches"],a:0,x:"Small, frequent merges keep conflicts tiny; marathon branches guarantee painful ones."},
{lv:1,t:"Debugging: Bisect, Don't Guess",b:"Debugging is search, not inspiration. First reproduce the failure reliably. Then find the last known-good state and bisect: check the midpoint between good and bad, and repeat — each step halves the suspect space. Read logs and timestamps before forming theories, and change one variable at a time. When you find the cause, add the test or check that would have caught it, so this bug gets exactly one lifetime.",q:"A bug appeared sometime in the last 40 commits. The fastest systematic approach is…",o:["Read all 40 diffs carefully in order","Bisect: test the middle commit, then halve the range each step","Ask who wrote the most code this sprint"],a:1,x:"Bisection finds the culprit in about 6 checks (log2 of 40) instead of 40 reads."},
{lv:1,t:"Big-O in Five Minutes",b:"Big-O describes how work grows as input grows, ignoring constants. O(1) is flat (a hash lookup), O(log n) grows slowly (binary search), O(n) is proportional (one pass), O(n log n) is typical sorting, and O(n²) explodes (a loop inside a loop over the same data). You rarely need proofs — you need the instinct that turns 'why is this page slow with real data?' into 'ah, nested loop over users and orders.'",q:"Loading a page runs one database query per user in the list. As users double, queries…",o:["Stay the same — it's one loop","Double too — that's an O(n) N+1 pattern to batch","Become O(1) once cached"],a:1,x:"One query per item is linear growth and the classic N+1; batching makes it one query total."},
{lv:2,t:"APIs Are Contracts",b:"An API is a promise other teams build on: paths, fields, status codes, and behavior under errors. Changing it carelessly breaks consumers you may never meet. Version breaking changes (v2 beside v1), publish a migration path and a deprecation date, return only the data callers need, and document error behavior as carefully as success. The contract is the product; the code behind it can change freely.",q:"You must rename a response field used by three other teams. The contract-respecting move is…",o:["Rename it and tell teams to fix their code","Add the new field, deprecate the old one with a date, and remove it after adoption","Rename it silently — it's an internal API"],a:1,x:"Additive change plus a published deprecation protects consumers while the API still evolves."},
{lv:2,t:"Indexes & the Cost of a Scan",b:"Without an index, finding rows means a sequential scan: read the whole table, every time. An index is a sorted structure (usually a B-tree) mapping key values to rows, turning a scan into a lookup. Indexes cost write speed and storage, so you add them for the queries that matter and verify with EXPLAIN — the database's own account of its plan. A slow dashboard is very often one missing index plus an N+1 pattern.",q:"EXPLAIN shows 'Seq Scan' on a 4-million-row table for your main lookup. Best first move?",o:["Buy a bigger database instance","Add an index on the lookup column and re-check EXPLAIN","Cache the whole table in the app"],a:1,x:"Fix the access pattern first; hardware makes a bad plan a more expensive bad plan."},
{lv:2,t:"Caching Without Tears",b:"A cache trades freshness for speed, so the design questions are: what may be stale, for how long, and who invalidates it? Cache slow-changing, read-heavy data (product descriptions, images) with a short TTL; keep fast-changing truth (price, stock, balances) live or invalidate on write. Every cache needs a miss path that still works — if the page dies when the cache does, you built a dependency, not an optimization.",q:"Which data is safest to cache for an hour with no invalidation?",o:["Live stock counts","Product descriptions and images","Account balances"],a:1,x:"Slow-changing content tolerates staleness; stock and balances are correctness-critical."},
{lv:3,t:"System Design in Four Questions",b:"Strong design starts with questions, not boxes. One: what are the requirements and scale — reads vs writes, latency, consistency needs? Two: what are the core entities and access patterns? Three: where are the bottlenecks and failure modes at 10x scale? Four: what trade-offs are we choosing, and what would make us revisit them? Answer those in a written doc and the diagram mostly draws itself — and reviewers can actually review decisions.",q:"A design review keeps arguing about database brands. The missing step is…",o:["Vote and move on","Agree requirements and access patterns first — the brand follows from those","Pick the database the loudest team uses"],a:1,x:"Tool choices are downstream of requirements; arguing brands first is designing backwards."},
{lv:3,t:"Incident Command Basics",b:"Above a certain size, an incident needs a commander who does not debug. The commander assigns roles (investigators per hypothesis, a comms owner, a scribe), keeps a running log of known / unknown / next, and publishes updates on a fixed cadence — even when the update is 'no change'. Executives don't need miracles; they need predictable information. Mitigation first, root cause second, blameless postmortem third.",q:"Mid-Sev-1, three theories are flying and execs want answers. The commander should…",o:["Pick the most popular theory and debug it personally","Assign one investigator per theory, set an update cadence, and log known/unknown/next","Wait quietly until the root cause is proven"],a:1,x:"Coordination is the commander's keyboard work; parallel, owned hypotheses plus cadence calm the room."},
{lv:4,t:"Architecture Patterns & Paved Roads",b:"Mature orgs standardize recurring shapes — event pipelines, service templates, deploy pipelines — into a paved road: the supported default with docs, tooling, and on-call ownership. Teams may leave the road, but they then own what they build. This is how you get consistency without mandates: make the right way the easy way, measure adoption, and spend your influence on the exceptions that truly matter.",q:"Three teams are building the same event pipeline. The Staff move is…",o:["Mandate one team's pipeline by email today","Convene the teams to agree one shared platform via RFC, with ownership and migration path","Let all three continue — autonomy first"],a:1,x:"Alignment with buy-in beats both mandates (ignored) and duplication (triple cost)."},
{lv:4,t:"Build vs Buy, Honestly",b:"Price a build honestly: initial development, maintenance forever, on-call, opportunity cost of the roadmap it displaces, and the risk that your version is worse than the audited market one. Buy when the capability is undifferentiated (auth, payments infrastructure, monitoring); build when it IS the product's edge. Prototype only when a genuine unknown needs retiring — a demo race between your sketch and a production platform compares nothing useful.",q:"Your team wants to build its own auth 'because our needs are special'. Your first response?",o:["Approve — control is worth it","Ask what is actually special, priced against an audited platform's two-week integration","Build a prototype of both and race them"],a:1,x:"Most 'special needs' dissolve under pricing; auth bugs become breach headlines."},
{lv:5,t:"Technology Strategy & Bets",b:"A technology strategy is a small set of explicit bets: where the company will standardize, where it will experiment, and what it will deliberately not do — each with an owner, a time horizon, and the evidence that would change the bet. It is written down, revisited on a schedule, and priced in total cost including talent pool and exit cost. A strategy that is only a discount or a vendor logo is procurement wearing a costume.",q:"A five-year platform choice is being driven by this year's cloud discount. The Principal response?",o:["Take the discount — money is money","Write a decision paper: total cost, talent, regulatory exposure, exit cost, and reversal triggers","Delay the decision a year for more information"],a:1,x:"Switching costs dwarf a one-year rebate; make the decision legible instead of letting delay choose."},
{lv:5,t:"RFCs and Design Docs That Decide",b:"A decision document has five parts: context, options considered, trade-offs per option, a recommendation, and a record of the decision and dissent. Its job is not to be read by everyone — it is to make the decision happen and stay made. Name the deciders, set the deadline, and when comments stall, hold the 45-minute decision meeting and write the outcome into the doc. Future teams will thank the doc, not the meeting.",q:"Your RFC has sat open three weeks with two comments. The doc-culture fix is…",o:["Extend the deadline until everyone comments","Book a decision meeting with one required reader per affected team and record the outcome in the doc","Decide alone and announce it"],a:1,x:"Named deciders plus a deadline plus a written record — silence is not review."},
{lv:5,t:"Org Design for Engineers",b:"Teams are the unit of delivery, so org design is system design: a team's cognitive load, its ownership boundaries, and its interaction patterns with other teams shape the architecture you will get (Conway's law). Principals watch for overloaded teams, single-person critical systems, and boundaries that force three teams into every change — and they fix the org chart problem before it becomes an architecture problem.",q:"Three critical systems each have exactly one person who understands them. This is primarily…",o:["A hiring problem — add three seniors","An org-design risk: paired ownership, walkthroughs, and rotation, starting with your own system","A documentation formatting problem"],a:1,x:"Bus-factor risk is fixed by ownership structure and knowledge transfer, not headcount alone."}
];
/* Glossary: plain-language definitions. */
const GLOSSARY=[
["Flaky test","A test that passes and fails on identical code, usually due to timing, shared state, or order dependence."],
["Test pyramid","The idea that a healthy suite has many fast unit tests, fewer integration tests, and very few end-to-end tests."],
["Mock","A scripted stand-in for a real collaborator in a test. Useful at boundaries; dangerous when it replaces the thing being tested."],
["Code coverage","The percentage of code lines executed by tests. Shows what is untested, not whether tests are good."],
["Acceptance criteria","The testable conditions, agreed up front, that define when a piece of work is done."],
["Code review","A teammate reading your change before it merges — for correctness, security, and shared understanding."],
["Technical debt","Future work created by a shortcut taken now. Sometimes worth it — if it's deliberate and recorded."],
["Feature flag","A switch that turns behavior on or off without deploying new code. Enables instant mitigation."],
["Rollback","Returning production to the previous known-good version when a change hurts users."],
["Database index","A sorted lookup structure that lets the database find rows directly instead of scanning the whole table."],
["N+1 problem","One query for a list, then one extra query per item in it — hundreds of round trips where one batched query would do."],
["Caching","Storing a copy of data closer to the reader for speed, at the cost of possible staleness."],
["TTL","Time to live — how long a cached value may be served before it must be refreshed."],
["API versioning","Shipping v2 beside v1 with a migration path, instead of breaking existing consumers."],
["Data minimization","Returning only the data a caller actually needs — less exposure, better performance."],
["SQL injection","An attack where user input is concatenated into a query and executed as code. Fixed by parameterized queries."],
["Exponential backoff","Retrying with growing waits between attempts, plus random jitter, so clients don't retry in lockstep."],
["Circuit breaker","A guard that stops calls to a failing dependency for a while, so it can recover instead of being hammered."],
["Error budget","The amount of unreliability a service is allowed in a period; spending it all means features pause for reliability work."],
["Incident command","A coordination structure for big incidents: clear roles, parallel investigation, updates on a cadence."],
["Blameless postmortem","A written incident analysis that fixes the system conditions, not the nearest person."],
["Strangler fig pattern","Migrating a system one flow at a time, running old and new in parallel until each flow proves out."],
["Paved road","The org's supported default way to build something, maintained so the right way is the easy way."],
["RFC","Request for comments — a written proposal with trade-offs that leads to a recorded decision."],
["Bus factor","How many people could disappear before a system becomes unmaintainable. One is a risk, not a compliment."],
["Build vs buy","The decision between building a capability yourself or adopting an existing, usually audited, solution."],
["On-call","Being the named responder for production alerts during a rotation — acknowledge, investigate, communicate."],
["Environment parity","Keeping test and production environments alike in the variables that matter, so failures mean the same thing everywhere."],
["Bug report","A structured account of a defect: version, environment, steps, expected vs actual behavior, and evidence."],
["Test isolation","Tests creating their own uniquely-named data and cleaning up, so they never interfere with each other."],
["Estimation","Forecasting work as a range with named assumptions and drivers — not a single promised date."],
["Mentoring","Growing another engineer's capability through specific feedback, smaller steps, and pairing — not rescue."],
["Sponsorship","Spending your credibility on someone else's growth: your questions, their design, their public credit."],
["Rewrite risk","The danger that replacing a working system freezes roadmaps and re-discovers old edge cases as new bugs."],
["Hiring bar","The quality threshold for new engineers. Lowering it trades this quarter's seats for next year's problems."],
["Decision paper","A document that makes a big choice legible: options, costs, risks, a recommendation, and reversal triggers."],
["Design review","A structured critique of a proposed design against criteria published in advance, ending in a recorded decision."],
["Total cost of ownership","The full price of a choice: build, maintenance, on-call, opportunity cost, and precedent — not just the sticker."],
["Platform guardrails","Shared rules and rails (access, evaluation, data handling) that keep teams safe while leaving them free to build."],
["Shared platform","One maintained service for a capability many teams need, instead of every team building its own copy."]
];
/* Interview corner: one per level, model-answer outlines. */
const INTERVIEW=[
{lv:0,q:"How do you handle a flaky test?",o:["Don't delete or blindly re-run it — reproduce it in a loop first","Gather evidence: logs, seed, timing, shared state","Quarantine with a ticket, an owner, and a deadline while you fix the nondeterminism"]},
{lv:1,q:"Tell me about a hard bug you debugged.",o:["State the symptom and impact in one line","Describe the systematic search: reproduce, last known-good, bisect","Name the root cause, the fix, and the check you added so it stays fixed"]},
{lv:2,q:"Design a URL shortener.",o:["Clarify scale and read/write ratio first","API: create (returns code), redirect (301/302); store code → URL with an index","Discuss code generation (hash/base62), caching hot links, and analytics as an extension"]},
{lv:3,q:"How would you design a notification system for 12 product teams?",o:["One shared service: templates, per-team quotas, an opt-out registry","Queue-based sending with retries, backoff, and per-channel rate limits","Track delivery status; make the risky regulated parts central, product logic stays with teams"]},
{lv:4,q:"Three teams are building the same platform capability. What do you do?",o:["Convene, don't mandate: align on one shared platform via an RFC","Define ownership, on-call boundaries, and a migration path each team helped design","Measure adoption; keep an escape hatch with ownership attached"]},
{lv:5,q:"How do you make a five-year technology decision?",o:["Write a decision paper: options, total cost including exit cost, talent pool, regulatory exposure","Give a clear recommendation and the conditions that would change it","Revisit on a schedule — a strategy is a set of bets, not a monument"]}
];
/* ================= SDE ACADEMY v6: animated-diagram curriculum =================
   Original lessons and diagrams. The FORMAT (short modules, animated narrated
   diagrams, packets moving between components) is inspired by modern visual
   courses; no third-party text, scripts, branding, or assets are used.
   Lesson shape: {id,module,lv,t,blurb,minutes,template,concept,nodes,steps,q,o,a,x,b}
   nodes: [id,label,glyph,role] · steps: [narration, "activeIds", "from>to" | ""] */
const MODULES=[
 {id:"quality",t:"Quality & Testing",g:"✓",d:"Tests that catch real bugs without crying wolf."},
 {id:"foundations",t:"Engineering Foundations",g:"⌘",d:"Git, debugging, and the growth math behind slow code."},
 {id:"llm",t:"LLM Foundations",g:"✦",d:"Tokens, context, embeddings, and grounded answers."},
 {id:"agents",t:"AI Agents",g:"↻",d:"Loops, tools, and specialists that act on goals."},
 {id:"mcp",t:"Model Context Protocol",g:"⬡",d:"One plug shape for tools, data, and prompts."},
 {id:"memory",t:"Agent Memory",g:"▦",d:"What an assistant keeps, retrieves, and forgets."},
 {id:"patterns",t:"Agentic Patterns",g:"◇",d:"Planning, reflection, guardrails, and human control."},
 {id:"azure-ai",t:"Azure AI",g:"☁",d:"Managed models and search for production AI apps."},
 {id:"azure-platform",t:"Azure Platform",g:"▤",d:"Compute, data, identity, secrets, and observability."},
 {id:"devops",t:"DevOps & Delivery",g:"⇥",d:"Pipelines, safe releases, containers, and Kubernetes."},
 {id:"system",t:"System Design",g:"⬢",d:"Contracts, data, caches, queues, and traffic shaping."},
 {id:"aiops",t:"Incidents & AIOps",g:"!",d:"From noisy alerts to calm, evidence-led recovery."},
 {id:"architecture",t:"Architecture & Platforms",g:"⌂",d:"Paved roads and honest build-versus-buy calls."},
 {id:"leadership",t:"Leadership & Strategy",g:"♟",d:"Bets, decision docs, and org design that scales."}
];
function moduleById(id){return MODULES.find(m=>m.id===id);}
function mkLesson(id,module,lv,t,blurb,template,concept,nodes,steps,quiz,b){
  return{id:id,module:module,lv:lv,t:t,blurb:blurb,minutes:2,template:template,concept:concept,
    nodes:nodes.map(n=>({id:n[0],label:n[1],glyph:n[2],role:n[3]})),
    steps:steps.map(s=>({n:s[0],a:s[1]?s[1].split(" "):[],e:s[2]?s[2].split(">"):null})),
    q:quiz[0],o:quiz[1],a:quiz[2],x:quiz[3],b:b||blurb};
}
const LEGACY_LESSON_IDS=["test-pyramid","bug-report","git-workflow","bisect-debugging","big-o","api-contracts","indexes","caching","system-design-questions","incident-command","paved-roads","build-vs-buy","tech-strategy","rfcs","org-design"];
function convertedLesson(i,id,module,template,concept,blurb,nodes,steps){
  const old=LEGACY_LESSONS[i];
  return mkLesson(id,module,old.lv,old.t,blurb,template,concept,nodes,steps,[old.q,old.o,old.a,old.x],old.b);
}
const LESSONS=[
/* ---- Converted v3 career lessons (same titles/quizzes, now animated) ---- */
convertedLesson(0,"test-pyramid","quality","stack","Test pyramid","Why a healthy suite is wide at the bottom and thin at the top.",
 [["e2e","End-to-end","▲","A few full journeys through the real product."],["integration","Integration","▦","Real boundaries: APIs, databases, queues."],["unit","Unit tests","●","Many fast checks of one behavior at a time."]],
 [["Picture the suite as a pyramid: the base does most of the work.", "unit",""],
  ["Unit tests run in milliseconds and point at the exact broken behavior, so you can afford thousands.", "unit","unit>integration"],
  ["Integration tests cross real boundaries — slower, but they prove the pieces actually fit together.", "integration","integration>e2e"],
  ["End-to-end tests drive the whole product. They are the slowest and flakiest, so keep only critical journeys here.", "e2e",""],
  ["When the suite is slow and random, push checks down the pyramid instead of adding more at the top.", "unit integration","integration>unit"]]),
convertedLesson(1,"bug-report","quality","pipeline","Bug report","The five answers that turn a mystery into a fixable defect.",
 [["reporter","Reporter","✎","The person who saw the failure."],["report","Bug report","▤","Version, steps, expected, actual, evidence."],["engineer","Engineer","⌘","Reproduces first, then fixes."],["fix","Verified fix","✓","Proven against the original steps."]],
 [["A vague report — 'it sometimes breaks' — gives an engineer nothing to hold.", "reporter","reporter>report"],
  ["A great report names the build and environment, then the exact steps that trigger it.", "report",""],
  ["Expected versus actual behavior, plus logs or a recording, is the evidence that makes it real.", "report engineer","report>engineer"],
  ["Now the engineer can reproduce on demand — and a bug you can reproduce is a bug you can fix.", "engineer","engineer>fix"],
  ["The fix is verified against the original steps, so 'fixed' means proven, not hopeful.", "fix",""]]),
convertedLesson(2,"git-workflow","foundations","loop","Short-lived branches","Small branches, early pull requests, a releasable main.",
 [["main","main","⌂","Always releasable; the team's shared truth."],["branch","Short branch","⑂","One purpose, alive for hours or days."],["pr","Pull request","⇥","Draft early so CI and teammates see direction."],["review","Review + CI","✓","Small diffs get real scrutiny."]],
 [["Start from main — the branch everyone trusts to be releasable.", "main","main>branch"],
  ["Cut a short-lived branch with exactly one purpose. Small scope, small diff.", "branch","branch>pr"],
  ["Open the pull request early, even as a draft, so CI and teammates see where you are heading.", "pr","pr>review"],
  ["Reviewers can actually read a small diff, and CI proves it against the whole suite.", "review","review>main"],
  ["Merge, delete the branch, repeat. Long-lived branches are where merge conflicts breed.", "main branch","main>branch"]]),
convertedLesson(3,"bisect-debugging","foundations","pipeline","Bisection","Halve the suspect space instead of reading everything.",
 [["good","Last good","✓","A commit known to work."],["mid","Midpoint","½","Test the middle of the range."],["bad","First bad","✕","A commit known to fail."],["culprit","Culprit","◎","The change that introduced it."]],
 [["Debugging is search, not inspiration. First, reproduce the failure reliably.", "bad",""],
  ["Find the last known-good commit and the first known-bad one. The bug lives between them.", "good bad","good>bad"],
  ["Test the midpoint. Good or bad, each answer halves the suspect space.", "mid","mid>bad"],
  ["Repeat the halving — forty commits shrink to about six checks.", "mid","good>mid"],
  ["When one commit remains, add the test that would have caught it, so this bug gets one lifetime.", "culprit","bad>culprit"]]),
convertedLesson(4,"big-o","foundations","stack","Big-O growth","How work grows as input grows — the instinct behind 'why is it slow?'",
 [["n2","O(n²) nested loops","▦","Explodes: every item scans every item."],["nlogn","O(n log n) sorting","⇅","The usual cost of ordering data."],["n","O(n) one pass","→","Work proportional to input."],["logn","O(log n) / O(1)","◎","Binary search and hash lookups stay flat."]],
 [["Big-O ignores constants and asks one question: as input grows, how does work grow?", "n",""],
  ["A hash lookup is O(1) and binary search O(log n) — both stay nearly flat at scale.", "logn","logn>n"],
  ["One pass over the data is O(n): double the users, double the work. Fine, if you know it.", "n","n>nlogn"],
  ["Sorting is typically O(n log n) — a little more than a pass, still civilized.", "nlogn","nlogn>n2"],
  ["A loop inside a loop over the same data is O(n²). That is the shape that melts pages with real data.", "n2",""]]),
convertedLesson(5,"api-contracts","system","sequence","API contract","Paths, fields, and error behavior other teams build on.",
 [["consumer","Consumer team","◐","Builds against your promise."],["api","Your API","⬡","Versioned contract: fields, codes, errors."],["service","Your service","⚙","Free to change behind the contract."]],
 [["An API is a promise: paths, fields, status codes, and behavior under errors.", "consumer api","consumer>api"],
  ["Consumers you may never meet build on that promise, so breaking it silently breaks them.", "api","api>service"],
  ["Behind the contract, your implementation can change freely — that freedom is the point.", "service","service>api"],
  ["Need a breaking change? Ship v2 beside v1 with a migration path and a deprecation date.", "api consumer","api>consumer"],
  ["Return only the data callers need, and document errors as carefully as success.", "consumer","consumer>api"]]),
convertedLesson(6,"indexes","system","pipeline","Database index","Turn a full-table scan into a direct lookup.",
 [["query","Query","?","Asks for rows matching a key."],["index","Index (B-tree)","⌗","Sorted map from key values to rows."],["rows","Matching rows","▦","Found directly, no scanning."],["scan","Full scan","≋","Reads every row, every time."]],
 [["Without an index, finding rows means a sequential scan: read the whole table, every time.", "query scan","query>scan"],
  ["An index is a sorted structure mapping key values straight to the rows that hold them.", "index","query>index"],
  ["The query walks the B-tree in a few hops and lands on the matching rows.", "index rows","index>rows"],
  ["Indexes cost write speed and storage, so add them for the queries that matter.", "index",""],
  ["Prove it with EXPLAIN — the database's own account of its plan — before and after.", "query rows","query>rows"]]),
convertedLesson(7,"caching","system","pipeline","Cache invalidation","Trade freshness for speed, on purpose.",
 [["user","User request","◐","Wants an answer now."],["cache","Cache","▦","A copy served close and fast."],["origin","Origin / DB","⚙","The slow, true source."],["ttl","TTL + invalidation","◷","How stale is allowed, and who refreshes."]],
 [["A request arrives. The fastest answer is one already sitting near the reader.", "user cache","user>cache"],
  ["On a hit, the cache serves its copy immediately — speed bought with possible staleness.", "cache","cache>user"],
  ["On a miss, the request falls through to the origin, and the answer refills the cache.", "origin cache","origin>cache"],
  ["The design questions: what may be stale, for how long, and who invalidates on write?", "ttl","ttl>cache"],
  ["Cache slow-changing content freely; keep price, stock, and balances live or invalidated.", "user origin","user>origin"]]),
convertedLesson(8,"system-design-questions","system","pipeline","Design questions","Requirements first; the diagram mostly draws itself.",
 [["req","Requirements","?","Scale, latency, consistency needs."],["data","Entities + access","▦","What is stored, how it is read."],["bottleneck","Bottlenecks","⚠","Failure modes at ten times scale."],["tradeoff","Trade-offs","◇","Choices made, and revisit triggers."]],
 [["Strong design starts with questions, not boxes: what scale, what latency, what consistency?", "req","req>data"],
  ["Next, the core entities and access patterns — how data is written and read decides storage.", "data","data>bottleneck"],
  ["Then hunt bottlenecks and failure modes at ten times today's scale.", "bottleneck","bottleneck>tradeoff"],
  ["Finally, name the trade-offs you are choosing and what would make you revisit them.", "tradeoff",""],
  ["Answer those in writing and reviewers can review decisions instead of arguing brands.", "req tradeoff","req>tradeoff"]]),
convertedLesson(9,"incident-command","aiops","hub","Incident command","Coordination is the commander's keyboard work.",
 [["ic","Incident commander","◎","Coordinates; does not debug."],["hypotheses","Investigators","⌘","One owner per theory, in parallel."],["comms","Comms owner","✉","Updates on a fixed cadence."],["scribe","Scribe + log","✎","Known / unknown / next."]],
 [["Above a certain size, an incident needs a commander who does not debug.", "ic",""],
  ["The commander assigns one investigator per hypothesis, so theories run in parallel, owned.", "ic hypotheses","ic>hypotheses"],
  ["A comms owner publishes updates on a fixed cadence — even when the update is 'no change'.", "comms","ic>comms"],
  ["A scribe keeps the running log: known, unknown, next. Structure calms the room.", "scribe","ic>scribe"],
  ["Mitigation first, root cause second, blameless postmortem third.", "ic hypotheses comms","hypotheses>ic"]]),
convertedLesson(10,"paved-roads","architecture","hub","Paved road","Make the right way the easy way.",
 [["platform","Platform team","⌂","Owns the road, docs, and on-call."],["road","Paved road","═","Supported default: templates + tooling."],["teams","Product teams","◐","Move fast on the road."],["offroad","Off-road choice","◇","Allowed — with ownership attached."]],
 [["Mature orgs standardize recurring shapes — pipelines, service templates — into a paved road.", "road","platform>road"],
  ["The platform team maintains it with docs, tooling, and on-call ownership.", "platform","platform>teams"],
  ["Product teams take the road because it is genuinely the fastest safe path.", "teams road","teams>road"],
  ["Leaving the road is allowed — but the team then owns what it builds.", "offroad","teams>offroad"],
  ["Consistency without mandates: measure adoption, spend influence on real exceptions.", "platform teams","platform>teams"]]),
convertedLesson(11,"build-vs-buy","architecture","pipeline","Build vs buy","Price the build honestly, including forever.",
 [["need","The need","?","Differentiating, or undifferentiated?"],["build","Build it","⚙","Dev + maintenance + on-call, forever."],["buy","Buy / adopt","⬡","Audited, maintained by specialists."],["edge","Product edge","★","Where building actually pays."]],
 [["Start with the need: is this capability your product's edge, or undifferentiated plumbing?", "need","need>build"],
  ["Price a build honestly: development, maintenance forever, on-call, and displaced roadmap.", "build",""],
  ["Auth, payments infrastructure, monitoring — audited platforms already solved these.", "buy","need>buy"],
  ["Build where it IS the edge; buy where a home-grown bug becomes a headline.", "edge","build>edge"],
  ["Prototype only to retire a genuine unknown — a demo race compares nothing useful.", "need edge","need>edge"]]),
convertedLesson(12,"tech-strategy","leadership","stack","Technology bets","A small set of explicit bets, priced in total cost.",
 [["bets","Explicit bets","♟","Standardize here, experiment there."],["owners","Owners + horizon","◎","Every bet has a name and a clock."],["evidence","Reversal evidence","◇","What would change the bet."],["cost","Total cost","▦","Including talent pool and exit cost."]],
 [["A technology strategy is a small set of explicit bets — not a vendor logo.", "bets","bets>owners"],
  ["Each bet names where you standardize, where you experiment, and what you will not do.", "bets owners",""],
  ["Every bet gets an owner and a time horizon, revisited on a schedule.", "owners","owners>evidence"],
  ["Write down the evidence that would change the bet, before pride gets involved.", "evidence","evidence>cost"],
  ["Price total cost — talent pool, exit cost, switching pain — not this year's discount.", "cost",""]]),
convertedLesson(13,"rfcs","leadership","pipeline","RFC decision record","A doc whose job is to make the decision happen and stay made.",
 [["context","Context","▤","Problem and constraints, plainly."],["options","Options + trade-offs","◇","Each option priced honestly."],["deciders","Named deciders","◎","People, deadline, decision meeting."],["record","Decision record","✓","Decision and dissent, written down."]],
 [["A decision document opens with context: the problem, the constraints, the stakes.", "context","context>options"],
  ["Options follow, each with its trade-offs — including the option of doing nothing.", "options","options>deciders"],
  ["Name the deciders and set a deadline. Silence is not review.", "deciders",""],
  ["When comments stall, hold the 45-minute decision meeting and write the outcome in.", "deciders record","deciders>record"],
  ["Future teams will thank the record — decision and dissent — not the meeting.", "record",""]]),
convertedLesson(14,"org-design","leadership","hub","Org design","Team boundaries shape the architecture you get.",
 [["teams","Teams","◐","The unit of delivery."],["load","Cognitive load","▦","What one team can truly own."],["boundaries","Ownership boundaries","⬡","Where changes should stop."],["bus","Bus factor","⚠","Single-person critical systems."]],
 [["Teams are the unit of delivery, so org design is system design.", "teams",""],
  ["A team's cognitive load caps what it can own well — overload shows up as incidents.", "load","teams>load"],
  ["Ownership boundaries decide whether a change touches one team or three.", "boundaries","teams>boundaries"],
  ["Conway's law: the architecture you get mirrors how teams communicate.", "teams boundaries","boundaries>teams"],
  ["Watch for single-person critical systems, and fix the org problem before it becomes architecture.", "bus","teams>bus"]]),
/* ---- New v6 diagram lessons: LLMs, agents, MCP, memory, patterns ---- */
mkLesson("how-llm-works","llm",1,"How an LLM Works","Text becomes tokens; the model predicts one token at a time.","pipeline","Token prediction",
 [["prompt","Your prompt","✎","Text you send to the model."],["tokenizer","Tokenizer","⌗","Splits text into token chunks."],["model","Transformer","✦","Weighs context, scores next tokens."],["sampler","Sampler","◇","Picks a token from the scores."],["reply","Reply stream","→","Tokens stream back as text."]],
 [["Your prompt starts as plain text — the model never sees letters the way you do.", "prompt","prompt>tokenizer"],
  ["A tokenizer chops the text into tokens: common words whole, rare words in pieces.", "tokenizer","tokenizer>model"],
  ["The transformer reads all tokens so far and scores every possible next token.", "model","model>sampler"],
  ["A sampler picks one token from those scores — temperature controls how adventurous the pick is.", "sampler","sampler>reply"],
  ["That token joins the sequence and the loop repeats, streaming your reply one piece at a time.", "model reply","reply>model"]],
 ["Why does an LLM sometimes state falsehoods confidently?",["It is lying on purpose","It predicts plausible next tokens; fluency is not the same as truth","Its database is out of date"],1,"A language model optimizes for plausible continuation. Grounding and verification are separate layers you add."]),
mkLesson("context-window","llm",1,"The Context Window","The model remembers nothing between calls — everything must fit in one window.","stack","Context window",
 [["system","System instructions","♟","Role, rules, and guardrails."],["history","Conversation history","▤","Earlier turns, replayed each call."],["retrieved","Retrieved documents","⌗","Evidence fetched for this question."],["question","Current question","?","What you just asked."]],
 [["Each call starts blank. The context window is everything the model can see this time.", "system",""],
  ["System instructions sit at the top: role, rules, and the guardrails that must not drift.", "system","system>history"],
  ["Conversation history is replayed into the window — that replay is the 'memory' you feel.", "history","history>retrieved"],
  ["Retrieved documents join the window as evidence for this specific question.", "retrieved","retrieved>question"],
  ["The window is finite: overflow means something gets summarized or dropped. Budget it deliberately.", "question history","question>history"]],
 ["A long chat starts 'forgetting' early instructions. The likely cause is…",["The model got bored","Early turns fell out of the finite context window","The server restarted"],1,"Context is a fixed-size window; older content is summarized or dropped as it fills."]),
mkLesson("embeddings-rag","llm",2,"Embeddings & RAG","Turn meaning into vectors, fetch the right paragraphs, ground the answer.","pipeline","Retrieval-augmented generation",
 [["docs","Your documents","▤","Policies, wikis, tickets, code."],["embed","Embedding model","⌗","Maps text to meaning-vectors."],["index","Vector index","▦","Searchable store of vectors."],["question","Question","?","Embedded the same way."],["llm","LLM + evidence","✦","Answers from retrieved text."]],
 [["Start with documents the model was never trained on — your policies, wikis, tickets.", "docs","docs>embed"],
  ["An embedding model maps each chunk of text to a vector: nearby vectors mean nearby meaning.", "embed","embed>index"],
  ["Those vectors live in an index built for fast similarity search.", "index",""],
  ["A question is embedded the same way, and the closest chunks are retrieved as evidence.", "question index","question>index"],
  ["The LLM answers from that evidence, with citations — grounded, checkable, updatable.", "llm","index>llm"]],
 ["RAG answers cite a policy that changed yesterday. The fix is usually…",["Retrain the whole model","Update the indexed documents — retrieval reads them fresh","Raise the temperature"],1,"RAG's power is that knowledge lives in your index, not frozen in model weights."]),
mkLesson("agent-loop","agents",2,"The Agent Loop","Decide, call a tool, observe, decide again — until the goal is met.","loop","Agent loop",
 [["goal","Goal","◎","What 'done' looks like."],["decide","Model decides","✦","Next action, or final answer."],["tool","Tool call","⚙","Search, code, APIs, files."],["observe","Observation","◐","Tool result joins the context."]],
 [["An agent starts from a goal, not a single prompt — 'done' is defined up front.", "goal","goal>decide"],
  ["The model decides the next move: answer now, or call a tool to learn or act.", "decide","decide>tool"],
  ["The tool runs in the real world — search, code execution, an API call.", "tool","tool>observe"],
  ["The result returns as an observation and joins the context for the next decision.", "observe","observe>decide"],
  ["The loop repeats until the goal is met — or a budget of steps, time, or money runs out.", "goal decide","decide>goal"]],
 ["What keeps an agent loop from running forever?",["The model's good manners","Explicit budgets: max steps, time, and cost, plus a stop condition","A bigger context window"],1,"Budgets and stop conditions are engineering controls you set around the loop."]),
mkLesson("tool-calling","agents",2,"Tool Calling","The model requests; your code executes. That split is the safety story.","sequence","Tool calling",
 [["app","Your app","⌂","Owns execution and permissions."],["model","Model","✦","Emits a structured tool request."],["tool","Tool / API","⚙","Database, search, payments…"]],
 [["Your app describes its tools as schemas: name, parameters, what each one does.", "app model","app>model"],
  ["The model replies not with prose but a structured request: this tool, these arguments.", "model","model>app"],
  ["Your code validates the request — permissions, ranges, policy — before anything runs.", "app","app>tool"],
  ["The tool executes and its result returns to the model as an observation.", "tool model","tool>model"],
  ["The model never touches your systems directly. That split is where safety lives.", "app model","model>app"]],
 ["A model asks to delete a production record via a tool. The correct design is…",["Let it — the model decided","Your code checks permission and policy, and can refuse or ask a human","Remove all tools"],1,"The model proposes; deterministic code with permissions disposes."]),
mkLesson("multi-agent","agents",3,"Multi-Agent Systems","Split one overloaded agent into specialists with an orchestrator.","hub","Orchestration",
 [["orch","Orchestrator","◎","Plans, delegates, merges results."],["research","Researcher","⌗","Searches and summarizes sources."],["coder","Coder","⌘","Writes and runs code."],["reviewer","Reviewer","✓","Checks work against criteria."]],
 [["One agent doing everything gets a bloated context and muddled instructions.", "orch",""],
  ["An orchestrator breaks the goal into tasks and delegates each to a specialist.", "orch research","orch>research"],
  ["The researcher searches with its own tools and context, returning a tight summary.", "research","research>orch"],
  ["The coder builds from that summary; the reviewer checks it against explicit criteria.", "coder reviewer","orch>coder"],
  ["Specialists keep contexts small and prompts sharp — at the cost of coordination you must design.", "orch reviewer","reviewer>orch"]],
 ["When is multi-agent worth its coordination cost?",["Always — more agents, more better","When subtasks need different tools, contexts, or independent checking","Never"],1,"Specialization pays when contexts or tools genuinely differ; otherwise one loop is simpler."]),
mkLesson("mcp-architecture","mcp",2,"MCP Architecture","One open plug shape so any AI app can use any tool or data source.","hub","MCP host, client, server",
 [["host","AI host app","⌂","The assistant the user talks to."],["client","MCP client","⬡","Speaks the protocol for the host."],["server1","Tools server","⚙","Exposes actions the model can call."],["server2","Data server","▦","Exposes files, records, context."]],
 [["Without a standard, every AI app hand-wires every tool — an N-by-M integration swamp.", "host",""],
  ["The host app embeds an MCP client that speaks one open protocol.", "host client","host>client"],
  ["Servers expose capabilities through that protocol: this one offers tools.", "server1","client>server1"],
  ["Another server offers data — files, records, live context — same plug shape.", "server2","client>server2"],
  ["Build a server once and any MCP host can use it. That is the whole pitch.", "client server1 server2","server1>client"]],
 ["MCP mainly standardizes…",["Model training","How AI apps connect to tools and data sources","Prompt wording"],1,"It is a connectivity protocol between hosts and capability servers."]),
mkLesson("mcp-primitives","mcp",2,"Tools, Resources & Prompts","Three server primitives, three different jobs.","stack","MCP primitives",
 [["prompts","Prompts","✎","Reusable templates the user invokes."],["resources","Resources","▦","Readable context: files, records, state."],["tools","Tools","⚙","Callable actions with side effects."]],
 [["An MCP server offers three kinds of things, and mixing them up causes design pain.", "tools",""],
  ["Tools are actions the model can call — they can change the world, so they need permission.", "tools","tools>resources"],
  ["Resources are readable context — files, records, state — the model can pull in.", "resources","resources>prompts"],
  ["Prompts are reusable templates, usually invoked by the user, that package a workflow.", "prompts",""],
  ["Rule of thumb: if it acts, it's a tool; if it informs, a resource; if it templates, a prompt.", "tools resources prompts","prompts>tools"]],
 ["A 'send email' capability in MCP is a…",["Resource","Tool — it has side effects and needs permission","Prompt"],1,"Side-effecting actions are tools; readable context is a resource."]),
mkLesson("memory-types","memory",2,"Types of Agent Memory","Short-term threads, scratchpads, and long-term stores that outlive a chat.","hub","Agent memory types",
 [["model","Stateless model","✦","Remembers nothing between calls."],["thread","Short-term thread","▤","This conversation, replayed."],["scratch","Scratchpad","✎","Working notes for the current task."],["longterm","Long-term store","▦","Episodic, semantic, procedural memory."]],
 [["The model itself is stateless — every kind of memory is scaffolding you build around it.", "model",""],
  ["Short-term memory is the thread: earlier turns replayed into the context window.", "thread","model>thread"],
  ["A scratchpad holds working notes for the current task — plans, partial results, dead ends.", "scratch","model>scratch"],
  ["Long-term memory outlives the chat: episodes, facts about the user, learned procedures.", "longterm","model>longterm"],
  ["Each type has different lifetime, cost, and privacy weight. Design them separately.", "thread longterm","longterm>model"]],
 ["'The assistant remembers my preferences across chats' means…",["The model weights changed","Preferences were stored externally and retrieved into context","It guessed"],1,"Cross-session memory is a store plus retrieval, injected into the window."]),
mkLesson("memory-pipeline","memory",3,"The Memory Pipeline","Extract, embed, consolidate, retrieve — and forget on purpose.","pipeline","Memory pipeline",
 [["chat","Conversation","✎","Raw turns, mostly noise."],["extract","Extract","⌗","Keep durable facts, drop chatter."],["store","Memory store","▦","Embedded, deduplicated, dated."],["retrieve","Retrieve","◎","Relevant memories for this turn."],["forget","Forget / expire","◇","Stale or sensitive items removed."]],
 [["A conversation is mostly noise. Saving all of it makes memory worse, not better.", "chat","chat>extract"],
  ["Extraction keeps durable facts — preferences, decisions, constraints — and drops chatter.", "extract","extract>store"],
  ["Memories are embedded, deduplicated, and dated, so contradictions can be resolved.", "store","store>retrieve"],
  ["At each turn, only relevant memories are retrieved into the context window.", "retrieve","retrieve>chat"],
  ["Forgetting is a feature: expire stale facts and honor deletion, or memory becomes a liability.", "forget store","forget>store"]],
 ["Why date and deduplicate stored memories?",["Storage is expensive","So newer facts can supersede older ones instead of contradicting them","For pretty dashboards"],1,"Consolidation keeps memory coherent as facts change over time."]),
mkLesson("react-planning","patterns",3,"ReAct & Planning","Reason, act, observe — with a plan you can inspect and revise.","loop","ReAct pattern",
 [["plan","Plan","▤","Steps toward the goal, written down."],["reason","Reason","✦","Why this step, why now."],["act","Act","⚙","One tool call or action."],["observe","Observe","◐","Result checked against the plan."]],
 [["Planning starts by writing the steps down — an inspectable route to the goal.", "plan","plan>reason"],
  ["ReAct interleaves reasoning with action: think about the next step, out loud in the trace.", "reason","reason>act"],
  ["Then act — one tool call, small enough to check.", "act","act>observe"],
  ["Observe the result and compare it with what the plan expected.", "observe plan","observe>plan"],
  ["Surprises revise the plan instead of derailing it. The trace is your debugging gold.", "plan reason","plan>reason"]],
 ["The main debugging benefit of a written plan + trace is…",["It looks professional","You can see where reasoning diverged from reality","It uses fewer tokens"],1,"An inspectable trace localizes the exact step that went wrong."]),
mkLesson("guardrails-hitl","patterns",3,"Guardrails & Human-in-the-Loop","Deterministic checks around a probabilistic core.","pipeline","Guardrails",
 [["request","Request","✎","User or agent intent."],["input","Input guardrails","⬡","Policy, PII, injection checks."],["agent","Agent core","✦","Probabilistic reasoning + tools."],["output","Output checks","✓","Schema, grounding, safety."],["human","Human approval","◎","Required for irreversible acts."]],
 [["A request enters — from a user, or from another system feeding the agent.", "request","request>input"],
  ["Input guardrails screen for policy violations, personal data, and prompt injection.", "input","input>agent"],
  ["The agent core reasons and acts — powerful, and probabilistic by nature.", "agent","agent>output"],
  ["Output checks validate schema, grounding in sources, and safety before anything ships.", "output","output>human"],
  ["Irreversible actions — payments, deletions, sends — pause for explicit human approval.", "human","human>agent"]],
 ["Which action most needs a human-in-the-loop gate?",["Summarizing a document","Sending a payment or deleting records","Answering a FAQ"],1,"Irreversible, high-impact actions get deterministic gates and human approval."]),
/* ---- Azure AI + platform ---- */
mkLesson("azure-openai-foundry","azure-ai",2,"Azure OpenAI & AI Foundry","Managed models with identity, networking, and quotas you control.","hub","Azure AI Foundry",
 [["app","Your app","⌂","Calls a deployment, not a raw model."],["foundry","AI Foundry project","☁","Models, agents, evaluations, tracing."],["identity","Entra ID + RBAC","⬡","Who may call what, audited."],["network","Private networking","▦","Traffic stays off the public internet."],["quota","Quotas + filters","◇","Rate limits and content controls."]],
 [["In production you call a deployment — a model with capacity, version, and controls attached.", "app foundry","app>foundry"],
  ["AI Foundry is the workspace: model catalog, agent tooling, evaluations, and tracing in one place.", "foundry",""],
  ["Entra ID and role-based access decide who may call what — no shared keys floating around.", "identity","identity>foundry"],
  ["Private networking keeps prompts and data off the public internet path.", "network","network>foundry"],
  ["Quotas and content filters bound cost and behavior before users ever arrive.", "quota","quota>app"]],
 ["Why call a 'deployment' instead of a model name directly?",["It sounds enterprise","Deployments pin version, capacity, and controls you can govern","Models have no names"],1,"Deployments are the governable unit: version, quota, filters, identity."]),
mkLesson("azure-ai-search-rag","azure-ai",2,"Azure AI Search for RAG","Hybrid retrieval — keywords plus vectors — feeding grounded answers.","pipeline","Hybrid search",
 [["docs","Documents","▤","Chunked, enriched, indexed."],["index","Search index","▦","Keyword + vector fields together."],["hybrid","Hybrid query","◎","BM25 and vector scores fused."],["rerank","Semantic rerank","⇅","Best passages rise to the top."],["answer","Grounded answer","✦","LLM answers with citations."]],
 [["Documents are chunked and indexed with both text and vector representations.", "docs","docs>index"],
  ["The index holds keyword fields and embeddings side by side.", "index","index>hybrid"],
  ["A hybrid query runs keyword matching and vector similarity together, then fuses scores.", "hybrid","hybrid>rerank"],
  ["Semantic reranking reorders candidates by meaning, so the best passages lead.", "rerank","rerank>answer"],
  ["The model answers from those passages with citations your users can verify.", "answer",""]],
 ["Hybrid search beats pure vector search when…",["Documents are short","Exact terms like error codes or SKUs must match precisely","Users type slowly"],1,"Keywords nail exact identifiers; vectors catch paraphrase. Hybrid gets both."]),
mkLesson("azure-compute-choices","azure-platform",2,"Azure Compute Choices","VMs, containers, serverless — pick by control versus toil.","stack","Compute spectrum",
 [["vm","Virtual machines","▦","Full control, full patching duty."],["containers","Container Apps / AKS","⬡","Portable units, managed scaling."],["serverless","Functions","⚡","Event-driven, scale to zero."]],
 [["Compute choices form a spectrum: control at one end, convenience at the other.", "vm",""],
  ["Virtual machines give full control — and full responsibility for patching and capacity.", "vm","vm>containers"],
  ["Containers package the app once; Container Apps or AKS handle placement and scaling.", "containers","containers>serverless"],
  ["Functions run event-driven code that scales to zero — pay only while executing.", "serverless",""],
  ["Match the rung to the workload: steady and custom low, spiky and simple high.", "vm serverless","serverless>vm"]],
 ["A spiky, event-driven webhook handler fits best on…",["A dedicated VM","Azure Functions — scale to zero between events","A bigger VM"],1,"Event-driven and idle-mostly is the serverless sweet spot."]),
mkLesson("azure-data-choices","azure-platform",2,"Azure Data Choices","Relational, document, cache, blobs — shape follows access pattern.","hub","Data services",
 [["app","Your app","⌂","Access patterns decide the store."],["sql","Azure SQL","▦","Relations, transactions, joins."],["cosmos","Cosmos DB","◎","Global, partitioned documents."],["redis","Cache for Redis","⚡","Hot data, microsecond reads."],["blob","Blob storage","▤","Files, images, backups, lakes."]],
 [["Data services are not interchangeable — the access pattern picks the store.", "app",""],
  ["Azure SQL fits relations and transactions: orders, accounts, anything that joins.", "sql","app>sql"],
  ["Cosmos DB fits partitioned documents at global scale with tunable consistency.", "cosmos","app>cosmos"],
  ["Redis caches hot data for microsecond reads in front of any of them.", "redis","app>redis"],
  ["Blob storage holds files and unstructured bulk — images, exports, backups.", "blob","app>blob"]],
 ["Session data read on every request, tolerant of loss, belongs in…",["Blob storage","Redis cache","A SQL table with joins"],1,"Hot, ephemeral, read-heavy data is cache territory."]),
mkLesson("azure-identity-observability","azure-platform",3,"Identity, Secrets & Observability","Managed identity, Key Vault, and telemetry that answers 'what happened?'","hub","Managed identity",
 [["app","Your app","⌂","Runs with a managed identity."],["entra","Entra ID","⬡","Issues tokens; no stored passwords."],["vault","Key Vault","⌗","Secrets and certificates, audited."],["monitor","Azure Monitor","◐","Metrics, logs, traces, alerts."]],
 [["The safest secret is the one your app never holds.", "app",""],
  ["A managed identity lets Azure issue tokens for your app — no passwords in config.", "entra","app>entra"],
  ["Secrets that must exist live in Key Vault: versioned, access-controlled, audited.", "vault","app>vault"],
  ["Azure Monitor collects metrics, logs, and traces across every resource.", "monitor","app>monitor"],
  ["Identity plus telemetry means every action is attributable and every incident is investigable.", "entra monitor","monitor>app"]],
 ["Why prefer managed identity over a connection string in config?",["It is shorter","No secret to leak, rotate, or commit by accident","Config files are illegal"],1,"Token-based identity removes the stored-secret failure mode entirely."]),
/* ---- DevOps ---- */
mkLesson("cicd-pipeline","devops",1,"CI/CD Pipeline","Every merge builds, tests, and proves itself before production.","pipeline","CI/CD",
 [["commit","Commit / PR","⑂","Small change, proposed."],["build","Build","⚙","Compile and package once."],["test","Tests + scans","✓","Unit, integration, security checks."],["stage","Staging deploy","▦","Production-like proving ground."],["prod","Production","☁","Promoted artifact, not rebuilt."]],
 [["A small change arrives as a pull request — the pipeline's raw material.", "commit","commit>build"],
  ["CI builds and packages the artifact once, so every later stage tests the same bits.", "build","build>test"],
  ["Tests and security scans run automatically; red means stop, not 'merge anyway'.", "test","test>stage"],
  ["The artifact deploys to staging, a production-like proving ground.", "stage","stage>prod"],
  ["Production receives the promoted artifact — never a rebuild that might differ.", "prod",""]],
 ["Why promote the same artifact instead of rebuilding for production?",["Rebuilds are slow","What you tested is exactly what ships — no drift","Artifacts are heavy"],1,"Build once, promote everywhere keeps tested bits identical to shipped bits."]),
mkLesson("deployment-strategies","devops",2,"Deployment Strategies","Blue-green, canary, feature flags — release without the cliff edge.","pipeline","Canary release",
 [["v1","Current version","●","Serving everyone, known good."],["canary","Canary slice","◇","New version, small % of traffic."],["metrics","Metrics watch","◐","Errors and latency compared live."],["rollout","Full rollout","→","Traffic shifts as confidence grows."],["rollback","Instant rollback","↩","Flag off or traffic back."]],
 [["Today's version serves everyone and is known good. The goal: change without a cliff edge.", "v1","v1>canary"],
  ["A canary sends a small slice of traffic to the new version first.", "canary","canary>metrics"],
  ["Metrics compare error rates and latency between versions, live.", "metrics","metrics>rollout"],
  ["Healthy canary? Shift traffic gradually until the new version carries everyone.", "rollout",""],
  ["Unhealthy? Roll back instantly — flag off, traffic home, investigate with the pressure off.", "rollback v1","rollback>v1"]],
 ["A canary's error rate doubles at 5% traffic. The strategy says…",["Push to 100% quickly to get it over with","Roll back the slice; most users never noticed","Wait a week"],1,"Small blast radius plus fast rollback is the entire point of canarying."]),
mkLesson("containers-kubernetes","devops",2,"Containers & Kubernetes Basics","Package once, schedule anywhere, heal automatically.","hub","Kubernetes",
 [["image","Container image","▦","App + dependencies, frozen."],["pod","Pods","●","Running instances of the image."],["service","Service","◎","Stable address over shifting pods."],["scheduler","Scheduler","⬡","Places pods, restarts failures."],["scale","Autoscaler","⇅","Replicas follow demand."]],
 [["A container image freezes your app with its dependencies — the same bits everywhere.", "image","image>pod"],
  ["Kubernetes runs that image as pods: replaceable instances, not precious servers.", "pod",""],
  ["A Service gives those shifting pods one stable address for callers.", "service","service>pod"],
  ["The scheduler places pods on nodes and restarts them when they fail.", "scheduler","scheduler>pod"],
  ["Autoscaling adds or removes replicas as demand moves. You declare desired state; it converges.", "scale pod","scale>pod"]],
 ["A pod crashes at 3 AM. In Kubernetes, the expected outcome is…",["Page a human to restart it","The platform restarts/replaces it to match desired state","The service stays down"],1,"Declarative desired state plus controllers is self-healing by design."]),
/* ---- AIOps + system design additions ---- */
mkLesson("alert-correlation","aiops",3,"Alert Correlation","Fifty alerts, one incident — grouping signals by shared cause.","hub","Alert correlation",
 [["alerts","Alert storm","!","Dozens of firing monitors."],["correlate","Correlation","◎","Group by service, time, dependency."],["incident","One incident","▦","Single timeline, single owner."],["context","Context attached","⌗","Deploys, changes, blast radius."]],
 [["A real outage rarely fires one alert — it fires fifty, and the storm hides the signal.", "alerts","alerts>correlate"],
  ["Correlation groups alerts by service, timing, and dependency graph.", "correlate","correlate>incident"],
  ["The storm collapses into one incident with one timeline and one owner.", "incident",""],
  ["Context attaches automatically: recent deploys, config changes, affected customers.", "context","context>incident"],
  ["Responders start from 'what changed and who is hurt', not from alert number forty-one.", "incident context","incident>context"]],
 ["Fifty alerts fire within two minutes of a deploy. First hypothesis?",["Fifty independent failures","One bad deploy with fifty symptoms — correlate before paging fifty owners","The monitoring is broken"],1,"Shared timing and a fresh change point to a single cause."]),
mkLesson("root-cause-analysis","aiops",3,"Root-Cause Analysis","From symptom to mechanism to a fix that prevents the class.","pipeline","Root-cause analysis",
 [["symptom","Symptom","!","What users actually felt."],["timeline","Timeline","◷","Changes and signals in order."],["mechanism","Mechanism","⚙","How the failure actually worked."],["fix","Fix","✓","Removes the mechanism."],["guard","Guardrail","⬡","Prevents the whole class."]],
 [["Start from the symptom users felt — impact first, curiosity second.", "symptom","symptom>timeline"],
  ["Build the timeline: deploys, flags, traffic shifts, and signals in true order.", "timeline","timeline>mechanism"],
  ["Find the mechanism — the actual chain by which the system failed, not a nearby event.", "mechanism","mechanism>fix"],
  ["Fix the mechanism, and verify against the original symptom.", "fix","fix>guard"],
  ["Then add the guardrail — a test, limit, or default — that prevents the entire class.", "guard",""]],
 ["'The deploy caused it' is not yet a root cause because…",["Deploys are never at fault","It names a trigger, not the mechanism that let it hurt users","It is too short"],1,"Mechanism explains how; triggers alone don't tell you what to guard."]),
mkLesson("queues","system",2,"Queues & Async Work","Decouple producers from consumers; absorb spikes, retry safely.","pipeline","Message queue",
 [["producer","Producer","→","Emits work, moves on."],["queue","Queue","▦","Durable buffer of messages."],["worker","Workers","⚙","Consume at their own pace."],["retry","Retry + dead-letter","↩","Failures parked, not lost."]],
 [["A producer emits work and moves on — no waiting for the slow part to finish.", "producer","producer>queue"],
  ["The queue is a durable buffer: spikes pile up safely instead of crushing consumers.", "queue","queue>worker"],
  ["Workers consume at their own pace, and you scale them independently of producers.", "worker",""],
  ["A failing message retries with backoff, then parks in a dead-letter queue for inspection.", "retry","worker>retry"],
  ["Design consumers to be idempotent — at-least-once delivery means duplicates will visit.", "worker queue","retry>queue"]],
 ["Why must queue consumers be idempotent?",["Queues are slow","At-least-once delivery can deliver the same message twice","Workers forget"],1,"Duplicates are normal; processing twice must be harmless."]),
mkLesson("load-balancing","system",2,"Load Balancing","Spread traffic, skip the sick, keep sessions honest.","hub","Load balancer",
 [["clients","Clients","◐","Requests from everywhere."],["lb","Load balancer","◎","Distributes by policy."],["s1","Server A","●","Healthy, receiving traffic."],["s2","Server B","●","Healthy, receiving traffic."],["s3","Server C","✕","Failing health checks, skipped."]],
 [["Clients arrive in a flood no single server should face alone.", "clients","clients>lb"],
  ["The load balancer distributes requests by policy — round-robin, least connections, latency.", "lb",""],
  ["Healthy servers share the load, so capacity grows by adding machines.", "s1 s2","lb>s1"],
  ["Health checks spot the failing server and quietly route around it.", "s3","lb>s3"],
  ["Users see continuity; operators see a server to fix without an outage attached.", "clients lb","lb>s2"]],
 ["Health checks in a load balancer exist to…",["Make dashboards green","Stop sending traffic to instances that cannot serve it","Count servers"],1,"Routing around sickness is what turns failures into non-events."])
];
const CONCEPT_LESSON={
 "Flaky test":"bug-report","Bug report":"bug-report","Test pyramid":"test-pyramid","Mock":"test-pyramid",
 "Test isolation":"test-pyramid","Code coverage":"test-pyramid","Acceptance criteria":"git-workflow",
 "Code review":"git-workflow","Environment parity":"cicd-pipeline","Technical debt":"build-vs-buy",
 "On-call":"incident-command","Feature flag":"deployment-strategies","Data minimization":"api-contracts",
 "Database index":"indexes","Estimation":"rfcs","SQL injection":"guardrails-hitl",
 "Exponential backoff":"queues","Shared platform":"paved-roads","Mentoring":"org-design",
 "Incident command":"incident-command","Build vs buy":"build-vs-buy","Error budget":"alert-correlation",
 "Strangler fig pattern":"deployment-strategies","Paved road":"paved-roads","RFC":"rfcs",
 "Sponsorship":"org-design","Rewrite risk":"tech-strategy","Blameless postmortem":"root-cause-analysis",
 "Hiring bar":"org-design","Decision paper":"tech-strategy","Design review":"system-design-questions",
 "Total cost of ownership":"build-vs-buy","Bus factor":"org-design","Platform guardrails":"guardrails-hitl",
 "Caching":"caching","Rollback":"deployment-strategies","Incident command basics":"incident-command"
};
function lessonById(id){return LESSONS.find(l=>l.id===id);}

/* NPC conversations: rotating contextual lines per coworker. */
const NPC_TALK=[
["Repro is everything. If you can't make it fail on demand, you're not fixing it yet.","The SOP Handbook (in the menu) has our testing rules — worth a read before a Sev does it for you.","Quarantine is a tourniquet, not a cure. Ticket it, owner it, deadline it."],
["Small PRs, honest estimates, ship before lunch. That's the whole religion.","If CI is red on main, everything else is a rumor. Unblock first.","Your laptop's Code app has review practice — I do one snippet every morning."],
["Check the query plan before you check your feelings. EXPLAIN doesn't lie.","Backoff with jitter. Say it in your sleep. Future-you at 3 AM says thanks.","The server room health check is free XP once a day. Just saying."],
["Design docs are decisions your future team can read. Write the trade-offs down.","I keep a 'concepts mastered' streak going in the Academy. Bookworm badge is real.","Standup could have been a message — but the coffee after it couldn't."]
];
const NPC_ROLES=["Priya — QA-minded SDET","Marco — SDE II, delivery-focused","Sam — SDE II, systems brain","Ana — Senior SDE, design reviewer"];
/* Interactive props beyond the 5 stations. */
const PROPS=[
 {id:"coffee",label:"Coffee Machine",x:845,y:330,icon:"brew"},
 {id:"sofa",label:"Break Sofa",x:830,y:452,icon:"rest"},
 {id:"printer",label:"Printer",x:600,y:520,icon:"print"},
 {id:"plant",label:"Office Plant",x:96,y:540,icon:"leaf"}
];
/* Achievements. */
const ACHIEVEMENTS=[
 {id:"first_ticket",name:"First Steps",desc:"Close your first ticket."},
 {id:"incident_hero",name:"Incident Hero",desc:"Resolve 3 sudden events."},
 {id:"flawless_day",name:"Flawless Day",desc:"Close 3+ tickets in a day with no costly answers."},
 {id:"climber",name:"Climber",desc:"Earn 3 promotions."},
 {id:"coffee_powered",name:"Coffee Powered",desc:"Use the coffee machine on 3 different days."},
 {id:"mentor",name:"Mentor",desc:"Help teammates at their desk 3 times."},
 {id:"bookworm",name:"Bookworm",desc:"Complete 5 Academy lessons."},
 {id:"quiz_ace",name:"Quiz Ace",desc:"Answer 5 lesson quizzes correctly."},
 {id:"scholar",name:"Scholar",desc:"Master 10 concepts from tickets and events."},
 {id:"diagram_reader",name:"Diagram Reader",desc:"Complete 10 animated Academy lessons."},
 {id:"systems_thinker",name:"Systems Thinker",desc:"Complete 25 animated Academy lessons."}
];

/* ================= STATE (v2 save key kept; new fields merged in) ================= */
const SAVE_KEY="sde-arena-save-v2";
let S=null;
function freshState(){return{day:1,mins:9*60,xp:0,rep:70,closed:0,todayClosed:0,todayXp:0,queue:[],won:false,
 usedHelp:false,usedDesign:false,usedServer:false,usedManager:false,codeDone:[],termDone:[],
 badges:[],promos:0,muted:false,tutorialDone:false,tutorialStep:0,
 stats:{eventsResolved:0,helpTotal:0,coffeeDays:0,lessonsRead:[],quizDone:[],quizCorrect:0},
 concepts:[],learnedToday:[],dayMistakes:0,dayTickets:0,
 propsUsed:{},interviewSeen:0,repHistory:[],
 academyDone:[],academyQuiz:[],academyLast:null,academyNarrate:false,academySpeed:1,lessonsToday:[]};}
function levelIdx(){let i=0;LEVELS.forEach((L,j)=>{if(S.xp>=L.xp)i=j;});return i;}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function buildQueue(){const lv=levelIdx();let pool=TICKETS.filter(t=>t.lv===lv);if(lv>0)pool=pool.concat(TICKETS.filter(t=>t.lv===lv-1).slice(0,1));S.queue=shuffle(pool);}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function load(){try{const r=localStorage.getItem(SAVE_KEY);if(r){const p=JSON.parse(r);S=Object.assign(freshState(),p);S.stats=Object.assign(freshState().stats,p.stats||{});S.propsUsed=p.propsUsed||{};
  /* v6 migration: old index-based lesson progress becomes lesson-id progress. */
  if(!Array.isArray(S.academyDone))S.academyDone=[];
  if(!Array.isArray(S.academyQuiz))S.academyQuiz=[];
  if(!Array.isArray(S.lessonsToday))S.lessonsToday=[];
  (S.stats.lessonsRead||[]).forEach(i=>{const id=LEGACY_LESSON_IDS[i];if(id&&!S.academyDone.includes(id))S.academyDone.push(id);});
  (S.stats.quizDone||[]).forEach(i=>{const id=LEGACY_LESSON_IDS[i];if(id&&!S.academyQuiz.includes(id))S.academyQuiz.push(id);});
  if(!S.queue||!S.queue.length)buildQueue();return true;}}catch(e){}S=freshState();buildQueue();return false;}
function fmtTime(mins){let h=Math.floor(mins/60),m=Math.floor(mins%60);const ap=h>=12?"PM":"AM";let hh=h%12;if(hh===0)hh=12;return hh+":"+String(m).padStart(2,"0")+" "+ap;}
function timeCost(xp){return xp>=20?30:(xp>=8?45:60);}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function conceptOf(title){return CONCEPTS[title]||null;}
function masterConcept(title){
  const c=conceptOf(title);if(!c)return;
  if(!S.concepts.includes(c.term))S.concepts.push(c.term);
  if(!S.learnedToday.includes(c.term))S.learnedToday.push(c.term);
  if(S.concepts.length>=10)award("scholar");
}
/* ================= SOUND (WebAudio synth, no files) ================= */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC;}
function tone(f,t0,dur,type,vol){if(!S||S.muted)return;const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();
  o.type=type||"square";o.frequency.value=f;const t=a.currentTime+t0;g.gain.setValueAtTime(vol||0.05,t);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+0.02);}
function sClick(){tone(660,0,0.05,"square",0.03);}
function sGood(){tone(523,0,0.09,"square",0.05);tone(784,0.09,0.12,"square",0.05);}
function sBad(){tone(220,0,0.12,"sawtooth",0.04);}
function sAlert(){tone(880,0,0.1,"square",0.06);tone(880,0.16,0.1,"square",0.06);tone(587,0.32,0.16,"square",0.06);}
function sStep(){tone(140+Math.random()*40,0,0.03,"triangle",0.012);}
function sBadge(){tone(659,0,0.08,"square",0.05);tone(880,0.08,0.08,"square",0.05);tone(1318,0.16,0.14,"square",0.05);}
/* ================= UI HELPERS ================= */
const $=id=>document.getElementById(id);
let paused=false,modalOpen=false,started=false;
function toast(msg,bad,ms){const t=document.createElement("div");t.className="toast"+(bad?" bad":"");t.textContent=msg;$("toasts").appendChild(t);
  requestAnimationFrame(()=>t.classList.add("show"));setTimeout(()=>{t.classList.remove("show");setTimeout(()=>t.remove(),350);},ms||4200);}
function log(msg){const d=document.createElement("div");d.innerHTML="<span class='log-t'>"+fmtTime(S.mins)+"</span> "+esc(msg);const L=$("log");if(!L)return;L.prepend(d);while(L.children.length>40)L.lastChild.remove();}
function award(id){
  if(S.badges.includes(id))return;S.badges.push(id);save();
  const a=ACHIEVEMENTS.find(x=>x.id===id);if(a){toast("Achievement unlocked: "+a.name);sBadge();log("Achievement unlocked: "+a.name+" — "+a.desc);}
  renderBadges();
}
function checkFlawless(){/* evaluated at day end */}
function updateHUD(){
  const li=levelIdx();
  $("pDay").textContent=S.day;$("pTime").textContent=fmtTime(S.mins);
  $("pLevel").textContent=LEVELS[li].name;$("pRep").textContent=S.rep;$("pConcepts").textContent=S.concepts.length;
  const next=LEVELS[li+1];
  if(next){const lo=LEVELS[li].xp,span=next.xp-lo;$("pXpFill").style.width=Math.min(100,Math.max(0,(S.xp-lo)/span*100))+"%";$("pXpText").textContent=S.xp+" XP";}
  else{$("pXpFill").style.width="100%";$("pXpText").textContent=S.xp+" XP · MAX";}
  $("pRepFill").style.width=S.rep+"%";$("pRepFill").style.background=S.rep>=50?"var(--good)":(S.rep>=30?"var(--warn)":"var(--bad)");
  $("lapClock").textContent=fmtTime(S.mins);
  if(window.__lastXp!==undefined&&window.__lastXp!==S.xp&&started){const px=$("pillXp");px.classList.remove("pulse");void px.offsetWidth;px.classList.add("pulse");}
  window.__lastXp=S.xp;
  const sb=$("setSoundBtn");if(sb)sb.textContent=S.muted?"Sound: Off":"Sound: On";
  const pb=$("setPauseBtn");if(pb)pb.textContent=paused?"Resume game":"Pause game";
  renderAlert();renderBadges();renderProfile();
}
function renderBadges(){
  const el=$("badgeGrid");if(!el)return;
  el.innerHTML=ACHIEVEMENTS.map(a=>{const got=S.badges.includes(a.id);
    return '<div class="badge'+(got?" got":"")+'"><div class="badge-ic">'+(got?"◆":"◇")+'</div><b>'+a.name+'</b><small>'+a.desc+'</small></div>';}).join("");
}

/* ================= PIXEL SPRITES (original, 4-direction) ================= */
const PX=3;
const BODY_DOWN_A=["..hhhhhh....",".hhhhhhhh...",".hssssssh...","..ssssss....","...ssss.....","..tttttt....",".atttttta...",".atttttta...","...tttt.....","...llll.....","...l..l.....","...l..l.....","..bb...bb..."];
const BODY_DOWN_B=["..hhhhhh....",".hhhhhhhh...",".hssssssh...","..ssssss....","...ssss.....","..tttttt....",".atttttta...",".atttttta...","...tttt.....","...llll.....","....ll......","...l..l.....","..bb...bb..."];
const BODY_UP_A=["..hhhhhh....",".hhhhhhhh...",".hhhhhhhh...","..hhhhhh....","...hhhh.....","..tttttt....",".atttttta...",".atttttta...","...tttt.....","...llll.....","...l..l.....","...l..l.....","..bb...bb..."];
const BODY_UP_B=["..hhhhhh....",".hhhhhhhh...",".hhhhhhhh...","..hhhhhh....","...hhhh.....","..tttttt....",".atttttta...",".atttttta...","...tttt.....","...llll.....","....ll......","...l..l.....","..bb...bb..."];
const BODY_SIDE_A=["...hhhhh....","..hhhhhhh...","..hsssssh...","...sssss....","....sss.....","..tttttt....","..tttttta...","..tttttt....","...tttt.....","...llll.....","...l..l.....","...l..l.....","..bb...bb..."];
const BODY_SIDE_B=["...hhhhh....","..hhhhhhh...","..hsssssh...","...sssss....","....sss.....","..tttttt....","..tttttta...","..tttttt....","...tttt.....","...llll.....","....ll......","...l..l.....","..bb...bb..."];
const PAL={h:"#2b2118",s:"#e8b08a",t:"#3f6fb5",a:"#e8b08a",l:"#26324d",b:"#14100c"};
const NPC_PALS=[{h:"#101010",s:"#c68863",t:"#b53f5e",a:"#c68863",l:"#333",b:"#111"},
                {h:"#4a2c14",s:"#8a5a34",t:"#3f8a5e",a:"#8a5a34",l:"#333",b:"#111"},
                {h:"#222222",s:"#e8b08a",t:"#7a4fb5",a:"#e8b08a",l:"#333",b:"#111"},
                {h:"#5a1f1f",s:"#d99a68",t:"#b5893f",a:"#d99a68",l:"#333",b:"#111"}];
function frameFor(dir,frame){
  if(dir==="up")return frame?BODY_UP_B:BODY_UP_A;
  if(dir==="left"||dir==="right")return frame?BODY_SIDE_B:BODY_SIDE_A;
  return frame?BODY_DOWN_B:BODY_DOWN_A;
}
function drawPerson(c,x,y,map,pal,flip){
  const rows=map.length,cols=map[0].length;
  for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){
    const ch=map[r][flip?cols-1-col:col];const color=pal[ch];if(!color)continue;
    c.fillStyle=color;c.fillRect(x+col*PX,y+r*PX,PX,PX);
  }
}
function shadow(c,x,y,w){c.fillStyle="rgba(10,8,20,0.25)";c.beginPath();c.ellipse(x,y,w,w*0.32,0,0,Math.PI*2);c.fill();}
/* ================= OFFICE RENDERING ================= */
const cv=document.getElementById("office"),ctx=cv.getContext("2d");
const WORLD_W=960,WORLD_H=600,VIEW_W=800,VIEW_H=500,ZOOM=1.2;
const cam={x:80,y:50};
let hoverTarget=null; // {kind:'station'|'prop'|'npc', ref, label, x, y}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function txt(s,x,y,c,size,align){ctx.fillStyle=c||"#fff";ctx.font="700 "+(size||14)+"px 'Courier New',monospace";ctx.textAlign=align||"left";ctx.fillText(s,x,y);}
function skyColor(){
  const h=S.mins/60; // 9..17
  const stops=[[9,"#9ec9ee"],[12,"#cfeaff"],[15,"#b9d2ee"],[17,"#f2a65e"]];
  for(let i=0;i<stops.length-1;i++){const a=stops[i],b=stops[i+1];
    if(h>=a[0]&&h<=b[0]){const f=(h-a[0])/(b[0]-a[0]);
      const pa=parseInt(a[1].slice(1),16),pb=parseInt(b[1].slice(1),16);
      const r=Math.round(((pa>>16)&255)+(((pb>>16)&255)-((pa>>16)&255))*f),g=Math.round(((pa>>8)&255)+(((pb>>8)&255)-((pa>>8)&255))*f),bl=Math.round((pa&255)+((pb&255)-(pa&255))*f);
      return "rgb("+r+","+g+","+bl+")";}}
  return "#f2a65e";
}
function drawDesk(x,y,accent,on,tsec,seed){
  shadow(ctx,x+2,y+40,52);
  rect(x-44,y-10,96,14,"#5a4632");rect(x-44,y+4,96,8,"#71593f");
  rect(x-40,y+12,8,26,"#4a3826");rect(x+36,y+12,8,26,"#4a3826");
  rect(x-14,y-36,32,26,"#101018");rect(x-11,y-33,26,20,on?"#7fd4ff":"#26324d");
  if(on){ // animated code on the monitor
    ctx.fillStyle="#0d2c44";const off=Math.floor(tsec*2+seed)%3;
    for(let i=0;i<3;i++){const w=[16,22,12][(i+off)%3];ctx.fillRect(x-8,y-29+i*6,w,3);}
  }
  rect(x-2,y-10,6,5,"#333");rect(x-20,y-2,44,6,"#2c2c38");rect(x+24,y-2,10,6,"#2c2c38");
}
function drawPlant(x,y){shadow(ctx,x,y+20,14);rect(x-8,y+8,16,12,"#8a4b2a");rect(x-3,y-14,6,24,"#3e7d2c");rect(x-12,y-8,8,10,"#4c9440");rect(x+5,y-10,8,12,"#4c9440");rect(x-2,y-20,5,8,"#5aa84e");}
function drawRack(x,y,tsec){rect(x-22,y-52,44,86,"#14161f");rect(x-19,y-49,38,80,"#1e2230");
  for(let i=0;i<5;i++){rect(x-16,y-44+i*16,32,10,"#2b3045");const on=Math.sin(tsec*2.4+i*1.7+x)>0;rect(x-13,y-41+i*16,4,4,on?"#6bcb77":"#3d5a41");rect(x-6,y-41+i*16,14,3,"#454c66");}}
function drawBoard(x,y){shadow(ctx,x,y+26,84);rect(x-80,y-58,160,74,"#eef2f7");rect(x-80,y-58,160,6,"#8a6d4a");rect(x-80,y+10,160,6,"#8a6d4a");
  rect(x-70,y-44,60,3,"#b53f5e");rect(x-70,y-34,44,3,"#3f6fb5");rect(x-70,y-24,54,3,"#3f8a5e");
  ctx.strokeStyle="#3f6fb5";ctx.lineWidth=3;ctx.strokeRect(x+8,y-44,58,34);
  rect(x+30,y-28,3,16,"#b53f5e");rect(x+18,y-20,26,3,"#b53f5e");txt("DESIGN",x,-26,"#39445a",11,"center");}
function drawSofa(x,y,c){shadow(ctx,x,y+24,58);rect(x-52,y-6,104,26,c);rect(x-52,y-20,104,16,c);rect(x-58,y-20,10,40,c);rect(x+48,y-20,10,40,c);rect(x-58,y+18,116,6,"rgba(0,0,0,0.2)");}
function drawCoffee(x,y){shadow(ctx,x,y+28,20);rect(x-16,y-18,32,44,"#39445a");rect(x-12,y-14,24,12,"#7fd4ff");rect(x-10,y+4,8,10,"#e8e3d5");rect(x+4,y+4,8,10,"#c9c2ae");txt("COFFEE",x,y+42,"#fff",9,"center");}
function drawPrinter(x,y){shadow(ctx,x,y+16,26);rect(x-24,y-6,48,20,"#4a5165");rect(x-16,y-16,32,10,"#dfe6ee");rect(x-14,y+2,28,10,"#101018");rect(x+14,y-2,5,5,"#6bcb77");txt("PRINT",x,y+30,"#fff",9,"center");}
function drawClock(x,y){
  ctx.fillStyle="#f4f1de";ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#39445a";ctx.lineWidth=3;ctx.stroke();
  const hA=((S.mins/60)%12)/12*Math.PI*2-Math.PI/2,mA=(S.mins%60)/60*Math.PI*2-Math.PI/2;
  ctx.strokeStyle="#1d1b2e";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(hA)*9,y+Math.sin(hA)*9);ctx.stroke();
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(mA)*13,y+Math.sin(mA)*13);ctx.stroke();
}
function drawWindows(tsec){
  const sky=skyColor();
  [70,370,670].forEach((x,i)=>{
    rect(x,14,220,72,"#d7dee8");rect(x+5,19,210,62,sky);
    ctx.fillStyle="rgba(30,40,70,0.55)";
    for(let b=0;b<7;b++){const bw=18+((b*37+i*13)%22),bh=18+((b*29+i*7)%30);ctx.fillRect(x+12+b*29,81-bh,bw,bh);}
    const sunX=x+20+((S.mins-540)/480)*180;rect(sunX,26,12,12,"#ffe98a");
    rect(x+105,19,4,62,"#d7dee8");
  });
}
function drawOffice(tsec){
  const lv=levelIdx(),of=OFFICES[lv];
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#0b0a16";ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(ZOOM,0,0,ZOOM,-cam.x*ZOOM,-cam.y*ZOOM);
  // walls + windows + trim
  rect(0,0,WORLD_W,96,of.wall);drawWindows(tsec);
  rect(0,92,WORLD_W,6,"rgba(255,255,255,0.18)");rect(0,96,WORLD_W,4,"rgba(0,0,0,0.25)");
  drawClock(480,52);
  txt(of.name.toUpperCase(),480,590,"rgba(255,255,255,0.5)",12,"center");
  // floor: planks + carpet rug with border
  rect(0,96,WORLD_W,504,of.floor);
  ctx.fillStyle="rgba(0,0,0,0.07)";for(let x=0;x<WORLD_W;x+=48)ctx.fillRect(x,96,2,504);for(let y=96;y<WORLD_H;y+=48)ctx.fillRect(0,y,WORLD_W,2);
  rect(112,182,736,316,of.carpet);ctx.strokeStyle="rgba(255,255,255,0.16)";ctx.lineWidth=3;ctx.strokeRect(118,188,724,304);
  ctx.strokeStyle="rgba(0,0,0,0.2)";ctx.lineWidth=2;ctx.strokeRect(112,182,736,316);
  // manager office (glass, top-left)
  rect(40,110,220,130,"rgba(255,255,255,0.08)");ctx.strokeStyle="#cfd8e3";ctx.lineWidth=3;ctx.strokeRect(40,110,220,130);
  drawDesk(150,215,"#fff",true,tsec,1);txt("MANAGER",150,128,"#fff",11,"center");
  drawBoard(470,168);
  // server room (glass, top-right)
  rect(676,110,244,150,"#0c1420");ctx.strokeStyle="#7fd4ff";ctx.lineWidth=3;ctx.strokeRect(676,110,244,150);
  for(let i=0;i<of.racks;i++)drawRack(724+i*72,190,tsec);txt("SERVER ROOM",798,128,"#7fd4ff",11,"center");
  // desks
  drawDesk(170,355,of.accent,true,tsec,2);txt("YOUR DESK",170,414,"#fff",11,"center");
  drawDesk(470,355,of.accent,true,tsec,5);txt("TEAMMATE",470,414,"#fff",11,"center");
  if(of.desks>=3)drawDesk(700,470,of.accent,false,tsec,3);
  if(of.desks>=4)drawDesk(250,470,of.accent,true,tsec,7);
  if(of.pods){rect(600,300,150,90,"rgba(255,255,255,0.06)");ctx.strokeStyle="rgba(255,255,255,0.2)";ctx.strokeRect(600,300,150,90);txt("POD B",675,320,"#fff",10,"center");}
  if(of.meeting){rect(60,430,170,120,"rgba(255,255,255,0.06)");ctx.strokeStyle="rgba(255,255,255,0.2)";ctx.strokeRect(60,430,170,120);shadow(ctx,145,512,62);rect(85,465,120,44,"#5a4632");txt("MEETING",145,452,"#fff",10,"center");}
  if(of.sofa)drawSofa(830,500,"#44507a");
  drawCoffee(880,330);drawPrinter(600,548);
  for(let i=0;i<of.plants;i++)drawPlant(60+i*210,560);
  // hover / proximity highlight
  const near=nearStation();
  STATIONS.forEach(st=>{const active=(hoverTarget&&hoverTarget.kind==="station"&&hoverTarget.ref===st)||near===st;
    if(active){ctx.strokeStyle=near===st?"#ffd23f":"rgba(255,255,255,0.75)";ctx.lineWidth=3;ctx.strokeRect(st.x-58,st.y-64,116,116);
      txt(st.short.toUpperCase(),st.x,st.y-72,"#ffd23f",12,"center");}});
  PROPS.forEach(p=>{if(p.id==="sofa"&&!of.sofa)return;
    if(hoverTarget&&hoverTarget.kind==="prop"&&hoverTarget.ref===p){ctx.strokeStyle="#ffd23f";ctx.lineWidth=3;ctx.strokeRect(p.x-40,p.y-40,80,80);txt(p.label.toUpperCase(),p.x,p.y-48,"#ffd23f",11,"center");}});
  // NPCs
  NPCS.forEach((n,i)=>{shadow(ctx,n.x,n.y+16,20);
    const bobA=n.state==="seated"?(Math.sin(tsec*7+i*2)>0.6?1:0):0;
    drawPerson(ctx,n.x-18,n.y-52-(n.moving?Math.abs(Math.sin(n.dist/9))*3:bobA),frameFor(n.dir,n.frame),NPC_PALS[i%4],n.dir==="left");
    txt(NPC_NAMES[i],n.x,n.y+30,"rgba(255,255,255,0.75)",10,"center");
    if(bubble&&bubble.npc===i)drawBubble(n.x,n.y-84,bubble.text);});
  // player
  shadow(ctx,player.x,player.y+14,20);
  const bob=player.moving?Math.abs(Math.sin(player.dist/10))*3.5:0;
  drawPerson(ctx,player.x-18,player.y-52-bob,frameFor(player.dir,player.frame),PAL,player.dir==="left");
  txt("YOU",player.x,player.y+30,"#ffd23f",11,"center");
  // emotes (v4): brief glyph bubbles over heads — with the promotion popup, the only "popups"
  emotes=emotes.filter(e=>performance.now()<e.until);
  emotes.forEach(e=>{if(e.who==="player")drawEmoteGlyph(player.x,player.y-86,e.glyph);
    else{const n=NPCS[e.who];if(n)drawEmoteGlyph(n.x,n.y-86,e.glyph);}});
  // day lighting wash + vignette over the visible world
  const h=S.mins/60;let wash="rgba(0,0,0,0)";
  if(h<10.5)wash="rgba(255,190,90,0.05)";else if(h>=15.5)wash="rgba(255,140,50,0.10)";else if(h>=14)wash="rgba(255,170,80,0.05)";
  rect(cam.x-10,cam.y-10,VIEW_W+20,VIEW_H+20,wash);
  const grd=ctx.createRadialGradient(cam.x+VIEW_W/2,cam.y+VIEW_H/2,VIEW_H*0.42,cam.x+VIEW_W/2,cam.y+VIEW_H/2,VIEW_H*0.85);
  grd.addColorStop(0,"rgba(0,0,0,0)");grd.addColorStop(1,"rgba(5,4,14,0.28)");
  ctx.fillStyle=grd;ctx.fillRect(cam.x-10,cam.y-10,VIEW_W+20,VIEW_H+20);
  ctx.setTransform(1,0,0,1,0,0);
}
function drawBubble(x,y,text){
  ctx.font="12px 'Courier New',monospace";const w=ctx.measureText(text).width+16;
  const bx=Math.min(Math.max(x-w/2,cam.x+6),cam.x+VIEW_W-w-6);
  ctx.fillStyle="#fff";ctx.fillRect(bx,y-20,w,22);ctx.fillStyle="#1d1b2e";ctx.textAlign="left";ctx.fillText(text,bx+8,y-5);
}

/* ================= MOVEMENT, PATHING, NPCs ================= */
function learnTerm(term){if(!term)return;
  if(!S.concepts.includes(term))S.concepts.push(term);
  if(!S.learnedToday.includes(term))S.learnedToday.push(term);
  if(S.concepts.length>=10)award("scholar");updateHUD();}
const OBSTACLES=[
 {x:118,y:336,w:106,h:64},{x:418,y:336,w:106,h:64},      // your + teammate desks
 {x:198,y:452,w:106,h:60},{x:648,y:452,w:106,h:60},      // extra desks
 {x:96,y:196,w:108,h:58},                                 // manager desk
 {x:80,y:460,w:130,h:54},                                 // meeting table
 {x:772,y:474,w:116,h:52}                                 // sofa
];
const CELL=20,GW=WORLD_W/CELL,GH=WORLD_H/CELL;
function cellBlocked(cx,cy){if(cx<1||cy<1||cx>=GW-1||cy>=GH-1)return true;const x=cx*CELL+10,y=cy*CELL+10;
  return OBSTACLES.some(o=>x>o.x+4&&x<o.x+o.w-4&&y>o.y+4&&y<o.y+o.h-4);}
function nearestFree(cx,cy){if(!cellBlocked(cx,cy))return[cx,cy];
  for(let r=1;r<8;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const nx=cx+dx,ny=cy+dy;if(!cellBlocked(nx,ny))return[nx,ny];}return[cx,cy];}
function route(x0,y0,x1,y1){
  const s=nearestFree(Math.floor(x0/CELL),Math.floor(y0/CELL)),g=nearestFree(Math.floor(x1/CELL),Math.floor(y1/CELL));
  const key=(x,y)=>x+","+y,prev={},seen={};const q=[s];seen[key(s[0],s[1])]=true;
  while(q.length){const cur=q.shift();if(cur[0]===g[0]&&cur[1]===g[1])break;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const nx=cur[0]+d[0],ny=cur[1]+d[1],k=key(nx,ny);
      if(!seen[k]&&!cellBlocked(nx,ny)){seen[k]=true;prev[k]=cur;q.push([nx,ny]);}});}
  if(!seen[key(g[0],g[1])])return[{x:x1,y:y1}];
  const path=[];let cur=g;while(cur){path.unshift({x:cur[0]*CELL+10,y:cur[1]*CELL+10});cur=prev[key(cur[0],cur[1])];}
  path.push({x:x1,y:y1});
  // simplify collinear runs
  const out=[];for(let i=0;i<path.length;i++){const p=path[i];
    if(i>0&&i<path.length-1){const a=out[out.length-1],b=path[i+1];
      if((a.x===p.x&&p.x===b.x)||(a.y===p.y&&p.y===b.y))continue;}
    out.push(p);}
  return out;
}
const player={x:170,y:300,vx:0,vy:0,dir:"down",frame:false,dist:0,moving:false};
let walkPath=[],pendingAction=null;
function walkToPoint(x,y,onArrive){walkPath=route(player.x,player.y,x,y);pendingAction=onArrive||null;}
function walkToStation(st){walkToPoint(st.x,st.y,()=>openStation(st));}
const NPCS=[{x:470,y:372},{x:250,y:487},{x:700,y:487}].map((n,i)=>({x:n.x,y:n.y,home:{x:n.x,y:n.y},dir:"down",frame:false,dist:0,moving:false,state:"seated",timer:10+i*9+Math.random()*14,path:[],wait:0,talkIdx:0}));
let bubble=null,bubbleTimer=18;
let emotes=[];
const EMOTE_GLYPHS=["\u266A","?","\u2665","\u2605","...","Zzz","!"];
function npcTrip(n){
  const dests=[{x:845,y:330},{x:430,y:212},{x:600,y:520}];
  const d=dests[Math.floor(Math.random()*dests.length)];
  n.path=route(n.x,n.y,d.x,d.y);n.state="out";n.moving=true;
}
function stepNPC(n,dt){
  if(n.state==="seated"){n.timer-=dt;if(n.timer<=0)npcTrip(n);return;}
  if(n.state==="away"){n.wait-=dt;if(n.wait<=0){n.path=route(n.x,n.y,n.home.x,n.home.y);n.state="back";n.moving=true;}return;}
  if(!n.path.length){n.moving=false;
    if(n.state==="out"){n.state="away";n.wait=3.5+Math.random()*3;}
    else if(n.state==="back"){n.state="seated";n.timer=14+Math.random()*22;n.dir="down";}
    return;}
  const t=n.path[0],dx=t.x-n.x,dy=t.y-n.y,d=Math.hypot(dx,dy),sp=88*dt;
  if(d<4){n.path.shift();return;}
  n.x+=dx/d*Math.min(sp,d);n.y+=dy/d*Math.min(sp,d);n.dist+=Math.min(sp,d);
  n.frame=Math.floor(n.dist/13)%2===1;n.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"up":"down");
}
function stepPlayer(dt){
  let wantX=0,wantY=0,moving=false;
  if(keys.dx||keys.dy){walkPath=[];pendingAction=null;wantX=keys.dx;wantY=keys.dy;moving=true;}
  else if(walkPath.length){
    const t=walkPath[0],dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy);
    if(d<5){walkPath.shift();if(!walkPath.length){const cb=pendingAction;pendingAction=null;player.vx=player.vy=0;player.moving=false;if(cb)cb();return;}}
    else{wantX=dx/d;wantY=dy/d;moving=true;}
  }
  const SPEED=178,ACC=10;
  player.vx+=(wantX*SPEED-player.vx)*Math.min(1,ACC*dt);
  player.vy+=(wantY*SPEED-player.vy)*Math.min(1,ACC*dt);
  if(!moving&&Math.hypot(player.vx,player.vy)<8){player.vx=0;player.vy=0;}
  let nx=player.x+player.vx*dt,ny=player.y+player.vy*dt;
  if(!cellBlocked(Math.floor(nx/CELL),Math.floor(player.y/CELL)))player.x=Math.max(24,Math.min(WORLD_W-24,nx));
  if(!cellBlocked(Math.floor(player.x/CELL),Math.floor(ny/CELL)))player.y=Math.max(118,Math.min(WORLD_H-24,ny));
  const spd=Math.hypot(player.vx,player.vy);
  player.moving=spd>18;
  if(player.moving){const prevD=player.dist;player.dist+=spd*dt;
    if(Math.floor(prevD/24)!==Math.floor(player.dist/24))sStep();
    player.frame=Math.floor(player.dist/13)%2===1;
    if(Math.abs(player.vx)>Math.abs(player.vy))player.dir=player.vx<0?"left":"right";
    else if(Math.abs(player.vy)>4)player.dir=player.vy<0?"up":"down";}
  // camera: smooth follow, clamped to the world
  const tx=Math.max(0,Math.min(WORLD_W-VIEW_W,player.x-VIEW_W/2)),ty=Math.max(0,Math.min(WORLD_H-VIEW_H,player.y-VIEW_H/2));
  cam.x+=(tx-cam.x)*Math.min(1,5*dt);cam.y+=(ty-cam.y)*Math.min(1,5*dt);
}
function nearStation(){let best=null,bd=72;STATIONS.forEach(st=>{const d=Math.hypot(player.x-st.x,player.y-st.y);if(d<bd){bd=d;best=st;}});return best;}
function nearProp(){let best=null,bd=58;PROPS.forEach(p=>{if(p.id==="sofa"&&!OFFICES[levelIdx()].sofa)return;const d=Math.hypot(player.x-p.x,player.y-p.y);if(d<bd){bd=d;best=p;}});return best;}
function nearNPC(){let best=null,bd=58;NPCS.forEach((n,i)=>{const d=Math.hypot(player.x-n.x,player.y-n.y);if(d<bd){bd=d;best={n:n,i:i};}});return best;}
/* ================= INPUT ================= */
const keys={dx:0,dy:0};
function screenToWorld(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*VIEW_W+cam.x,y:(e.clientY-r.top)/r.height*VIEW_H+cam.y};}
cv.addEventListener("mousemove",e=>{if(!started||modalOpen){hoverTarget=null;return;}
  const w=screenToWorld(e);let found=null;
  NPCS.forEach((n,i)=>{if(Math.hypot(w.x-n.x,w.y-n.y)<44)found={kind:"npc",ref:i,label:NPC_NAMES[i]+" — click to talk",x:n.x,y:n.y};});
  if(!found)STATIONS.forEach(st=>{if(Math.abs(w.x-st.x)<62&&Math.abs(w.y-st.y)<62)found={kind:"station",ref:st,label:st.label,x:st.x,y:st.y};});
  if(!found)PROPS.forEach(p=>{if(p.id==="sofa"&&!OFFICES[levelIdx()].sofa)return;if(Math.hypot(w.x-p.x,w.y-p.y)<46)found={kind:"prop",ref:p,label:p.label,x:p.x,y:p.y};});
  hoverTarget=found;cv.style.cursor=found?"pointer":"default";
  const hl=$("hoverLabel");
  if(found){hl.classList.remove("hidden");hl.textContent=found.label;const r=cv.getBoundingClientRect();
    hl.style.left=((found.x-cam.x)/VIEW_W*r.width)+"px";hl.style.top=((found.y-cam.y)/VIEW_H*r.height-14)+"px";}
  else hl.classList.add("hidden");
});
cv.addEventListener("click",e=>{if(!started||modalOpen)return;ac();sClick();
  const w=screenToWorld(e);
  for(let i=0;i<NPCS.length;i++){const n=NPCS[i];if(Math.hypot(w.x-n.x,w.y-n.y)<46){walkToPoint(n.x+34,n.y+6,()=>talkTo(i));return;}}
  let hit=null;STATIONS.forEach(st=>{if(Math.abs(w.x-st.x)<62&&Math.abs(w.y-st.y)<62)hit=st;});
  if(hit){walkToStation(hit);return;}
  let ph=null;PROPS.forEach(p=>{if(p.id==="sofa"&&!OFFICES[levelIdx()].sofa)return;if(Math.hypot(w.x-p.x,w.y-p.y)<46)ph=p;});
  if(ph){walkToPoint(ph.x,ph.y,()=>openProp(ph));return;}
  walkToPoint(Math.max(30,Math.min(930,w.x)),Math.max(126,Math.min(576,w.y)),null);
});
document.addEventListener("keydown",e=>{
  if(academyKey(e)){e.preventDefault();return;}
  const k=e.key.toLowerCase();
  if(k==="escape"){if(!$("laptop").classList.contains("hidden")){closeLaptop();}else if(!$("drawerWrap").classList.contains("hidden")){closeDrawer();}else{closeSheets();}return;}
  if(k==="m"&&started&&!anyOverlayOpen()){if($("drawerWrap").classList.contains("hidden"))openDrawer();return;}
  if(!started||modalOpen)return;
  if(k===" "){paused=!paused;updateHUD();toast(paused?"Paused":"Resumed");e.preventDefault();return;}
  if(k==="l"){walkToStation(stationById("laptop"));return;}
  if(k==="arrowleft"||k==="a")keys.dx=-1;else if(k==="arrowright"||k==="d")keys.dx=1;
  else if(k==="arrowup"||k==="w")keys.dy=-1;else if(k==="arrowdown"||k==="s")keys.dy=1;
  else if(k==="e"){interactNearest();}
  else return;e.preventDefault();
});
document.addEventListener("keyup",e=>{const k=e.key.toLowerCase();
  if(["arrowleft","a"].includes(k)&&keys.dx<0)keys.dx=0;if(["arrowright","d"].includes(k)&&keys.dx>0)keys.dx=0;
  if(["arrowup","w"].includes(k)&&keys.dy<0)keys.dy=0;if(["arrowdown","s"].includes(k)&&keys.dy>0)keys.dy=0;});
function interactNearest(){
  const st=nearStation(),pr=nearProp(),nn=nearNPC();
  const ds=st?Math.hypot(player.x-st.x,player.y-st.y):1e9,dp=pr?Math.hypot(player.x-pr.x,player.y-pr.y):1e9,dn=nn?Math.hypot(player.x-nn.n.x,player.y-nn.n.y):1e9;
  if(ds<=dp&&ds<=dn&&st)openStation(st);
  else if(dp<=dn&&pr)openProp(pr);
  else if(nn)talkTo(nn.i);
}
function stationById(id){return STATIONS.find(s=>s.id===id);}
/* ================= DIALOGS / RESULTS ================= */
function openDialog(title,desc,choices,onPick,timerText){
  modalOpen=true;$("dialog").classList.remove("hidden");requestAnimationFrame(()=>$("dialog").classList.add("open"));
  $("dlgTitle").textContent=title;$("dlgTimer").textContent=timerText||"";
  $("dlgBody").innerHTML="<p>"+esc(desc)+"</p>";$("dlgFeedback").classList.add("hidden");$("dlgFeedback").innerHTML="";
  const box=$("dlgChoices");box.innerHTML="";
  choices.forEach(ch=>{const btn=document.createElement("button");btn.className="btn choice";btn.textContent=ch[0];
    btn.onclick=()=>{sClick();box.querySelectorAll("button").forEach(b=>b.disabled=true);onPick(ch);};box.appendChild(btn);});
}
function showDlgFeedback(html,good,btnLabel,onBtn){
  const f=$("dlgFeedback");f.classList.remove("hidden");f.className=good?"good":"bad";
  f.innerHTML=html+'<br><button class="btn" id="dlgOk" type="button">'+btnLabel+"</button>";
  $("dlgOk").onclick=()=>{closeDialog();if(onBtn)onBtn();};
}
function closeDialog(){$("dialog").classList.add("hidden");$("dialog").classList.remove("open");modalOpen=false;}
function feedbackHTML(ch,learn){
  let h="<b>"+(ch[1]>=15?"Great call!":ch[1]>=7?"Workable.":"Costly.")+"</b> +"+ch[1]+" XP · Reputation "+(ch[2]>=0?"+":"")+ch[2]+" · "+timeCost(ch[1])+" min<br>"+esc(ch[3]);
  if(learn){h+='<div class="learn-box"><b>What you learned — '+esc(learn.term)+':</b> '+esc(learn.c);
    const lid=CONCEPT_LESSON[learn.term];
    if(lid&&lessonById(lid))h+='<br><button class="acad-pill small primary see-animated" data-see-lesson="'+lid+'" type="button">▶ See it animated: '+esc(lessonById(lid).t)+'</button>';
    h+='</div>';}
  return h;
}
function applyResult(ch,isTicket){
  const before=levelIdx();
  S.xp+=ch[1];S.rep=Math.max(0,Math.min(100,S.rep+ch[2]));S.mins+=timeCost(ch[1]);
  if(ch[1]<8)S.dayMistakes++;
  if(isTicket){S.closed++;S.todayClosed++;S.todayXp+=ch[1];S.dayTickets++;award("first_ticket");}
  if(ch[1]>=15)sGood();else if(ch[1]<8)sBad();
  save();updateHUD();
  if(levelIdx()>before)onPromotion(before);
  return levelIdx()>before;
}
/* ================= STATIONS ================= */
function openStation(st){
  if(activeEvent&&activeEvent.ev.station===st.id&&st.id!=="laptop"){resolveEventDialog();return;}
  if(st.id==="laptop"){openLaptop();tutAdvance(2);return;}
  if(st.id==="teammate"){
    if(S.usedHelp){openDialog("Teammate Desk","Your teammates are heads-down right now. Helping tasks refresh tomorrow.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    const t=HELP_TASKS[Math.floor(Math.random()*HELP_TASKS.length)];
    openDialog(t.t,t.d,t.c,ch=>{S.usedHelp=true;S.stats.helpTotal++;if(S.stats.helpTotal>=3)award("mentor");
      applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=15,"Done");log("Helped a teammate: "+t.t+" (+"+ch[1]+" XP)");});
    return;
  }
  if(st.id==="whiteboard"){
    if(S.usedDesign){openDialog("Whiteboard","The board is full of good diagrams today. Design tasks refresh tomorrow.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    const t=DESIGN_TASKS[Math.floor(Math.random()*DESIGN_TASKS.length)];
    openDialog(t.t,t.d,t.c,ch=>{S.usedDesign=true;applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=15,"Done");log("Whiteboard session: "+t.t+" (+"+ch[1]+" XP)");});
    return;
  }
  if(st.id==="server"){
    if(S.usedServer){openDialog("Server Room","Dashboards are green and the racks are humming. Nothing needs you here right now.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    openDialog("Server Room — Health Check","You scan the dashboards: error rate 0.2%, p95 latency healthy, one cache node at 78% memory. What do you do?",[
      ["Log the cache node's memory trend and set an alert at 90% before it becomes a page",12,3,"You turned a yellow signal into a monitored one. Future-you gets a warning, not a 3 AM surprise."],
      ["Restart the cache node now to free memory",6,-2,"Restarting without checking what's cached trades a trend for a cold-cache latency spike. Watch first, act on evidence."],
      ["Ignore it — 78% is not 100%",3,-3,"Capacity incidents are just trends nobody watched. 78% with a slope is a future Sev with a date on it."]
    ],ch=>{S.usedServer=true;applyResult(ch,false);learnTerm("Caching");showDlgFeedback(feedbackHTML(ch),ch[1]>=12,"Done");log("Server room health check done (+"+ch[1]+" XP)");});
    return;
  }
  if(st.id==="manager"){
    const li=levelIdx(),next=LEVELS[li+1];
    if(S.usedManager){openDialog("Manager's Office","Your 1:1 is done for today. Your manager waves you back to your desk.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    const desc=next?("1:1 time. You're at "+S.xp+" XP — "+next.name+" needs "+next.xp+" XP. Your manager asks how the sprint is going."):"1:1 time. You're at the top of the ladder — your manager asks what you'll build next.";
    openDialog("1:1 With Your Manager",desc,[
      ["Share your wins, one honest blocker, and the growth area you're working on",12,4,"Specific wins, a real blocker, and a growth plan — that is exactly what promotion committees quote later."],
      ["Say 'all good' to everything and keep it short",4,-2,"Short 1:1s feel safe and starve your manager of the evidence they need to advocate for you."],
      ["Complain about the flaky test suite for the full meeting",5,-2,"The frustration is real, but a 1:1 spent only venting produces no help and no record of your impact."]
    ],ch=>{S.usedManager=true;applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=12,"Done");log("1:1 with manager done (+"+ch[1]+" XP)");});
    return;
  }
}
/* ================= PROPS & NPC TALK ================= */
function openProp(p){
  const used=S.propsUsed[p.id]===S.day;
  if(p.id==="coffee"){
    if(used){openDialog("Coffee Machine","The machine hisses sadly. One cup a day is the house rule — the second is just warm regret.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    openDialog("Coffee Machine","Fresh brew. The standup is in ten minutes and your brain is at 40% battery.",[["Drink it — focus mode on",0,0,""]],()=>{
      S.propsUsed.coffee=S.day;S.stats.coffeeDays++;S.rep=Math.min(100,S.rep+3);save();updateHUD();sGood();
      if(S.stats.coffeeDays>=3)award("coffee_powered");
      showDlgFeedback("<b>Coffee Powered.</b> +3 Reputation. You walk back to your desk slightly upgraded.",true,"Back to work");log("Coffee break: +3 Rep. Focus engaged.");});
    return;
  }
  if(p.id==="sofa"){
    if(used){openDialog("Break Sofa","You've already had your power-rest today. The sofa respects the hustle, quietly.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    openDialog("Break Sofa","Twenty minutes horizontal. You'll lose work time — but tired engineers ship tomorrow's incidents today.",[["Take the rest (+20 min, +4 Rep)",0,0,""]],()=>{
      S.propsUsed.sofa=S.day;S.mins+=20;S.rep=Math.min(100,S.rep+4);save();updateHUD();
      showDlgFeedback("<b>Rested.</b> The clock jumped 20 minutes, but you return clearer. Rest is a trade, not a theft.",true,"Back to work");log("Sofa power-rest: +4 Rep, 20 minutes gone.");});
    return;
  }
  if(p.id==="printer"){
    if(used){openDialog("Printer","It printed once today without jamming. Nobody wants to push that luck.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    const cats=Object.keys(SOP);const cat=cats[Math.floor(Math.random()*cats.length)];const tip=SOP[cat][Math.floor(Math.random()*SOP[cat].length)];
    openDialog("Printer — SOP Cheat Sheet","You print a one-page cheat sheet. Today's sheet is from "+cat+":",[["Take the sheet (+3 XP)",0,0,""]],()=>{
      S.propsUsed.printer=S.day;const before=levelIdx();S.xp+=3;save();updateHUD();if(levelIdx()>before)onPromotion(before);
      showDlgFeedback("<b>"+esc(cat)+":</b> "+esc(tip)+"<br>+3 XP — knowledge, laminated.",true,"Back to work");log("Printed an SOP cheat sheet ("+cat+"): +3 XP.");});
    return;
  }
  if(p.id==="plant"){
    if(used){openDialog("Office Plant","Freshly watered and thriving. It's the only team member with a perfect attendance record.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    openDialog("Office Plant","The office plant is looking dry. It has survived four reorgs and one migration to a new floor.",[["Water it (+1 Rep)",0,0,""]],()=>{
      S.propsUsed.plant=S.day;S.rep=Math.min(100,S.rep+1);save();updateHUD();
      showDlgFeedback("<b>Watered.</b> +1 Reputation (the plant can't talk, but the office notices who cares for shared things).",true,"Back to work");log("Watered the office plant: +1 Rep.");});
    return;
  }
}
function talkTo(i){
  const n=NPCS[i];
  let line;
  if(activeEvent){line="Heard about the alert? It's waiting at the "+stationById(activeEvent.ev.station).short+". Bonus XP if you beat the timer — go!";}
  else{line=NPC_TALK[i][n.talkIdx%NPC_TALK[i].length];n.talkIdx++;}
  const key="talk"+i;let bonus=0;
  if(S.propsUsed[key]!==S.day){S.propsUsed[key]=S.day;bonus=2;const before=levelIdx();S.xp+=2;save();if(levelIdx()>before)onPromotion(before);}
  showEmote(i,"\u270E",1500);
  setTimeout(()=>{showEmote(i,"...",2600);},700);
  toast(NPC_NAMES[i]+": \u201C"+line+"\u201D"+(bonus?" (+2 XP — first chat today)":""),false,5600);
  log(NPC_NAMES[i]+" ("+NPC_ROLES[i]+"): "+line);
  sClick();updateHUD();
}
/* ================= PROMOTION ================= */
function onPromotion(){
  const li=levelIdx();S.promos++;save();
  if(S.promos>=3)award("climber");
  log("PROMOTED to "+LEVELS[li].name+"! New office: "+OFFICES[li].name);
  toast("Promoted to "+LEVELS[li].name+"!");
  showEmote("player","\u2605",3200);
  if(li>=LEVELS.length-1&&!S.won){S.won=true;save();}
  modalOpen=true;$("promoModal").classList.remove("hidden");
  $("promoTitle").textContent="PROMOTION — "+LEVELS[li].name;
  $("promoBody").innerHTML="<p>Your things are boxed up. Welcome to your new office: <b>"+esc(OFFICES[li].name)+"</b> — new floor, new colors, bigger problems.</p>"+(li>=LEVELS.length-1?"<p><b>That's the top of the ladder — you WIN SDE ARENA!</b></p>":"");
  const cf=$("confetti");cf.innerHTML="";const cols=["#f2b63c","#5ec46e","#5eb1ef","#f06060","#e599f7","#f2efe4"];
  for(let i=0;i<30;i++){const s=document.createElement("i");s.style.left=(Math.random()*100)+"%";s.style.background=cols[i%cols.length];
    s.style.animationDelay=(Math.random()*0.7)+"s";s.style.animationDuration=(1.7+Math.random()*1.5)+"s";cf.appendChild(s);}
  updateHUD();
}
$("promoBtn").onclick=()=>{sClick();$("promoModal").classList.add("hidden");syncModal();player.x=170;player.y=300;walkPath=[];
  if(S.won&&levelIdx()>=LEVELS.length-1){$("winModal").classList.remove("hidden");modalOpen=true;$("winBody").innerHTML="<p>Days played: "+S.day+" · Tickets closed: "+S.closed+" · Final XP: "+S.xp+" · Reputation: "+S.rep+" · Concepts mastered: "+S.concepts.length+" · Badges: "+S.badges.length+"/"+ACHIEVEMENTS.length+"</p>";}};
$("keepPlayingBtn").onclick=()=>{sClick();$("winModal").classList.add("hidden");syncModal();};
$("winRestartBtn").onclick=()=>restartGame();
/* ================= DRAWER, PANELS, PROFILE (v4) =================
   Career info lives ONLY in the Profile view. The main screen shows pills. */
var pendingLapApp=null;
function anyOverlayOpen(){return["laptop","dialog","sopPanel","badgePanel","profilePanel","howPanel","dayModal","promoModal","winModal","academy"].some(id=>!$(id).classList.contains("hidden"));}
function syncModal(){modalOpen=anyOverlayOpen()||!$("drawerWrap").classList.contains("hidden");}
function drawEmoteGlyph(x,y,glyph){
  ctx.save();ctx.font="700 15px 'Segoe UI',sans-serif";const w=Math.max(30,ctx.measureText(glyph).width+16);
  const bx=Math.min(Math.max(x-w/2,cam.x+6),cam.x+VIEW_W-w-6);
  ctx.fillStyle="#fff";ctx.fillRect(bx,y-24,w,24);
  ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.lineTo(x,y+7);ctx.closePath();ctx.fill();
  ctx.fillStyle="#1d1b2e";ctx.textAlign="center";ctx.fillText(glyph,bx+w/2,y-7);ctx.restore();
}
function showEmote(who,glyph,ms){emotes=emotes.filter(e=>e.who!==who);emotes.push({who:who,glyph:glyph,until:performance.now()+(ms||2200)});}
function drawAvatar(c){if(!c)return;const x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);
  x.fillStyle="rgba(255,255,255,0.07)";x.fillRect(0,0,c.width,c.height);drawPerson(x,0,0,frameFor("down",false),PAL,false);}
function renderProfile(){
  const el=$("profLadder");if(!el||!S)return;
  const li=levelIdx(),next=LEVELS[li+1];
  $("profRole").textContent=LEVELS[li].name;
  $("profOffice").textContent=OFFICES[li].name+" · Day "+S.day+" · "+fmtTime(S.mins);
  if(next){const lo=LEVELS[li].xp,span=next.xp-lo;$("profXpFill").style.width=Math.min(100,Math.max(0,(S.xp-lo)/span*100))+"%";
    $("profXpText").textContent=S.xp+" XP total · "+(next.xp-S.xp)+" XP to "+next.name;}
  else{$("profXpFill").style.width="100%";$("profXpText").textContent=S.xp+" XP total · Top of the ladder";}
  el.innerHTML=LEVELS.map((L,i)=>'<div class="rung'+(i<li?" done":i===li?" now":"")+'"><span class="rung-dot"></span>'+L.name+' <small>'+(i<li?"Reached":i===li?"Current role":L.xp+" XP")+'</small></div>').join("");
  const stats=[["Tickets closed",S.closed],["Concepts mastered",S.concepts.length],["Badges earned",S.badges.length+" / "+ACHIEVEMENTS.length],
    ["Days played",S.day],["Events resolved",S.stats.eventsResolved],["Lessons done",academyDoneCount()+" / "+LESSONS.length],
    ["Quizzes aced",S.stats.quizCorrect],["Promotions",S.promos],["Reputation now",S.rep]];
  $("profStats").innerHTML=stats.map(s=>'<div class="stat"><b>'+s[1]+'</b><small>'+s[0]+'</small></div>').join("");
  const rh=S.repHistory||[];
  $("profRepHist").innerHTML=rh.length?('<div class="rep-hist">'+rh.slice(-14).map(v=>'<span class="rep-col" title="Day-end reputation '+v+'" style="height:'+Math.max(8,Math.round(v*0.5))+'px"></span>').join("")+'</div><small class="muted">Reputation at each day end (last '+Math.min(14,rh.length)+' days)</small>')
    :'<small class="muted">No completed days yet — day-end reputation will chart here.</small>';
  const pa=$("profAcademy");
  if(pa){pa.innerHTML='<div class="prof-academy-row"><span><b>All lessons</b></span><span class="prof-academy-bar"><i style="width:'+Math.round(academyDoneCount()/LESSONS.length*100)+'%"></i></span><b>'+academyDoneCount()+" / "+LESSONS.length+'</b></div>'+
    MODULES.map(m=>{const p=academyModuleProgress(m.id);
      return '<div class="prof-academy-row"><span>'+esc(m.t)+'</span><span class="prof-academy-bar"><i style="width:'+(p.total?Math.round(p.done/p.total*100):0)+'%"></i></span><b>'+p.done+" / "+p.total+"</b></div>";}).join("");}
  $("dRole").textContent=LEVELS[li].name+" · "+S.xp+" XP · "+OFFICES[li].name;
  drawAvatar($("profAvatar"));drawAvatar($("dAvatar"));
}
function openDrawer(){if(!started)return;ac();sClick();renderProfile();$("drawerWrap").classList.remove("hidden");requestAnimationFrame(()=>$("drawerWrap").classList.add("open"));modalOpen=true;}
function closeDrawer(){$("drawerWrap").classList.add("hidden");$("drawerWrap").classList.remove("open");syncModal();}
function renderSOP(){$("sopBody").innerHTML=Object.keys(SOP).map(cat=>'<div class="sop-cat"><b>'+esc(cat)+"</b><ul>"+SOP[cat].map(t=>"<li>"+esc(t)+"</li>").join("")+"</ul></div>").join("");}
function openPanel(id){closeDrawer();modalOpen=true;$(id).classList.remove("hidden");
  if(id==="sopPanel")renderSOP();if(id==="badgePanel")renderBadges();if(id==="profilePanel")renderProfile();}
function closeSheets(){["sopPanel","badgePanel","profilePanel","howPanel"].forEach(id=>$(id).classList.add("hidden"));syncModal();}
$("burger").onclick=openDrawer;
$("drawerClose").onclick=()=>{sClick();closeDrawer();};
$("drawerBackdrop").onclick=()=>closeDrawer();
$("pillLevel").onclick=()=>{if(started){ac();sClick();openPanel("profilePanel");}};
document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>{sClick();const n=b.dataset.nav;
  if(n==="profile")openPanel("profilePanel");else if(n==="sop")openPanel("sopPanel");
  else if(n==="badges")openPanel("badgePanel");else if(n==="how")openPanel("howPanel");
  else if(n==="learn"){openAcademy();}});
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>{sClick();const t=b.dataset.close;
  if(t==="laptop")closeLaptop();else{$(t).classList.add("hidden");syncModal();}});
$("setPauseBtn").onclick=()=>{ac();paused=!paused;updateHUD();toast(paused?"Paused":"Resumed");};
$("setSoundBtn").onclick=()=>{S.muted=!S.muted;save();updateHUD();if(!S.muted){ac();sClick();}toast(S.muted?"Sound off":"Sound on");};
function toggleFS(){try{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen();}catch(e){}}
$("fsBtn").onclick=()=>{ac();sClick();toggleFS();};
$("setFsBtn").onclick=()=>{sClick();toggleFS();};
$("setTutBtn").onclick=()=>{S.tutorialDone=false;S.tutorialStep=0;save();closeDrawer();renderTutorial();toast("Tutorial restarted — follow the pill hints at the bottom.");};
$("setResetBtn").onclick=()=>{closeDrawer();restartGame();};
function fitCanvas(){const s=Math.min(window.innerWidth/960,window.innerHeight/600);
  cv.style.width=Math.floor(960*s)+"px";cv.style.height=Math.floor(600*s)+"px";}
window.addEventListener("resize",fitCanvas);

function restartGame(){if(!confirm("Restart SDE ARENA from Day 1 as an SDET? Your saved progress will be cleared."))return;
  localStorage.removeItem(SAVE_KEY);S=freshState();buildQueue();activeEvent=null;player.x=170;player.y=300;player.vx=player.vy=0;walkPath=[];
  S.tutorialStep=0;save();updateHUD();renderTutorial();log("New game started. Welcome to the "+OFFICES[0].name+".");toast("Fresh start — good luck!");}

/* ================= LAPTOP ================= */
let lapApp=null,currentTicket=null,currentCode=-1;
function openLaptop(){
  modalOpen=true;$("laptop").classList.remove("hidden");requestAnimationFrame(()=>$("laptop").classList.add("open"));
  let start=(activeEvent&&activeEvent.ev.station==="laptop")?(activeEvent.ev.type==="chat"?"chat":"code"):"tickets";
  if(pendingLapApp){start=pendingLapApp;pendingLapApp=null;}
  showApp(start);
}
function closeLaptop(){$("laptop").classList.add("hidden");$("laptop").classList.remove("open");modalOpen=false;lapApp=null;}
function showApp(app){
  lapApp=app;
  document.querySelectorAll(".app-icon").forEach(b=>b.classList.toggle("on",b.dataset.app===app));
  $("chatBadge").classList.toggle("hidden",!(activeEvent&&activeEvent.ev.type==="chat"));
  if(app==="tickets")viewTickets();else if(app==="code")viewCode();else if(app==="term")viewTerm();
  else if(app==="chat")viewChat();else if(app==="mail")viewMail();else if(app==="learn")viewLearn("home");
}
document.querySelectorAll(".app-icon").forEach(b=>b.onclick=()=>{sClick();showApp(b.dataset.app);});
function viewTickets(){
  const v=$("lapView");
  if(activeEvent&&activeEvent.ev.station==="laptop"&&activeEvent.ev.type==="build"){
    v.innerHTML="<h4>EVENT: Build Broken</h4><p>"+esc(activeEvent.ev.d)+"</p>"+activeEvent.ev.c.map((c,i)=>'<button class="ticket-row" data-evc="'+i+'">'+esc(c[0])+"</button>").join("");
    v.querySelectorAll("[data-evc]").forEach(b=>b.onclick=()=>resolveEventPick(+b.dataset.evc,"tickets"));return;
  }
  if(currentTicket){
    const t=currentTicket,learn=conceptOf(t.t);
    v.innerHTML="<h4>"+esc(t.t)+"</h4><p><small>"+esc(t.cat)+" · Level: "+LEVELS[t.lv].name+" · SOP tip: "+esc((SOP[t.cat]||[""])[0])+"</small></p><p>"+esc(t.d)+"</p>"+
      t.c.map((c,i)=>'<button class="ticket-row" data-ch="'+i+'">'+esc(c[0])+"</button>").join("")+
      '<button class="ticket-row" id="tkBack">← Back to queue</button><div id="tkFb"></div>';
    v.querySelector("#tkBack").onclick=()=>{currentTicket=null;viewTickets();};
    v.querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>{
      const ch=t.c[+b.dataset.ch];S.queue=S.queue.filter(q=>q!==t);currentTicket=null;
      const promoted=applyResult(ch,true);masterConcept(t.t);save();
      $("tkFb").innerHTML='<div class="feedback-box'+(ch[1]<15?" bad":"")+'">'+feedbackHTML(ch,learn)+'<br><button class="btn small" id="tkNext" type="button">Back to queue</button></div>';
      $("tkNext").onclick=()=>viewTickets();
      log("Closed ticket '"+t.t+"' (+"+ch[1]+" XP)"+(learn?" · Learned: "+learn.term:""));tutAdvance(3);if(!promoted)updateHUD();
    });
    return;
  }
  if(!S.queue.length){v.innerHTML="<h4>Ticket Queue</h4><p>Queue clear. Walk around, help a teammate, take an animated lesson in the Academy, or wait for the day to end — a fresh queue arrives tomorrow.</p>";return;}
  v.innerHTML="<h4>Ticket Queue — "+LEVELS[levelIdx()].name+"</h4>"+S.queue.map((t,i)=>'<button class="ticket-row" data-tk="'+i+'"><b>'+esc(t.t)+'</b><br><small>'+esc(t.cat)+" · "+esc(t.d.slice(0,72))+"…</small></button>").join("");
  v.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{sClick();currentTicket=S.queue[+b.dataset.tk];viewTickets();});
}
function viewCode(){
  const v=$("lapView");
  if(currentCode<0||currentCode>=CODE_TASKS.length||S.codeDone.includes(currentCode)){
    const avail=CODE_TASKS.map((t,i)=>i).filter(i=>!S.codeDone.includes(i));
    if(!avail.length){v.innerHTML="<h4>Code Editor</h4><p>All practice snippets solved today. They reset tomorrow — real codebases are generous like that.</p>";return;}
    currentCode=avail[0];
  }
  const t=CODE_TASKS[currentCode];
  v.innerHTML="<h4>Code Review Practice</h4><pre class='code'>"+esc(t.code)+"</pre><p>"+esc(t.q)+"</p>"+
    t.c.map((c,i)=>'<button class="ticket-row" data-cc="'+i+'">'+esc(c[0])+"</button>").join("")+'<div id="cdFb"></div>';
  v.querySelectorAll("[data-cc]").forEach(b=>b.onclick=()=>{
    const ch=t.c[+b.dataset.cc];S.codeDone.push(currentCode);const done=currentCode;currentCode=-1;
    const pr=applyResult(ch,false);
    $("cdFb").innerHTML='<div class="feedback-box'+(ch[1]<15?" bad":"")+'">'+feedbackHTML(ch)+'<br><button class="btn small" id="cdNext" type="button">Next snippet</button></div>';
    $("cdNext").onclick=()=>viewCode();log("Code practice #"+(done+1)+" done (+"+ch[1]+" XP)");if(!pr)updateHUD();
  });
}
function viewTerm(){
  const v=$("lapView");
  v.innerHTML="<h4>Terminal</h4><div class='term-out' id='termOut'>WorkOS shell — click a command to run it.\n</div><div class='term-cmds'>"+
    TERM_CMDS.map((c,i)=>'<button class="btn small ghost" data-tm="'+i+'" type="button">$ '+esc(c.cmd)+"</button>").join("")+"</div>";
  v.querySelectorAll("[data-tm]").forEach(b=>b.onclick=()=>{
    sClick();const c=TERM_CMDS[+b.dataset.tm];const out=$("termOut");
    out.textContent+="\n$ "+c.cmd+"\n"+c.out.join("\n")+"\n";out.scrollTop=out.scrollHeight;
    if(!S.termDone.includes(c.cmd)){S.termDone.push(c.cmd);S.xp+=2;S.mins+=5;save();updateHUD();toast("+2 XP — terminal explored");}
  });
}
function viewChat(){
  const v=$("lapView");
  let evHtml="";
  if(activeEvent&&activeEvent.ev.type==="chat"){
    evHtml="<h4>URGENT — needs a reply ("+Math.max(0,Math.ceil(activeEvent.deadline-S.mins))+" min left)</h4><p>"+esc(activeEvent.ev.d)+"</p>"+
      activeEvent.ev.c.map((c,i)=>'<button class="ticket-row" data-evc="'+i+'">'+esc(c[0])+"</button>").join("");
  }
  v.innerHTML="<h4>Chat</h4>"+evHtml+CHAT_SEED.map(m=>'<div class="chat-msg"><b>'+esc(m.from)+":</b> "+esc(m.text)+"</div>").join("");
  v.querySelectorAll("[data-evc]").forEach(b=>b.onclick=()=>resolveEventPick(+b.dataset.evc,"chat"));
}
function viewMail(){
  $("lapView").innerHTML="<h4>Email</h4>"+MAIL_SEED.map(m=>'<div class="mail-row"><b>'+esc(m.subj)+'</b><br><small>from '+esc(m.from)+"</small><br>"+esc(m.body)+"</div>").join("");
}
/* ---- Learn: full-screen SDE Academy (v6 animated diagrams) ---- */
let glossQuery="",glossOpen=null,interviewOpen=false;
function viewLearn(){openAcademy();}
function renderGloss(){
  const el=$("glossList");if(!el)return;const q=glossQuery.trim().toLowerCase();
  const items=GLOSSARY.filter(g=>!q||g[0].toLowerCase().includes(q)||g[1].toLowerCase().includes(q));
  el.innerHTML=items.length?items.map(g=>'<div class="gloss-row"><button class="gloss-term" data-gt="'+esc(g[0])+'">'+esc(g[0])+(glossOpen===g[0]?" ▾":" ▸")+"</button>"+(glossOpen===g[0]?'<div class="gloss-def">'+esc(g[1])+"</div>":"")+"</div>").join(""):"<p><small>No terms match that search.</small></p>";
  el.querySelectorAll("[data-gt]").forEach(b=>b.onclick=()=>{sClick();glossOpen=glossOpen===b.dataset.gt?null:b.dataset.gt;renderGloss();});
}
/* ================= SDE ACADEMY v6 ENGINE =================
   Full-screen animated-diagram lessons: SVG stage, packets travel edges,
   narration captions (optional speechSynthesis, default OFF), pill controls.
   Completion is a toast pill — never a modal (v4 popup rule). */
let acadFilterModule="all",acadFilterLv="all",acadQuery="";
let acad={lesson:null,step:0,playing:false,timer:null,raf:null,phase:"steps"};
function academyDoneCount(){return (S.academyDone||[]).filter(id=>lessonById(id)).length;}
function academyModuleProgress(mid){const ls=LESSONS.filter(l=>l.module===mid);
  return{done:ls.filter(l=>S.academyDone.includes(l.id)).length,total:ls.length};}
function academyRecommended(){
  const li=levelIdx(),open=LESSONS.filter(l=>!S.academyDone.includes(l.id));
  return open.find(l=>l.lv===li)||open.find(l=>l.lv<li)||open[0]||null;
}
function academyContinue(){
  const last=S.academyLast?lessonById(S.academyLast):null;
  if(last&&!S.academyDone.includes(last.id))return last;
  return academyRecommended();
}
function openAcademy(lessonId){
  closeDrawer();closeDialog();
  if(!$("laptop").classList.contains("hidden"))closeLaptop();
  modalOpen=true;$("academy").classList.remove("hidden");
  requestAnimationFrame(()=>$("academy").classList.add("open"));
  if(lessonId&&lessonById(lessonId))startLesson(lessonId);else showAcademyHome();
}
function closeAcademy(){
  stopAcademyPlayback();stopNarration();
  $("academy").classList.add("hidden");$("academy").classList.remove("open");
  acad.lesson=null;syncModal();
}
function showAcademyHome(){
  stopAcademyPlayback();stopNarration();acad.lesson=null;
  $("academyPlayer").classList.add("hidden");$("academyHome").classList.remove("hidden");
  renderAcademyHome();
}
function renderAcademyHome(){
  const done=academyDoneCount(),cont=academyContinue(),rec=academyRecommended();
  $("acadProgressPill").textContent=done+" / "+LESSONS.length+" lessons · "+MODULES.length+" modules";
  let h='<div class="acad-hero"><h3>SDE Academy</h3><p>Animated diagram lessons: watch requests, tokens, and alerts move between components while each step is explained. Finish a lesson and its quiz for +10 XP (once each).</p>';
  h+='<div class="acad-hero-pills">';
  if(cont)h+='<button class="acad-pill primary" data-acad-open="'+cont.id+'" type="button">▶ Continue: '+esc(cont.t)+'</button>';
  if(rec&&(!cont||rec.id!==cont.id))h+='<button class="acad-pill" data-acad-open="'+rec.id+'" type="button">Recommended for '+LEVELS[levelIdx()].name+': '+esc(rec.t)+'</button>';
  h+='<button class="acad-pill" data-acad-jump="glossary" type="button">Glossary · '+GLOSSARY.length+' terms</button>';
  h+='<button class="acad-pill" data-acad-jump="interview" type="button">Interview Corner</button></div>';
  h+='<input id="acadSearch" class="gloss-input acad-search" type="text" placeholder="Search lessons, modules, concepts…" value="'+esc(acadQuery)+'">';
  h+='<div class="acad-filters"><span class="acad-filter-label">Module</span>';
  h+='<button class="acad-pill small'+(acadFilterModule==="all"?" on":"")+'" data-acad-mod="all" type="button">All</button>';
  MODULES.forEach(m=>{h+='<button class="acad-pill small'+(acadFilterModule===m.id?" on":"")+'" data-acad-mod="'+m.id+'" type="button">'+m.g+" "+esc(m.t)+'</button>';});
  h+='</div><div class="acad-filters"><span class="acad-filter-label">Role</span>';
  h+='<button class="acad-pill small'+(acadFilterLv==="all"?" on":"")+'" data-acad-lv="all" type="button">All roles</button>';
  LEVELS.forEach((L,i)=>{h+='<button class="acad-pill small'+(acadFilterLv===String(i)?" on":"")+'" data-acad-lv="'+i+'" type="button">'+L.name+'</button>';});
  h+="</div></div>";
  const q=acadQuery.trim().toLowerCase();
  let shown=0;
  MODULES.forEach(m=>{
    if(acadFilterModule!=="all"&&acadFilterModule!==m.id)return;
    const ls=LESSONS.filter(l=>l.module===m.id)
      .filter(l=>acadFilterLv==="all"||l.lv===+acadFilterLv)
      .filter(l=>!q||(l.t+" "+l.blurb+" "+l.concept+" "+m.t).toLowerCase().includes(q));
    if(!ls.length)return;shown+=ls.length;
    const p=academyModuleProgress(m.id);
    h+='<section class="acad-module"><div class="acad-module-head"><span class="acad-mod-glyph">'+m.g+'</span><div><h4>'+esc(m.t)+'</h4><small>'+esc(m.d)+'</small></div>'+
      '<span class="acad-pill small progress">'+p.done+" / "+p.total+' done</span></div>'+
      '<div class="acad-mod-bar"><span style="width:'+(p.total?Math.round(p.done/p.total*100):0)+'%"></span></div><div class="acad-lessons">';
    ls.forEach(l=>{
      const isDone=S.academyDone.includes(l.id),quiz=S.academyQuiz.includes(l.id);
      h+='<button class="acad-lesson'+(isDone?" done":"")+'" data-acad-open="'+l.id+'" type="button">'+
        '<span class="acad-lesson-state">'+(isDone?"✓":"▶")+'</span><span class="acad-lesson-main"><b>'+esc(l.t)+'</b><small>'+esc(l.blurb)+'</small></span>'+
        '<span class="acad-lesson-meta"><span class="acad-pill small">'+LEVELS[l.lv].name+'</span><span class="acad-pill small">'+l.minutes+' min</span>'+
        (quiz?'<span class="acad-pill small gold">quiz ✓</span>':"")+'</span></button>';
    });
    h+="</div></section>";
  });
  if(!shown)h+='<p class="muted acad-empty">No lessons match that search and filter combination.</p>';
  const iv=INTERVIEW[(S.day-1)%INTERVIEW.length];
  h+='<section class="acad-module" id="acadInterview"><div class="acad-module-head"><span class="acad-mod-glyph">?</span><div><h4>Interview Corner</h4><small>Today\'s question · '+LEVELS[iv.lv].name+'</small></div></div>'+
    '<div class="mail-row"><b>'+esc(iv.q)+'</b>'+
    (interviewOpen?"<ul>"+iv.o.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>":'<br><button class="btn small" id="acadIvBtn" type="button">Reveal model-answer outline</button>')+"</div></section>";
  h+='<section class="acad-module" id="acadGlossary"><div class="acad-module-head"><span class="acad-mod-glyph">▤</span><div><h4>Glossary</h4><small>'+GLOSSARY.length+' engineering terms in plain language.</small></div></div>'+
    '<input id="glossSearch" class="gloss-input" type="text" placeholder="Search terms…" value="'+esc(glossQuery)+'"><div id="glossList"></div></section>';
  const home=$("academyHome");home.innerHTML=h;
  home.querySelectorAll("[data-acad-open]").forEach(b=>b.onclick=()=>{sClick();startLesson(b.dataset.acadOpen);});
  home.querySelectorAll("[data-acad-mod]").forEach(b=>b.onclick=()=>{sClick();acadFilterModule=b.dataset.acadMod;renderAcademyHome();});
  home.querySelectorAll("[data-acad-lv]").forEach(b=>b.onclick=()=>{sClick();acadFilterLv=b.dataset.acadLv;renderAcademyHome();});
  home.querySelectorAll("[data-acad-jump]").forEach(b=>b.onclick=()=>{sClick();
    const t=$(b.dataset.acadJump==="glossary"?"acadGlossary":"acadInterview");
    if(t)t.scrollIntoView({behavior:"smooth",block:"start"});});
  const search=$("acadSearch");
  search.addEventListener("input",()=>{acadQuery=search.value;
    const pos=search.selectionStart;renderAcademyHome();
    const again=$("acadSearch");again.focus();try{again.setSelectionRange(pos,pos);}catch(e){}});
  const ivb=$("acadIvBtn");if(ivb)ivb.onclick=()=>{sClick();interviewOpen=true;renderAcademyHome();};
  const gs=$("glossSearch");gs.addEventListener("input",()=>{glossQuery=gs.value;renderGloss();});
  renderGloss();
}
/* ---- Diagram layout per template (viewBox 1000x560) ---- */
function diagramPositions(lesson){
  const n=lesson.nodes.length,pos={};
  if(lesson.template==="pipeline"||lesson.template==="sequence"){
    lesson.nodes.forEach((nd,i)=>{pos[nd.id]={x:n===1?500:110+i*(780/(n-1)),y:lesson.template==="sequence"?150:280};});
  }else if(lesson.template==="loop"){
    lesson.nodes.forEach((nd,i)=>{const a=-Math.PI/2+i*(Math.PI*2/n);
      pos[nd.id]={x:500+Math.cos(a)*330,y:280+Math.sin(a)*175};});
  }else if(lesson.template==="hub"){
    pos[lesson.nodes[0].id]={x:500,y:280};
    const rest=lesson.nodes.slice(1);
    rest.forEach((nd,i)=>{const a=-Math.PI/2+i*(Math.PI*2/Math.max(1,rest.length));
      pos[nd.id]={x:500+Math.cos(a)*355,y:280+Math.sin(a)*185};});
  }else{ /* stack */
    lesson.nodes.forEach((nd,i)=>{pos[nd.id]={x:500,y:90+i*(380/Math.max(1,n-1||1))};});
  }
  return pos;
}
function diagramEdges(lesson){
  const seen={},edges=[];
  function add(a,b){if(!a||!b||a===b)return;const k=a+">"+b;if(seen[k])return;seen[k]=1;edges.push([a,b]);}
  const ids=lesson.nodes.map(n=>n.id);
  if(lesson.template==="pipeline"||lesson.template==="stack"||lesson.template==="sequence")
    for(let i=0;i<ids.length-1;i++)add(ids[i],ids[i+1]);
  if(lesson.template==="loop")for(let i=0;i<ids.length;i++)add(ids[i],ids[(i+1)%ids.length]);
  if(lesson.template==="hub")for(let i=1;i<ids.length;i++)add(ids[0],ids[i]);
  lesson.steps.forEach(s=>{if(s.e)add(s.e[0],s.e[1]);});
  return edges;
}
function wrapLabel(label){
  const words=label.split(" "),lines=[""];
  words.forEach(w=>{const cur=lines[lines.length-1];
    if((cur+" "+w).trim().length>16&&lines.length<2)lines.push(w);
    else lines[lines.length-1]=(cur+" "+w).trim();});
  return lines;
}
function renderDiagram(lesson){
  const pos=diagramPositions(lesson),edges=diagramEdges(lesson);
  const wide=lesson.template==="stack";
  let h='<svg id="acadSvg" viewBox="0 0 1000 560" role="img" aria-label="Animated diagram for '+esc(lesson.t)+'">';
  h+='<defs><marker id="acadArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="acad-arrowhead"/></marker></defs>';
  if(lesson.template==="sequence")lesson.nodes.forEach(nd=>{const p=pos[nd.id];
    h+='<line class="acad-lifeline" x1="'+p.x+'" y1="'+(p.y+52)+'" x2="'+p.x+'" y2="500"/>';});
  edges.forEach(e=>{const a=pos[e[0]],b=pos[e[1]];
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2-26;
    h+='<path class="acad-edge" data-edge="'+e[0]+">"+e[1]+'" d="M'+a.x+","+a.y+" Q"+mx+","+my+" "+b.x+","+b.y+'" marker-end="url(#acadArrow)"/>';});
  lesson.nodes.forEach(nd=>{const p=pos[nd.id],w=wide?430:196,hh=92;
    const lines=wrapLabel(nd.label);
    h+='<g class="acad-node" data-node="'+nd.id+'" tabindex="0" role="button" aria-label="'+esc(nd.label)+": "+esc(nd.role)+'">'+
      '<rect x="'+(p.x-w/2)+'" y="'+(p.y-hh/2)+'" width="'+w+'" height="'+hh+'" rx="16"/>'+
      '<text class="acad-node-glyph" x="'+p.x+'" y="'+(p.y-14)+'">'+esc(nd.glyph)+'</text>'+
      lines.map((ln,i)=>'<text class="acad-node-label" x="'+p.x+'" y="'+(p.y+12+i*19)+'">'+esc(ln)+'</text>').join("")+"</g>";});
  h+='<circle id="acadPacket" r="11" cx="-40" cy="-40"/><circle id="acadPacketGlow" r="20" cx="-40" cy="-40"/></svg>';
  $("acadStage").innerHTML=h;
  $("acadStage").querySelectorAll("[data-node]").forEach(g=>{
    const show=()=>{const nd=lesson.nodes.find(n=>n.id===g.dataset.node);
      $("acadNodeTip").textContent=nd.label+" — "+nd.role;
      $("acadNodeTip").classList.remove("hidden");};
    g.addEventListener("click",show);
    g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show();}});
  });
}
function quadPoint(a,c,b,t){const u=1-t;return{x:u*u*a.x+2*u*t*c.x+t*t*b.x,y:u*u*a.y+2*u*t*c.y+t*t*b.y};}
function animatePacket(lesson,step){
  if(acad.raf)cancelAnimationFrame(acad.raf);
  const packet=$("acadPacket"),glow=$("acadPacketGlow");
  if(!packet)return;
  const pos=diagramPositions(lesson);
  let from=null,to=null;
  if(step.e&&pos[step.e[0]]&&pos[step.e[1]]){from=pos[step.e[0]];to=pos[step.e[1]];}
  else if(step.a.length&&pos[step.a[0]]){from=to=pos[step.a[0]];}
  if(!from){packet.setAttribute("cx",-40);glow.setAttribute("cx",-40);return;}
  const ctrl={x:(from.x+to.x)/2,y:(from.y+to.y)/2-26};
  const dur=1500/(S.academySpeed||1);let start=null;
  function frame(now){
    if(!acad.lesson||$("academy").classList.contains("hidden"))return;
    if(start===null)start=now;
    const cycle=((now-start)%(dur+650))/dur;
    const t=Math.min(1,cycle);
    const eased=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    const p=(from===to)?{x:from.x,y:from.y-58+Math.sin(now/280)*7}:quadPoint(from,ctrl,to,eased);
    const fade=cycle>1?Math.max(0,1-(cycle-1)*dur/300):1;
    [packet,glow].forEach(c=>{c.setAttribute("cx",p.x);c.setAttribute("cy",p.y);c.setAttribute("opacity",fade);});
    acad.raf=requestAnimationFrame(frame);
  }
  acad.raf=requestAnimationFrame(frame);
}
/* ---- Narration (speechSynthesis, default OFF) ---- */
function stopNarration(){try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}}
function narrate(text){
  stopNarration();
  if(!S.academyNarrate||!window.speechSynthesis)return;
  try{const u=new SpeechSynthesisUtterance(text);u.rate=S.academySpeed||1;u.pitch=1;
    window.speechSynthesis.speak(u);}catch(e){}
}
/* ---- Player ---- */
function startLesson(id){
  const lesson=lessonById(id);if(!lesson)return;
  stopAcademyPlayback();stopNarration();
  acad={lesson:lesson,step:0,playing:false,timer:null,raf:acad.raf,phase:"steps"};
  S.academyLast=id;save();
  $("academyHome").classList.add("hidden");$("academyPlayer").classList.remove("hidden");
  const m=moduleById(lesson.module);
  $("acadTitlePill").textContent=(m?m.g+" "+m.t+" · ":"")+lesson.t;
  $("acadMetaPill").textContent=LEVELS[lesson.lv].name+" · "+lesson.minutes+" min · "+lesson.template+" diagram";
  $("acadNodeTip").classList.add("hidden");
  $("acadNotes").innerHTML="<summary>Read the lesson notes</summary><p>"+esc(lesson.b)+"</p>";
  $("acadQuiz").classList.add("hidden");$("acadQuiz").innerHTML="";
  renderDiagram(lesson);renderAcademyStep();
}
function renderAcademyStep(){
  const lesson=acad.lesson;if(!lesson)return;
  const step=lesson.steps[acad.step];
  $("acadCaption").textContent=step.n;
  $("acadStepPill").textContent="Step "+(acad.step+1)+" / "+lesson.steps.length;
  $("acadProgressFill").style.width=Math.round((acad.step+1)/lesson.steps.length*100)+"%";
  $("acadDots").innerHTML=lesson.steps.map((s,i)=>'<button class="acad-dot'+(i===acad.step?" on":i<acad.step?" done":"")+'" data-acad-step="'+i+'" type="button" aria-label="Go to step '+(i+1)+'"></button>').join("");
  $("acadDots").querySelectorAll("[data-acad-step]").forEach(b=>b.onclick=()=>{sClick();goAcademyStep(+b.dataset.acadStep);});
  document.querySelectorAll("#acadSvg .acad-node").forEach(g=>{
    g.classList.toggle("active",step.a.includes(g.dataset.node));});
  document.querySelectorAll("#acadSvg .acad-edge").forEach(p=>{
    p.classList.toggle("active",!!step.e&&p.dataset.edge===step.e[0]+">"+step.e[1]);});
  $("acadPrevBtn").disabled=acad.step===0;
  $("acadNextBtn").textContent=acad.step>=lesson.steps.length-1?"Quiz →":"Next →";
  updateAcademyControls();
  animatePacket(lesson,step);
  narrate(step.n);
  scheduleAcademyAdvance();
}
function updateAcademyControls(){
  $("acadPlayBtn").textContent=acad.playing?"❚❚ Pause":"▶ Play";
  $("acadSpeedBtn").textContent=(S.academySpeed||1)+"× speed";
  const nb=$("acadNarrateBtn");
  nb.textContent="Narration: "+(S.academyNarrate?"On":"Off");
  nb.classList.toggle("on",!!S.academyNarrate);
}
function scheduleAcademyAdvance(){
  if(acad.timer)clearTimeout(acad.timer);acad.timer=null;
  if(!acad.playing||acad.phase!=="steps")return;
  const step=acad.lesson.steps[acad.step];
  const ms=Math.min(7500,Math.max(3400,step.n.length*52))/(S.academySpeed||1);
  acad.timer=setTimeout(()=>{
    if(acad.step<acad.lesson.steps.length-1){acad.step++;renderAcademyStep();}
    else{acad.playing=false;showAcademyQuiz();}
  },ms);
}
function stopAcademyPlayback(){
  acad.playing=false;
  if(acad.timer)clearTimeout(acad.timer);acad.timer=null;
  if(acad.raf)cancelAnimationFrame(acad.raf);acad.raf=null;
}
function goAcademyStep(i){
  if(!acad.lesson)return;
  acad.phase="steps";$("acadQuiz").classList.add("hidden");
  acad.step=Math.max(0,Math.min(acad.lesson.steps.length-1,i));
  renderAcademyStep();
}
function academyNext(){
  if(!acad.lesson)return;
  if(acad.phase==="quiz")return;
  if(acad.step<acad.lesson.steps.length-1){acad.step++;renderAcademyStep();}
  else showAcademyQuiz();
}
function showAcademyQuiz(){
  const lesson=acad.lesson;if(!lesson)return;
  acad.phase="quiz";stopAcademyPlayback();stopNarration();
  $("acadCaption").textContent="Check your understanding — one question, +5 XP the first time you nail it.";
  $("acadStepPill").textContent="Quiz";
  $("acadProgressFill").style.width="100%";
  const passed=S.academyQuiz.includes(lesson.id),done=S.academyDone.includes(lesson.id);
  let h='<div class="acad-quiz-card"><h4>'+esc(lesson.q)+"</h4>";
  if(passed&&done)h+="<p><small>Quiz passed and lesson complete — XP already earned. Rewatch any step, or take the next lesson.</small></p>"+academyCompletionHTML(lesson,0);
  else if(passed)h+="<p><small>Quiz already passed.</small></p>"+academyCompletionHTML(lesson,0);
  else h+=lesson.o.map((o,i)=>'<button class="ticket-row" data-acad-quiz="'+i+'" type="button">'+esc(o)+"</button>").join("")+'<div id="acadQuizFb"></div>';
  h+="</div>";
  const box=$("acadQuiz");box.innerHTML=h;box.classList.remove("hidden");
  box.querySelectorAll("[data-acad-quiz]").forEach(b=>b.onclick=()=>answerAcademyQuiz(+b.dataset.acadQuiz));
  wireAcademyCompletion(box);
  updateAcademyControls();
}
function academyCompletionHTML(lesson,xpEarned){
  const next=LESSONS.find(l=>l.module===lesson.module&&!S.academyDone.includes(l.id)&&l.id!==lesson.id)||academyRecommended();
  return '<div class="acad-complete"><span class="acad-pill gold">✓ Concept mastered: '+esc(lesson.concept)+"</span>"+
    (xpEarned?'<span class="acad-pill primary">+'+xpEarned+" XP</span>":"")+
    '<span class="acad-pill">'+academyDoneCount()+" / "+LESSONS.length+" lessons</span>"+
    (next?'<button class="acad-pill primary" data-acad-next-lesson="'+next.id+'" type="button">Next lesson: '+esc(next.t)+" →</button>":"")+
    '<button class="acad-pill" data-acad-home type="button">Academy home</button></div>';
}
function wireAcademyCompletion(scope){
  scope.querySelectorAll("[data-acad-next-lesson]").forEach(b=>b.onclick=()=>{sClick();startLesson(b.dataset.acadNextLesson);});
  scope.querySelectorAll("[data-acad-home]").forEach(b=>b.onclick=()=>{sClick();showAcademyHome();});
}
function completeAcademyLesson(lesson){
  let xp=0;
  if(!S.academyDone.includes(lesson.id)){
    S.academyDone.push(lesson.id);xp+=5;
    if(!S.lessonsToday.includes(lesson.t))S.lessonsToday.push(lesson.t);
    learnTerm(lesson.concept);
    const done=academyDoneCount();
    if(done>=5)award("bookworm");
    if(done>=10)award("diagram_reader");
    if(done>=25)award("systems_thinker");
    log("Academy lesson complete: "+lesson.t+" (concept: "+lesson.concept+")");
  }
  return xp;
}
function answerAcademyQuiz(pick){
  const lesson=acad.lesson;if(!lesson)return;
  const fb=$("acadQuizFb");
  if(pick!==lesson.a){sBad();
    if(fb)fb.innerHTML="<div class='feedback-box bad'><b>Not quite.</b> "+esc(lesson.x)+" Try again — no penalty.</div>";
    return;}
  sGood();
  let xp=0;
  if(!S.academyQuiz.includes(lesson.id)){
    S.academyQuiz.push(lesson.id);S.stats.quizCorrect++;xp+=5;
    if(S.stats.quizCorrect>=5)award("quiz_ace");
  }
  xp+=completeAcademyLesson(lesson);
  const before=levelIdx();
  if(xp){S.xp+=xp;S.todayXp+=xp;}
  save();updateHUD();
  toast("Lesson complete: "+lesson.t+(xp?" · +"+xp+" XP":""));
  const box=$("acadQuiz");
  box.innerHTML='<div class="acad-quiz-card"><div class="feedback-box"><b>Correct!</b> '+esc(lesson.x)+"</div>"+
    academyCompletionHTML(lesson,xp)+"</div>";
  wireAcademyCompletion(box);
  if(levelIdx()>before)onPromotion(before);
}
/* Player controls (bound once; elements live in index.html) */
$("acadCloseBtn").onclick=()=>{sClick();closeAcademy();};
$("acadHomeBtn").onclick=()=>{sClick();showAcademyHome();};
$("acadPlayBtn").onclick=()=>{sClick();
  if(acad.phase==="quiz"){goAcademyStep(0);acad.playing=true;renderAcademyStep();return;}
  acad.playing=!acad.playing;updateAcademyControls();scheduleAcademyAdvance();};
$("acadPrevBtn").onclick=()=>{sClick();goAcademyStep(acad.step-1);};
$("acadNextBtn").onclick=()=>{sClick();academyNext();};
$("acadRestartBtn").onclick=()=>{sClick();goAcademyStep(0);};
$("acadSpeedBtn").onclick=()=>{sClick();
  S.academySpeed=(S.academySpeed||1)===1?1.5:1;save();updateAcademyControls();
  if(acad.lesson&&acad.phase==="steps"){animatePacket(acad.lesson,acad.lesson.steps[acad.step]);scheduleAcademyAdvance();}};
$("acadNarrateBtn").onclick=()=>{sClick();
  if(!window.speechSynthesis){toast("Narration is not available in this browser.",true);return;}
  S.academyNarrate=!S.academyNarrate;save();updateAcademyControls();
  if(S.academyNarrate&&acad.lesson&&acad.phase==="steps")narrate(acad.lesson.steps[acad.step].n);
  else stopNarration();};
function academyKey(e){
  if($("academy").classList.contains("hidden"))return false;
  const tag=(e.target&&e.target.tagName)||"";
  if(tag==="INPUT"||tag==="TEXTAREA")return false;
  const k=e.key.toLowerCase();
  if(k==="escape"){closeAcademy();return true;}
  if(!acad.lesson)return false;
  if(k==="arrowright"){academyNext();return true;}
  if(k==="arrowleft"){goAcademyStep(acad.step-1);return true;}
  if(k===" "){$("acadPlayBtn").click();return true;}
  return false;
}
/* "See it animated" pills in ticket/event feedback (event delegation) */
document.addEventListener("click",e=>{
  const b=e.target.closest?e.target.closest("[data-see-lesson]"):null;
  if(!b)return;sClick();openAcademy(b.dataset.seeLesson);
});

/* ================= RANDOM EVENTS ================= */
let activeEvent=null,nextEventIn=50+Math.random()*40,lastEventType=null,eventCountdown=0;
const EVENT_LEARN={outage:"Incident command",security:"Incident command",chat:"Estimation",build:"Rollback",demo:"Design review",review:"Code review",design:"Design review"};
function renderAlert(){
  const b=$("alertPill");
  if(!activeEvent){b.classList.add("hidden");b.innerHTML="";$("sevGlow").classList.add("hidden");return;}
  const left=Math.max(0,Math.ceil(activeEvent.deadline-S.mins));
  const sev=activeEvent.ev.type==="outage"||activeEvent.ev.type==="security";
  b.classList.remove("hidden");b.classList.toggle("sev",sev);
  $("sevGlow").classList.toggle("hidden",!sev);
  b.innerHTML="<span class='alert-dot'></span>"+esc(activeEvent.ev.t)+" — go to <b>"+esc(stationById(activeEvent.ev.station).short.toUpperCase())+"</b> · "+left+" min left"+
    (activeEvent.ev.station==="laptop"?' <button class="btn small" id="alertGo" type="button">Open laptop</button>':"");
  const g=$("alertGo");if(g)g.onclick=()=>walkToStation(stationById("laptop"));
}
function shake(){cv.style.transform="translateX(-5px)";setTimeout(()=>cv.style.transform="translateX(5px)",70);setTimeout(()=>cv.style.transform="",140);setTimeout(()=>cv.style.transform="translateX(-3px)",210);setTimeout(()=>cv.style.transform="",280);}
function fireEvent(){
  const lv=levelIdx();
  const pool=EVENTS.filter(e=>lv>=e.minLv&&e!==lastEventType);
  const ev=pool[Math.floor(Math.random()*pool.length)];lastEventType=ev;
  activeEvent={ev:ev,deadline:S.mins+ev.timer};
  showEmote("player","!",2600);NPCS.forEach((n,i)=>showEmote(i,"!",2600));
  if(ev.type==="outage"){shake();sAlert();document.title="SEV — SDE ARENA";}
  toast("Event: "+ev.t,true);log("EVENT: "+ev.t);updateHUD();
}
function expireEvent(){
  if(!activeEvent)return;const ev=activeEvent.ev;activeEvent=null;document.title="SDE ARENA — SDET to Principal";
  S.rep=Math.max(0,S.rep-7);S.dayMistakes++;save();updateHUD();
  toast("Missed: "+ev.t+" (−7 Rep)",true);log("Event expired: "+ev.t+" (−7 Rep)");sBad();
}
function eventResolved(ev,ch){
  showEmote("player","\u2605",2200);
  S.stats.eventsResolved++;if(S.stats.eventsResolved>=3)award("incident_hero");
  learnTerm(EVENT_LEARN[ev.type]);
  toast("Event handled: "+ev.t);log("Event resolved: "+ev.t+" (+"+ch[1]+" XP)");
}
function resolveEventDialog(){
  const ev=activeEvent.ev;
  openDialog(ev.t,ev.d+" ("+Math.max(0,Math.ceil(activeEvent.deadline-S.mins))+" min left)",ev.c,ch=>{
    activeEvent=null;document.title="SDE ARENA — SDET to Principal";
    applyResult(ch,false);eventResolved(ev,ch);
    showDlgFeedback(feedbackHTML(ch),ch[1]>=20,"Back to the floor");updateHUD();
  });
}
function resolveEventPick(i,fromApp){
  const ev=activeEvent.ev;const ch=ev.c[i];activeEvent=null;document.title="SDE ARENA — SDET to Principal";
  applyResult(ch,false);eventResolved(ev,ch);
  const v=$("lapView");
  v.innerHTML="<h4>Event handled</h4><div class='feedback-box"+(ch[1]<20?" bad":"")+"'>"+feedbackHTML(ch)+'<br><button class="btn small" id="evOk" type="button">Continue</button></div>';
  $("evOk").onclick=()=>showApp(fromApp==="chat"?"chat":"tickets");
  updateHUD();
}
/* ================= TUTORIAL ================= */
const TUT_STEPS=[
 "Step 1 of 4 — Walk to your laptop desk: click it, or use WASD / arrow keys.",
 "Step 2 of 4 — Open the laptop: click it when you're close, press E nearby, or press L.",
 "Step 3 of 4 — Open the Tickets app and close your first ticket. Read the 'What you learned' box!",
 "Step 4 of 4 — Sudden events (outages, urgent pings) appear as an alert pill at the top of the screen, on a timer. Beat them for bonus XP. Good luck!"
];
function renderTutorial(){
  const b=$("tutPill");
  if(!started||S.tutorialDone||S.tutorialStep>=4){b.classList.add("hidden");return;}
  b.classList.remove("hidden");$("tutText").textContent=TUT_STEPS[S.tutorialStep];
  $("tutDone").classList.toggle("hidden",S.tutorialStep!==3);
}
function tutAdvance(step){if(S.tutorialDone)return;if(S.tutorialStep<step){S.tutorialStep=step;save();}renderTutorial();}
$("tutSkip").onclick=()=>{S.tutorialDone=true;save();renderTutorial();toast("Tutorial skipped — the SOP Handbook has your back.");};
$("tutDone").onclick=()=>{S.tutorialDone=true;save();renderTutorial();toast("Tutorial complete. Welcome to the Arena.");sGood();};
/* ================= DAY CYCLE ================= */
const WEATHER=["Sunny and clear over the skyline — good light for deep work.","Light rain against the windows. The office hums a little lower.","Overcast and calm. Great coding weather.","Windy today — someone's sticky notes blew off the whiteboard again."];
const STANDUP=["Standup: Priya is pairing on the checkout flake; Marco's PR lands before lunch.","Standup: the API error budget is at 82% — the team agrees: no risky Friday deploys.","Standup: Sam is demoing the new dashboard at 3 PM. Bring questions.","Standup: quiet board today. The manager reminds everyone the Academy's animated lessons pay XP."];
let dayEnding=false;
function morningBriefing(){
  log(WEATHER[(S.day-1)%WEATHER.length]);
  log(STANDUP[(S.day-1)%STANDUP.length]);
}
function endDay(){
  if(dayEnding)return;dayEnding=true;
  if(activeEvent)expireEvent();
  if(S.dayTickets>=3&&S.dayMistakes===0)award("flawless_day");
  S.repHistory.push(S.rep);if(S.repHistory.length>30)S.repHistory.shift();
  modalOpen=true;$("dayModal").classList.remove("hidden");
  $("sumDay").textContent=S.day;
  const learned=S.learnedToday.length?S.learnedToday.map(t=>esc(t)).join(", "):"none today — the Academy is open all night";
  const lessonsDone=(S.lessonsToday&&S.lessonsToday.length)?S.lessonsToday.map(t=>esc(t)).join(", "):"";
  $("sumBody").innerHTML="<p>Tickets closed today: <b>"+S.todayClosed+"</b><br>XP earned today: <b>"+S.todayXp+"</b><br>Level: <b>"+LEVELS[levelIdx()].name+"</b> ("+S.xp+" XP total)<br>Reputation: <b>"+S.rep+"</b></p>"+
   '<div class="learn-box"><b>Today you learned:</b> '+learned+(lessonsDone?'<br><b>Diagram lessons completed:</b> '+lessonsDone:"")+'<br><small>Concepts mastered overall: '+S.concepts.length+' · Academy: '+academyDoneCount()+" / "+LESSONS.length+' lessons</small></div>'+
   (S.rep<35?"<p>Reputation is low — your manager suggests revisiting the SOP Handbook before taking on Sev events.</p>":"<p>Wrap-up: notes saved, desk tidied, deploy board green. See you tomorrow.</p>");
  log("Day "+S.day+" ended: "+S.todayClosed+" tickets, +"+S.todayXp+" XP, learned: "+(S.learnedToday.join(", ")||"—"));
}
$("nextDayBtn").onclick=()=>{sClick();
  $("dayModal").classList.add("hidden");modalOpen=false;dayEnding=false;
  S.day++;S.mins=9*60;S.todayClosed=0;S.todayXp=0;S.usedHelp=false;S.usedDesign=false;S.usedServer=false;S.usedManager=false;S.codeDone=[];S.termDone=[];
  S.learnedToday=[];S.lessonsToday=[];S.dayMistakes=0;S.dayTickets=0;interviewOpen=false;
  buildQueue();player.x=170;player.y=300;player.vx=player.vy=0;walkPath=[];eventCountdown=0;save();updateHUD();
  morningBriefing();toast("Day "+S.day+" — 9:00 AM. Standup done, coffee's on.");
};
/* ================= MAIN LOOP ================= */
let lastFrame=performance.now();
function gameLoop(now){
  const dt=Math.min(0.05,(now-lastFrame)/1000);lastFrame=now;const tsec=now/1000;
  if(started&&!modalOpen&&!paused){stepPlayer(dt);NPCS.forEach(n=>stepNPC(n,dt));
    bubbleTimer-=dt;if(bubbleTimer<=0){bubbleTimer=17+Math.random()*15;
      const seated=NPCS.map((n,i)=>i).filter(i=>NPCS[i].state==="seated");
      if(seated.length){const bi=seated[Math.floor(Math.random()*seated.length)];
        if(Math.random()<0.62){showEmote(bi,EMOTE_GLYPHS[Math.floor(Math.random()*EMOTE_GLYPHS.length)],2400);}
        else{bubble={npc:bi,text:NPC_LINES[Math.floor(Math.random()*NPC_LINES.length)]};setTimeout(()=>bubble=null,4200);}}}
    if(!S.tutorialDone&&S.tutorialStep===0&&nearStation()===stationById("laptop"))tutAdvance(1);
  }
  drawOffice(tsec);
  if(started){const near=nearStation();let ht=null;
    if(!modalOpen){const np=nearProp(),nn=nearNPC();
      if(near)ht=near.short+" — press E or click to use it";
      else if(np)ht=np.label+" — press E or click";
      else if(nn)ht=NPC_NAMES[nn.i]+" — press E or click to talk";}
    $("hintText").textContent=ht||"WASD / arrows or click to walk · E interact · L laptop · M menu · Space pause";
  }
  requestAnimationFrame(gameLoop);
}
setInterval(()=>{
  if(!started||paused||modalOpen)return;
  S.mins+=1;
  if(activeEvent){renderAlert();if(S.mins>=activeEvent.deadline)expireEvent();}
  if(S.mins>=17*60){endDay();return;}
  eventCountdown+=1;
  if(!activeEvent&&eventCountdown>=nextEventIn){eventCountdown=0;nextEventIn=55+Math.random()*50;fireEvent();}
  save();updateHUD();
},1000);
/* ================= START SCREEN / INIT ================= */
$("stationBtns").innerHTML=STATIONS.map(st=>'<button class="btn ghost" data-st="'+st.id+'" type="button">'+st.short+"</button>").join("");
document.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{ac();sClick();closeDrawer();walkToStation(stationById(b.dataset.st));});
const hadSave=load();
if(!hadSave)$("continueBtn").classList.add("hidden");
function startGame(fresh){
  ac();sClick();
  if(fresh){localStorage.removeItem(SAVE_KEY);S=freshState();buildQueue();activeEvent=null;}
  started=true;$("startScreen").classList.add("hidden");
  player.x=170;player.y=300;save();updateHUD();renderTutorial();renderBadges();
  log("Welcome to SDE ARENA. Walk to your laptop desk to open the ticket queue.");
  morningBriefing();
  if(!S.tutorialDone)toast("Day 1 — follow the hint pill at the bottom to get started.");
}
$("newGameBtn").onclick=()=>{if(hadSave&&!confirm("Start a new game? Your saved career will be cleared."))return;startGame(true);};
$("continueBtn").onclick=()=>startGame(false);
fitCanvas();updateHUD();renderBadges();
requestAnimationFrame(gameLoop);
