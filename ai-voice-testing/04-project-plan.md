---
artifact: accelerator-project-plan
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 5 of 5
status: ready-for-review
readiness: Ready with gaps (2)
updated: 2026-12-11
profile:
  value_play: customer-efficiency
  audiences: [Customer, Slalom]
  partner: none
  platform: AWS (Amazon Connect)
sources: [01-problem-statement.md, 02-product-canvas.md, 03-prd.md, 03-architecture.md, build-estimates.md]
---

# AI Voice Testing — Project Plan

## 1 · Solution Design Team  ⏳

| Name | Role | Organization | Responsibility |
|---|---|---|---|
| Daniel Puerta | Solution owner | Slalom | Owns solution vision, scope, and roadmap; aligns customer and Slalom priorities; coaches and designs the architecture |
| Adrian Gutierrez Rodriguez | Lead developer and architect | Slalom | Architecture, engine implementation, technical leadership, spike execution (G-16 transport) |
| Julian Garrido Rodriguez | Subject matter expert | Slalom (Amazon Connect practice) | Testing methodology, Connect domain expertise, voice agent workflow validation, early adopter candidate. ACXD "Any Company Insurance" environment available for validation (~1 hr setup) |
| Jamie | SGI reviewer / sponsor | Slalom (SGI leadership) | Strategic alignment, go-to-market, early adopter identification (G-10) |
| Jake | SGI reviewer | Slalom (SGI leadership) | Technical review, AWS ecosystem alignment |

## 2 · Accelerator Overview  ⏳

The AI Voice Testing Accelerator is a customer-hosted testing framework for Amazon Connect voice agents. It collects production recordings, builds a PII-redacted golden dataset, scores conversations through a hybrid model split — Google Gemini for audio quality (pronunciation, timing, cadence, tone) and Amazon Bedrock for text-based assertions — and produces HTML reports that show whether an agent change helped or hurt. In Phase 2, it places real simulated calls into a test Connect instance with an AI-driven caller, so teams can test the current agent version before customers hear it. Developers reach the framework through skills in AI-assisted dev tools (Claude Code, Kiro), with tests and rubrics declared as code in Terraform next to the agent they test.

## 3 · Business Justification and Strategic Alignment  ⏳

**Business problem or opportunity**

Enterprises are rapidly shifting from scripted IVR to agentic voice in contact centers. Amazon Connect's AI agents handle open-ended conversations, not fixed decision trees — and testing complexity has exploded with them. Every voice response must be heard by a human to evaluate pronunciation, timing, cadence, and conversational quality. Julian's Connect practice team at Slalom makes up to 100 manual calls per agent change, with simple changes taking hours and complex ones taking days. (PS-02, G-03, G-04)

Chat-based alternatives (Connect's chat tester, transcript review, DeepEval) look fine on screen but miss how responses actually sound — "8880" reads correctly but sounds wrong spoken aloud. Edge and adversarial cases go untested because every test requires a person on a call. The result: voice defects reach customers, and teams ship with low confidence. (PS-02, G-14)

**The accelerator**

The framework automates the full voice agent testing lifecycle:
- **Define** — Test scenarios, scoring rubrics, and expected outcomes declared in Terraform, versioned with the agent (FR-8)
- **Collect** — Production recordings, transcripts, and traces gathered into a PII-redacted golden dataset (FR-1, FR-2, FR-3)
- **Calibrate** — Human reviewers score calibration cases that teach the LLM judge what defects look like (FR-4)
- **Score** — Hybrid model split: Gemini evaluates audio quality, Bedrock handles text assertions, using calibration examples as few-shot context (FR-5, FR-6)
- **Report** — HTML reports with run summary, run-to-run comparison, and human vs. automated agreement (FR-7)
- **Generate** (Phase 2) — AI-driven simulated caller places real calls into a test instance, producing recordings of the current agent version (FR-9, FR-10, FR-11, FR-12)

Used by dev leads and engineers building Connect voice agents (persona: "Rosa, dev lead"). On larger teams, a separate QA reviewer may score conversations for the human baseline.

**Strategic alignment**

- **Customer:** Ship voice agents with confidence. Cover adversarial and edge cases that manual testing misses. Catch regressions before callers hear them. Reduce testing cycle from hours/days to minutes. (PRD-2 goals 1–3)
- **Slalom:** Two levers. First, **faster delivery** — automated testing shortens the test cycle on Connect engagements, so each project finishes sooner and Slalom can take more projects in a high-demand, low-capacity area. Second, **differentiated offering** — "we have automated voice testing, competitors don't" is a win-rate lever for Connect pursuits. Reusable across engagements. (PC-6)

**Platform and services used**

| Role | Services |
|---|---|
| **Primary** | Amazon Connect (contact flows, Contact Lens, recordings in S3, CloudWatch logs), Amazon Bedrock (text-based assertions with pinned model IDs), Google Gemini API (audio evaluation) |
| **Supporting** | Amazon S3 (artifact storage), Amazon CloudWatch (execution traces), Amazon Comprehend (PII redaction fallback), Amazon Polly (voice rendering for simulated caller — Phase 2), Chime SDK PSTN or Connect WebRTC (telephony transport — Phase 2, pending G-16) |
| **Dev tooling** | Claude Code, Kiro (skill front ends), Terraform (test spec authoring) |

**How it creates value**

The framework creates value through two mechanisms:
- **Customer time and risk reduced:** Testing cycle drops from hours/days to minutes per change (PRD-5: 80%+ reduction target). Test coverage increases from ~100 manual calls to 1,000+ automated scenarios, catching defects in the long tail of edge cases before customers hear them. (PRD-5)
- **Slalom services revenue supported:** Faster testing means faster delivery on Connect engagements. The framework is reusable — each engagement sharpens rubrics and scenario patterns without sharing customer data. The differentiated testing capability strengthens Connect pursuit win rate. (PC-6)

## 4 · Customer and Market Impact  ⏳

**Primary use case**

Rosa, a dev lead building a voice agent for a bank's customer service line, changes a prompt to improve how the agent reads account numbers. Today she would make dozens of calls, listen to each response, check CloudWatch logs, and iterate over hours. With the framework, she runs `/build` once to collect production recordings into a golden dataset, has a reviewer score calibration cases via `/baseline`, then after each prompt change runs `/run` to score the dataset — Gemini evaluates pronunciation on the actual audio while Bedrock checks text accuracy. `/report` shows the comparison: "number readback improved on 3 scenarios, no regressions." The cycle that took a day takes minutes. (PRD UC-1)

**Market and industry relevance**

The problem is sharpest in **financial services and healthcare** — industries where voice agents handle sensitive information (account numbers, drug names, appointment details) and mispronunciation has compliance and trust consequences. These are also the industries most rapidly adopting Connect AI agents.

**First market:** Slalom's Amazon Connect delivery practice — Julian's team and active Connect engagements where voice agents are already in production. This is the narrowest path to validation: the team feels the pain daily, has the infrastructure in place, and can provide immediate feedback. (G-10 — early adopter identification pending)

## 5 · Technical Overview  ⏳

**High-level architecture**

- **Core engine** — deterministic library + CLI implementing six capabilities (sync, build, generate, baseline, run, report). Skills and the optional portal are thin front ends over this engine. (Architecture overview)
- **Test definition as code** — Terraform module (`voice_eval`) declares scenarios, rubrics, and expected outcomes; outputs `spec.json` consumed by the engine. Change-aware test selection via `terraform show -json`. (Architecture §1)
- **Data collection** — Pluggable collectors scan Connect S3 and CloudWatch, merge by conversation ID, PII-redact (Contact Lens + Comprehend fallback), and snapshot into an immutable golden dataset. (Architecture §3)
- **Hybrid scoring** — Gemini API for audio quality (pronunciation, timing, cadence, tone); Bedrock for text assertions (response accuracy, guardrails, flow correctness, KB usage). Calibration few-shot examples from `/baseline`. (Architecture §5)
- **Voice caller** (Phase 2) — AI-driven simulated caller places real calls into a test Connect instance, using timing profiles from `/sync` and scenario briefs from the spec. Safety: allowlist-only dialing, budget limits. (Architecture §4)
- **PII handling** — Cross-cutting gate: no unredacted content reaches any model or persisted dataset. Layered: Contact Lens pre-redacted artifacts first, Comprehend fallback, exclusion on failure. (Architecture PII section)

**Architecture diagram:** See `architecture-diagram.drawio` in the project directory.

**Platform and services:** Amazon Connect, Bedrock, S3, CloudWatch, Comprehend, Google Gemini API. Phase 2 adds Polly and Chime SDK PSTN or WebRTC (pending G-16). Dev tooling: Claude Code, Kiro, Terraform.

**Slalom contribution**

Slalom builds the core engine, the skill layer, the collector implementations for Connect, the scoring prompts, the HTML report generator, and the Terraform module. The platform (Connect, Bedrock, Gemini) provides the APIs and services the engine consumes. Existing tools (DeepEval, AgentCore) are pluggable components, not dependencies.

**Deployment model**

Customer-hosted. The framework runs in the customer's AWS account, reading their Connect artifacts, using their Bedrock access, and storing results locally (filesystem) or in their S3. The Gemini API is the only external call — a narrow integration point for audio evaluation. Customer data never leaves the customer's environment except for audio sent to Gemini for scoring. No Slalom-hosted infrastructure.

## 6 · Project Success Criteria  ⏳

Slalom will deliver:

1. **Data collection engine** — collectors for Connect S3 recordings, Contact Lens transcripts, and CloudWatch traces; merge by conversation ID; PII redaction gate; immutable dataset with calibration/eval partitioning (FR-1, FR-2, FR-3)
2. **Human eval baseline tool** — CLI-driven per-turn defect scoring with audio playback and redacted transcript; immutable baseline records (FR-4)
3. **Hybrid eval runner** — Gemini audio scoring + Bedrock text assertions with calibration few-shot context; immutable eval run records with spec hash, model IDs, and per-case results (FR-5, FR-6, NFR-3)
4. **Score and report generator** — self-contained HTML reports: run summary, run-to-run comparison, human vs. automated agreement (FR-7)
5. **Shared spec format** — `spec.json` contract consumed by all engine modules; hand-written for MVP, Terraform module in Phase 2 (FR-8 — Phase 2)
6. **Platform-extensible engine** — no AWS-specific dependencies in the core; adding a new platform requires only new collectors and transport (NFR-4)
7. **Safety and compliance** — PII redaction gate end-to-end (NFR-1); eval run cost within 10% of dry-run estimate (NFR-2)
8. **Integration validation** — end-to-end flow demonstrated on a real Connect environment: `/build` → `/baseline` → `/run` → `/report`

## 7 · Team Structure  ⏳

| Role | Assigned to | Hours | Primary responsibility |
|---|---|---|---|
| Solution owner | Daniel Puerta | ~130 hrs | Solution vision, scope, design coaching, stakeholder alignment, PRD/plan ownership |
| Lead developer and architect | Adrian Gutierrez Rodriguez | ~130 hrs | Engine architecture, implementation, spike execution (G-16), integration validation |
| Subject matter expert | Julian Garrido Rodriguez | ~20 hrs | Connect domain validation, voice agent testing workflows, early adopter feedback |
| **Total** | | **~280 hrs** | |

**Capacity:** 2 builders × 5 hrs/wk × 26 wks (Jan–June 2027) = **260 hrs** available. Julian's SME time is intermittent, not weekly.

**MVP estimate (from PRD-7, targeted at Julian's ACXD flow):** ~13–16 validation days × 8 hrs = ~104–128 hrs (40–49% of builder capacity).

**Full scope estimate:** ~25–33 validation days × 8 hrs = ~200–264 hrs — now fits within capacity. Buffer of ~0–60 hrs.

The capacity margin is wider because targeting Julian's known ACXD flow eliminates environment discovery time, simplifies PII validation (synthetic data), and focuses prompt tuning on known intents. Framework code is general; validation target is specific.

**Open seats:** None. The pod is staffed for full scope. With the tighter estimates, Phase 2 (`/sync`, `/generate`, Terraform) may fit within the same Jan–June window depending on the transport spike (G-16) outcome.

## 8 · Milestones  ⏳

| Milestone # | Milestone Focus | Deliverables |
|---|---|---|
| **0** | **Pre-build spikes and setup — weeks 0–2 (January)** | **Audio evaluation spike (G-13):** test Gemini on 20 recordings with known defects — measure defect detection rate, run-to-run consistency, explanation quality, and cost. Nova Sonic 2.5 ruled out (conversational model, not evaluative — confirmed Dec 2026). **Transport spike (G-16):** three options — Chime PSTN (if account has access; closed to new customers Oct 2026), WebRTC, Connect Testing & Simulation APIs. Connect test environment provisioned. `spec.json` hand-written. · **Demo:** Spike results presented to pod; Gemini validation and transport decisions made. · **Risks:** ~~Connect environment not available~~ ✅ Julian's ACXD environment available (~1 hr setup); Gemini not reliable on audio evaluation (mitigation: transcript heuristics as fallback); Chime PSTN unavailable (mitigation: WebRTC or Connect Testing APIs) |
| **1** | **Golden dataset and human baseline — weeks 3–6** | Data collection engine operational on Julian's ACXD environment: collectors find recordings, transcripts, traces; merge correlates correctly; PII redaction gate passes audit with synthetic data (FR-1, FR-2, FR-3). Human baseline tool functional: reviewer scores calibration cases for insurance flow; scores saved as immutable baselines (FR-4). · **Demo:** Walk through a real golden dataset built from Julian's Any Company Insurance flow; show a reviewer scoring a conversation; show the calibration partition ready for the eval runner. · **Risks:** ACXD artifact format surprises (mitigation: research confirmed standard Connect structure); PII gate logic edge cases (mitigation: synthetic data simplifies validation; Comprehend handles detection) |
| **2** | **Scoring engine and reports — weeks 7–12** | Hybrid eval runner scoring test cases: Gemini on audio (validated in Milestone 0 spike), Bedrock on text, calibration few-shot context loaded (FR-5, FR-6, NFR-3). Scoring engine is rubric-driven — domain knowledge in spec.json and calibration data, not framework code. Score consistency tuned to ≥90% verdict agreement (G-11). HTML reports generated for all three views (FR-7). Platform extensibility verified: no Connect-specific dependencies in core (NFR-4). · **Demo:** Score a dataset, show the report. Change a prompt on Julian's insurance agent, re-score, show the comparison report highlighting regressions and improvements. Show human vs. automated agreement. · **Risks:** Audio scoring inconsistent on subtle defects (mitigation: multiple tuning levers — temperature, prompt structure, few-shot selection; fall back to human-only for that assertion type); score consistency floor too low (mitigation: same levers; threshold may differ per assertion type) |
| **3** | **Integration and MVP release — weeks 13–14** | End-to-end flow validated on Julian's ACXD environment: `/build` → `/baseline` → `/run` → `/report`. Cost within 10% of dry-run estimate (NFR-2). Framework packaged for reuse. · **Demo:** The MVP demo from PRD-7: "Here's a conversation where the agent mispronounced an account number — the human caught it, and so did the framework." Full cycle on Julian's insurance flow from raw Connect data to scored report. · **Risks:** Contract mismatches between phases (mitigation: this is what integration testing is for — budget 1 week); lower risk than original estimate because single known environment |

**Phase 2 milestones** (after MVP, subject to capacity and G-16 outcome):

| Milestone # | Milestone Focus | Deliverables |
|---|---|---|
| **4** | **Flow sync and Terraform module** | `/sync` operational: timing profiles from real flows (FR-9). Terraform `voice_eval` module: spec authoring and plan-time validation (FR-8). |
| **5** | **Voice caller and generated calls** | `/generate` operational: simulated calls placed into test Connect instance, recordings collected and scored (FR-10, FR-11, FR-12). Safety controls validated (allowlist, budget, dry-run). |

## 9 · How Success Will Be Measured  ⏳

**Solution quality**
- Score consistency: ≥90% verdict agreement on repeated runs with identical inputs (NFR-3, G-11). Measured during Milestone 2 by scoring the same 20 conversations 5 times each. Tuning target — may differ per assertion type.
- False negative rate: ≤5% (framework passes a conversation a human would fail). Measured post-MVP via sampling loop: framework scores → human reviews a sample → disagreements analyzed. (PRD-5 guardrail)

**Adoption**
- Early adopter validated: at least one Connect engagement or Julian's team uses the framework to test a real agent change and provides feedback. Target: during or immediately after Milestone 3. (G-10)
- Reuse: framework deployed on a second engagement within 6 months of MVP. (PC-6 Phase 2)

**Customer outcome**
- Test cycle time reduction: from hours/days (manual) to minutes (framework). Target: 80%+ reduction measured wall-clock on the early adopter's workflow. (PRD-5 primary metric)
- Test coverage increase: from ~100 manual calls per change to 1,000+ automated scenarios. Measured by count of scenarios in the spec executed per run. (PRD-5)

**Delivery efficiency (Slalom)**
- Engagement testing time reduced: estimated hours saved per Connect engagement by replacing manual testing with the framework. Measured after the first two engagements that adopt it. (PC-6)

## 10 · Approval and Sign-off  ⏳

**Submitted by:** Daniel Puerta, Adrian Gutierrez Rodriguez · **Date:** [TBD — before solution review]

**SGI reviewer approval:** ______________________________
Jamie — SGI leadership

**SGI reviewer approval:** ______________________________
Jake — SGI leadership

## Solution review readiness

- [x] Accelerator overview is 3–4 sentences and matches the PRD and UVP
- [x] Platform and services match across sections 3, 5 and the architecture diagram
- [x] Sections 3, 4, 9 and 10 fit the accelerator profile (customer-efficiency, no partner content)
- [x] Every success-criteria deliverable traces to a Must-have FR-n
- [x] Roles are named, with gaps flagged; capacity math matches the scope
- [x] Every milestone ends in something you can demo, with timing
- [x] Risks and dependencies sit on the timeline (against a milestone)
- [x] No unsourced statistics, savings or consumption figures
- [x] Gaps log: G-18 closed (skills-only, Julian validated Dec 2026). G-10 still open — need Jamie/Jake for external early adopter

**Readiness: Ready with gap (1)**

Top 3 to close before the solution review:
1. ~~**G-18 (developer portal)**~~ ✅ Closed — skills-only for MVP (Julian validated Dec 2026).
2. **G-10 (early adopters)** — identify who validates the MVP. Julian's ACXD lab projects available as internal target; Jamie/Jake to confirm external early adopter.
3. **Gemini API access** — secure Gemini API access before Milestone 0 ends. Julian's ACXD environment provides real recordings for the spike. Nova Sonic 2.5 ruled out (conversational model, not evaluative).
