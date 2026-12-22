---
artifact: accelerator-product-canvas
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 2 of 5
status: ready-for-review
updated: 2026-12-15
evidence: { validated: 9, assumed: 5, gaps: 3 }
profile:
  value_play: customer-efficiency
  audiences: [Customer, Slalom]
  partner: none
  platform: AWS (Amazon Connect)
---

# Product Canvas — AI Voice Testing

> **UVP:** One automated framework to generate, execute, and score ACXD voice agent tests at scale — so teams run 1,000+ test scenarios per change in minutes instead of 100 manual calls taking hours to days.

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

## 3 · Unique value proposition  🟢 Drafted — updated Dec 21
**One line:** Automated ACXD voice agent testing that generates and executes 1,000+ test scenarios in minutes — catch conversational defects and regressions before customers do.

**Value by audience:**
- **Customer:** Ship ACXD agents with confidence. Cover adversarial and edge cases that manual testing misses (100 manual calls → 1,000+ automated scenarios). Catch regressions in minutes, not days.
- **Slalom:** Faster delivery (automated testing shortens the test cycle on ACXD engagements, so Slalom can take more projects in a high-demand area) + differentiated offering ("we have automated ACXD testing built on AWS-native capabilities" is a win-rate lever for Connect pursuits).
- **AWS:** Showcases ACXD's Testing & Simulation capability. Addresses a confirmed pain point in ACXD adoption. AWS-native solution (Bedrock, Nova Sonic, Testing & Simulation).

## 4 · Solution  🟢 Drafted — MVP scope adjusted Dec 21
Core engine with AI-driven test generation and execution. Developers reach the engine through skills in AI-assisted dev tools (Claude Code, Kiro). Tests and rubrics are declared as code in Terraform next to the agent they test.

**MVP (T&S orchestration layer):**
| Problem | Capability that solves it |
|---|---|
| Manual test creation is slow and limited | **Test definition as code** (Terraform) — Scenarios, personas, and variations declared in Terraform. One scenario expands into 1,000+ T&S test cases automatically. |
| Every test requires a human on a phone call | **Test generation** (`/test-generate`) — AWS SDK integration with Testing & Simulation. T&S provides synthetic customer (AI caller) and test execution. We provide scenario explosion and campaign orchestration. |
| Results are scattered across logs | **Reporting** (`/test-report`) — Fetches T&S results via SDK, aggregates by scenario, generates HTML reports with run-to-run comparison. |

**What T&S provides (100% reliance in MVP):**
- Synthetic customer (AI-driven caller with persona)
- Test execution orchestration (5 concurrent, timing handled automatically)
- Expected outcome evaluation (functional correctness)

**What we add:**
- Volume at scale (1 scenario → 1,000+ tests)
- IaC integration (tests versioned with agent in Terraform)
- Change-aware selection (run only affected scenarios)
- Unified reporting (aggregate 1,000+ results, run-to-run deltas)

**Phase 2 (custom voice quality scoring):**
| Problem | Capability that solves it |
|---|---|
| T&S expected outcome only validates functional correctness | **Enhanced eval runner** (`/run`) — Custom audio quality scoring via Nova Sonic (pronunciation, tone, cadence) + Bedrock (KB usage, guardrails). Rubric-driven multi-dimensional scoring beyond T&S pass/fail. |
| Need production baseline for comparison | **Data collection** (`/build`) — Collect production ACXD recordings, transcripts, traces; PII redaction; golden dataset for calibration and validation. |
| Automated scores need human calibration | **Human eval baseline** (`/baseline`) — CLI-driven per-turn defect scoring; produces calibration examples (few-shot for LLM judge) + comparison baselines (90%+ agreement target). |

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

## 7 · Level of effort  🟢 Drafted — validation-based estimates, **T&S orchestration MVP** (Dec 21)

With AI coding tools (Claude Code, Kiro), code generation is hours not days. The bottleneck is **validating outputs against real environments**: does T&S SDK integration work, do scenario explosions create valid test cases, do reports aggregate T&S results correctly.

**Critical spikes** (resolve before build starts):
- **Spike 1 (this week, BLOCKS MVP):** T&S SDK programmatic access — Can we create/execute/fetch test cases via AWS SDK? Does T&S produce S3 recordings or JSON only? (G-20, G-21)
- **Spike 2 (Jan, DETERMINES Phase 2):** Nova Sonic audio quality — Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy? If not, 11 Labs alternative or text-only custom scoring? (G-22)

**MVP build — T&S orchestration (validation-based, targeted at Julian's ACXD flow):**

| Phase | Validation days | Main bottleneck |
|---|---|---|
| Terraform `voice_eval` module | 1 | spec.json validation against T&S API format |
| `/test-generate` (T&S SDK integration) | 2–3 | AWS SDK integration, batch orchestration (5 concurrent T&S limit) |
| `/test-report` (result aggregation) | 2 | Result aggregation, Terraform metadata correlation |
| Integration and testing | 1 | End-to-end: Terraform → T&S → report |
| **MVP Total** | **6–7 days** | **~48–56 hrs (18–22% capacity)** |

**Phase 2 (custom voice quality scoring):**
- `/build` — collectors, merge, inventory, snapshot, PII gate: 3–4 days
- `/baseline` — CLI reviewer flow, audio playback: 1 day
- Enhanced `/run` — Nova Sonic + Bedrock custom scoring: 4–5 days
- Advanced reporting (human vs. automated comparison): 1 day
- **Phase 2 total:** 9–11 days (~72–88 hrs, 28–34% capacity)

**Effort reduction:** Original plan 26–33 days → T&S-based MVP 6–7 days = **73% reduction**. T&S provides 60–70% of functionality (synthetic customer, test execution, functional correctness evaluation). We provide volume orchestration (1 scenario → 1,000+ tests) and unified reporting.

**Capacity:** ~5 hrs/week per builder (2 builders = 10 hrs/week). T&S MVP: 6–7 validation days = ~48–56 hrs = **~1–1.5 months calendar**. Full scope (MVP + Phase 2): 15–18 days = ~120–144 hrs = **~3–4 months**. Fits capacity (260 hrs available through June). **Huge buffer: 54–45% remaining for iteration, unknowns, early adopter support.** Solution review week of Dec 21; build starts January.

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

## 8 · Key metrics  🟢 Drafted — baselines confirmed (G-03, G-04, G-14); G-11 tuning target during `/run` build

**Baseline collection plan:**
- **✅ Confirmed (2026-11-25):** Julian interview → G-03 (up to 100 manual calls/change) and G-04 (hours to days per cycle). These anchor the MVP primary metrics (volume and time).
- **✅ Confirmed (2026-11-25):** Julian interview → G-14 (voice issues regularly escape to real calls — pronunciation, persona, empathy). Qualitative baseline established; formal false-negative rate measured in Phase 2.
- **Phase 2 tuning target:** Score consistency (G-11) during `/run` development. Define minimum acceptable bar (e.g., 90%+ verdict agreement on repeated runs), then iterate empirically through Nova Sonic prompt tuning, temperature settings, and few-shot example selection.

**MVP Metrics (Phase 1 — T&S orchestration):**

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Test scenarios generated per agent | Adoption | ~100 manual calls/change (G-03, Julian 2026-11-25) | 1,000+ T&S tests per change | End of MVP | Count T&S test cases generated from Terraform scenarios |
| Time to test a voice agent change | Efficiency | Hours (simple) to days (complex) (G-04, Julian 2026-11-25) | Minutes per change (80%+ reduction) | End of MVP | Wall-clock time: manual test cycle vs. `/test-generate` → `/test-report` |
| Edge case / adversarial coverage | Quality | Near zero (manual) | 50+ adversarial/edge scenarios per agent | End of MVP | Count of adversarial/edge scenarios in Terraform spec executed per campaign |
| Campaign execution time | Efficiency | N/A (manual) | 1,000 tests in <30 minutes | End of MVP | Measure T&S execution time for large campaigns (5 concurrent limit) |

**Phase 2 Metrics (custom scoring):**

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Score consistency (run-to-run) | Reliability | Determined empirically during `/run` build (G-11) | ≥0.90 agreement across repeated runs | During Phase 2 build | Same recordings → same scorer N times → measure verdict variance (custom Nova Sonic + Bedrock scoring) |
| Agent quality — false negatives | Guardrail | Qualitative — Julian confirmed voice issues regularly escape manual testing (G-14) | ≤5% false negative rate | Post-Phase 2 | Framework scores run → human reviews sample → (pass ∩ human-fail) / total human-fail |
| Conversation defect rate | Quality | TBD — human eval baseline | Trend downward across agent iterations | Ongoing Phase 2+ | Flagged defect turns / total turns, tracked per agent version |
| Human eval throughput | Baseline tool | N/A | 50 recordings scored/hr | During Phase 2 build | `/baseline` CLI usage metrics |

## 9 · Differentiation  🟢 Drafted — updated Dec 21
**What makes this defensible:**
1. **AI-driven test generation at scale** — One Terraform scenario expands into 1,000+ T&S test cases across personas, tactics, and adversarial variations. Competitors require manual test creation. 10× volume increase vs. manual testing (100 manual calls → 1,000+ automated).
2. **T&S orchestration layer** — Built on AWS Testing & Simulation (re:Invent 2026) for ACXD. T&S provides synthetic customer and test execution; we provide volume orchestration (IaC-driven scenario explosion) and unified reporting. Showcases AWS's newest capabilities.
3. **End-to-end automation** — Single workflow: Terraform scenario definition → automated explosion → T&S execution → aggregated reporting. Testing & Simulation handles call orchestration; we provide scenario intelligence and IaC integration.
4. **Tests as code** — Scenarios, personas, and rubrics declared in Terraform next to the agent, versioned in the same PR. Change-aware test selection runs only affected scenarios — a prompt change doesn't re-run the whole suite.
5. **AWS-native scoring (Phase 2)** — Uses Bedrock (Nova Sonic + Claude) for custom quality evaluation beyond T&S expected outcome. No external dependencies. Aligns with AWS partner requirements. Scoring prompts are rubric-driven — domain knowledge lives in spec.json, not framework code.
6. **Slalom delivery moat** — Reusable across ACXD engagements. Each project sharpens Slalom's expertise — better scenario patterns, refined rubrics, lessons on what assertions catch real defects. Customer data never pooled. Advantage accumulates in framework design and team know-how, not data.

## Coherence check
- [x] Features ↔ problems — Each problem in block 1 maps to a specific capability in block 4
- [x] UVP ↔ early adopters — UVP speaks to dev leads building ACXD agents; early adopters are exactly that audience
- [x] Effort ↔ capacity — T&S-based MVP: 6–7 validation days (48–56 hrs) at 10 hrs/week = ~1–1.5 months. Full scope (MVP + Phase 2): 15–18 days (120–144 hrs) = ~3–4 months. Fits within capacity (260 hrs available through June). **Huge buffer: 54–45% remaining.** Capacity math confirmed in PRD-7 and build-estimates-v3.
- [x] Metrics ↔ UVP — "1,000+ test scenarios" and "minutes per change" directly validate the UVP claims

## Riskiest assumption
⚠️ **T&S SDK programmatic access — TBD (Spike 1 this week, BLOCKS MVP).** The MVP depends on creating and executing test cases via AWS SDK (`@aws-sdk/client-connect`). **Open question:** Can we programmatically create test cases (`CreateTestCaseCommand`), execute them (`StartTestExecutionCommand`), and fetch results via SDK?

**De-risk plan (Spike 1 — this week, 4-6 hours):**
1. Validate `@aws-sdk/client-connect` has required test case APIs
2. Test programmatic test case creation against Julian's ACXD environment
3. Document T&S API format and output artifacts
4. Determine: Does T&S produce S3 recordings (enabling Phase 2 audio scoring) or only JSON results?

**Impact:**
- ✅ **SDK works** → MVP proceeds as designed (6–7 days)
- ⚠️ **SDK limited** → Adjust to 100 tests first, demonstrate value (still 6–7 days)
- ❌ **SDK unavailable** → Fallback: manual test case import (8–10 days)

**Other de-risked assumptions:**
- ~~**Gemini audio evaluation**~~ → **Validated (Dec 2026 spike)** but reversed due to AWS constraint. Nova Sonic (AWS-native) in Phase 2 instead.
- ~~**Transport complexity**~~ → **Eliminated.** T&S provides synthetic customer and test execution. No custom transport needed.
