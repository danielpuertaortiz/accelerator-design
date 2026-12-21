---
artifact: accelerator-gaps-log
accelerator: AI Voice Testing
updated: 2026-12-21
---

# Knowledge Gaps Log: AI Voice Testing

**Open:** 4 (⚠️ 1 before solution review) · **In research:** 0 · **Answered:** 18 (2 superseded/reversed) · **Parked:** 1

## Open & in research
| ID | Gap (question or assumption) | Type | Priority | Raised in | Who can answer | How we'll find out | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| G-01 | ~~Competitive positioning vs. existing tools~~ Answered — see below | Unknown | Before solution review | PS-01, PS-06 | AWS AI/ML SA, AgentCore team, market research | Desk research + SME interview | Daniel | Answered |
| G-02 | ~~Is there AWS co-sell, funding or program alignment?~~ Answered — see below | Unknown | Before solution review | PS-03 | Jamie, Jake, AWS partner team | SME interview | Jamie | Answered |
| G-03 | ~~What does manual voice agent testing volume look like today?~~ Answered — see below | Unknown | Before solution review | PS-04 | Julian Garrido Rodriguez, Connect delivery teams | SME interview | Julian | Answered |
| G-04 | ~~How long does it take to manually test a voice agent change end-to-end?~~ Answered — see below | Unknown | Before solution review | PS-04 | Julian Garrido Rodriguez | SME interview | Julian | Answered |
| G-07 | ~~What does the eval runner look like — agent-to-agent voice conversations?~~ **Answered — see below.** | Decision | Before build | PS-06 | Pod | Pod decision | Adrian | Answered |
| G-08 | ~~How do we evaluate voice-specific quality (pronunciation, timing, cadence, tone) beyond text correctness?~~ **Answered — see below.** | Unknown | Before build | PS-06 | Pod | Resolved by G-13/G-15 | Adrian | Answered |
| G-10 | Who are the early adopters — Julian's team, a specific Slalom engagement, or a customer team? Who feels the pain badly enough to try something new? **Note:** Downgraded priority Dec 2026 — Julian's ACXD lab sufficient for MVP validation; external early adopter nice-to-have. | Unknown | Nice-to-have | PS-01 | Jamie, Jake, Julian | SME interview | Jamie | Open |
| G-11 | ~~What level of evaluator reproducibility is acceptable?~~ **Reframed — see below.** | Decision | Before build | PS-04 | Pod + Julian | Tuning target during `/run` build | Julian | Answered |
| G-12 | ~~Is Bedrock's human workforce service the right tool for gathering manual baselines?~~ Answered — see below | Unknown | Before build | PS-04 | AWS SA, pod | Desk research | Daniel | Answered |
| G-13 | ~~Are current Bedrock models good enough at processing and evaluating audio?~~ **Answered — see below.** | Assumption | Before build | PS-06 | Pod | Technical research + re:Invent 2026 review | Adrian | Answered |
| G-15 | ~~Should the framework integrate Google Gemini for direct audio evaluation?~~ **Reversed Dec 2026 — see below.** | Decision | Before solution review | G-13 | Pod | Pod decision | Daniel | Answered |
| G-14 | ~~What is the current rate of production escapes — voice agent defects that slip through manual testing?~~ Answered — see below | Unknown | Deferred to build | Canvas-08 | Julian Garrido Rodriguez | SME interview (qualitative) → post-MVP sampling loop via eval UI | Julian | Answered |
| G-16 | ~~Which telephony transport should the voice caller use?~~ **Resolved Dec 2026 — see below.** | Decision | Before build | Architecture §4, re:Invent 2026 | Pod | Technical spike: (A) Chime PSTN if available, (B) WebRTC, (C) Connect Testing & Simulation APIs. Compare audio fidelity, barge-in, effort, cost | Adrian | Answered |
| G-17 | ~~Which Connect AI agent / prompt resources are covered by the `aws` / `awscc` Terraform providers, so tests can reference them in `covers`?~~ **Reframed — see below.** | Unknown | Before build | Architecture §1 | Pod, Julian | Desk research + hotel workshop CloudFormation template | Daniel | Answered |
| G-18 | ~~Adopt the developer portal (skills as page modules) for MVP — local only — or ship skills only?~~ **Answered — see below.** | Decision | Before solution review | Architecture §8 | Pod + Jamie/Jake | Solution review | Pod | Answered |
| G-19 | ~~How many observed contacts per flow path does `/sync` need for stable timing windows, and are configured-only profiles good enough for new flows?~~ **Reframed — see below.** | Unknown | Before build | Architecture §2 | Pod | Tuning target during `/sync` build | Adrian | Answered |
| **G-20** | **T&S SDK Programmatic Access:** Can we create/execute/fetch test cases via `@aws-sdk/client-connect` APIs? Does T&S support programmatic test case creation (`CreateTestCaseCommand`), execution (`StartTestExecutionCommand`), and result fetching? | Unknown | ⚠️ **BLOCKS MVP** | T&S pivot (Dec 2026) | AWS SDK docs, Pod | **Spike 1 (this week, 4-6 hrs):** Validate AWS SDK has required commands, test against Julian's ACXD environment, document API format | Adrian + Daniel | **Open** |
| **G-21** | **T&S Output Format:** Does T&S produce S3 recordings (enabling Phase 2 audio scoring) or only JSON results? What artifacts are available after test execution? | Unknown | ⚠️ **DETERMINES PHASE 2** | T&S pivot (Dec 2026) | AWS docs, Spike 1 | Part of Spike 1: Run one T&S test, check S3 for recordings, document output format | Adrian + Daniel | **Open** |
| **G-22** | **Nova Sonic Audio Quality:** Can Nova Sonic (AWS-native) detect pronunciation errors ("3,445" vs "three-four-four-five"), tone issues (frustrated vs calm), and cadence problems (unnatural pauses) at 80%+ accuracy? If inadequate, can 11 Labs (AWS partner) do better? | Assumption | ⚠️ **DETERMINES PHASE 2** | AWS model constraint (Dec 2026) | Pod | **Spike 2 (Jan 2027, 1-2 days):** Test on 10-20 recordings with known defects. Decision tree: Nova Sonic ≥80% → Phase 2 proceeds; 50-79% → acceptable with caveat or add 11 Labs; <50% → text-only custom scoring | Adrian | **Open** |

## Answered
| ID | Answer | Evidence / source | Date | Updated in |
|---|---|---|---|---|
| G-06 | The framework will use complete call recordings from S3, not individual audio chunks. This simplifies SDK integration — Connect already stores full recordings per contact ID. | Pod decision | 2026-11-18 | PS-05 |
| G-02 | No AWS co-sell or funding alignment assumed for MVP. If a partner play emerges later it can be added, but the accelerator is scoped as customer efficiency for now. | Pod decision | 2026-11-18 | PS-03 |
| G-01 | The framework is an **orchestration layer**, not a competitor to tools like DeepEval, AgentCore evals, Connect native analytics, or Connect Testing & Simulation (re:Invent 2026). Connect's native testing covers flow correctness with a synthetic customer — the framework scores voice quality on actual audio, which no native tool evaluates. Those tools are pluggable components the framework can consume or wrap. The unique value is voice-native evaluation and extensibility. | Pod decision + re:Invent 2026 update | 2026-12-11 | PS-01, PS-06 |
| G-12 | No off-the-shelf AWS service fits. Ground Truth and A2I are closed to new customers; Bedrock Human Eval is text-only; MTurk shut down Sept 2026. **Decision: build a lightweight custom eval UI** (S3 + CloudFront + DynamoDB) that plays Connect recordings and collects human scores on a custom rubric. This also serves as the ongoing validation tool for score consistency (G-11). | Desk research (AWS docs, Nov 2026) | 2026-11-18 | PS-04 |
| G-13 | **✅ Validated — Gemini successfully evaluates voice quality from audio.** Original concern: Can Bedrock models evaluate audio? Answer: No. Nova Sonic 2.5 (re:Invent 2026) is conversational, not analytical. **Spike completed (Dec 2026):** Gemini successfully identified tone ("frustrated" with elevated pitch and sharp articulation), pronunciation issues, language (English/Spanish code-switching), and scored across multiple dimensions (pronunciation: 5, tone: 4, pace: 4, clarity: 5). Adrian's prior work confirmed language detection accuracy. **Conclusion:** Gemini is validated as the audio scorer. Riskiest assumption de-risked. | Technical research (Nov 2026) + re:Invent 2026 review + **spike validation (Dec 2026)** | 2026-12-15 | Canvas-04, Architecture §5, PRD-6, Presentation slide 15 |
| G-15 | **REVERSED Dec 2026:** Original answer (Nov 2026): Gemini for audio evaluation, Bedrock for text. Gemini spike validated (Dec 2026): successfully identified tone, pronunciation, language, scored across dimensions. **However, Jake's Dec 21 feedback: "If they see Gemini on the page, AWS will have a strong reaction."** AWS constraint overrides technical merit. **New direction:** Phase 2 uses Nova Sonic (AWS-native) for audio scoring despite limitations (transcribes first, can't natively detect all pronunciation issues). 11 Labs as AWS partner alternative if Nova Sonic inadequate (Spike 2 validates). Gemini kept as Phase 3 alternative for non-AWS customers. | Pod decision + Jake feedback (Dec 2026) | 2026-12-21 | Canvas-04, Architecture §5, PRD |
| G-07 | ⚠️ **Superseded 2026-11-30 by the voice caller service (Architecture §4):** real simulated calls into a test Connect instance are now in scope, because without them voice quality can't be scored on a changed agent. Original answer: **Direct API calls, same hybrid split.** No telephony, no Polly, no agent-to-agent voice. The eval runner calls Gemini API for audio (voice quality assertions on existing recordings) and Bedrock API for everything else (text-based assertions via transcripts and execution traces). For generated scenarios without recordings, execution goes through Connect/Lex/Bedrock APIs directly to produce transcripts and traces — no audio generated, so no `voice_quality` assertions on those cases. | Pod decision | 2026-11-23 | Canvas-04, Architecture |
| G-08 | **Resolved by G-13/G-15.** Voice-specific quality (pronunciation, timing, cadence, tone) is evaluated by passing audio directly to Google Gemini API, which interprets audio natively. Text-based quality (intent, data correctness, guardrails) goes through Bedrock via transcripts. | Pod decision (follows from G-15) | 2026-11-23 | Canvas-04 |
| G-17 | **Not a blocker — reframed as degraded convenience.** Where Connect AI agent resources aren't in the `aws`/`awscc` Terraform providers, `covers` falls back to plain string IDs — the same mechanism the platform-agnostic boundary uses for non-Terraform teams. Change-aware test selection loses precision (those scenarios run unconditionally), but the spec validates, calls run, and scoring works. Desk research still useful to know which resources get the full experience. | Architecture review (Dec 2026) | 2026-12-04 | Architecture §1 |
| G-03 | **Up to 100 human-placed test calls per change**, depending on complexity. All calls are made manually by team members — no automated calling. The team uses the ACXD / AI Agents framework (replacing IVR flows). | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-04 | **Simple changes: several hours. Moderate/complex changes: a few days.** With tools like Kiro, the cycle is faster (apply changes, check logs, run tests). Without them, manual loop of calling → listening → reviewing CloudWatch logs → fixing dominates. | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-14 | **Yes — voice issues regularly surface only on real calls.** Voice always requires manual testing. Teams must fine-tune prompts for persona (male/female voice, accent, tone, speed) and empathy. Specific examples: acronym pronunciation, number reading ("3,4,4,5" instead of "3,445"). These issues are only caught by humans listening to actual calls, not from logs or transcripts. | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-11 | **Not a pre-build spike — reframed as a tuning target during `/run` development.** Score consistency depends on what variance the models actually produce, which levers are available (temperature, prompt structure, few-shot example selection), and where the practical floor is. These are only discoverable empirically during build. **Approach:** define a minimum acceptable bar early (e.g., same verdict on 90%+ of repeated runs), then iterate toward it during scoring prompt engineering. The tolerance may differ per assertion type — voice quality scoring via Gemini may have wider variance than text-based assertions via Bedrock. | Pod decision | 2026-12-09 | Architecture §5 |
| G-19 | **Not a pre-build spike — reframed as a tuning target during `/sync` development.** The required sample size depends on the actual variance in real contact timing data, which is only discoverable by building the timing extraction and running it against a real flow. **Approach:** build `/sync`, run it against real data, compute p50/p95 at 10, 20, and 30 contacts per path, see where stability plateaus. Configured-only profiles (for new flows with no traffic) use static flow timeouts as conservative windows — validated during the same build by placing test calls and checking if the caller lands in the right windows. | Pod decision | 2026-12-10 | Architecture §2 |
| G-18 | **Skills only for MVP.** Julian validated in the Dec 11 interview: "it should be good to have the skill and to be able to generate those ones in the terminal is fine." Portal deferred to Phase 2 or later, starting with Baseline and Report modules where visual UI helps most (Architecture §8 recommendation unchanged). | SME interview — Julian Garrido Rodriguez (Dec 2026) | 2026-12-11 | Architecture §8, PRD-7 |
| G-09 | **ACXD is the target platform, not an exception — collectors work as-is.** Julian confirmed "everything is going to be moving to ACD." Research confirms the three core collectors work unchanged with ACXD: S3 recordings, Contact Lens transcripts, and CloudWatch flow logs all use standard Connect artifact structure. Contact IDs are standard; `SearchContacts` API has an `AiAgents` filter for ACXD-specific scoping. **New artifact:** ACXD produces "AI agent trace details" (Aug 2026) — step-by-step reasoning traces richer than CloudWatch flow logs (model decisions, tool calls, latency per step). Programmatic export API not fully documented; investigate during Milestone 1 as an enhancement to the trace collector. MVP proceeds with standard evidence types. | SME interview — Julian (Dec 2026) + AWS docs research | 2026-12-11 | Architecture §3, PRD |
| G-16 | **RESOLVED Dec 2026: Use AWS Testing & Simulation.** Strategic pivot based on Jake's Dec 21 feedback ("AWS has Testing & Simulation") and T&S analysis. T&S provides synthetic customer (AI caller), test execution orchestration (5 concurrent, 5-min/50-turn limits), and expected outcome evaluation out-of-the-box. **Decision:** Wrap T&S APIs rather than build custom transport. Eliminates 60-70% of custom engineering (no transport layer, no timing profiles, no caller agent). MVP becomes "T&S orchestration layer" (6-7 days) instead of custom framework (26-33 days). **Trade-off accepted:** Less control over caller behavior, 5-concurrent limit, but massive effort reduction. MVP proves volume orchestration value; custom audio scoring deferred to Phase 2. T&S explicitly supports ACXD agents via `AgenticCXSimulationEntryFlow`. **Spikes required:** G-20 (SDK access), G-21 (output format). | Jake feedback (Dec 21) + T&S analysis + pod decision | 2026-12-21 | Architecture §2, PRD §6 |

## Parked
| ID | Gap | Why parked |
|---|---|---|
| G-05 | What does "good coverage" look like for voice agent testing — how many edge/adversarial cases matter? | Coverage depends on each business's specific use case and dataset. The framework will accept whatever test data the user provides; defining "good coverage" is out of scope for the framework itself. |

## Spike Prep (Updated Dec 2026)

### Adrian + Daniel — Spike 1: T&S SDK & Output Format ⚠️ BLOCKING MVP
- **Timeline:** This week (before Dec 25, 2026)
- **Effort:** 4-6 hours
- **What to validate:**
  - G-20: Does `@aws-sdk/client-connect` have test case APIs? (`CreateTestCaseCommand`, `StartTestExecutionCommand`, `GetTestExecutionCommand`)
  - Can we create/execute/fetch results programmatically?
  - G-21: What output format? (S3 recordings + transcripts, or JSON only?)
  - Rate limits? (Can we scale to 1,000+ tests?)
- **Deliverable:** `T&S-SDK-SPIKE-RESULTS.md` documenting findings
- **Impact:** Blocks MVP if unavailable. Fallback: manual test case import (8-10 days vs 6-7)

### Adrian — Spike 2: Nova Sonic + 11 Labs Audio Scoring ⚠️ DETERMINES PHASE 2
- **Timeline:** Early January 2027 (after MVP approval, before Phase 2 commit)
- **Effort:** 1-2 days
- **What to validate:**
  - G-22: Can Nova Sonic detect pronunciation errors ("3,445" vs "three-four-four-five")?
  - Can Nova Sonic detect tone issues (frustrated vs calm)?
  - Can Nova Sonic catch cadence problems (unnatural pauses, speed)?
  - Score consistency: same recording → same verdict 90%+ of time?
  - If Nova Sonic inadequate: Can 11 Labs do better? (AWS partner alternative)
- **Test setup:** 10-20 recordings with known defects
- **Deliverable:** `AUDIO-SCORING-SPIKE-RESULTS.md` with recommendation
- **Decision tree:** Nova Sonic ≥80% → Phase 2 proceeds; 50-79% → acceptable with caveat or add 11 Labs; <50% → text-only custom scoring (pivot)

### Jamie / Jake (SGI leadership) — Non-blocking
- G-10: Early adopter identification (downgraded priority — Julian's ACXD lab sufficient for MVP; external adopter nice-to-have)

*Previously open, now answered: G-01, G-02, G-03, G-04, G-06, G-07, G-08, G-09, G-11, G-12, G-13, G-14, G-15, G-16, G-17, G-18, G-19.*
