# Name Race: Product Requirements Document

**Status:** Draft for product and engineering review\
**Date:** 2026-12-05\
**Scope:** The existing five-question, live nickname workshop app\
**Approval:** Product owner and release operator to be assigned

## 1. Executive summary

Name Race is a lightweight, host-led workshop activity. Participants join from
their phones using a QR code or link, consent to display a nickname, and answer
five easy-English questions. Correct answers advance colored cars. Code ranks
entries by score and then total correct-answer time, and displays the leading
three entries on a named podium.

The product demonstrates responsible AI-assisted development through a reusable
Skill, real MCP calls, and an optional, tightly bounded AI commentator. It must
remain fully usable without a model key or a successful model request.

The first priority is a dependable, understandable live activity for up to
120 browser entries, not a competitive examination or a general-purpose quiz
platform. Human control, minimal data collection, and truthful feedback take
precedence over automation and spectacle.

### Requirement status

- **Baseline:** Behavior supported by the inspected implementation. This is not
  a claim that every deployment or browser has been independently verified.
- **Proposed:** A best-practice improvement or measurable release target requiring
  approval and evidence before it is treated as delivered.
- **P0:** Required for a safe, correct workshop release.
- **P1:** Recommended usability or operational improvement; not implemented by
  this document.

This document specifies requirements; it does not authorize infrastructure
changes, new data collection, or a broader production launch.

## 2. Problem and opportunity

Workshop audiences need an immediate, low-friction way to participate and see
their learning reflected on screen. Facilitators need to control pacing, explain
answers, moderate displayed names, and recover from ordinary browser or network
interruptions without losing committed results.

A conventional quiz can obscure timing rules or imply that AI chooses outcomes.
Name Race should make the opposite explicit: participants answer, the host
controls the session, code calculates results, and AI can only add optional
commentary based on anonymous facts.

## 3. Users and jobs to be done

| User | Job | Successful outcome |
| --- | --- | --- |
| Participant | Join quickly without an account or private identity data | A consented nickname and recognizable personal car appear |
| Participant | Answer once and know whether the answer was saved | An explicit receipt appears; reload preserves the committed choice |
| Participant | Understand the result | Revealed grades, points, progress, and tie rules agree |
| Host/facilitator | Run the activity at the audience's pace | Reviewed START, CLOSE, and NEXT actions control all five questions |
| Host/facilitator | Keep the room appropriate | Unsuitable entries can be removed before START |
| Release operator | Rehearse, operate, and clean up safely | Verified HTTPS deployment, persistent state, and room deletion |
| Workshop builder | Understand Skills, MCP, and bounded agents | Static guide context and actual runtime traces are distinguishable |

Assumptions: participants have a supported browser and network access; a visible
projector is helpful but not necessary; the host explains timing and answers.
One browser entry is not evidence of one real person.

## 4. Goals, non-goals, and scope

### Goals

1. Let up to 120 entries join a waiting room without accounts or model access.
2. Complete five host-paced questions with deterministic, explainable scoring.
3. Preserve committed registration and answer state across reloads and supported
   single-owner restarts.
4. Keep open-question grades private through every public API and UI surface.
5. Make host review, privacy boundaries, errors, and actual tool activity visible.
6. Support phone participation and projector viewing without relying on color
   or animation alone.

### Non-goals

- Verified identity, anti-cheat certification, proctored exams, gambling, or
  prize eligibility.
- AI-generated grading, winner selection, moderation, or room control.
- Custom question editors, arbitrary question counts, automatic progression,
  late joining during a running quiz, accounts, or cross-room profiles.
- Multi-instance or multi-writer operation with the current file store.
- Long-term participant analytics, public result archives, or exports of names.
- Concealing answer keys in the public teaching repository.

### Release scope

**P0 baseline:** QR/link joining, consent, host login for public hosting,
pre-start moderation, five questions, immutable answers, private grades until
CLOSE, code-owned rankings, podium, reset/delete/expiry, real runtime MCP,
read-only guide MCP, and optional bounded commentary.

**P1 proposed:** quantified accessibility and usability acceptance, explicit
connection-state guidance, privacy-safe operational metrics, throttling for
public endpoints, and a documented incident/recovery rehearsal.

Any expansion beyond these boundaries requires a separate reviewed scope.

## 5. Core user journeys

### 5.1 Prepare and invite

1. Operator rehearses the deployment, health check, and separate host/phone flows.
2. Host logs in privately on public hosting and creates a fresh room.
3. Host shares only the QR code or canonical join link, never credentials.
4. Participant enters a valid nickname and explicitly accepts display consent.
5. Participant sees their own entry; host sees the roster and latest arrivals.
6. Host reviews names and removes unsuitable entries while the room is waiting.

The two-hour room lifetime starts at creation, not at START or RESET. Create
rooms shortly before the session.

### 5.2 Answer and reveal

1. Host reviews the entry count, types START, and opens question one.
2. Participant selects one of four options. The UI explains that a saved answer
   cannot change.
3. A successful response confirms the saved choice without disclosing its grade.
4. Host reviews the answer count and types CLOSE.
5. The grade, correct choice, explanation, earned points, and car progress become
   visible.
6. Host types NEXT to open the next question; repeat through question five.

Closing question five finishes the quiz. There is no NEXT after question five
and no automatic CLOSE when all entries have answered.

### 5.3 Finish, repeat, and delete

1. Display the leading three entries with names, ranks, scores, and total
   correct-answer times.
2. Explain shared ranks and the effect of network and polling delay.
3. If repeating, host reviews RESET: retain nicknames, clear answers and scores,
   and reopen registration within the original expiry.
4. Otherwise, host reviews DELETE: immediately remove the room's persisted data
   and invalidate its link.

### 5.4 Optional AI and builder guide

- With AI disabled, the game works normally and identifies AI as OFF.
- With AI configured, only the host can request commentary.
- The model receives the selected room code and an anonymous summary, requests
  one permitted read, and chooses a validated style and actual phase.
- Code renders the factual commentary. A server-side freshness read rejects a
  result if the relevant summary changed during the request.
- Model errors remain errors; ordinary non-AI game operation is not represented
  as successful model reasoning.
- The separate guide MCP serves static rules, build steps, and guide UI. It
  neither reads nor changes live rooms; client rendering support is separate
  from tool/resource availability.

## 6. Functional requirements

All requirements in this section are **P0 baseline**.

| ID | Requirement | Acceptance condition |
| --- | --- | --- |
| FR-01 | Create an isolated, host-created room | New room is waiting, empty, capacity 120, and has a join link and expiry |
| FR-02 | Enforce nickname validity and consent | Require explicit consent; normalize nicknames; accept 1-24 Unicode characters under the existing letter/mark/number/space/dot/hyphen/underscore rules; reject invalid or case-insensitive duplicate names |
| FR-03 | Enforce capacity and browser identity | 120 distinct joins succeed; entry 121 fails without mutation; the same browser/name retry returns its existing entry; a changed name is rejected |
| FR-04 | Close registration during play | A new entry cannot join after START; an existing browser can reconnect |
| FR-05 | Review host mutations | START/CLOSE/NEXT/RESET/REMOVE/DELETE require host authority, exact confirmation, and the reviewed controlVersion |
| FR-06 | Enforce the state machine | Reject empty START, NEXT before CLOSE, repeated CLOSE, NEXT after question five, RESET before finish, and REMOVE outside waiting |
| FR-07 | Accept one answer per question | Validate browser proof, room, round, question, and choice; identical retries are idempotent; different second choices fail |
| FR-08 | Own timing at the server | HTTP adapter records receipt time after request validation and before queued MCP/storage processing; client timestamps are not accepted |
| FR-09 | Hide current-question grades | While open, own correctness, correctChoice, and explanation are null; scores, ranks, and accumulated times exclude the current answer |
| FR-10 | Score and rank deterministically | Reveal adds 100 points per correct answer and 20% track progress; incorrect or unanswered questions add zero |
| FR-11 | Show inclusive results | Rank all entries; display at most 12 latest/leading cars, a separate own car, the full roster, and up to three podium entries |
| FR-12 | Reset and delete explicitly | RESET keeps entries but clears quiz results; DELETE removes room state; neither silently succeeds on a stale controlVersion |
| FR-13 | Persist and expire responsibly | Atomic committed writes survive supported restarts; expired rooms become inaccessible after two hours; cleanup runs at startup and while active |
| FR-14 | Report failures honestly | Invalid, unauthorized, stale, missing, corrupt, and failed requests show errors rather than fabricated success or silent room reset |
| FR-15 | Keep AI bounded | No nicknames, viewer keys, host credentials, individual answers, or answer keys reach the model; deny unauthorized tools, rooms, extra reads, invalid phase/style, and stale commentary |
| FR-16 | Separate guide and runtime | Guide exposes only static read-only tools/resources; live mutations occur through the runtime broker, not the guide or model |
| FR-17 | Show actual safe traces | Label human and agent call/result pairs; remove viewer keys and broker authority; never fabricate results |

### Scoring contract

For each revealed question:

```text
score = correctAnswers * 100
progressPercent = correctAnswers * 20
answerTimeMs = sum(serverReceivedAt - questionOpenedAt for correct answers)
order = score descending, then answerTimeMs ascending
```

Wrong and unanswered questions do not contribute to the time total. Exact
score/time ties share a competition rank, for example 1, 1, 3. Stable entry order
determines display slots among exact ties; it is not an additional merit rule.
The podium shows three entries, not every entry tied within three rank values.
Shared first place must be described as shared, even if only three cars fit.

If nobody earns points, show "No correct answers" rather than declare a winner.
Zero-score entries may still appear in the ranked podium.

### State and concurrency contract

| Current state | Valid host transition | Result |
| --- | --- | --- |
| Waiting with at least one entry | START | Running; question 1 open; new round |
| Running; question open | CLOSE | Reveal question; question 5 also finishes |
| Running; question closed; question 1-4 | NEXT | Next question opens; new server opening time |
| Finished | RESET | Waiting; retained entries; cleared results |
| Waiting | REMOVE | Selected entry removed |
| Any accessible room | DELETE | Room removed |

Successful joins and host mutations advance both read version and
controlVersion. New answer receipts advance read version only; identical answer
retries do not advance either. Thus incoming answers do not invalidate a reviewed
CLOSE, while a competing host mutation does.

The runtime serializes operations. An HTTP receipt does not reserve acceptance:
if CLOSE takes effect before an answer is processed, the unsaved answer is
rejected. Do not silently substitute phone time or reopen a question.

## 7. UX and accessibility

### Baseline expectations

- Plain English, clear question number, answer count, saved-choice feedback,
  and host-controlled waiting states.
- A QR invite without displaying the raw join URL in the host interface.
- Review dialogs describe consequences and require the exact action word.
  Cancel/Escape restores focus without changing state.
- Text identifies each racer, score, rank, and progress; car color is supplemental.
- Reduced motion removes transitions without hiding earned progress.
- Errors are visible; status updates and question navigation support assistive
  technology.

### Proposed P1 acceptance targets

These are testing targets, not a claim of WCAG conformance:

1. Evaluate WCAG 2.2 AA for all host and participant journeys, including contrast,
   accessible names, error identification, focus visibility, and status messages.
2. Complete joining, answering, and host reviews with keyboard only; no focus
   trap except the intentional modal; polling must not repeatedly steal focus.
3. Test a screen reader on one desktop and one phone platform. Announce saved
   answers, reveals, and podium results without reading the entire roster on
   every poll.
4. No horizontal overflow at 375, 768, 1024, and 1440 CSS pixels; test zoom and
   long valid nicknames. Primary touch controls should target at least 44 x 44
   CSS pixels.
5. Communicate reconnecting, failed submission, and room expiry distinctly.
   Never label an unacknowledged answer "saved"; after an ambiguous failure,
   reconcile the same choice with the server before inviting another action.
6. Test current stable Chrome, Edge, Firefox, and Safari, plus Android Chrome
   and iOS Safari. Record exact browser versions in release evidence.

## 8. Privacy, permissions, and public-hosting safeguards

### Data inventory and boundaries

| Data | Purpose and visibility | Retention/boundary |
| --- | --- | --- |
| Nickname, entry ID, anonymous label, car hue | Display and moderation; visible to anyone with the room link, not just the host | Room lifetime; never sent to AI |
| Browser viewer key | Proves access to one's entry through an HttpOnly cookie | Hash stored in room data; key excluded from visible traces and model requests |
| Choices, correctness, elapsed times | Grade and rank | Stored in room; open-question grades and raw individual elapsed values are not exposed publicly |
| Room code, phase, counts, anonymous leaders | Room routing and bounded commentary | Model receives room code and anonymous summary, not full room snapshots |
| Host password/session and broker authority | Authorize host/server operations | Private configuration/cookies/process context; never model or browser trace data |
| Model API key | Optional provider access | Private server environment; not a browser setting or URL parameter |

Nicknames are public display data, not confidential because they are aliases.
Consent wording must disclose room visibility and ask users not to enter private
information. Users who decline can observe without registering. Host deletion
and expiry remove application room data; they cannot retract screenshots,
recordings, or copies made by viewers.

### P0 baseline safeguards

- Public hosting requires exact HTTPS origin and a private host password of at
  least 16 characters. Loopback-only local operation must not be tunneled publicly.
- Require origin/host validation, strict input schemas, JSON content type, an
  8 KB request body limit, and secure cookie settings on public hosting.
- Serve the app with restrictive content policy and no-store responses.
- Keep host credentials off projectors and recordings; traces may contain
  consented names and submitted choices, so they are not anonymous telemetry.
- Do not commit secrets or room files, or send them to a coding/model service.
- Keep a single app instance and one runtime owner of the data directory.

### Proposed P1 safeguards before wider public exposure

- Add reviewed login and mutation throttling with visible retry guidance,
  accounting for many workshop phones sharing one NAT address.
- Define room-creation quotas and capacity monitoring; 120 is a per-room cap,
  not a promised global concurrency limit.
- Review provider data handling, billing, quotas, and organizational approval
  before enabling the live commentator.
- Define operator-only access to logs, redaction, and log retention. Do not
  collect raw request bodies, cookies, passwords, choices, or nicknames for
  analytics.
- Document browser-entry abuse and the limits of pre-start moderation; do not
  advertise identity verification or continuous moderation.

## 9. Architecture and operational requirements

```text
Phone / host browser
    -> HTTP adapter: identity, permissions, input validation, receipt timestamp
    -> private runtime MCP broker: tool calls and validated results
    -> code-owned RaceStore: state, grades, rankings
    -> single-owner file repository: atomic persistence and expiry

Host commentary request
    -> bounded model loop -> anonymous summary read only
    -> validated style/phase -> code-rendered factual response

Builder's guide MCP (--guide)
    -> static rules, steps, and guide UI; no live state access
```

### Baseline operational constraints

- `/healthz` checks runtime MCP responsiveness, not merely HTTP availability.
- Persistent Azure app storage must live outside the deployment package.
- Do not deploy during a live race or enable multiple writers. Atomic writes
  are not a distributed lock.
- Corrupt room data fails explicitly and is not silently replaced.
- Preserve supported legacy room compatibility: waiting rooms upgrade at START;
  legacy races can finish, then RESET upgrades without removing names.
- Change only the explicitly approved game app/resources; never modify or delete
  a shared hosting plan.

### Proposed performance and reliability gates

| Measure | Target | Verification |
| --- | --- | --- |
| Capacity correctness | Exactly 120 entries; no entry 121; no duplicated/lost committed answers | One room, 120 distinct cookie identities, all 600 answers across five questions |
| Full-room read latency | p95 <= 2,000 ms for a burst of 120 completed-room reads | Measure request start through complete response on the intended hosting configuration |
| Answer acknowledgment | p95 <= 3,000 ms under a 120-answer burst, excluding intentional failures | Measure click/request through successful receipt; report client network and queue effects |
| End-to-end propagation | p95 <= 5,000 ms from accepted join/host mutation to observing it in an active second browser | Include polling interval and network delay; measure separately from API latency |
| Persistence | No loss of acknowledged joins/answers in a supported owner restart | Restart in rehearsal, reconnect with the same cookies, compare committed state |
| Safe degradation | Quiz completes with AI disabled or failed; no invented AI result | Test no key, timeout, HTTP failure, malformed output, and stale summary |

The documented earlier rehearsal measured 1,898 ms p95 for a 120-read burst.
That is a historical observation, not a hosting guarantee or evidence for write
latency. Re-measure these proposed targets with declared hardware/plan, browser,
network, sample size, and percentile method. Repeat at least three times and
report failures and maximums, not just averages.

No multi-room scale, uptime SLA, or professional timing fairness is promised.
Set those only after separate capacity and architecture work.

## 10. Success metrics and measurement plan

All targets below are **proposed** and require owner approval. Collect only
anonymous aggregates in rehearsals initially; instrumentation is separate work.

| Outcome | Metric and definition | Initial target |
| --- | --- | --- |
| Fast participation | Time from join page loaded to acknowledged registration, excluding host waiting | Median <= 30 seconds in an observed usability rehearsal |
| Clear answer receipt | Participants able to identify saved versus pending/failed state without help | >= 90% in a moderated test of at least 10 users |
| Successful session | Rehearsed sessions reaching question-five CLOSE without operator intervention or lost committed state | 3 consecutive successful 120-entry technical rehearsals |
| Correct results | Final scores/times/ranks match independently expected fixtures | 100%; a single mismatch blocks release |
| Safe privacy boundary | Model request fixtures and visible traces contain no credential/viewer-key leaks; model requests contain no names/answers | Zero leaks across adversarial tests |
| Honest optional AI | Failed model attempts remain distinguishable from successful live calls | 100% of tested failure cases |
| Cleanup | Deleted rooms are inaccessible and their application room files are absent | 100% of explicit deletion rehearsals |

For any later analytics, define event purpose, aggregation, access, and retention
before collecting it. Do not add third-party tracking or persistent person/device
identifiers merely to measure these targets.

## 11. Acceptance and verification matrix

| Scenario | Required evidence |
| --- | --- |
| Registration | Consent required; invalid/duplicate names rejected; 120 accepted; 121 rejected; same-cookie reload and join retry preserve identity |
| Host permissions | Separate unauthenticated participant cannot create/control/delete/request commentary; forged broker proof rejected |
| Full quiz | One-entry and multi-entry runs complete all five questions; wrong/unanswered cases score zero; correct cars advance 20/40/60/80/100% |
| Grade privacy | During every open question, inspect guest, participant, host, summary, and visible result shapes; no current grade/key/time leakage |
| Timing | Reject phone timestamps; prove HTTP receipt time precedes broker/storage queue delay; check round and question bounds |
| Immutable answers | Identical retry returns saved choice without mutation; changed choice fails; stale round and unsaved late answer fail |
| Concurrency | Open CLOSE review, accept answers, then CLOSE successfully with the reviewed controlVersion; competing host mutation makes review stale |
| Rankings | Higher score beats faster lower score; correct-answer time breaks score ties; exact ties share ranks; all-zero run declares no winner |
| Display limits | All 120 ranked; projector limited to 12; own car available; podium limited to three entries with shared-rank wording |
| Recovery and cleanup | Reload and runtime reconnect preserve committed state; supported legacy upgrade works; corrupt data fails; expiry and DELETE remove access |
| Accessibility | Separate host and participant keyboard, screen reader, phone, zoom, and reduced-motion checks with recorded results |
| MCP authenticity | Real stdio call/result pairs for join, answer, host transitions, and summary; guide tools/resources remain static and isolated |
| Optional AI | Scripted provider tests with real MCP plus a separately approved live-provider rehearsal if AI is advertised as live |
| Deployment | HTTPS health, private login, canonical QR/link, separate-browser participation, final podium, and deletion on the intended app |

Automated baseline command:

```powershell
npm run check
```

This builds TypeScript and guide assets, runs the existing tests, and checks
browser JavaScript syntax. It does not prove accessibility, visual correctness,
live model access, supported-client guide rendering, or deployment readiness.
Inspect actual runtime results; do not replace missing evidence with a narrative.

## 12. Delivery and release gates

| Gate | Required outcome | Accountable role |
| --- | --- | --- |
| G0: Product review | Approve baseline, proposed targets, excluded scope, consent wording, and tie/display behavior | Product owner + facilitator |
| G1: Engineering correctness | Passing checks and fixtures for capacity, privacy, timing, concurrency, persistence, and authorization | Engineering owner |
| G2: Experience rehearsal | Separate host/phone walkthrough, accessibility checks, full quiz, reset, and delete | Facilitator + QA/accessibility reviewer |
| G3: Operations readiness | Approved single-owner HTTPS app, storage, private credentials, load evidence, incident/cleanup runbook | Release operator |
| G4: Optional AI readiness | Approved provider use, rehearsed live call/result, bounded-tool and visible-error evidence | AI integration owner |

G4 is optional: release with AI OFF if it is not satisfied. P0 failures block
release. Unmet P1 targets must be recorded with an owner and an explicit decision;
do not quietly market them as delivered.

Release evidence should record date, revision, runtime, configuration without
secrets, test outcomes, measurements, limitations, and cleanup confirmation.
Avoid deployments mid-session; rehearse compatibility and recovery on isolated
data before updating the approved app.

## 13. Risks and mitigations

| Risk | Mitigation and residual limit |
| --- | --- |
| Network/polling latency changes ordering | Use server receipts and disclose delay; do not claim equal network conditions |
| Multiple browsers or known public answers distort competition | State browser-entry and public-source limits; no exam/prize claims |
| Offensive or personal nickname appears publicly | Explicit display consent and pre-start host review; moderation is not continuous |
| Host acts before a queued answer commits | Explain that only saved answers count; deterministic serialized state; rehearse bursts |
| Host password appears on projector or recording | Private setup and login rehearsal; share only join links; rotate if exposed |
| Shared-plan capacity or broker queue causes delay | Rehearse intended load; monitor aggregate failures; retain one owner; avoid SLA claims |
| Restart, update, or corrupt storage interrupts session | Atomic persistence and compatibility tests; no mid-race deployment; visible errors and recovery guidance |
| AI invents facts, calls tools, or incurs unexpected cost | Read-only allowlist, strict validation, freshness check, timeout, private key, quota/billing rehearsal |
| Room expires during a workshop | Fresh creation near start, two-hour disclosure, operator time check; RESET does not extend expiry |
| Screenshots outlive deletion | Disclose public display and recording limits; application deletion cannot remove external copies |

## 14. Decisions required before approval

1. Assign the product, engineering, accessibility/QA, release, and optional AI owners.
2. Approve or revise the proposed latency/usability thresholds and browser matrix
   based on the actual workshop environment.
3. Decide whether the audience is a controlled workshop or a broader public
   deployment; broader exposure requires reviewed abuse controls and capacity.
4. Approve participant consent/recording wording and operator log retention.
5. Confirm that shared ranks with a three-entry podium meet the workshop's
   recognition expectations; changing this behavior requires separate review.
6. Decide whether AI remains OFF or is advertised as live after provider approval
   and real-call rehearsal.
7. Prioritize P1 connection feedback, throttling, observability, and accessibility
   follow-ups without expanding into identity verification or multi-writer hosting.

## 15. Source of truth and supporting documents

This PRD was grounded in the repository's current documents and implementation,
including worktree changes present during authoring. Proposed requirements are
not evidence that those changes are tested, deployed, or approved.

- [README](./README.md): product flow, scoring, privacy, and limits.
- [Workshop rules](./AGENTS.md) and [build guide](./BUILD_GUIDE.md): non-negotiable
  boundaries and development workflow.
- [Demo script](./DEMO_SCRIPT.md): facilitator pacing and explanations.
- [Validation](./VALIDATION.md): recorded checks, historical measurements, and
  unverified live-model/client claims.
- [Deployment](./DEPLOY.md): packaging, HTTPS configuration, storage, and cleanup.
- [Race state](./src/race.ts) and [questions](./src/questions.ts): state machine,
  scoring, snapshot privacy, retention, and fixed question content.
- [HTTP adapter](./src/server.ts): permissions, cookies, origin validation, and
  authoritative answer receipt timestamps.
- [Runtime/guide MCP](./src/mcp.ts) and [connection](./src/connection.ts):
  tool separation, broker authority, and actual traces.
- [Commentator](./src/agent.ts): anonymous-summary access and bounded model loop.
- [Browser interface](./public/index.html) and [behavior](./public/app.js):
  consent, host reviews, answer feedback, track limits, and podium.
