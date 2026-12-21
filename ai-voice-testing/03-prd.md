---
artifact: accelerator-prd
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 4 of 5
status: ready-for-review
readiness: Ready with gaps (1)
updated: 2026-12-21
profile:
  value_play: customer-efficiency
  audiences: [Customer, Slalom]
  partner: none
  platform: AWS (Amazon Connect ACXD)
sources: [01-problem-statement.md, 02-product-canvas.md, 03-architecture.md, MVP-PHASE2-SPLIT-FINAL.md]
---

# PRD — AI Voice Testing

## 1 · Problem and context  ✅

**Problem statement:**
> Dev leads building voice agents in Amazon Connect struggle to test and validate agent behavior at scale because every voice response must be heard by a human to evaluate pronunciation, timing, and conversational quality — capping test volume and leaving adversarial and edge cases uncovered. (PS-01)

**Why now:** Enterprises are rapidly shifting from scripted IVR to agentic voice in contact centers. Amazon Connect launched Agentic CX Designer (NLX acquisition). Testing complexity has exploded — agents handle open-ended conversations, not fixed decision trees. Slalom sees high demand and low capacity in voice AI delivery. Julian's team makes up to 100 manual calls per change, taking hours to days. (PS-03, G-03, G-04)

**UVP (MVP):** Infrastructure-as-code test generation for AWS Testing & Simulation — define one scenario in Terraform, automatically create 1,000+ AI-driven test cases, execute via Testing & Simulation, and get unified reporting. Scale T&S with IaC. (PC-3)

**UVP (Phase 2):** Beyond functional correctness: multi-dimensional voice quality scoring with custom rubrics. Catch pronunciation errors, tone issues, and conversational defects that expected outcome evaluation alone misses.

**Solution summary (MVP — Phase 1):** Two skills backed by AWS Testing & Simulation: test definition as code (Terraform module), test generation (`/test-generate`), and reporting (`/test-report`). T&S provides synthetic customer, test execution, and functional correctness evaluation. We provide scenario explosion (1 → 1,000+ tests), IaC integration, and unified reporting. Skills-based interface in Claude Code — no separate CLI tool. (PC-4, Architecture)

**Solution summary (Phase 2):** Add custom audio quality scoring via Nova Sonic (AWS-native) + Bedrock, production data collection (`/build`), human baseline calibration (`/baseline`), and enhanced eval runner (`/run`). Rubric-driven multi-dimensional scoring: pronunciation, tone, cadence, KB usage, guardrails.

## 2 · Goals and non-goals  ✅

**MVP Goals (Phase 1)**
1. **Increase test volume by an order of magnitude** — from ~100 manual calls per change to 1,000+ T&S-executed scenarios, covering adversarial and edge cases that manual testing can't reach. (PS-02, PC-1)
2. **Reduce test cycle time from hours/days to minutes** — agent change tested in minutes via T&S, not hours/days of manual calling. (PS-02, PC-1)
3. **Prove volume orchestration value** — demonstrate IaC-driven scenario explosion + unified reporting saves significant time and catches more defects.

**Phase 2 Goals** (contingent on MVP success + Spike 2 validation)
4. **Catch voice-specific defects T&S misses** — pronunciation, timing, cadence, tone issues detected via custom audio quality scoring beyond T&S expected outcome evaluation. (PS-02, PC-1)
5. **Validate automated scoring against human judgment** — human baselines anchor the LLM judge, and ongoing comparison ensures custom scores stay trustworthy (target: 90%+ agreement). (PC-8, G-11)

**Non-goals**
| Non-goal | Why it's out |
|---|---|
| Replace T&S expected outcome evaluation (MVP) | MVP relies 100% on T&S functional correctness evaluation. Custom scoring deferred to Phase 2. |
| Support non-ACXD Connect agents in MVP | MVP targets Amazon Connect CX Designer (ACXD) agents only. Broader Connect support and other platforms (Genesys, Twilio) are Phase 3+. Architecture designed for multi-platform, but MVP proves value on ACXD first. |
| Replace manual testing entirely | Framework augments human judgment. Phase 2 humans score calibration cases, validate automated results. MVP proves volume value first. |
| Support non-voice channels (chat, email) | Voice-native evaluation is the differentiation. Text-based testing covered by existing tools. (PC-5) |
| Build custom transport / caller agent | T&S provides synthetic customer and test execution. No custom transport engineering needed. |
| Automate the full CI/CD pipeline | MVP is developer-driven — skills run manually. CI/CD integration (Terraform PR automation) is Phase 4+. |
| Production monitoring or alerting | Testing tool for dev cycle, not production observability. Post-deployment monitoring stays with Connect's native tools. |
| Pooling customer data across engagements | Each engagement's data stays with that customer. Reusability is in framework design, not data. (PC-9) |

## 3 · Users and use cases  ✅

| Persona | Context | Key workflow |
|---|---|---|
| **Rosa, dev lead** | Builds and maintains voice agents in Amazon Connect. Configures instructions, actions, knowledge bases, guardrails, and handoff rules. Uses Claude Code or Kiro. On a Slalom engagement, also onboards the framework (Terraform spec, golden dataset, baselines). The primary user — the framework must work well as a single-person workflow. | Setup: Terraform spec → `/build` → `/baseline` → first `/run`. Inner loop: change prompt → `/generate` + `/run` → `/report` → iterate |
| **Alex, QA reviewer** (optional) | On larger teams, a separate team member who scores conversations for the human eval baseline. May not use an AI-assisted IDE. On smaller teams, Rosa does this herself. | Opens `/baseline` (CLI or portal), listens to recordings, reads transcripts, flags defects per turn, saves scores |

| ID | Use case | Persona | First? |
|---|---|---|---|
| UC-1 | As a dev lead, I want to run automated voice quality tests after changing a prompt so that I know if pronunciation, timing, or tone regressed before deploying. | Rosa | ★ |
| UC-2 | As a dev lead, I want to define test scenarios and scoring rubrics in Terraform next to my agent so that tests are versioned, reviewed, and tracked with the agent code. | Rosa | |
| UC-3 | As a dev lead, I want to build a golden dataset from production recordings so that I have a baseline of real conversations to score against. | Rosa | |
| UC-4 | As a reviewer, I want to score conversations by listening to recordings and flagging defects so that the automated scorer has calibration examples and a comparison baseline. | Rosa or Alex | |
| UC-5 | As a dev lead, I want to compare two eval runs side by side so that I can see exactly which scenarios improved or regressed after a change. | Rosa | |
| UC-6 | As a dev lead, I want simulated callers to place real calls into my test instance so that I can test the current agent version, not just old recordings. | Rosa | |

## 4 · Requirements  ✅

### MVP Requirements (Phase 1) — 6-7 validation days

| ID | Requirement | Priority | Traces to | How we'll verify |
|---|---|---|---|---|
| FR-8 | Declare test scenarios in Terraform module (T&S format: reason_for_contact, expected_outcome, known_inputs, personas, variations); validate at `plan` time; output `spec.json` | Must (MVP) | PC-4, UC-2 | Run `terraform plan` with invalid inputs (missing field, invalid persona); verify plan-time errors. Run with valid inputs; verify spec.json matches T&S API schema |
| FR-10 | Generate test cases via AWS SDK (`CreateTestCaseCommand`) from Terraform scenarios with scenario explosion (1 × personas × variations → N test cases); execute via T&S SDK (`StartTestExecutionCommand`) | Must (MVP) | PC-4, UC-6 | Explode 1 scenario with 3 personas × 20 variations → verify 60 T&S test cases created. Execute batch; verify T&S handles execution with 5-concurrent limit |
| FR-11 | Scenario explosion: deterministic variation seeds for reproducibility | Must (MVP) | Architecture §2 | Re-run explosion with same seed; verify identical test case payloads |
| FR-7a | Generate HTML report (MVP): run summary (overall pass rate, per-scenario pass rates, failing test cases with T&S explanations, Terraform metadata) | Must (MVP) | PC-4, UC-5 | Generate report for campaign; verify dev can identify failing scenarios and T&S explanations in under 2 minutes |
| FR-7b | Generate HTML report (MVP): run-to-run comparison (which scenarios flipped, pass rate deltas per scenario) | Must (MVP) | PC-4, UC-5 | Run two campaigns (before/after agent change); generate comparison report; verify regressions/improvements visible |

### Phase 2 Requirements — 9-11 validation days

| ID | Requirement | Priority | Traces to | How we'll verify |
|---|---|---|---|---|
| FR-1 | Collect production recordings, transcripts, and execution traces from ACXD S3 and CloudWatch into structured inventory, correlated by conversation ID | Must (Phase 2) | PC-4, UC-3 | Point collectors at Julian's ACXD environment with 50+ contacts; verify all three evidence types found and merged |
| FR-2 | PII-redact all content before entering dataset — redaction is gate; failed artifacts excluded | Must (Phase 2) | PS-05, Architecture | Review redacted output for 20 conversations; confirm no PII leaks; confirm exclusion with logged reason |
| FR-3 | Partition golden dataset into calibration (few-shot examples) and eval sets with reproducible random seed | Must (Phase 2) | Architecture §3 | Build dataset, verify partition labels, re-run with same seed for identical split |
| FR-4 | Present conversations to human reviewer for per-turn defect scoring, with audio playback and redacted transcript | Must (Phase 2) | PC-4, UC-4 | Reviewer scores 10 conversations in under 100 minutes; immutable baselines saved |
| FR-5 | Score test cases via Nova Sonic (audio — pronunciation, tone, cadence) and Bedrock (text — response accuracy, guardrails, KB usage) using calibration examples as few-shot context | Must (Phase 2) | PC-4, G-22, UC-1 | Run scorer on 50 test cases with calibration loaded; verify model routing; verify structured scores |
| FR-6 | Produce immutable eval run records with spec hash, git commit, model IDs, per-test-case assertion results | Must (Phase 2) | Architecture §5, UC-5 | Run scorer twice with identical inputs; verify consistency within tolerance (G-11) |
| FR-7c | Enhanced HTML report (Phase 2): human vs automated comparison view | Must (Phase 2) | PC-4, UC-5 | Generate report comparing human baseline to automated scores; verify agreement rate calculation |
| FR-13 | Support change-aware test selection: match Terraform plan changes against scenario `covers` lists | Nice (Phase 2) | Architecture §1 | Change Lambda in Terraform; verify only affected scenarios selected |
| FR-14 | Mine production transcripts to propose new scenarios for dev to accept/reject | Nice (Phase 2) | Architecture §3 | Feed 50 transcripts; verify relevant/diverse proposals |
| FR-15 | Developer portal (local): baseline + reporting modules with synced audio player | Nice (Phase 2) | Architecture §7 | [Pending Phase 2 approval] |

| ID | Requirement | Priority | Traces to | How we'll verify |
|---|---|---|---|---|
| NFR-1 | No unredacted PII reaches any model, AI tool, or persisted dataset | Must | PS-05, Architecture | Audit redaction pipeline end-to-end; test with synthetic PII patterns in transcripts and traces |
| NFR-2 | Eval run cost stays within 10% of dry-run estimate for a 200-case run | Must | Architecture §5 | Run 200 cases; compare actual token spend and API calls against the dry-run projection |
| NFR-3 | Score consistency: same verdict on ≥90% of repeated runs with identical inputs and config (tuning target — may differ per assertion type) | Must | G-11, PC-8 | Score the same 20 conversations 5 times each; measure verdict agreement rate per assertion type |
| NFR-4 | Framework is platform-extensible: adding a new voice platform requires only new collectors and caller transport, not changes to scoring, reporting, or spec format. No AWS-specific dependencies in the core engine | Must | PC-9, PS-05, SME interviews | Review architecture: verify scoring, reporting, and spec modules have no Connect-specific dependencies; verify a new platform could be added by implementing the collector contract and caller transport only |

**AI behavior**

The framework uses AI models in two roles: the simulated caller agent and the LLM scoring judge. Both have required behaviors:

| ID | AI behavior required | How evaluated | Pass rule |
|---|---|---|---|
| AI-1 | Caller agent stays on the scenario goal — does not deviate, hallucinate a different request, or reveal it's an AI. Handles timeouts gracefully (agent silence, long processing) without breaking character | Review caller turns in generated calls against their briefs. Tuning target — pass rule set after reviewing real conversations during `/generate` build | [TBD during build — review real conversations first] |
| AI-2 | Caller agent ends the call when the goal is met, failed, the turn limit is reached, or a timeout occurs — no infinite loops. Timeout scenarios are deliberate (from the spec), not accidental | Check `outcome` field on generated calls; verify no unintended `timeout` outcomes | [TBD during build — depends on transport behavior and timing profile accuracy] |
| AI-3 | Scoring judge uses only evidence from the test case and calibration examples — does not hallucinate defects or invent evidence. Calibration few-shot examples are the primary grounding mechanism | Compare judge explanations against actual transcript/trace content for scored cases. Tuning target — calibration quality directly affects grounding | [TBD during build — depends on calibration example quality and prompt structure] |
| AI-4 | Scoring prompts separate system instructions from user data (transcript/trace content). Transcript content is never placed where it could be interpreted as a directive. This is prompt hygiene, not adversarial defense — the dev controls their own inputs | Review scoring prompt structure; verify transcript content is in a data block, not mixed with instructions | Transcript and trace content are structurally separated from scoring instructions in every prompt |

## 5 · Success metrics  ✅

### MVP Success Metrics (Phase 1)

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Test scenarios generated per agent | Adoption | ~100 manual calls/change (G-03, Julian) | 1,000+ T&S tests per change | End of MVP | Count T&S test cases generated from Terraform scenarios |
| Time to test a voice agent change | Efficiency | Hours/days (G-04, Julian) | Minutes per change (80%+ reduction) | End of MVP | Wall-clock: manual cycle vs. `/test-generate` → `/test-report` |
| Edge case / adversarial coverage | Quality | Near zero (manual can't cover long tail) | 50+ adversarial/edge scenarios per agent | End of MVP | Count adversarial scenarios in Terraform spec executed per campaign |
| Campaign execution time | Efficiency | N/A (manual) | 1,000 tests in <30 minutes | End of MVP | Measure T&S execution time for large campaigns (5 concurrent limit) |

**Primary metric for solution review:** Time to test — most tangible improvement, clearest proof MVP works.

**What's NOT measured in MVP:**
- ❌ Score consistency (no custom scoring yet)
- ❌ Human eval throughput (no `/baseline` yet)
- ❌ False negative rate (no human comparison yet)
- ❌ Defect rate (no production baseline yet)

---

### Phase 2 Success Metrics (contingent on MVP success)

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Score consistency (run-to-run) | Reliability | Determined empirically during build | ≥0.90 verdict agreement | During Phase 2 build | Same recordings → same scorer N times → measure verdict variance (G-11) |
| Human eval throughput | Baseline tool | N/A | 50 recordings scored/hr | During Phase 2 build | Measure time per conversation in `/baseline` sessions |
| **Guardrail:** False negatives | Quality | Qualitative (Julian: voice issues escape manual) | ≤5% false negative rate | Post-Phase 2 | Framework scores run → human reviews sample → (pass ∩ human-fail) / total human-fail |
| Conversation defect rate | Quality | TBD (human eval baseline) | Trend downward across iterations | Ongoing Phase 2+ | Flagged defect turns / total turns, tracked per agent version |

**Phase 2 primary metric:** False negative rate — custom scoring must not give false confidence.

## 6 · Risks and dependencies  ✅

**Dependencies**

| Dependency | Owner | Status | Impact if late |
|---|---|---|---|
| Julian's ACXD "Any Company Insurance" test environment | Julian / Pod | ✅ Available (~1 hr setup) | Low risk — environment confirmed available |
| AWS SDK access for T&S APIs | Pod | ⚠️ **Spike 1 required** (this week) | **HIGH RISK** — Blocks MVP if unavailable. Fallback: manual test case import (8-10 days vs 6-7) |
| T&S produces S3 recordings (Phase 2) | Pod | ⚠️ **Spike 1 validates** | **DETERMINES PHASE 2** — If no recordings, Phase 2 audio scoring blocked (pivot to text-only) |
| Nova Sonic audio quality capability (Phase 2) | Pod | ⚠️ **Spike 2 required** (Jan) | **DETERMINES PHASE 2** — If inadequate, fallback to 11 Labs or text-only custom scoring |
| Bedrock API access with pinned model IDs | Pod | ✅ Available via Slalom AWS account | Low risk — standard access |
| Early adopter identified (G-10) | Jamie / Jake | Open | Affects external validation. Julian's ACXD lab sufficient for MVP |

**Risks (Updated Dec 2026)**

| Risk | Likelihood | Impact | Mitigation | Gap |
|---|---|---|---|---|
| ✅ ~~Transport complexity~~ | **ELIMINATED** | — | T&S provides synthetic customer and test execution. No custom transport needed | ~~G-16~~ **RESOLVED** |
| ✅ ~~Gemini audio evaluation~~ | **VALIDATED** | **REVERSED** | Gemini works (Dec spike validated) but AWS constraint makes it unusable. Nova Sonic in Phase 2 | ~~G-13~~ **RESOLVED** |
| **NEW: T&S SDK not programmatically accessible** | **Medium** | **High** — Blocks MVP | **Spike 1 (this week):** Validate `@aws-sdk/client-connect` has test case APIs. **Fallback:** Manual test case import (slower MVP, 8-10 days) | **G-20** |
| **NEW: T&S doesn't produce S3 recordings** | **Medium** | **High** (Phase 2) | **Spike 1 validates.** If no recordings → Phase 2 pivots to text-only custom scoring (7-9 days vs 9-11) | **G-21** |
| **NEW: Nova Sonic audio quality inadequate** | **Medium** | **High** (Phase 2) | **Spike 2 (Jan):** Test on 10-20 recordings with known defects. **Fallback:** 11 Labs (AWS partner) or text-only scoring | **G-22** |
| Part-time capacity stretches timeline | Low | Medium | MVP = 6-7 days (18-22% of capacity). Huge buffer for unknowns | — |
| Connect test environment unavailable | Low | High | ✅ Julian's ACXD environment confirmed available | — |

## 7 · MVP scope and open questions  ✅

**Capacity:** 2 builders × 5 hrs/wk × 26 wks (Jan–June) = **260 hrs**

**Updated estimates (T&S-based, Dec 2026):**

### MVP (Phase 1): T&S Orchestration Layer — 6-7 validation days

| Component | Validation days | What we validate |
|---|---|---|
| Terraform module | 1 day | spec.json output in T&S format; scenario explosion (1 → N test cases); change-aware selection |
| `/test-generate` skill | 2-3 days | AWS SDK integration (`CreateTestCaseCommand`, `StartTestExecutionCommand`); batch orchestration (5 concurrent); campaign tracking |
| `/test-report` skill | 2 days | Fetch T&S results via SDK; aggregate by scenario; run-to-run comparison; HTML generation |
| Integration | 1 day | End-to-end: Terraform → `/test-generate` → T&S → `/test-report` on Julian's ACXD agent |
| **MVP total** | **6-7 days** | **~48-56 hrs (18-22% of capacity)** |

**What T&S provides (100% reliance):**
- ✅ Synthetic customer (AI caller)
- ✅ Test execution orchestration (5 concurrent)
- ✅ Expected outcome evaluation (functional correctness)
- ✅ Result storage (30+ days)

**What we add:**
- ✅ Volume at scale (1 Terraform scenario → 1,000+ T&S tests)
- ✅ IaC integration (tests versioned with agent)
- ✅ Change-aware selection (run only affected scenarios)
- ✅ Unified reporting (aggregate 1,000+ results, run-to-run deltas)

---

### Phase 2: Custom Voice Quality Scoring — 9-11 validation days

**Contingent on:** MVP success + Spike 2 validation (Nova Sonic audio quality)

| Component | Validation days | What we add |
|---|---|---|
| `/build` skill | 3-4 days | Production data collection (S3/CloudWatch); PII redaction gate; golden dataset partitioning |
| `/baseline` skill | 1 day | Human eval UI (CLI-driven); per-turn defect scoring; calibration examples |
| Enhanced `/run` skill | 4-5 days | Nova Sonic audio scoring + Bedrock text assertions; rubric-driven dimensions; calibration-driven few-shot |
| Advanced `/test-report` | 1 day | Human vs automated comparison view; custom rubric score deltas |
| **Phase 2 total** | **9-11 days** | **~72-88 hrs (28-34% of capacity)** |

**Full scope total:** 15-18 days (~120-144 hrs, 46-55% of capacity)

**Remaining capacity:** 54-45% for iteration, early adopter feedback, unknowns

---

**Out of scope:**
- Non-ACXD Connect agents (MVP) — Phase 3+
- Non-Connect platforms (Genesys, Twilio) — Phase 3+
- CI/CD integration — Phase 4+
- Hosted portal deployment — Phase 2+
- Production monitoring / alerting — not in scope

---

**MVP demo / definition of done:**

Run `/test-generate` on Julian's ACXD "Any Company Insurance" agent:
1. **Terraform:** 1 scenario (`deductible_inquiry`) × 3 personas × 20 variations = **60 test cases** defined in HCL
2. **`/test-generate`:** Scenario explosion → AWS SDK creates 60 T&S test cases → T&S executes → track campaign
3. **T&S execution:** Synthetic customer conversations complete in ~15 minutes (5 concurrent, ~3 min/test)
4. **`/test-report`:** Fetch T&S results → aggregate by scenario/persona → HTML report with:
   - Overall: 57/60 PASSED (95%)
   - By persona: calm 20/20, frustrated 18/20, confused 19/20
   - Failing scenarios with T&S explanations
   - Run-to-run comparison (before/after agent change)

**Demo shows:** Agent change tested in minutes (60 T&S tests), functional correctness validated, clear insights on which personas/scenarios failed and why.

---

**Open questions (Updated Dec 2026)**

- [x] ~~Transport spike (G-16)?~~ **RESOLVED:** Use T&S. No custom transport needed.
- [x] ~~Developer portal in MVP (G-18)?~~ **CLOSED:** Skills-only for MVP. Portal deferred to Phase 2.
- [x] ~~Gemini audio evaluation (G-13)?~~ **VALIDATED BUT REVERSED:** Gemini works (spike confirmed) but AWS constraint makes it unusable. Nova Sonic in Phase 2.
- [ ] **T&S SDK programmatic access (G-20)?** — **BLOCKS MVP** — Spike 1 this week (Adrian + Daniel, 4-6 hrs)
- [ ] **T&S output format (G-21)?** — **DETERMINES PHASE 2** — Does T&S produce S3 recordings? (Part of Spike 1)
- [ ] **Nova Sonic audio quality (G-22)?** — **DETERMINES PHASE 2** — Spike 2 in January (Adrian, 1-2 days)
- [ ] **Early adopters (G-10)?** — Owner: Jamie. Julian's ACXD lab sufficient for MVP validation.

## Solution review readiness

**Updated Dec 21, 2026 — T&S Pivot**

- [x] Problem, why now and UVP updated for T&S orchestration layer approach
- [x] Goals split MVP (volume orchestration) vs Phase 2 (custom audio scoring)
- [x] Non-goals updated: T&S-only scoring for MVP, ACXD-specific, no custom transport
- [x] Requirements clearly split: MVP (FR-8, FR-10, FR-11, FR-7a/b) vs Phase 2 (FR-1-6, FR-7c)
- [x] Success metrics split per phase: MVP (time, volume, coverage) vs Phase 2 (consistency, false negatives)
- [x] MVP fits capacity: 6-7 days = 18-22% of capacity (huge buffer for unknowns)
- [x] MVP demo defined: 60 T&S tests executed on Julian's ACXD agent, functional correctness validated in minutes
- [x] Dependencies updated: T&S SDK (Spike 1), Nova Sonic (Spike 2), Julian's ACXD environment (available)
- [x] Risks updated: transport eliminated, Gemini validated but reversed, new T&S spikes identified
- [x] Architecture consistent with PRD: T&S orchestration layer (MVP) + custom scoring (Phase 2)

**Readiness: Ready pending Spike 1** ⚠️

**Critical path before solution review:**

1. **Execute Spike 1: T&S SDK & Output Format** ⚠️ **BLOCKING**
   - **Owner:** Adrian + Daniel
   - **Timeline:** This week (before Dec 25)
   - **Effort:** 4-6 hours
   - **Questions:**
     - Does `@aws-sdk/client-connect` have test case APIs?
     - Can we create/execute/fetch results programmatically?
     - What output format? (S3 recordings or JSON only?)
     - Rate limits? (Can we scale to 1,000+ tests?)
   - **Impact:** If SDK works → MVP proceeds as designed (6-7 days). If limited → adjust scope or fallback to manual import (8-10 days).

2. **Update remaining deliverables:**
   - ✅ Architecture (03-architecture.md) — COMPLETE
   - ✅ PRD (03-prd.md) — COMPLETE (this document)
   - [ ] Build estimates v3 (create new file) — Priority 2
   - [ ] Gaps log updates — Priority 2

3. **Prepare solution review presentation:**
   - MVP scope: T&S orchestration, 6-7 days, 73% effort reduction
   - Spike 1 findings: SDK works? Output format?
   - Phase 2 contingent on Spike 2 (audio scoring validation)
   - Extensibility strategy: T&S is configuration, designed for multi-platform

**Open gaps:**

- [ ] **G-20 (T&S SDK)** — **BLOCKS MVP** — Spike 1 this week validates programmatic access
- [ ] **G-21 (T&S output format)** — **DETERMINES PHASE 2** — Part of Spike 1
- [ ] **G-22 (Nova Sonic audio)** — **DETERMINES PHASE 2** — Spike 2 in January
- [x] ~~G-10 (early adopters)~~ — **LOW PRIORITY** — Julian's ACXD lab sufficient for MVP; external adopter nice-to-have
- [x] ~~G-16 (transport)~~ — **RESOLVED:** Use T&S
- [x] ~~G-18 (developer portal)~~ — **CLOSED:** Skills-only for MVP
