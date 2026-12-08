# CareerNova product and architecture audit

**Scope:** source and schema review of the landing page, workspace routes, shared components, API routes, Supabase migrations, and current CI workflow. No production site or browser was opened. Findings describe what the code does today; provider inventory, production analytics, user interviews, revenue, and live deployment behavior were not accessible in this code-only audit.

## Product thesis

CareerNova already has the pieces of a useful career workflow: profile and resume context, AI career analysis, role hypotheses, resume feedback, interview practice, learning recommendations, an application tracker, goals, network records, and outcomes. Its strongest differentiation is the connection of personal evidence to a next career action. It should win as a **role-to-offer execution system** that remembers user context and learns from outcomes, rather than as a generic AI chat, job board, or course catalog.

## Page-by-page audit

| Page | Current implementation and 5-minute gain | Friction / confusing points | AI and personalization gaps | Return loop | Payment opportunity | Competitive risk | Priority |
|---|---|---|---|---|---|---|---|
| Landing | Explains role → evidence → gap → action, with sample value and signup. A visitor can understand the intended workflow quickly. | Illustrative scores may feel like product output; broad audience and outcomes are not proven with user evidence. | No visitor-specific preview or proof of results. | No useful action before account creation. | Later premium role-specific plan; first prove activation. | LinkedIn has reach; ChatGPT has flexible chat. Landing needs a concrete outcome and evidence. | P1 |
| Onboarding | Resume upload or voice/text goal invokes AI; saves profile, analysis, paths, roadmap, and courses. | Text path requires 20 characters; voice uses browser speech support and locale defaults; portions of UI remain English. | No confidence/clarification step for ambiguous extraction; no async progress or recovery if only part of persistence succeeds. | Generated plan is not fully rehydrated on the onboarding route. | Pro resume/career analysis only after repeat value is proven. | ChatGPT can analyze a resume; CareerNova advantage is saved, connected action. | P0 |
| Dashboard | Aggregates readiness, skills, resume/interview scores, goals, tasks, career paths, daily plan and weekly review. | Metrics can be empty until separate tools are used; several tasks send the user to a form/tool rather than complete an action inline. | Not enough live role or course recommendations; repetitive default tasks; no confidence/explanation for composite score. | Daily missions and weekly summary exist, but no delivered reminders; mission date is UTC. | Premium coaching / advanced progress reports after outcomes are measured. | LinkedIn has feed/jobs; dashboard must drive action, not just display stats. | P0 |
| Career Explorer | AI analysis and role hypotheses stored as career assessments. | Separate analysis/matches flows need free text; career hypotheses are not live openings. | No low-friction resume-first refresh, confidence/assumptions, or direct bridge from a gap to a role search. | Assessments persist, but recent result history is not surfaced consistently. | Paid deeper analysis only if it improves interviews/applications. | ChatGPT can brainstorm paths; saved profile-to-action loop differentiates. | P1 |
| Resume Studio | PDF/text upload, role-targeted AI feedback, scores, rewrites, gaps and keywords; review is persisted. | Target role is typed; upload/review is a separate flow from job tracker; generated score can look more precise than evidence supports. | No one-click reuse of selected resume or review in a saved job fit check; no before/after outcome learning. | Saved reviews improve dashboard metrics, but prior review is not clearly surfaced in tool. | Pro tailored resume packs or human review after conversion validation. | ChatGPT can rewrite; CareerNova can connect rewrite to a real job and outcome. | P0 |
| Interview Practice | Text-answer review with question type, scores, feedback, stronger answer, and follow-up; global dictation can populate text. | It is not a live voice interview; user must compose answer and context. | No speech delivery analysis, adaptive follow-up session, or role-specific question selection from saved application. | Sessions persist and interview intelligence records outcomes/feedback use. | Paid interview packs or coaching sessions if score improvement is demonstrated. | ChatGPT voice is easy to access; CareerNova must ground practice in target roles and track improvement. | P1 |
| Learning Hub | Personalized recommendations from latest assessment plus curated external resources; users track saved/started/completed. | Static generic resources coexist with personalized recommendations; completion is self-reported; recommendation can be empty before assessment. | No course quality/price validation, time budget sequencing, or proof that a course closed a job requirement. | Progress saved, but no scheduled nudges or milestone loop. | Affiliate referrals, premium learning plans; disclose paid placement and test trust. | Coursera owns course depth; CareerNova should recommend only what closes a specific role gap. | P1 |
| Goals | Users create goals and can mark progress; goal data feeds dashboard. | Requires title/category; “Mark a step done” adds a flat 10% regardless of effort or evidence, reducing trust. | AI should turn a goal into a small next action and update progress from completed work where possible. | Progress is stored but no meaningful review/celebration or evidence. | Paid accountability / coach review only after engagement proof. | Notion/goal trackers are flexible; CareerNova advantage is career-specific action. | P1 |
| Applications / Jobs | Role keyword/location/remote search opens LinkedIn, Indeed, or Google; saved jobs can get fit review and application drafts; pipeline tracks stage/follow-up. | External search results must be copied back; saving still asks company/title/details and pasted description. Search is not an in-app listing feed. | No import from URL, resume-aware match score at discovery, dedupe, freshness, or automatic stage reminders. | Pipeline, next action and follow-up dates are strong foundations; no reliable reminder delivery. | Pro application kits, high-volume tracking, human coaching; avoid charging for basic access to one’s data. | LinkedIn owns listings/network. CareerNova must save time with job-to-evidence-to-interview workflow. | P0 |
| Network | Manual contacts, conversations, relationship types, referrals and follow-up dates. | Data entry resembles a lightweight CRM; there are no recommended people. | No AI-prepared outreach from saved role/context or prompt for meaningful follow-up. | Follow-up dates exist, but no delivered notifications. | Premium outreach preparation/coaching, not contact storage. | LinkedIn has the graph; CareerNova should turn a target role into a thoughtful warm-intro action. | P2 |
| Outcomes / Insights | Career OS views connect application, interview, offers, feedback-use and reported outcomes; insights show job-search activity. | Relies on user-entered status/outcome and enough records; causality may be implied by small samples. | No calibrated funnel benchmarks or detected bottlenecks tied to suggested experiments. | Interview outcomes and weekly reporting create a review loop. | Premium analytics/coaching if it improves conversion; only aggregate with privacy safeguards. | LinkedIn analytics are limited, but user must trust CareerNova’s data use. | P1 |
| Profile | Profile context edit, resume link, language/theme, home reminder toggles, career-memory privacy, export and delete account. | Large form and comma-separated skills/interests; language provider supports six codes but page/UI translation is partial. Settings are bundled into Profile. | Resume extraction could prefill fields; no completeness guidance tied to recommendations. | Profile data personalizes other tools; preference toggles currently control display more than actual notifications. | Not a direct pay surface. Paid features must never gate export/delete/privacy. | ChatGPT/LinkedIn have mature profiles; CareerNova’s value is portable career context. | P0 |
| Settings (in Profile) | Language, theme, reminder visibility, memory privacy, export/delete. | Hidden within Profile; “reminders” are dashboard visibility toggles, not notification delivery. | No clear AI/data controls by feature or language coverage indicator. | Preference state persists, but no reminder channel. | No monetization; privacy is trust and conversion infrastructure. | Users expect settings to be findable and controls to work as described. | P0 |
| AI Coach | Mode-based coach, analysis, matches, roadmap, interview; prompt includes profile, selected language, and pathname. | One-shot textarea experience; min length 10; no conversation history; page context is just route text. | No structured contextual data, voice-native session, tool actions, or transparent memory controls per response. | AI outputs are saved for some modes, but roadmap previously wasn't restored on revisit. | Pro usage caps, role-specific coaching, human escalation after willingness-to-pay test. | ChatGPT is the strongest substitute; persistent career evidence and execution must be obvious. | P0 |

## Architecture and trust findings

- Next.js App Router separates workspace pages and authenticated API routes; Clerk identifies users and a server-only Supabase service role accesses per-user rows. Review row filters carefully because the service role bypasses RLS.
- Existing migrations cover profiles/preferences, learning progress, career memories, jobs, interviews, assessments, roadmaps, and events. The highest-return change in this pass needs no schema migration.
- Onboarding persists profile, assessment records, and roadmap through separate writes; a later write failure can leave partial state. Add idempotency/transactional orchestration before expanding onboarding.
- Resume content is sent for analysis and review output is stored; clearly communicate retention and avoid storing raw resume text unless users explicitly choose it.
- Localization is partial: stored selection and AI language prompt exist, but many page strings and speech locales remain English/default. Do not claim full localization until translated UI and QA exist for all six languages.
- Speech recognition is browser-dependent dictation, not universal voice support. Interview UI is text-first. Label capabilities honestly and provide keyboard alternatives.
- The CI workflow runs typecheck/build on PRs and pushes to `ui-redesign`; no Vercel integration is represented in source.

## Top 10 product improvements (ranked)

1. Make the career plan durable and immediately visible on return; show current plan, progress, and next action.
2. Import a job from its URL and prefill company, title, location, and description; preserve user review before saving.
3. Connect a saved role to the latest resume evidence and gaps; show fit with evidence and uncertainty, not an unexplained score.
4. Turn each skill gap into one short, vetted lesson/project and then re-check role readiness.
5. Make the dashboard a single daily action queue based on deadlines, role stage, and user time budget.
6. Reuse profile/resume context across tools; ask only for missing, high-impact details.
7. Replace arbitrary goal increments with completed actions and evidence-linked progress.
8. Make interview practice adapt to a selected saved job and persist a multi-turn session.
9. Add delivered reminders only after users opt in and select frequency/channel.
10. Finish accessibility, mobile checks, localization, and truthful AI confidence/limitations across key journeys.

## Top 10 retention improvements

1. One meaningful next action on Home, tuned to available minutes.
2. Application follow-up reminders users can control.
3. Weekly review showing roles advanced, interviews practiced, gaps closed, and the next bottleneck.
4. Roadmap tasks with completion state and visible evidence of progress.
5. Revisit saved jobs with changed stage/deadline and a suggested action.
6. Role-specific interview practice between application and interview stages.
7. Skill gap → short lesson → evidence/project → role-fit recheck loop.
8. Store user-approved interview stories once and reuse with privacy controls.
9. Celebrate real milestones (application submitted, skill evidence added, interview advanced), not logins.
10. Let users snooze, pause, or reset a plan so streak mechanics do not shame them.

## Top 10 monetization opportunities (hypotheses to test)

1. Free core plan; paid role-specific resume and application kit for a selected job.
2. Pro plan for multiple active target roles, deeper job matching, and saved plan history.
3. Interview practice packs with role-specific adaptive sessions and progress report.
4. Optional human resume/interview review with transparent pricing and turnaround.
5. Small-group or 1:1 career coaching marketplace, with quality controls and clear boundaries.
6. Learning referral revenue for courses users already need; disclose affiliate relationships.
7. Premium job-search analytics after meaningful sample sizes, without overstating causality.
8. Cohort or university/employer licensing with privacy-safe aggregate outcomes.
9. Resume versioning and tailored application materials for active roles.
10. Employer/recruiter workflows only after candidate trust and user outcomes are proven; never sell identifiable profile data by default.

## Top 10 investor concerns

1. No verified activation, retention, conversion, or placement data included in the codebase.
2. The core job-discovery action hands users to incumbent sites and asks them to copy work back.
3. ChatGPT can reproduce generic advice; persistent evidence and measurable execution must be the wedge.
4. LinkedIn owns jobs, identity, and network distribution.
5. Coursera owns course inventory and completion; a generic curated library is weak differentiation.
6. AI readiness/fit scores risk false precision and user trust issues.
7. Multilingual claims exceed current UI translation coverage.
8. Voice experience depends on browser support and is currently dictation, not voice-first workflow.
9. Notification preferences do not yet guarantee delivered reminders; retention loop may be aspirational.
10. No paid plan, billing, unit economics, or willingness-to-pay evidence in the inspected app.

## Top 10 PMF experiments

1. Resume-upload activation test: measure time to first useful plan, completion rate, and return within 7 days.
2. Job URL import prototype vs manual tracker: compare time-to-save and role-fit completion.
3. Concierge pilot for one cohort (e.g., early-career software roles); measure interviews per qualified application.
4. A/B compare generic career advice with evidence-grounded role-specific advice; track usefulness rating and action completion.
5. Test a single weekly review against the current daily/weekly dashboard; measure week-2 retention.
6. Offer a paid application kit to active job seekers; measure purchase intent, conversion, refund requests, and outcome quality.
7. Test a short course/project recommendation against a course list; measure started and completed learning tied to a role.
8. Compare one-tap saved job actions with external search handoff; measure saved jobs and applications started.
9. Interview practice pilot: pre/post confidence and blind rubric score on repeated answers.
10. Test multilingual onboarding with native speakers; measure completion and comprehension separately by language.

## Highest-ROI implementation from this audit

**Restore the latest saved roadmap automatically on the Roadmap page.** Existing roadmap rows were already written to Supabase, but the client only held the just-generated result in memory. This fix uses the existing schema, reduces repeat effort, and reinforces the core plan → action → progress loop. No migration is needed.

## Business and outcome view

- **Business impact:** improves reuse of prior AI work and provides a foundation for a future paid progress/coaching experience; revenue impact remains unproven until tested.
- **Retention impact:** removes a dead-end on return and makes a previously earned plan available for action.
- **PMF impact:** strengthens the differentiated workflow from career goal to sequenced plan; it does not yet prove job placement lift.
- **Revenue impact:** indirect; monetize only after measuring plan use, task completion, and conversion willingness.

