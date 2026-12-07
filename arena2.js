"use strict";
/* SDE ARENA v2 — pixel-office career simulator. Original code and content.
   Data block below (LEVELS / SOP / TICKETS) carried over verbatim from v1. */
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

/* ---------------- State ---------------- */
const SAVE_KEY="sde-arena-save-v2";
let S=null;
function freshState(){return{day:1,mins:9*60,xp:0,rep:70,closed:0,todayClosed:0,todayXp:0,queue:[],won:false,usedHelp:false,usedDesign:false,usedServer:false,usedManager:false,codeDone:[],termDone:[]};}
function levelIdx(){let i=0;LEVELS.forEach((L,j)=>{if(S.xp>=L.xp)i=j;});return i;}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function buildQueue(){const lv=levelIdx();let pool=TICKETS.filter(t=>t.lv===lv);if(lv>0)pool=pool.concat(TICKETS.filter(t=>t.lv===lv-1).slice(0,1));S.queue=shuffle(pool);}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function load(){try{const r=localStorage.getItem(SAVE_KEY);if(r){S=JSON.parse(r);if(!S.queue||!S.queue.length)buildQueue();return;}}catch(e){}S=freshState();buildQueue();}
function fmtTime(mins){let h=Math.floor(mins/60),m=Math.floor(mins%60);const ap=h>=12?"PM":"AM";let hh=h%12;if(hh===0)hh=12;return hh+":"+String(m).padStart(2,"0")+" "+ap;}
function timeCost(xp){return xp>=20?30:(xp>=8?45:60);}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}

/* ---------------- Pixel sprites (original designs, drawn as rects) ---------------- */
const PX=3; // pixel unit for characters
const BODY_A=[
"..hhhhhh....",
".hhhhhhhh...",
".hssssssh...",
"..ssssss....",
"...ssss.....",
"..tttttt....",
".atttttta...",
".atttttta...",
"...tttt.....",
"...llll.....",
"...l..l.....",
"...l..l.....",
"..bb...bb..."];
const BODY_B=[
"..hhhhhh....",
".hhhhhhhh...",
".hssssssh...",
"..ssssss....",
"...ssss.....",
"..tttttt....",
".atttttta...",
".atttttta...",
"...tttt.....",
"...llll.....",
"....ll......",
"...l..l.....",
"..bb...bb..."];
const PAL={h:"#2b2118",s:"#e8b08a",t:"#3f6fb5",a:"#e8b08a",l:"#26324d",b:"#14100c"};
const NPC_PALS=[{h:"#101010",s:"#c68863",t:"#b53f5e",a:"#c68863",l:"#333",b:"#111"},
                {h:"#4a2c14",s:"#8a5a34",t:"#3f8a5e",a:"#8a5a34",l:"#333",b:"#111"},
                {h:"#222",s:"#e8b08a",t:"#7a4fb5",a:"#e8b08a",l:"#333",b:"#111"},
                {h:"#5a1f1f",s:"#d99a68",t:"#b5893f",a:"#d99a68",l:"#333",b:"#111"}];
function drawPerson(ctx,x,y,map,pal,flip){
  const rows=map.length,cols=map[0].length;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const ch=map[r][flip?cols-1-c:c];const col=pal[ch];if(!col)continue;
    ctx.fillStyle=col;ctx.fillRect(x+c*PX,y+r*PX,PX,PX);
  }
}
/* ---------------- Office rendering ---------------- */
const cv=document.getElementById("office"),ctx=cv.getContext("2d");
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function txt(s,x,y,c,size,align){ctx.fillStyle=c||"#fff";ctx.font="bold "+(size||14)+"px 'Courier New',monospace";ctx.textAlign=align||"left";ctx.fillText(s,x,y);}
function drawDesk(x,y,accent,monitorOn){
  rect(x-44,y-10,96,14,"#5a4632");rect(x-44,y+4,96,8,"#6e573e"); // desk top
  rect(x-40,y+12,8,26,"#4a3826");rect(x+36,y+12,8,26,"#4a3826"); // legs
  rect(x-14,y-34,32,24,"#101018");rect(x-11,y-31,26,18,monitorOn?"#7fd4ff":"#26324d"); // monitor
  rect(x-2,y-10,6,4,"#333");rect(x-20,y-2,44,6,"#2c2c38"); // stand + keyboard
}
function drawPlant(x,y){rect(x-8,y+8,16,12,"#8a4b2a");rect(x-3,y-14,6,24,"#3e7d2c");rect(x-12,y-8,8,10,"#4c9440");rect(x+5,y-10,8,12,"#4c9440");rect(x-2,y-20,5,8,"#5aa84e");}
function drawRack(x,y){rect(x-22,y-52,44,86,"#14161f");rect(x-19,y-49,38,80,"#1e2230");
  for(let i=0;i<5;i++){rect(x-16,y-44+i*16,32,10,"#2b3045");rect(x-13,y-41+i*16,4,4,(i%2)?"#6bcb77":"#ff6b6b");rect(x-6,y-41+i*16,14,3,"#454c66");}}
function drawBoard(x,y){rect(x-80,y-58,160,74,"#dfe6ee");rect(x-80,y-58,160,6,"#8a6d4a");rect(x-80,y+10,160,6,"#8a6d4a");
  rect(x-70,y-44,60,3,"#b53f5e");rect(x-70,y-34,44,3,"#3f6fb5");rect(x-70,y-24,54,3,"#3f8a5e");
  ctx.strokeStyle="#3f6fb5";ctx.lineWidth=3;ctx.strokeRect(x+8,y-44,58,34);
  rect(x+30,y-28,3,16,"#b53f5e");rect(x+18,y-20,26,3,"#b53f5e");txt("DESIGN",x,-26,"#39445a",11,"center");}
function drawSofa(x,y,c){rect(x-52,y-6,104,26,c);rect(x-52,y-20,104,16,c);rect(x-58,y-20,10,40,c);rect(x+48,y-20,10,40,c);rect(x-58,y+18,116,6,"#00000033");}
function drawCoffee(x,y){rect(x-16,y-18,32,44,"#39445a");rect(x-12,y-14,24,12,"#7fd4ff");rect(x-10,y+4,8,10,"#e8e3d5");rect(x+4,y+4,8,10,"#c9c2ae");txt("☕",x,y+42,"#fff",13,"center");}
function drawStationMarker(st,active){
  const pulse=active?(Math.sin(Date.now()/200)>0?4:0):0;
  ctx.strokeStyle=active?"#ffd23f":"#ffffff55";ctx.lineWidth=3;
  ctx.strokeRect(st.x-58,st.y-66-p*0,116,118);
  if(active){txt("▼",st.x,st.y-74-pulse,"#ffd23f",16,"center");}
  txt(st.short,st.x,st.y+66,"#ffffff",12,"center");
}
const p=0; // (kept simple: marker pulse handled inline)
function drawOffice(){
  const lv=levelIdx(),of=OFFICES[lv];
  rect(0,0,960,600,of.wall);
  rect(0,96,960,504,of.floor);
  // floor tiles
  ctx.fillStyle="#00000014";for(let x=0;x<960;x+=48)ctx.fillRect(x,96,2,504);for(let y=96;y<600;y+=48)ctx.fillRect(0,y,960,2);
  rect(120,190,720,300,of.carpet);rect(120,190,720,300,"none");ctx.strokeStyle="#00000030";ctx.lineWidth=4;ctx.strokeRect(120,190,720,300);
  txt(of.name.toUpperCase()+" — FLOOR "+(lv+1),480,44,"#ffffff",22,"center");
  txt("SDE ARENA",480,74,of.accent,14,"center");
  // manager office (glass box, top-left)
  rect(40,110,220,130,"#ffffff14");ctx.strokeStyle="#cfd8e3";ctx.lineWidth=3;ctx.strokeRect(40,110,220,130);
  drawDesk(150,215,"#fff",true);txt("MANAGER",150,128,"#fff",11,"center");
  // whiteboard (top-centre)
  drawBoard(470,168);
  // server room (glass box, top-right)
  rect(676,110,244,150,"#0c1420");ctx.strokeStyle="#7fd4ff";ctx.lineWidth=3;ctx.strokeRect(676,110,244,150);
  for(let i=0;i<of.racks;i++)drawRack(724+i*72,190);txt("SERVER ROOM",798,128,"#7fd4ff",11,"center");
  // your desk + teammate desks (bottom row)
  drawDesk(170,355,of.accent,true);txt("YOUR DESK",170,412,"#fff",11,"center");
  drawDesk(470,355,of.accent,true);txt("TEAMMATE",470,412,"#fff",11,"center");
  if(of.desks>=3)drawDesk(700,470,of.accent,false);
  if(of.desks>=4)drawDesk(250,470,of.accent,true);
  if(of.pods){rect(600,300,150,90,"#ffffff10");ctx.strokeStyle="#ffffff30";ctx.strokeRect(600,300,150,90);txt("POD B",675,320,"#fff",10,"center");}
  if(of.meeting){rect(60,430,170,120,"#ffffff10");ctx.strokeStyle="#ffffff30";ctx.strokeRect(60,430,170,120);rect(85,465,120,44,"#5a4632");txt("MEETING",145,452,"#fff",10,"center");}
  if(of.sofa)drawSofa(830,500,"#44507a");
  drawCoffee(880,330);
  for(let i=0;i<of.plants;i++)drawPlant(60+i*210,560);
  // NPCs seated at desks
  NPCS.forEach((n,i)=>{drawPerson(ctx,n.x-18,n.y-58,BODY_A.slice(0,9),NPC_PALS[i%4],false);
    if(bubble&&bubble.npc===i){drawBubble(n.x,n.y-78,bubble.text);}});
  // station markers
  STATIONS.forEach(st=>drawStationMarker(st,nearStation()===st||walkTarget===st));
  // player
  const bob=player.moving?Math.abs(Math.sin(player.dist/9))*4:0;
  drawPerson(ctx,player.x-18,player.y-52-bob,(player.frame?BODY_B:BODY_A),PAL,player.flip);
  txt("YOU",player.x,player.y+16,"#ffd23f",11,"center");
}
function drawBubble(x,y,text){
  ctx.font="12px 'Courier New',monospace";const w=ctx.measureText(text).width+16;
  ctx.fillStyle="#fff";ctx.fillRect(Math.min(Math.max(x-w/2,6),954-w),y-20,w,22);
  ctx.fillStyle="#1d1b2e";ctx.textAlign="left";ctx.fillText(text,Math.min(Math.max(x-w/2,6),954-w)+8,y-5);
}
/* ---------------- Player / NPC runtime ---------------- */
const player={x:170,y:320,moving:false,flip:false,frame:false,dist:0};
let walkTarget=null,pendingStation=null;
const NPCS=[{x:470,y:372},{x:250,y:487},{x:700,y:487}];
let bubble=null,bubbleTimer=0;
function nearStation(){let best=null,bd=70;STATIONS.forEach(st=>{const d=Math.hypot(player.x-st.x,player.y-st.y);if(d<bd){bd=d;best=st;}});return best;}
function walkTo(st){walkTarget={x:st.x,y:st.y};pendingStation=st;player.moving=true;}
function stepPlayer(dt){
  if(keys.dx||keys.dy){
    walkTarget=null;pendingStation=null;player.moving=true;player.dist+=dt*160;
    player.x=Math.max(30,Math.min(930,player.x+keys.dx*dt*160));
    player.y=Math.max(130,Math.min(570,player.y+keys.dy*dt*160));
    if(keys.dx)player.flip=keys.dx<0;player.frame=Math.floor(player.dist/14)%2===1;
    return;
  }
  if(!walkTarget){player.moving=false;return;}
  const dx=walkTarget.x-player.x,dy=walkTarget.y-player.y,d=Math.hypot(dx,dy);
  if(d<6){player.x=walkTarget.x;player.y=walkTarget.y;player.moving=false;const st=pendingStation;walkTarget=null;pendingStation=null;
    if(st)openStation(st);return;}
  const sp=170*dt;player.x+=dx/d*Math.min(sp,d);player.y+=dy/d*Math.min(sp,d);
  player.dist+=Math.min(sp,d);player.frame=Math.floor(player.dist/14)%2===1;player.flip=dx<0;
}
const keys={dx:0,dy:0};
document.addEventListener("keydown",e=>{
  if(modalOpen)return;
  const k=e.key.toLowerCase();
  if(k==="arrowleft"||k==="a")keys.dx=-1;else if(k==="arrowright"||k==="d")keys.dx=1;
  else if(k==="arrowup"||k==="w")keys.dy=-1;else if(k==="arrowdown"||k==="s")keys.dy=1;
  else if(k==="e"){const st=nearStation();if(st)openStation(st);}
  else return;e.preventDefault();
});
document.addEventListener("keyup",e=>{const k=e.key.toLowerCase();
  if(["arrowleft","a","arrowright","d"].includes(k))keys.dx=0;
  if(["arrowup","w","arrowdown","s"].includes(k))keys.dy=0;});
cv.addEventListener("click",e=>{
  const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*600/r.height;
  let hit=null;STATIONS.forEach(st=>{if(Math.abs(x-st.x)<62&&Math.abs(y-st.y)<62)hit=st;});
  if(hit)walkTo(hit);else{walkTarget={x:Math.max(30,Math.min(930,x)),y:Math.max(130,Math.min(570,y))};pendingStation=null;player.moving=true;}
});

/* ---------------- UI helpers ---------------- */
const $=id=>document.getElementById(id);
let paused=false,modalOpen=false;
function toast(msg,bad){const t=document.createElement("div");t.className="toast"+(bad?" bad":"");t.textContent=msg;$("toasts").appendChild(t);setTimeout(()=>t.remove(),4200);}
function log(msg){const d=document.createElement("div");d.textContent="["+fmtTime(S.mins)+"] "+msg;$("log").prepend(d);while($("log").children.length>40)$("log").lastChild.remove();}
function updateHUD(){
  $("hDay").textContent=S.day;$("hTime").textContent=fmtTime(S.mins);
  const li=levelIdx();$("hLevel").textContent=LEVELS[li].name;$("hXp").textContent=S.xp;$("hRep").textContent=S.rep;$("hClosed").textContent=S.closed;
  const next=LEVELS[li+1];
  if(next){const lo=LEVELS[li].xp,span=next.xp-lo;$("hXpFill").style.width=Math.min(100,Math.max(0,(S.xp-lo)/span*100))+"%";$("hXpNext").textContent="→ "+next.name+" at "+next.xp;}
  else{$("hXpFill").style.width="100%";$("hXpNext").textContent="MAX LEVEL";}
  $("lapClock").textContent=fmtTime(S.mins);
  $("officeName").textContent=OFFICES[li].name+" — Level: "+LEVELS[li].name+(paused?" (PAUSED)":"");
  $("ladder").innerHTML=LEVELS.map((L,i)=>'<div class="rung'+(i<li?" done":i===li?" now":"")+'">'+(i<li?"✅ ":i===li?"▶ ":"🔒 ")+L.name+' <small>('+L.xp+' XP)</small></div>').join("");
  $("pauseBtn").textContent=paused?"▶ Resume":"⏸ Pause";
  renderAlert();
}
function renderAlert(){
  const b=$("alertBanner");
  if(!activeEvent){b.classList.add("hidden");b.innerHTML="";return;}
  const left=Math.max(0,Math.ceil(activeEvent.deadline-S.mins));
  b.classList.remove("hidden");
  b.innerHTML="⚠️ "+esc(activeEvent.ev.t)+" — go to <b>"+esc(stationById(activeEvent.ev.station).short.toUpperCase())+"</b> · ⏱ "+left+" min left"+
    (activeEvent.ev.station==="laptop"?' <button class="btn small" id="alertGo" type="button">Open laptop</button>':"");
  const g=$("alertGo");if(g)g.onclick=()=>walkTo(stationById("laptop"));
  if(activeEvent.ev.type==="outage")document.body.style.animation="none";
}
function shake(){cv.style.transform="translateX(-5px)";setTimeout(()=>cv.style.transform="translateX(5px)",70);setTimeout(()=>cv.style.transform="",140);setTimeout(()=>cv.style.transform="translateX(-3px)",210);setTimeout(()=>cv.style.transform="",280);}
/* Generic choice dialog */
function openDialog(title,desc,choices,onPick,timerText){
  modalOpen=true;$("dialog").classList.remove("hidden");
  $("dlgTitle").textContent=title;$("dlgTimer").textContent=timerText||"";
  $("dlgBody").innerHTML="<p>"+esc(desc)+"</p>";$("dlgFeedback").classList.add("hidden");$("dlgFeedback").innerHTML="";
  const box=$("dlgChoices");box.innerHTML="";
  choices.forEach(ch=>{const btn=document.createElement("button");btn.className="btn choice";btn.textContent=ch[0];
    btn.onclick=()=>{box.querySelectorAll("button").forEach(b=>b.disabled=true);onPick(ch);};box.appendChild(btn);});
}
function showDlgFeedback(html,good,btnLabel,onBtn){
  const f=$("dlgFeedback");f.classList.remove("hidden");f.className=good?"":"bad";f.id="dlgFeedback";
  f.innerHTML=html+'<br><br><button class="btn" id="dlgOk" type="button">'+btnLabel+"</button>";
  $("dlgOk").onclick=()=>{closeDialog();if(onBtn)onBtn();};
}
function closeDialog(){$("dialog").classList.add("hidden");modalOpen=false;}
function applyResult(ch,isTicket){
  const before=levelIdx();
  S.xp+=ch[1];S.rep=Math.max(0,Math.min(100,S.rep+ch[2]));S.mins+=timeCost(ch[1]);
  if(isTicket){S.closed++;S.todayClosed++;S.todayXp+=ch[1];}
  save();updateHUD();
  if(levelIdx()>before){onPromotion(before);}
  /* Day-end is handled by the clock loop once no dialog is open, so feedback is never covered up. */
  return levelIdx()>before;
}
function feedbackHTML(ch){return "<b>"+(ch[1]>=15?"✅ Great call!":ch[1]>=7?"🆗 Workable.":"⚠️ Costly.")+"</b> +"+ch[1]+" XP · Reputation "+(ch[2]>=0?"+":"")+ch[2]+" · ⏱ "+timeCost(ch[1])+" min<br>"+esc(ch[3]);}
/* ---------------- Stations ---------------- */
function openStation(st){
  if(activeEvent&&activeEvent.ev.station===st.id&&st.id!=="laptop"){resolveEventDialog();return;}
  if(st.id==="laptop"){openLaptop();return;}
  if(st.id==="teammate"){
    if(S.usedHelp){openDialog("🧑‍🤝‍🧑 Teammate Desk","Your teammates are heads-down right now. Helping tasks refresh tomorrow.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    const t=HELP_TASKS[Math.floor(Math.random()*HELP_TASKS.length)];
    openDialog("🧑‍🤝‍🧑 "+t.t,t.d,t.c,ch=>{S.usedHelp=true;const pr=applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=15,"Done");log("Helped a teammate: "+t.t+" (+"+ch[1]+" XP)");});
    return;
  }
  if(st.id==="whiteboard"){
    if(activeEvent&&activeEvent.ev.station==="whiteboard"){resolveEventDialog();return;}
    if(S.usedDesign){openDialog("📋 Whiteboard","The board is full of good diagrams today. Design tasks refresh tomorrow.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    const t=DESIGN_TASKS[Math.floor(Math.random()*DESIGN_TASKS.length)];
    openDialog("📋 "+t.t,t.d,t.c,ch=>{S.usedDesign=true;applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=15,"Done");log("Whiteboard session: "+t.t+" (+"+ch[1]+" XP)");});
    return;
  }
  if(st.id==="server"){
    if(S.usedServer){openDialog("🗄️ Server Room","Dashboards are green and the racks are humming. Nothing needs you here right now.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    openDialog("🗄️ Server Room — Health Check","You scan the dashboards: error rate 0.2%, p95 latency healthy, one cache node at 78% memory. What do you do?",[
      ["Log the cache node's memory trend and set an alert at 90% before it becomes a page",12,3,"You turned a yellow signal into a monitored one. Future-you gets a warning, not a 3 AM surprise."],
      ["Restart the cache node now to free memory",6,-2,"Restarting without checking what's cached trades a trend for a cold-cache latency spike. Watch first, act on evidence."],
      ["Ignore it — 78% is not 100%",3,-3,"Capacity incidents are just trends nobody watched. 78% with a slope is a future Sev with a date on it."]
    ],ch=>{S.usedServer=true;applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=12,"Done");log("Server room health check done (+"+ch[1]+" XP)");});
    return;
  }
  if(st.id==="manager"){
    if(activeEvent&&activeEvent.ev.station==="manager"){resolveEventDialog();return;}
    const li=levelIdx(),next=LEVELS[li+1];
    if(S.usedManager){openDialog("🚪 Manager's Office","Your 1:1 is done for today. Your manager waves you back to your desk.",[["Back to work",0,0,""]],()=>closeDialog());return;}
    const desc=next?("1:1 time. You're at "+S.xp+" XP — "+next.name+" needs "+next.xp+" XP. Your manager asks how the sprint is going."):"1:1 time. You're at the top of the ladder — your manager asks what you'll build next.";
    openDialog("🚪 1:1 With Your Manager",desc,[
      ["Share your wins, one honest blocker, and the growth area you're working on",12,4,"Specific wins, a real blocker, and a growth plan — that is exactly what promotion committees quote later."],
      ["Say 'all good' to everything and keep it short",4,-2,"Short 1:1s feel safe and starve your manager of the evidence they need to advocate for you."],
      ["Complain about the flaky test suite for the full meeting",5,-2,"The frustration is real, but a 1:1 spent only venting produces no help and no record of your impact."]
    ],ch=>{S.usedManager=true;applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=12,"Done");log("1:1 with manager done (+"+ch[1]+" XP)");});
    return;
  }
}
/* ---------------- Promotion / office move ---------------- */
function onPromotion(){
  const li=levelIdx();
  log("🎉 PROMOTED to "+LEVELS[li].name+"! New office: "+OFFICES[li].name);
  toast("🎉 Promoted to "+LEVELS[li].name+"!");
  if(li>=LEVELS.length-1&&!S.won){S.won=true;save();}
  modalOpen=true;$("promoModal").classList.remove("hidden");
  $("promoTitle").textContent="🎉 PROMOTION — "+LEVELS[li].name+"!";
  $("promoBody").innerHTML="<p>Your things are boxed up. Welcome to your new office: <b>"+esc(OFFICES[li].name)+"</b> — new floor, new colors, bigger problems.</p>"+(li>=LEVELS.length-1?"<p>🏆 <b>That's the top of the ladder — you WIN SDE ARENA!</b></p>":"");
  updateHUD();
}
$("promoBtn").onclick=()=>{$("promoModal").classList.add("hidden");modalOpen=false;player.x=170;player.y=320;
  if(S.won&&levelIdx()>=LEVELS.length-1){$("winModal").classList.remove("hidden");modalOpen=true;$("winBody").innerHTML="<p>Days played: "+S.day+" · Tickets closed: "+S.closed+" · Final XP: "+S.xp+" · Reputation: "+S.rep+"</p>";}};
$("keepPlayingBtn").onclick=()=>{$("winModal").classList.add("hidden");modalOpen=false;};
$("winRestartBtn").onclick=()=>restartGame();
/* ---------------- SOP ---------------- */
$("sopBtn").onclick=()=>{modalOpen=true;$("sopPanel").classList.remove("hidden");
  $("sopBody").innerHTML=Object.keys(SOP).map(cat=>'<div class="sop-cat"><b>'+esc(cat)+"</b><ul>"+SOP[cat].map(t=>"<li>"+esc(t)+"</li>").join("")+"</ul></div>").join("");};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>{$(b.dataset.close).classList.add("hidden");modalOpen=false;if(b.dataset.close==="laptop")lapApp=null;});
$("pauseBtn").onclick=()=>{paused=!paused;updateHUD();toast(paused?"⏸ Paused":"▶ Resumed");};
$("restartBtn").onclick=()=>restartGame();
function restartGame(){if(!confirm("Restart SDE ARENA from Day 1 as an SDET? Your saved progress will be cleared."))return;
  localStorage.removeItem(SAVE_KEY);S=freshState();buildQueue();activeEvent=null;nextEventAt=0;player.x=170;player.y=320;save();updateHUD();log("New game started. Welcome to the "+OFFICES[0].name+".");toast("↺ Fresh start — good luck!");}

/* ---------------- Laptop ---------------- */
let lapApp=null,currentTicket=null,currentCode=-1;
function openLaptop(){
  modalOpen=true;$("laptop").classList.remove("hidden");
  const start=(activeEvent&&activeEvent.ev.station==="laptop")?(activeEvent.ev.type==="chat"?"chat":"code"):"tickets";
  showApp(start);
}
function showApp(app){
  lapApp=app;
  document.querySelectorAll(".app-icon").forEach(b=>b.classList.toggle("on",b.dataset.app===app));
  $("chatBadge").classList.toggle("hidden",!(activeEvent&&activeEvent.ev.type==="chat"));
  if(app==="tickets")viewTickets();else if(app==="code")viewCode();else if(app==="term")viewTerm();
  else if(app==="chat")viewChat();else if(app==="mail")viewMail();
}
document.querySelectorAll(".app-icon").forEach(b=>b.onclick=()=>showApp(b.dataset.app));
function viewTickets(){
  const v=$("lapView");
  if(activeEvent&&activeEvent.ev.station==="laptop"&&activeEvent.ev.type==="build"){
    v.innerHTML="<h4>🔴 EVENT: Build Broken</h4><p>"+esc(activeEvent.ev.d)+"</p>"+activeEvent.ev.c.map((c,i)=>'<button class="ticket-row" data-evc="'+i+'">'+esc(c[0])+"</button>").join("");
    v.querySelectorAll("[data-evc]").forEach(b=>b.onclick=()=>resolveEventPick(+b.dataset.evc,"tickets"));return;
  }
  if(currentTicket){
    const t=currentTicket;
    v.innerHTML="<h4>🎫 "+esc(t.t)+"</h4><p><small>"+esc(t.cat)+" · Level: "+LEVELS[t.lv].name+" · SOP tip: "+esc((SOP[t.cat]||[""])[0])+"</small></p><p>"+esc(t.d)+"</p>"+
      t.c.map((c,i)=>'<button class="ticket-row" data-ch="'+i+'">'+esc(c[0])+"</button>").join("")+
      '<button class="ticket-row" id="tkBack">← Back to queue</button><div id="tkFb"></div>';
    v.querySelector("#tkBack").onclick=()=>{currentTicket=null;viewTickets();};
    v.querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>{
      const ch=t.c[+b.dataset.ch];S.queue=S.queue.filter(q=>q!==t);currentTicket=null;
      const promoted=applyResult(ch,true);
      $("tkFb").innerHTML='<div class="feedback-box'+(ch[1]<15?" bad":"")+'">'+feedbackHTML(ch)+'<br><br><button class="btn small" id="tkNext" type="button">Back to queue</button></div>';
      $("tkNext").onclick=()=>viewTickets();
      log("Closed ticket '"+t.t+"' (+"+ch[1]+" XP)");if(!promoted)updateHUD();
    });
    return;
  }
  if(!S.queue.length){v.innerHTML="<h4>🎫 Ticket Queue</h4><p>Queue clear! 🎉 Walk around, help a teammate, or wait for the day to end — a fresh queue arrives tomorrow.</p>";return;}
  v.innerHTML="<h4>🎫 Ticket Queue — "+LEVELS[levelIdx()].name+"</h4>"+S.queue.map((t,i)=>'<button class="ticket-row" data-tk="'+i+'"><b>'+esc(t.t)+'</b><br><small>'+esc(t.cat)+" · "+esc(t.d.slice(0,72))+"…</small></button>").join("");
  v.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{currentTicket=S.queue[+b.dataset.tk];viewTickets();});
}
function viewCode(){
  const v=$("lapView");
  if(currentCode<0||currentCode>=CODE_TASKS.length||S.codeDone.includes(currentCode)){
    const avail=CODE_TASKS.map((t,i)=>i).filter(i=>!S.codeDone.includes(i));
    if(!avail.length){v.innerHTML="<h4>⌨️ Code Editor</h4><p>All practice snippets solved today. They reset tomorrow — real codebases are generous like that.</p>";return;}
    currentCode=avail[0];
  }
  const t=CODE_TASKS[currentCode];
  v.innerHTML="<h4>⌨️ Code Review Practice</h4><pre class='code'>"+esc(t.code)+"</pre><p>"+esc(t.q)+"</p>"+
    t.c.map((c,i)=>'<button class="ticket-row" data-cc="'+i+'">'+esc(c[0])+"</button>").join("")+'<div id="cdFb"></div>';
  v.querySelectorAll("[data-cc]").forEach(b=>b.onclick=()=>{
    const ch=t.c[+b.dataset.cc];S.codeDone.push(currentCode);const done=currentCode;currentCode=-1;
    const pr=applyResult(ch,false);
    $("cdFb").innerHTML='<div class="feedback-box'+(ch[1]<15?" bad":"")+'">'+feedbackHTML(ch)+'<br><br><button class="btn small" id="cdNext" type="button">Next snippet</button></div>';
    $("cdNext").onclick=()=>viewCode();log("Code practice #"+(done+1)+" done (+"+ch[1]+" XP)");if(!pr)updateHUD();
  });
}
function viewTerm(){
  const v=$("lapView");
  v.innerHTML="<h4>🖥️ Terminal</h4><div class='term-out' id='termOut'>WorkOS shell — click a command to run it.\n</div><div class='term-cmds'>"+
    TERM_CMDS.map((c,i)=>'<button class="btn small ghost" data-tm="'+i+'" type="button">$ '+esc(c.cmd)+"</button>").join("")+"</div>";
  v.querySelectorAll("[data-tm]").forEach(b=>b.onclick=()=>{
    const c=TERM_CMDS[+b.dataset.tm];const out=$("termOut");
    out.textContent+="\n$ "+c.cmd+"\n"+c.out.join("\n")+"\n";out.scrollTop=out.scrollHeight;
    if(!S.termDone.includes(c.cmd)){S.termDone.push(c.cmd);S.xp+=2;S.mins+=5;save();updateHUD();toast("+2 XP — terminal explored");}
  });
}
function viewChat(){
  const v=$("lapView");
  let evHtml="";
  if(activeEvent&&activeEvent.ev.type==="chat"){
    evHtml="<h4>⚠️ URGENT — needs a reply ("+Math.max(0,Math.ceil(activeEvent.deadline-S.mins))+" min left)</h4><p>"+esc(activeEvent.ev.d)+"</p>"+
      activeEvent.ev.c.map((c,i)=>'<button class="ticket-row" data-evc="'+i+'">'+esc(c[0])+"</button>").join("");
  }
  v.innerHTML="<h4>💬 Chat</h4>"+evHtml+CHAT_SEED.map(m=>'<div class="chat-msg"><b>'+esc(m.from)+":</b> "+esc(m.text)+"</div>").join("");
  v.querySelectorAll("[data-evc]").forEach(b=>b.onclick=()=>resolveEventPick(+b.dataset.evc,"chat"));
}
function viewMail(){
  $("lapView").innerHTML="<h4>✉️ Email</h4>"+MAIL_SEED.map(m=>'<div class="mail-row"><b>'+esc(m.subj)+'</b><br><small>from '+esc(m.from)+"</small><br>"+esc(m.body)+"</div>").join("");
}
/* ---------------- Random events ---------------- */
let activeEvent=null,nextEventIn=50+Math.random()*40; // real seconds until first event
function fireEvent(){
  const lv=levelIdx();
  const pool=EVENTS.filter(e=>lv>=e.minLv&&e!==lastEventType);
  const ev=pool[Math.floor(Math.random()*pool.length)];lastEventType=ev;
  activeEvent={ev:ev,deadline:S.mins+ev.timer};
  if(ev.type==="outage"){shake();document.title="🚨 SEV — SDE ARENA";}
  toast("⚠️ "+ev.t,true);log("EVENT: "+ev.t);updateHUD();
}
let lastEventType=null;
function expireEvent(){
  if(!activeEvent)return;const ev=activeEvent.ev;activeEvent=null;document.title="SDE ARENA — SDET to Principal";
  S.rep=Math.max(0,S.rep-7);save();updateHUD();
  toast("⏰ Missed: "+ev.t+" (−7 Rep)",true);log("Event expired: "+ev.t+" (−7 Rep)");
}
function resolveEventDialog(){
  const ev=activeEvent.ev;
  openDialog(ev.t,ev.d+" (⏱ "+Math.max(0,Math.ceil(activeEvent.deadline-S.mins))+" min left)",ev.c,ch=>{
    activeEvent=null;document.title="SDE ARENA — SDET to Principal";
    applyResult(ch,false);showDlgFeedback(feedbackHTML(ch),ch[1]>=20,"Back to the floor");
    toast("✅ Event handled: "+ev.t);log("Event resolved: "+ev.t+" (+"+ch[1]+" XP)");updateHUD();
  });
}
function resolveEventPick(i,fromApp){
  const ev=activeEvent.ev;const ch=ev.c[i];activeEvent=null;document.title="SDE ARENA — SDET to Principal";
  applyResult(ch,false);
  const v=$("lapView");
  v.innerHTML="<h4>Event handled</h4><div class='feedback-box"+(ch[1]<20?" bad":"")+"'>"+feedbackHTML(ch)+'<br><br><button class="btn small" id="evOk" type="button">Continue</button></div>';
  $("evOk").onclick=()=>showApp(fromApp==="chat"?"chat":"tickets");
  toast("✅ Event handled: "+ev.t);log("Event resolved: "+ev.t+" (+"+ch[1]+" XP)");updateHUD();
}
/* ---------------- Clock / day cycle ---------------- */
let lastTick=Date.now(),lastFrame=Date.now(),eventCountdown=0;
function gameLoop(){
  const now=Date.now();const dt=Math.min(0.05,(now-lastFrame)/1000);lastFrame=now;
  stepPlayer(dt);
  // NPC bubbles
  bubbleTimer-=dt;if(bubbleTimer<=0){bubbleTimer=14+Math.random()*10;
    if(Math.random()<0.75){bubble={npc:Math.floor(Math.random()*NPCS.length),text:NPC_LINES[Math.floor(Math.random()*NPC_LINES.length)]};setTimeout(()=>bubble=null,4500);}else bubble=null;}
  drawOffice();
  // station hint
  const near=nearStation();const hint=$("stationHint");
  if(near&&!modalOpen){hint.classList.remove("hidden");hint.textContent="📍 "+near.label+" — press E or click to use it";}else hint.classList.add("hidden");
  requestAnimationFrame(gameLoop);
}
setInterval(()=>{
  if(paused||modalOpen)return;
  S.mins+=1; // 1 real second = 1 game minute → 1 game hour ≈ 60 real seconds
  if(activeEvent){renderAlert();if(S.mins>=activeEvent.deadline)expireEvent();}
  if(S.mins>=17*60){endDay();return;}
  eventCountdown+=1;
  if(!activeEvent&&eventCountdown>=nextEventIn){eventCountdown=0;nextEventIn=55+Math.random()*50;fireEvent();}
  save();updateHUD();
},1000);
let dayEnding=false;
function endDay(){
  if(dayEnding)return;dayEnding=true;
  if(activeEvent)expireEvent();
  modalOpen=true;$("dayModal").classList.remove("hidden");
  $("sumDay").textContent=S.day;
  $("sumBody").innerHTML="<p>🎫 Tickets closed today: <b>"+S.todayClosed+"</b><br>⭐ XP earned today: <b>"+S.todayXp+"</b><br>🎓 Level: <b>"+LEVELS[levelIdx()].name+"</b> ("+S.xp+" XP total)<br>💚 Reputation: <b>"+S.rep+"</b></p>"+(S.rep<35?"<p>⚠️ Reputation is low — your manager suggests revisiting the SOP Handbook before taking on Sev events.</p>":"<p>Another day in the Arena. The queue resets tomorrow.</p>");
  log("Day "+S.day+" ended: "+S.todayClosed+" tickets, +"+S.todayXp+" XP");
}
$("nextDayBtn").onclick=()=>{
  $("dayModal").classList.add("hidden");modalOpen=false;dayEnding=false;
  S.day++;S.mins=9*60;S.todayClosed=0;S.todayXp=0;S.usedHelp=false;S.usedDesign=false;S.usedServer=false;S.usedManager=false;S.codeDone=[];S.termDone=[];
  buildQueue();player.x=170;player.y=320;eventCountdown=0;save();updateHUD();
  log("Day "+S.day+" started. Fresh queue in the laptop.");toast("🌅 Day "+S.day+" — 9:00 AM");
};
/* ---------------- Station quick buttons ---------------- */
$("stationBtns").innerHTML=STATIONS.map(st=>'<button class="btn ghost" data-st="'+st.id+'" type="button">'+st.label+"</button>").join("");
document.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>walkTo(stationById(b.dataset.st)));
/* ---------------- Init ---------------- */
load();updateHUD();
log("Welcome to SDE ARENA v2. Walk to your laptop desk to open the ticket queue.");
if(S.day===1&&S.xp===0)toast("🚶 Click your laptop desk to start working tickets!");
requestAnimationFrame(gameLoop);
