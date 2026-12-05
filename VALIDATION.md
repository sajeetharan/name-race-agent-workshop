# Validation and limits

## Talk-aligned Azure release (2026-12-05)

- The hosted browser title and heading are **Less Babysitting, Better Code:
  Antigravity, MCP & Agent Skills**. The five questions cover reviewed goals and
  context, Antigravity verification, reusable Skills, bounded MCP, and checks
  plus human approval.
- `npm run check` passes all 13 tests, including safe compatibility with
  unstarted three-question room files and rejection of started incompatible rooms.
- The existing Azure app was updated without changing its shared hosting plan,
  private settings, or persistent room directory. An initial startup failure
  exposed obsolete `questionTotal: 3` metadata; the compatibility fix preserves
  waiting entries and does not rewrite room files on reads.
- Live `/healthz`, the updated title, and the original waiting room were verified.
  A separate synthetic room completed all five questions through real HTTP/MCP
  calls. Checks covered participant authorization, saved choices, grades hidden
  until CLOSE, stable controlVersion during answers, all five new prompts,
  the final 500-point result, and rank 1. Only that synthetic room was deleted.
- The original room `7ADB7C49` remained waiting with zero entries. Its live
  browser page connected without errors and had no horizontal overflow at 375 px.
  No live AI provider call was made.
- The host invite card now shows only the QR code, not the raw join URL.
  Local host rendering and live asset equality were checked. The live QR PNG
  still exactly matches the canonical join URL, and the join endpoint remains
  available without changing the original room.

## Earlier five-question quiz validation

- Strict build, browser JavaScript syntax and all ten tests pass on Node 26 and
  the minimum supported Node 24.13.
- Tests cover one racer, 120 concurrent registrations and real MCP answers,
  score-first/time-second ranking, exact ties, one-shot/idempotent answers,
  stale rounds, closed questions, private grades, reconnect and legacy room files.
- HTTP tests reject unjoined answers, forged phone timestamps, unauthorized host
  controls, invalid Host/Origin, and the exact 8193-byte body boundary.
  Server receipt timestamps exclude queued storage processing time.
- A real four-player browser rehearsal completed all five questions. A phone
  retained its saved answer after reload; its car progressed 20/40/60/80/100%.
  Review cancel restored focus, four car colors were distinct, and the named
  top-three podium ranked equal scores by actual answer time.
- No horizontal overflow at 375, 768, 1024 or 1440 px. Reduced motion disables
  car transitions without hiding earned progress or the final result.
- Current compiled quiz files deployed to the existing HTTPS Azure app.
  A live test registered 120 synthetic entries, rejected entry 121, accepted
  600 answers across all five questions, verified every final score, and
  produced 120 distinct car hues and a real named podium.
- A burst of 120 full, completed-quiz reads measured 1,898 ms p95 and 1,972 ms
  maximum. This is a rehearsal measurement, not a shared-plan guarantee.

No live Gemini request or Antigravity host configuration was performed.
Model tests use a scripted provider with real MCP. Rehearse your own key,
model access and guide/Skill discovery; errors do not become hidden fallbacks.
The commentator receives anonymous labels, not participant names or answers.

## Operational limits

Scores become visible when the host closes a question. The API does not reveal
the current answer key or grade while it is open. Questions and answers remain
public in this teaching repository: this is not a proctored or abuse-proof exam.
Response timing includes network and polling delay. Exact score/time ties share
a rank; the podium displays the first three ranked entries.

The file store requires one runtime owner. Atomic writes preserve committed data,
but are not a distributed lock. Use one app instance and do not deploy mid-quiz.
Previous waiting rooms upgrade at START; completed random rooms upgrade at RESET
without losing names. Synthetic rehearsal rooms are deleted after verification.
Create a fresh room near the session: its two-hour lifetime starts at creation.

One browser entry is not one verified person. This is a public nickname workshop,
not an authenticated multiplayer platform or a gambling product.

## MCP Apps guide UI

The guide build now type-checks `guide-app/app.ts` before bundling. The generated
HTML export matches the MCP import. Inline bundling uses a replacement callback
so JavaScript `$` sequences remain literal; a regression check parses the actual
embedded script. `npm run check` passes all 13 current tests, including real
guide tool/resource discovery, requested tabs, and rejection of live room tools.

An isolated browser rehearsal used the installed MCP Apps SDK host bridge and
real stdio guide calls/results. It verified connection, initial guardrails,
all three tabs, checklist progress and retained keyboard focus, arrow-key tab
navigation, refresh, and capability-gated context/chat controls. Context/chat
delivery was simulated by the rehearsal host; no AI provider was called.
Rejected chat messages, failed refreshes, and malformed tool JSON produced
visible errors instead of success messages, and buttons became usable again.
Dark host context and reduced motion applied correctly; the guide had no
horizontal overflow at a 375 px browser viewport.

This verifies the resource and SDK bridge, not native rendering in an installed
Antigravity or other conversational client. Connect that client's guide server
after `npm run build`, call `open_workshop_guide`, and confirm it renders the
resource. Hosts without MCP Apps support still receive the static tool text.

## Earlier random-race checks

Before the quiz revision, the same service passed private host login, consent,
source isolation, cookie identity/reload, random race result persistence and a
live QR PNG byte comparison against the canonical HTTPS join URL. Those earlier
race timing measurements do not describe the new quiz scoring.

```powershell
npm run check
```
