---
artifact: accelerator-product-canvas
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 2 of 5
status: ready-for-review
updated: 2026-12-23
evidence: { validated: 9, assumed: 5, gaps: 3 }
profile:
  value_play: customer-efficiency
  audiences: [Customer, Slalom]
  partner: none
  platform: AWS (Amazon Connect)
---

# Product Canvas — AI Voice Testing

> **UVP:** AI-driven test specification generation with voice quality scoring for ACXD agents — LLM generates complete test specs (scenarios + rubric + calibration), executes 1,000+ tests via AWS Testing & Simulation, and catches voice quality defects (pronunciation, tone, cadence) that manual testing and T&S functional evaluation miss.

| Block | Status |
|---|---|
| 1 Problem | 🟢 | 2 Segments | 🟢 | 3 UVP | 🟢 | 4 Solution | 🟢 | 5 Competitive | 🟢 | 6 GTM | 🟡 | 7 Effort | 🟢 | 8 Metrics | 🟢 | 9 Differentiation | 🟢 |

## 1 · Problem  🟢 Drafted
1. **Human bottleneck on voice evaluation** — Every voice response must be heard by a person to evaluate conversational quality. Julian's team makes up to 100 manual calls per change; simple changes take hours, complex ones take days. (G-03, G-04)
2. **Manual test creation is slow and limited** — Each test requires a human to place a call, speak naturally, and listen to the response. Teams can only cover a handful of scenarios per change, leaving adversarial and edge cases untested.
3. **Edge and adversarial cases go untested** — Because each test requires a human on a call, teams can't cover the long tail of scenarios — accent variations, interruptions, ambiguous intents, noisy environments — leaving regressions undiscovered until production.

**Note:** Deep audio quality issues (pronunciation of acronyms, numbers like "3,445" vs "3,4,4,5", tone, cadence) are known pain points but require capabilities AWS models don't yet provide natively. MVP focuses on volume and speed; audio quality depth is Phase 2.

**How it's solved today:** Manual phone calls one at a time (up to 100 per change, all human-placed), ACXD's Testing & Simulation (flow correctness only, not audio quality, 5-min/50-turn limit per test), post-hoc transcript and log review in the Connect console, CloudWatch logs pasted into LLMs via Miro for diagnosis. Tools like Kiro speed up the logs/fix cycle but calling is still manual.

## 2 · Customer segments  🟢 Drafted
**Users:** Dev leads and engineers who build voice and chat agents in Amazon Connect — they configure instructions, actions, knowledge bases, guardrails, and handoff rules. (Persona: "Rosa, dev lead")
**Buyers / sponsors:** Engineering managers and contact center leaders at enterprises deploying AI voice agents — they own release quality and velocity.
**Beneficiaries:**
- **Customer** — Enterprise teams who need confidence their voice agents work correctly before going live
- **Slalom** — Delivery teams building Connect solutions; high demand, low capacity in voice AI (Jamie)
- **AWS** — Amazon Connect team and field; Julian's team confirmed the pain is real

**Early adopters:** [TBD — G-10] Candidates: Julian's Connect practice team at Slalom, an active Slalom Connect delivery engagement, or a customer team that just shipped a voice agent and felt the testing pain. Jamie/Jake to identify.

## 3 · Unique value proposition  🟢 Drafted — updated Dec 23
**One line:** AI-driven ACXD test specification generation with voice quality scoring — LLM analyzes your agent and generates complete test specs (scenarios + rubric + calibration), executes 1,000+ tests via T&S, and catches pronunciation, tone, and cadence defects that T&S functional evaluation misses.

**Value by audience:**
- **Customer:** Ship ACXD agents with confidence. AI generates test specs automatically (no manual authoring). Cover adversarial and edge cases at scale (100 manual calls → 1,000+ automated scenarios). Catch voice quality defects (pronunciation, tone, cadence) T&S functional evaluation misses — differentiated value beyond commodity volume orchestration.
- **Slalom:** Differentiated offering for Connect pursuits ("we have automated ACXD voice quality testing built on AWS-native capabilities" is a win-rate lever). Faster delivery (AI-driven spec generation + automated voice quality scoring shortens test cycles). Higher quality (catch voice nuances manual testing misses).
- **AWS:** Showcases ACXD's Testing & Simulation capability + Nova Sonic voice quality scoring. Addresses a confirmed pain point in ACXD adoption. 100% AWS-native solution (Bedrock, Nova Sonic, Testing & Simulation).

## 4 · Solution  🟢 Drafted — MVP scope updated Dec 23 (voice quality scoring)
Core engine with AI-driven test specification generation, execution, and voice quality scoring. Developers reach the engine through skills in AI-assisted dev tools (Claude Code, Kiro). Test specs can optionally be versioned in Terraform next to the agent.

**MVP (AI-driven specification + voice quality scoring):**
| Problem | Capability that solves it |
|---|---|
| Manual test spec authoring is slow | **AI-driven specification generation** (`/rubric-generation`) — LLM analyzes ACXD agent (Terraform code, AWS resources, KB content) and generates complete spec.json with scenarios, rubric dimensions, and synthetic calibration examples in one pass. |
| Every test requires a human on a phone call | **Test generation** (`/test-generate`) — AWS SDK integration with Testing & Simulation. T&S provides synthetic customer (AI caller) and test execution. We provide scenario explosion (1 scenario → 1,000+ test cases) and campaign orchestration. Reads spec.json from /rubric-generation. |
| T&S only evaluates functional correctness | **Voice quality scoring** (`/run`) — Nova Sonic (audio — pronunciation, tone, cadence) + Bedrock (text — accuracy, guardrails, KB usage) using rubric and synthetic calibration from spec.json. Catches voice nuances T&S expected outcome evaluation misses. |
| Results are scattered across logs | **Reporting** (`/test-report`) — Fetches T&S functional results + voice quality scores, aggregates by scenario, generates HTML reports with run-to-run comparison (both T&S functional + voice quality deltas). |

**What T&S provides (100% reliance in MVP):**
- Synthetic customer (AI-driven caller with persona)
- Test execution orchestration (5 concurrent, timing handled automatically)
- Expected outcome evaluation (functional correctness)
- S3 recordings for voice quality scoring

**What we add (MVP):**
- **AI-driven specification generation** (analyzes agent → produces scenarios + rubric + synthetic calibration)
- **Voice quality scoring** (pronunciation, tone, cadence, accuracy beyond T&S functional correctness)
- Volume at scale (1 scenario → 1,000+ tests)
- Optional IaC integration (spec.json can be wrapped in Terraform for versioning — not required)
- Unified reporting (T&S functional + voice quality scores, run-to-run deltas)

**Phase 2 (refinement via human calibration):**
| Problem | Capability that solves it |
|---|---|
| MVP uses synthetic calibration (~80% accuracy) | **Enhanced /run with human calibration** — Replace synthetic calibration examples with human-scored production examples to improve scoring accuracy from ~80% to 90%+. |
| Need production baseline for comparison | **Data collection** (`/build`) — Collect production ACXD recordings, transcripts, traces; PII redaction; golden dataset for human calibration and validation. |
| Automated scores need human calibration | **Human eval baseline** (`/baseline`) — CLI-driven per-turn defect scoring; produces human-scored calibration examples (replaces synthetic) + comparison baselines (90%+ agreement target). |

## 5 · Competitive landscape  🟢 Drafted
| Alternative | Type | Gap for our segment | Source |
|---|---|---|---|
| Manual phone testing | Status quo | Doesn't scale — up to 100 human-placed calls per change, taking hours to days. No structured coverage. | Julian interview (2026-11-25) |
| Connect chat test tool | Built-in | Text only. Misses pronunciation, timing, cadence, tone — all voice-specific defects. | Julian interview |
| Connect contact search + transcripts | Built-in | Post-hoc and reactive. Finds problems after customers experience them, not before. | Julian interview |
| DeepEval | OSS framework | Customers starting to use it, but it's not voice-native. Evaluates text, not audio quality. | Julian interview |
| AgentCore agentic evals accelerator | Slalom internal | Does not support voice. Text/chat agent evaluation only. Inspiration but not extensible to audio. | Pod research |
| CloudWatch + LLM via Miro | Manual workaround | Ad-hoc, no repeatability, no scoring rubric, no regression tracking. | Julian interview |
| AWS Agentic CX Designer | AWS (new) | Limited, very platform-tied, doesn't integrate well with customers' mixed solutions. No testing focus. | Jake |
| Connect Testing & Simulation | AWS built-in (re:Invent 2026) | Covers flow correctness with a synthetic customer (path validation, attribute checks, expected outcomes). Does **not** evaluate voice quality — no audio-based scoring. 5-min/50-turn limit per test. **Used by our framework** as the transport layer for MVP. | re:Invent 2026 |

**Positioning:** The framework **extends** Testing & Simulation. T&S orchestrates the calls (synthetic customer → ACXD agent); our framework generates the scenarios (what to test), provides the AI caller behavior (persona, tactics, goals), and scores the results (AWS-native models: Nova Sonic + Bedrock). T&S handles "can the call happen"; we handle "what to call about and whether it worked." The unique value is end-to-end automated testing — from scenario generation through AI-driven execution to quality scoring — which no single tool provides today.

## 6 · GTM strategy  🟡 Drafted — needs validation
**Route to market:** Slalom delivery engagements → embedded in Connect projects as a testing accelerator. Not a standalone product sale.
- **Phase 1 (internal):** Pod builds MVP. Validate with Julian's team or an active Connect engagement.
- **Phase 2 (Slalom-wide):** Package as a reusable accelerator for all Slalom Connect delivery teams. Shortens project timelines → more projects per quarter.
- **Phase 3 (customer-facing):** Offer as a differentiated capability in Connect proposals. "Automated voice agent testing included" as a win-rate lever.

**Value levers:**
- Delivery efficiency — Reduce testing time per agent change by an order of magnitude
- Win rate — Differentiated testing capability competitors don't offer
- Reusability — Same framework across engagements, amortizing build cost

**Pricing model:** No direct pricing for MVP. Value captured through faster delivery (more projects) and higher win rate on Connect pursuits. Future: potential AWS Marketplace listing or customer licensing if demand warrants.

## 7 · Level of effort  🟢 Drafted — validation-based estimates, **Voice Quality MVP** (Dec 23)

With AI coding tools (Claude Code, Kiro), code generation is hours not days. The bottleneck is **validating outputs against real environments**: does /rubric-generation produce quality specs, does T&S SDK integration work, does Nova Sonic voice scoring achieve target accuracy, do reports aggregate correctly.

**Critical spikes** (resolve before build starts):
- **Spike 1 (this week, BLOCKS MVP):** T&S SDK programmatic access + S3 recordings — Can we create/execute/fetch test cases via AWS SDK? **Critical:** Does T&S produce S3 recordings? (Voice quality scoring requires this.) If no recordings → revert to v3 T&S-only MVP. (G-20, G-21)
- **Spike 2 (before build starts, BLOCKS MVP):** Nova Sonic audio quality — Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy? Test on 10-20 ACXD recordings with known defects. If <80% → try 11 Labs (adds 1-2 days) OR revert to v3 T&S-only MVP (6-7 days). (G-22)

**MVP build — AI-driven specification + voice quality scoring (validation-based, targeted at Julian's ACXD flow):**

| Phase | Validation days | Main bottleneck |
|---|---|---|
| `/rubric-generation` (AI-driven spec generation) | 1–2 | LLM prompt tuning for quality spec.json output (scenarios + rubric + synthetic calibration) |
| `/test-generate` (T&S SDK integration) | 2–3 | AWS SDK integration, batch orchestration (5 concurrent T&S limit), reads spec.json from /rubric-generation |
| `/run` (voice quality scoring) | 2–3 | Nova Sonic audio + Bedrock text scoring; rubric-driven dimensions using synthetic calibration from spec.json |
| `/test-report` (combined reporting) | 2 | Fetch T&S functional + voice quality scores; aggregate by scenario; run-to-run comparison (both dimensions) |
| Integration and testing | 1 | End-to-end: /rubric-generation → /test-generate → T&S → /run → /test-report on Julian's ACXD agent |
| **MVP Total** | **9–12 days** | **~72–96 hrs (28–37% capacity)** |

**Phase 2 (refinement via human calibration):**
- `/build` — production data collection, PII redaction, golden dataset: 2–3 days
- `/baseline` — human eval UI, replaces synthetic calibration: 1 day
- Enhanced `/run` — replace synthetic with human calibration, improve to 90%+: 2–3 days
- Advanced reporting (human vs. automated comparison): 1 day
- **Phase 2 total:** 6–8 days (~48–64 hrs, 18–25% capacity)

**Effort comparison:** 
- v3 T&S-only MVP: 6-7 days (commodity value: volume orchestration only)
- v4 Voice Quality MVP: 9-12 days (differentiated value: volume + voice quality scoring)
- **Decision:** +3-5 days is worth it — demonstrates the actual pain point (voice quality issues that T&S functional evaluation misses)

**Capacity:** ~5 hrs/week per builder (2 builders = 10 hrs/week). Voice Quality MVP: 9–12 validation days = ~72–96 hrs = **~2–2.5 months calendar**. Full scope (MVP + Phase 2): 15–20 days = ~120–160 hrs = **~3–4 months**. Fits capacity (260 hrs available through June). **Healthy buffer: 63–54% remaining for iteration, unknowns, early adopter support.** Solution review week of Dec 23; build starts January pending Spike 1 & 2 completion.

**MVP run-cost drivers (Phase 1):**
- T&S test execution — included in Connect costs, no separate telephony charges
- AWS SDK API calls — pennies per campaign
- S3 storage for Terraform outputs — pennies

**Phase 2 run-cost drivers:**
- Nova Sonic audio scoring (~$2–5 per 100 test cases, estimate pending spike)
- Bedrock text assertions — low single-digit dollars per 100 cases
- PII redaction — Contact Lens: $0 incremental. Comprehend fallback: ~$0.50–2 per build
- S3/CloudWatch API calls for production data collection (pennies per build)

**Support owner:** Pod (Daniel + Adrian) through MVP. Handoff plan TBD for Slalom-wide adoption.

## 8 · Key metrics  🟢 Drafted — baselines confirmed (G-03, G-04, G-14); MVP includes voice quality scoring (Dec 23)

**Baseline collection plan:**
- **✅ Confirmed (2026-11-25):** Julian interview → G-03 (up to 100 manual calls/change) and G-04 (hours to days per cycle). These anchor the MVP volume and time metrics.
- **✅ Confirmed (2026-11-25):** Julian interview → G-14 (voice issues regularly escape to real calls — pronunciation, persona, empathy). Qualitative baseline established; MVP demonstrates voice quality scoring value, Phase 2 measures formal false-negative rate.
- **MVP target:** Synthetic calibration achieves ~80% accuracy (target, validated during MVP build). Phase 2 improves to 90%+ via human calibration.

**MVP Metrics (Phase 1 — AI-driven specification + voice quality scoring):**

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Test scenarios generated per agent | Adoption | ~100 manual calls/change (G-03, Julian 2026-11-25) | 1,000+ T&S tests per change | End of MVP | Count T&S test cases generated from spec.json |
| Time to test a voice agent change | Efficiency | Hours (simple) to days (complex) (G-04, Julian 2026-11-25) | Minutes per change (80%+ reduction) | End of MVP | Wall-clock time: manual cycle vs. /rubric-generation → /test-generate → /run → /test-report |
| Edge case / adversarial coverage | Quality | Near zero (manual) | 50+ adversarial/edge scenarios per agent | End of MVP | Count of adversarial/edge scenarios in spec.json executed per campaign |
| **Voice quality defects caught** | **Differentiated value** | **Qualitative (voice issues escape manual — G-14)** | **Demonstrate voice quality scoring catches pronunciation/tone/cadence defects T&S misses** | **End of MVP** | **Identify 5+ voice quality defects in test runs that T&S functional correctness marked as PASS (synthetic calibration, qualitative validation)** |

**Phase 2 Metrics (refinement via human calibration):**

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Scoring accuracy improvement | Refinement | MVP synthetic calibration (~80% estimated) | ≥90% agreement with human judgment | Post-Phase 2 | Compare automated scores (with human calibration) vs. human baseline |
| Score consistency (run-to-run) | Reliability | MVP synthetic calibration (~80% estimated) | ≥0.90 verdict agreement (via human calibration) | During Phase 2 build | Same recordings → same scorer N times → measure verdict variance (G-11) |
| Agent quality — false negatives | Guardrail | MVP qualitative validation | ≤5% false negative rate | Post-Phase 2 | Framework scores run → human reviews sample → (pass ∩ human-fail) / total human-fail |
| Conversation defect rate | Quality | TBD — human eval baseline | Trend downward across agent iterations | Ongoing Phase 2+ | Flagged defect turns / total turns, tracked per agent version |
| Human eval throughput | Baseline tool | N/A | 50 recordings scored/hr | During Phase 2 build | `/baseline` CLI usage metrics |

## 9 · Differentiation  🟢 Drafted — updated Dec 23 (voice quality MVP)
**What makes this defensible:**
1. **AI-driven specification generation** — LLM analyzes ACXD agent and generates complete test specs (scenarios + rubric + synthetic calibration) in one pass. Eliminates manual spec authoring. Competitors require manual test creation. One /rubric-generation command → complete testing specification.
2. **Voice quality scoring in MVP** — Catches pronunciation, tone, cadence, and accuracy defects that T&S expected outcome evaluation misses. This is the **differentiated value** — not commodity volume orchestration, but catching voice nuances manual testing and T&S functional evaluation miss. Nova Sonic (audio) + Bedrock (text) using synthetic calibration for rapid MVP validation.
3. **T&S orchestration + voice quality** — Built on AWS Testing & Simulation (re:Invent 2026) for ACXD. T&S provides synthetic customer and functional correctness; we add voice quality scoring (pronunciation, tone, cadence, accuracy). Showcases AWS's newest capabilities (T&S + Nova Sonic).
4. **End-to-end AI-driven workflow** — Single workflow: /rubric-generation (analyzes agent) → spec.json → /test-generate (explosion to 1,000+ tests) → T&S execution → /run (voice quality scoring) → /test-report (combined T&S functional + voice quality). Fully automated from specification to scoring.
5. **Optional IaC integration** — spec.json can be wrapped in Terraform for versioning next to the agent, but it's not required. Developers can use spec.json directly without Terraform expertise. Change-aware test selection (when using Terraform) runs only affected scenarios.
6. **AWS-native scoring** — 100% Bedrock (Nova Sonic + Claude) for voice quality evaluation beyond T&S expected outcome. No external dependencies. Aligns with AWS partner requirements. Scoring prompts are rubric-driven — domain knowledge lives in spec.json, not framework code. MVP uses synthetic calibration (~80% target); Phase 2 improves to 90%+ via human calibration.
7. **Slalom delivery moat** — Reusable across ACXD engagements. Each project sharpens Slalom's expertise — better scenario patterns, refined rubrics, lessons on what voice quality dimensions catch real defects. Customer data never pooled. Advantage accumulates in framework design and team know-how, not data.

## Coherence check
- [x] Features ↔ problems — Each problem in block 1 maps to a specific capability in block 4
- [x] UVP ↔ early adopters — UVP speaks to dev leads building ACXD agents with voice quality concerns; early adopters are exactly that audience
- [x] Effort ↔ capacity — Voice Quality MVP: 9–12 validation days (72–96 hrs) at 10 hrs/week = ~2–2.5 months. Full scope (MVP + Phase 2): 15–20 days (120–160 hrs) = ~3–4 months. Fits within capacity (260 hrs available through June). **Healthy buffer: 63–54% remaining.** Capacity math confirmed in PRD-7 and build-estimates-v4.
- [x] Metrics ↔ UVP — "Voice quality defects caught" and "1,000+ test scenarios in minutes" directly validate the differentiated value UVP claims

## Riskiest assumption
⚠️ **Both Spike 1 (T&S SDK + recordings) AND Spike 2 (Nova Sonic audio quality) BLOCK MVP.** Voice quality MVP depends on: (1) programmatic T&S SDK access, (2) T&S producing S3 recordings for voice quality scoring, and (3) Nova Sonic achieving 80%+ accuracy on pronunciation/tone/cadence detection.

**De-risk plan (Spike 1 — this week, 4-6 hours):**
1. Validate `@aws-sdk/client-connect` has required test case APIs
2. Test programmatic test case creation against Julian's ACXD environment
3. **Critical:** Determine if T&S produces S3 recordings (voice quality scoring requires this)
4. Document T&S API format and output artifacts

**De-risk plan (Spike 2 — before build starts, 1-2 days):**
1. Test Nova Sonic on 10-20 ACXD recordings with known pronunciation/tone/cadence defects
2. Measure accuracy against expected defect detection
3. Target: 80%+ accuracy for MVP (Phase 2 improves to 90%+ via human calibration)

**Impact:**
- ✅ **Both spikes pass** → Voice Quality MVP proceeds as designed (9–12 days, differentiated value)
- ⚠️ **Spike 1 fails (no recordings)** → **Revert to v3 T&S-only MVP** (6–7 days, commodity value: volume orchestration only, no voice quality)
- ⚠️ **Spike 2 fails (Nova Sonic <80%)** → Try 11 Labs (adds 1-2 days) OR **revert to v3 T&S-only MVP** (6–7 days)
- ❌ **SDK unavailable (Spike 1)** → Fallback: manual test case import (adds 1-2 days vs 9-12)

**Decision gate:** Pre-decide that if Spike 2 fails, default is to revert to v3 T&S-only MVP unless 11 Labs is validated quickly (within 1-2 days).

**Other de-risked assumptions:**
- ~~**Gemini audio evaluation**~~ → **Validated (Dec 2026 spike)** but reversed due to AWS constraint. Nova Sonic in MVP instead (pending Spike 2 validation).
- ~~**Transport complexity**~~ → **Eliminated.** T&S provides synthetic customer and test execution. No custom transport needed.
