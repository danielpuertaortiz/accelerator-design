---
artifact: accelerator-problem-statement
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 1 of 5
status: ready-for-canvas
profile:
  value_play: customer-efficiency
  audiences: [Customer, Slalom]
  partner: none (AWS is the platform, not a co-sell partner for MVP)
  platform: AWS (Amazon Connect)
updated: 2026-12-23
---

# Problem Statement: AI Voice Testing

## The statement
> **Dev leads building voice agents in Amazon Connect CX Designer (ACXD)** struggle to **test and validate agent behavior at scale** because **every voice response must be heard by a human to evaluate conversational quality — capping test volume and leaving adversarial and edge cases uncovered.** This matters now because **enterprises are rapidly shifting from scripted IVR to ACXD agents, and Slalom sees high demand with limited delivery capacity.** We'll know it's solved when **the framework automatically generates and executes 1,000+ test scenarios per agent change, scores them via AWS-native models (including voice quality dimensions), and surfaces failures in minutes** — Julian's team currently runs up to 100 manual calls per change, taking hours (simple) to days (complex). MVP includes AI-driven test specification generation, automated execution via ACXD's Testing & Simulation, and voice quality scoring (pronunciation, tone, cadence, accuracy) using Nova Sonic + Bedrock with synthetic calibration. Phase 2 refines scoring accuracy from ~80% to 90%+ via human calibration.

## 01 · User segment  🟡 Drafted with gaps
**Primary user:** Dev leads and engineers who build AI voice agents using **Amazon Connect CX Designer (ACXD)** — they configure instructions, actions, knowledge bases, guardrails and handoff rules to human agents. ACXD is AWS's newest agentic voice platform (NLX acquisition). (From Solution 3 notes: persona "Rosa, dev lead")
**Beneficiaries:**
- **Customer:** Enterprise teams deploying ACXD voice agents in contact centers who need confidence their agents work correctly before going live
- **Slalom:** Delivery teams building ACXD solutions for clients (Jamie notes high demand, low capacity in voice AI at Slalom — e.g., Ring conversation)
- **AWS:** Amazon Connect CX Designer team and field — Julian's team confirmed the testing pain is real
**Early adopters:** [TBD — see G-10]

## 02 · Pain points  ✅ Drafted
**Today's workflow & where it breaks:** Testing ACXD voice agents is entirely manual. Builders make hand-dialed calls, or run chat-based tests hoping they behave the same as voice. Julian confirmed: "when we are building Connect agents, voice experience, it's a lot of manual testing." They listen to recordings, check transcripts, analyze CloudWatch logs, and even paste logs into LLMs via Miro to diagnose why an agent didn't call the knowledge base. (From transcript, ~20:03)

The two pains are linked: **a human must hear every voice response to evaluate it**, and that bottleneck caps test volume. Chat tests miss voice-specific defects — pronunciation ("8880" looks fine in text but sounds wrong spoken aloud), response timing, cadence, and tone — so they can't substitute for listening. Because every evaluation requires a person on a call, teams can only run a handful of tests per change, leaving adversarial and edge cases uncovered. The framework must increase test volume **without losing confidence on voice quality**.

**Current alternatives:**
- Manual phone calls to the agent, one at a time
- Connect's built-in chat test tool (text only — misses voice-specific issues like pronunciation, timing, cadence)
- Contact search & transcripts in Connect console (post-hoc, not preventive)
- CloudWatch logs + manual LLM analysis via Miro
- DeepEval — Julian mentioned customers are starting to use it, but it's not voice-native
**Severity / frequency:** Every agent change requires re-testing — Julian's team makes up to 100 human-placed calls per change to cover different scenarios. Simple changes take several hours end-to-end; moderate/complex changes take days. Voice always requires manual testing for persona tuning (accent, tone, speed, empathy) and catching pronunciation issues (e.g., acronyms, numbers read as "3,4,4,5" instead of "3,445"). Tools like Kiro speed up the logs/fix cycle, but calling is still manual. (G-03, G-04 — SME interview, Julian Garrido Rodriguez, 2026-11-25)
**Evidence:** Julian Garrido Rodriguez (Slalom Amazon Connect practice, builds Connect solutions for banks and enterprises) confirmed the pain directly in the Nov 13 session and again in a Nov 25 follow-up: up to 100 manual test calls per change, hours-to-days cycle, voice issues (pronunciation, empathy, persona) only caught on real calls. Jamie sees "lots of demand and little capacity at Slalom in voice AI." Jake notes AWS-launched features tend to be limited and don't integrate well with customers' mixed solutions. (From transcript + Solution 3 notes + SME interview 2026-11-25)

## 03 · Business context  ✅ Drafted
**Why now:** Enterprises are rapidly adopting agentic voice experiences in contact centers (Julian: "a lot of companies are transforming and moving to this type of experiences"). Amazon Connect's Agentic CX Designer (ACXD) is AWS's newest agentic voice platform (NLX acquisition). The shift from scripted IVR to ACXD agents means testing complexity has exploded — agents handle open-ended conversations, not fixed decision trees. Slalom just finished a bank implementation and sees growing pipeline. AWS launched Testing & Simulation (re:Invent 2026) specifically for ACXD, providing native test orchestration. (From transcript)
**Value by audience:**
- **Customer:** Faster, more reliable voice agent releases; catch regressions before customers hear them; cover adversarial/edge cases that manual testing misses
- **Slalom:** Two levers. First, **faster delivery** — automated voice testing shortens the test cycle on Connect engagements, so each project finishes sooner and Slalom can take more of them in a high-demand, low-capacity area (Jamie). Second, **differentiated offering** — "we have automated voice testing, competitors don't" is a win-rate lever for Connect pursuits. Reusable across engagements.

## 04 · Success criteria  🟡 Drafted with gaps
| Metric | Type | Baseline | Target | By when | How we'll measure |
|---|---|---|---|---|---|
| Test scenarios generated per agent | Primary | ~100 manual calls/change (G-03) | 10× coverage (1,000+ automated scenarios) | [TBD] | Count automated scenarios vs. manual |
| Time to test a voice agent change | Primary | Hours (simple) to days (complex) (G-04) | Minutes per change | [TBD] | Measure manual vs. framework time |
| Edge case / adversarial coverage | Primary | [TBD — see G-05] | [TBD] | [TBD] | [TBD] |
| Score consistency (human vs. framework) | Primary | [TBD — see G-11] | [TBD] | [TBD] | Compare framework scores against human evaluator scores for the same conversations |
| Agent quality (false negatives) | Guardrail | [TBD] | Maintain | Ongoing | [TBD] |

**How we'll produce baselines:** Build a lightweight custom eval UI (S3 + CloudFront + DynamoDB) that plays Connect recordings and collects human scores on a custom rubric (pronunciation, timing, cadence, conversational quality). No off-the-shelf AWS service fits — Ground Truth/A2I are closed to new customers, Bedrock Human Eval is text-only, MTurk is shut down. The custom UI also becomes the ongoing validation tool for score consistency (G-11). Those baselines become the benchmark the framework must match or exceed. (G-12 answered)

## 05 · Constraints  ✅ Drafted
- Program: AWS (Amazon Connect CX Designer) · ~5 hrs/week per builder · solution review wk of Dec 21 · build starts January
- **ACXD-specific for MVP.** Must work with ACXD's architecture: AI agents, Testing & Simulation APIs, transcripts, recordings in S3, CloudWatch logs, AI agent trace details. Platform extensibility deferred to Phase 2. (Dec 21 decision)
- **AWS-native models only.** AWS will have strong reaction to non-AWS models (Gemini). Must use Bedrock (Nova Sonic, Claude) and Amazon Polly despite known limitations in native audio evaluation. (Jake feedback, Dec 21)
- **New build, not an extension.** The AgentCore agentic evals accelerator exists but does not support voice. This accelerator is inspired by that framework but is an independent build — no hard dependency on AgentCore's architecture or codebase. (From Solution 3 notes + pod decision)
- Leverage Testing & Simulation for test orchestration — native ACXD capability from re:Invent 2026
- Access: Julian's ACXD "Any Company Insurance" environment available (~1 hr setup) for validation
- Future extensibility to other platforms (Genesys, Twilio) is architectural but not MVP scope

## 06 · Open questions  🟡 Updated Dec 23
- [x] ~~Bedrock audio evaluation (G-13)~~ — Answered: Nova Sonic 2.5 transcribes first, can't evaluate voice natively. **Dec 23 decision:** Use Nova Sonic for voice quality scoring in MVP (pronunciation, tone, cadence) using synthetic calibration. Target: ~80% accuracy. Phase 2 improves to 90%+ via human calibration.
- [x] ~~Gemini hybrid architecture (G-15)~~ — Reversed: AWS constraint prohibits Gemini in MVP pitch. AWS-native models only (Nova Sonic, Bedrock).
- [x] ~~Transport spike (G-16)~~ — Resolved: Use Testing & Simulation (native ACXD capability from re:Invent 2026) for MVP. Eliminates transport engineering risk.
- [x] ~~Eval runner approach (G-07)~~ — Updated: Testing & Simulation for orchestration, Nova Sonic for voice quality scoring (pronunciation, tone, cadence), Bedrock for text assertions (accuracy, guardrails, KB usage). Voice quality scoring in MVP, not Phase 2.
- [x] ~~Developer portal (G-18)~~ — Closed: skills-only for MVP (Julian validated Dec 2026).
- [x] ~~AWS co-sell / funding alignment (G-02)~~ — Answered: no co-sell assumed for MVP; scoped as customer efficiency
- [x] ~~Manual testing volume/time baselines (G-03, G-04)~~ — Answered: up to 100 manual calls per change; hours (simple) to days (complex). SME interview, Julian, 2026-11-25.
- [ ] **T&S recording output (G-21) — BLOCKS MVP** — Does T&S produce S3 recordings for voice quality scoring? Critical: voice quality MVP requires audio recordings. If unavailable, revert to v3 T&S-only MVP (6-7 days, no voice quality). **Spike 1 this week validates.**
- [ ] **Nova Sonic audio quality (G-22) — BLOCKS MVP** — Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy? Test on 10-20 ACXD recordings with known defects. If <80%, try 11 Labs or revert to v3 T&S-only MVP. **Spike 2 before build starts.**
- [ ] T&S SDK programmatic access (G-20) — Can we create/execute/fetch test cases via AWS SDK? **Spike 1 this week validates.** Fallback: manual test case import (adds 1-2 days).
- [ ] Score consistency threshold (G-11) — What run-to-run reproducibility is acceptable with Nova Sonic? Phase 2 target: ≥90% verdict agreement.
- [ ] Early adopters (G-10) — Who tries this first? Julian's ACXD lab projects available as internal target.
- [x] ~~Calibration approach for MVP~~ — Answered: Synthetic calibration (LLM-generated examples) for MVP. Phase 2 replaces with human-scored production examples.
- Parked: G-05 (edge case coverage) — depends on each business's dataset, not the framework's scope
- Parked: G-09 (ACXD integration) — now CORE to MVP, not parked

## Solution ideas (parked for canvas)
- Generate test scenarios from Connect flows (JSON) and existing transcripts (Camilo's idea)
- Eval runner with agent-to-agent voice conversations
- Scorecard of results
- Leverage AgentCore evals accelerator, extend to voice
- Stretch: integrate with Agentic CX Designer
