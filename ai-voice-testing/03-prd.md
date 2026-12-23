---
artifact: accelerator-prd
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 4 of 5
status: ready-for-review
readiness: Ready with gaps (1)
updated: 2026-12-23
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

**UVP (MVP):** AI-driven test specification generation with voice quality scoring for AWS Testing & Simulation — LLM analyzes your ACXD agent and generates complete test specs (scenarios + rubric + calibration), executes 1,000+ tests via T&S, and scores voice quality (pronunciation, tone, cadence, accuracy) beyond T&S functional correctness. Catch voice nuances that manual testing and T&S expected outcome evaluation miss. (PC-3)

**UVP (Phase 2):** Refine MVP voice quality scoring with human calibration baselines — replace synthetic calibration with production data and human-scored examples to improve scoring accuracy from ~80% (MVP) to 90%+ (Phase 2).

**Solution summary (MVP — Phase 1):** Four skills backed by AWS Testing & Simulation: AI-driven specification generation (`/rubric-generation`), test generation (`/test-generate`), voice quality scoring (`/run`), and reporting (`/test-report`). T&S provides synthetic customer, test execution, and functional correctness evaluation. We add: AI-driven spec generation (analyzes agent → produces scenarios + rubric + synthetic calibration), scenario explosion (1 → 1,000+ tests), voice quality scoring (Nova Sonic + Bedrock using synthetic calibration), and unified reporting (T&S functional + voice quality scores). Optional: Terraform wrapper for spec versioning. Skills-based interface in Claude Code — no separate CLI tool. (PC-4, Architecture)

**Solution summary (Phase 2):** Replace synthetic calibration with production data collection (`/build`), human baseline calibration (`/baseline`), and enhanced eval runner (`/run` with human-scored examples). Rubric-driven multi-dimensional scoring improves from MVP's ~80% accuracy to 90%+ via human calibration.

## 2 · Goals and non-goals  ✅

**MVP Goals (Phase 1)**
1. **Increase test volume by an order of magnitude** — from ~100 manual calls per change to 1,000+ T&S-executed scenarios, covering adversarial and edge cases that manual testing can't reach. (PS-02, PC-1)
2. **Reduce test cycle time from hours/days to minutes** — agent change tested in minutes via T&S, not hours/days of manual calling. (PS-02, PC-1)
3. **Demonstrate differentiated value: voice quality scoring** — catch pronunciation, tone, cadence, and accuracy defects that T&S expected outcome evaluation misses, using synthetic calibration for rapid MVP validation.
4. **Prove AI-driven specification generation** — LLM analyzes ACXD agent and generates complete test specs (scenarios + rubric + calibration) in one pass, eliminating manual spec authoring.

**Phase 2 Goals** (contingent on MVP success + Spike 2 validation)
5. **Refine voice quality scoring with human calibration** — replace MVP's synthetic calibration with production data and human-scored examples to improve scoring accuracy from ~80% to 90%+. (PC-8, G-11)

**Non-goals**
| Non-goal | Why it's out |
|---|---|
| Achieve human-level scoring accuracy in MVP | MVP uses synthetic calibration (~80% accuracy target). Phase 2 adds human calibration to improve to 90%+. MVP proves voice quality value quickly; Phase 2 refines accuracy. |
| Support non-ACXD Connect agents in MVP | MVP targets Amazon Connect CX Designer (ACXD) agents only. Broader Connect support and other platforms (Genesys, Twilio) are Phase 3+. Architecture designed for multi-platform, but MVP proves value on ACXD first. |
| Replace manual testing entirely | Framework augments human judgment. Phase 2 humans score calibration cases, validate automated results. MVP proves voice quality value first. |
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

### MVP Requirements (Phase 1) — 9-12 validation days

| ID | Requirement | Priority | Traces to | How we'll verify |
|---|---|---|---|---|
| FR-9 | Generate complete test specification via /rubric-generation: LLM analyzes ACXD agent (Terraform code, AWS resources, KB content) and produces spec.json with scenarios, rubric dimensions, and synthetic calibration examples | Must (MVP) | Architecture §2, UC-2 | Point /rubric-generation at Julian's ACXD agent; verify spec.json contains 10+ scenarios (happy path + adversarial), 4+ rubric dimensions (pronunciation, tone, cadence, accuracy), and 5+ synthetic calibration examples per dimension |
| FR-8 | (Optional) Declare test scenarios in Terraform module for versioning: spec.json from /rubric-generation can be wrapped in Terraform module for IaC workflows; validate at `plan` time | Nice (MVP) | PC-4, UC-2 | Wrap spec.json in Terraform; run `terraform plan`; verify validation and versioning work. Verify developers can also use spec.json directly without Terraform |
| FR-10 | Generate test cases via AWS SDK (`CreateTestCaseCommand`) from spec.json scenarios with scenario explosion (1 × personas × variations → N test cases); execute via T&S SDK (`StartTestExecutionCommand`); reads spec.json from /rubric-generation output | Must (MVP) | PC-4, UC-6 | Explode 1 scenario with 3 personas × 20 variations → verify 60 T&S test cases created. Execute batch; verify T&S handles execution with 5-concurrent limit. Verify reads spec.json from /rubric-generation |
| FR-11 | Scenario explosion: deterministic variation seeds for reproducibility | Must (MVP) | Architecture §2 | Re-run explosion with same seed; verify identical test case payloads |
| FR-12 | Score voice quality via /run: Nova Sonic (audio — pronunciation, tone, cadence) + Bedrock (text — accuracy, guardrails, KB usage) using rubric and synthetic calibration from spec.json | Must (MVP) | Architecture §5, UC-1 | Run /run on 50 test cases with spec.json rubric loaded; verify scores for all rubric dimensions (pronunciation, tone, cadence, accuracy); verify model routing (Nova Sonic for audio, Bedrock for text) |
| FR-7a | Generate HTML report (MVP): run summary (overall pass rate, per-scenario pass rates, failing test cases with T&S explanations and voice quality scores, spec.json metadata) | Must (MVP) | PC-4, UC-5 | Generate report for campaign; verify dev can identify failing scenarios, T&S explanations, and voice quality dimension scores in under 2 minutes |
| FR-7b | Generate HTML report (MVP): run-to-run comparison (which scenarios flipped, pass rate deltas per scenario, voice quality score changes) | Must (MVP) | PC-4, UC-5 | Run two campaigns (before/after agent change); generate comparison report; verify regressions/improvements visible for both T&S functional and voice quality scores |

### Phase 2 Requirements — 6-8 validation days (refinement of MVP scoring)

| ID | Requirement | Priority | Traces to | How we'll verify |
|---|---|---|---|---|
| FR-1 | Collect production recordings, transcripts, and execution traces from ACXD S3 and CloudWatch into structured inventory, correlated by conversation ID | Must (Phase 2) | PC-4, UC-3 | Point collectors at Julian's ACXD environment with 50+ contacts; verify all three evidence types found and merged |
| FR-2 | PII-redact all content before entering dataset — redaction is gate; failed artifacts excluded | Must (Phase 2) | PS-05, Architecture | Review redacted output for 20 conversations; confirm no PII leaks; confirm exclusion with logged reason |
| FR-3 | Partition golden dataset into calibration (few-shot examples) and eval sets with reproducible random seed | Must (Phase 2) | Architecture §3 | Build dataset, verify partition labels, re-run with same seed for identical split |
| FR-4 | Present conversations to human reviewer for per-turn defect scoring, with audio playback and redacted transcript | Must (Phase 2) | PC-4, UC-4 | Reviewer scores 10 conversations in under 100 minutes; immutable baselines saved |
| FR-5 | Enhanced /run: Replace MVP's synthetic calibration with human-scored calibration examples as few-shot context for Nova Sonic + Bedrock scoring | Must (Phase 2) | PC-4, G-22, UC-1 | Run enhanced /run on 50 test cases with human calibration loaded; verify scoring accuracy improves from MVP's ~80% to 90%+ agreement with human judgment |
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
| Test scenarios generated per agent | Adoption | ~100 manual calls/change (G-03, Julian) | 1,000+ T&S tests per change | End of MVP | Count T&S test cases generated from spec.json |
| Time to test a voice agent change | Efficiency | Hours/days (G-04, Julian) | Minutes per change (80%+ reduction) | End of MVP | Wall-clock: manual cycle vs. /rubric-generation → /test-generate → /run → /test-report |
| Edge case / adversarial coverage | Quality | Near zero (manual can't cover long tail) | 50+ adversarial/edge scenarios per agent | End of MVP | Count adversarial scenarios in spec.json executed per campaign |
| Campaign execution time | Efficiency | N/A (manual) | 1,000 tests in <30 minutes | End of MVP | Measure T&S execution time for large campaigns (5 concurrent limit) |
| Voice quality defects caught | Quality | Qualitative (voice issues escape manual — G-14) | Demonstrate voice quality scoring catches pronunciation/tone/cadence defects T&S misses | End of MVP | Identify 5+ voice quality defects in test runs that T&S functional correctness marked as PASS (synthetic calibration, qualitative validation) |

**Primary metric for solution review:** Voice quality defects caught — demonstrates differentiated value beyond T&S functional correctness.

**What's NOT measured in MVP:**
- ❌ Score consistency to 90%+ (synthetic calibration targets ~80%, Phase 2 improves via human calibration)
- ❌ Human eval throughput (no production `/baseline` yet, using synthetic calibration)
- ❌ False negative rate (no human comparison yet, Phase 2 adds this)
- ❌ Production defect rate (no production baseline yet)

---

### Phase 2 Success Metrics (contingent on MVP success)

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Score consistency (run-to-run) | Reliability | MVP synthetic calibration (~80% estimated) | ≥0.90 verdict agreement (via human calibration) | During Phase 2 build | Same recordings → same scorer N times → measure verdict variance (G-11) |
| Scoring accuracy improvement | Refinement | MVP synthetic calibration (~80% estimated) | ≥90% agreement with human judgment | Post-Phase 2 | Compare automated scores (with human calibration) vs. human baseline |
| Human eval throughput | Baseline tool | N/A | 50 recordings scored/hr | During Phase 2 build | Measure time per conversation in `/baseline` sessions |
| **Guardrail:** False negatives | Quality | MVP qualitative validation | ≤5% false negative rate | Post-Phase 2 | Framework scores run → human reviews sample → (pass ∩ human-fail) / total human-fail |
| Conversation defect rate | Quality | TBD (human eval baseline) | Trend downward across iterations | Ongoing Phase 2+ | Flagged defect turns / total turns, tracked per agent version |

**Phase 2 primary metric:** Scoring accuracy improvement — human calibration must demonstrably improve from MVP's synthetic calibration baseline.

## 6 · Risks and dependencies  ✅

**Dependencies**

| Dependency | Owner | Status | Impact if late |
|---|---|---|---|
| Julian's ACXD "Any Company Insurance" test environment | Julian / Pod | ✅ Available (~1 hr setup) | Low risk — environment confirmed available |
| AWS SDK access for T&S APIs | Pod | ⚠️ **Spike 1 required** (this week) | **HIGH RISK — BLOCKS MVP** — If unavailable, fallback to manual test case import (adds 1-2 days vs 9-12) |
| T&S produces S3 recordings | Pod | ⚠️ **Spike 1 validates** (this week) | **HIGH RISK — BLOCKS MVP** — Voice quality scoring requires recordings. If unavailable, MVP cannot proceed as designed. Fallback: revert to v3 T&S-only MVP (6-7 days, no voice quality) |
| Nova Sonic audio quality capability | Pod | ⚠️ **Spike 2 required** (Jan) | **HIGH RISK — BLOCKS MVP** — If inadequate (<80% accuracy), revert to v3 T&S-only MVP. Fallback: 11 Labs (AWS partner) or revert to v3 |
| Bedrock API access with pinned model IDs | Pod | ✅ Available via Slalom AWS account | Low risk — standard access |
| Early adopter identified (G-10) | Jamie / Jake | Open | Affects external validation. Julian's ACXD lab sufficient for MVP |

**Risks (Updated Dec 23, 2026 — Voice Quality MVP)**

| Risk | Likelihood | Impact | Mitigation | Gap |
|---|---|---|---|---|
| ✅ ~~Transport complexity~~ | **ELIMINATED** | — | T&S provides synthetic customer and test execution. No custom transport needed | ~~G-16~~ **RESOLVED** |
| ✅ ~~Gemini audio evaluation~~ | **VALIDATED** | **REVERSED** | Gemini works (Dec spike validated) but AWS constraint makes it unusable. Nova Sonic in MVP | ~~G-13~~ **RESOLVED** |
| **NEW: T&S SDK not programmatically accessible** | **Medium** | **High — BLOCKS MVP** | **Spike 1 (this week):** Validate `@aws-sdk/client-connect` has test case APIs. **Fallback:** Manual test case import (adds 1-2 days) | **G-20** |
| **NEW: T&S doesn't produce S3 recordings** | **Medium** | **High — BLOCKS MVP** | **Spike 1 validates (this week).** If no recordings → revert to v3 T&S-only MVP (6-7 days, no voice quality scoring) | **G-21** |
| **NEW: Nova Sonic audio quality inadequate** | **Medium** | **High — BLOCKS MVP** | **Spike 2 (before build starts):** Test on 10-20 recordings with known defects. Target: 80%+ accuracy. **Fallback:** Try 11 Labs (adds 1-2 days) OR revert to v3 T&S-only MVP (6-7 days) | **G-22** |
| Part-time capacity stretches timeline | Low | Medium | MVP = 9-12 days (28-37% of capacity). Buffer reduced vs v3 but still healthy (63-54% remaining) | — |
| Connect test environment unavailable | Low | High | ✅ Julian's ACXD environment confirmed available | — |

## 7 · MVP scope and open questions  ✅

**Capacity:** 2 builders × 5 hrs/wk × 26 wks (Jan–June) = **260 hrs**

**Updated estimates (T&S-based with voice quality scoring, Dec 2026):**

### MVP (Phase 1): AI-Driven Specification + Voice Quality Scoring — 9-12 validation days

| Component | Validation days | What we validate |
|---|---|---|
| `/rubric-generation` skill | 1-2 days | LLM analyzes ACXD agent → generates complete spec.json (scenarios + rubric + synthetic calibration); prompt tuning for quality |
| `/test-generate` skill | 2-3 days | AWS SDK integration (`CreateTestCaseCommand`, `StartTestExecutionCommand`); batch orchestration (5 concurrent); reads spec.json from /rubric-generation |
| `/run` skill (voice scoring) | 2-3 days | Nova Sonic audio scoring + Bedrock text assertions; rubric-driven dimensions using synthetic calibration from spec.json |
| `/test-report` skill | 2 days | Fetch T&S results + voice quality scores; aggregate by scenario; run-to-run comparison (T&S functional + voice quality); HTML generation |
| Integration | 1 day | End-to-end: /rubric-generation → spec.json → /test-generate → T&S → /run → /test-report on Julian's ACXD agent |
| **MVP total** | **9-12 days** | **~72-96 hrs (28-37% of capacity)** |

**What T&S provides (100% reliance):**
- ✅ Synthetic customer (AI caller)
- ✅ Test execution orchestration (5 concurrent)
- ✅ Expected outcome evaluation (functional correctness)
- ✅ Result storage (30+ days)

**What we add (MVP):**
- ✅ AI-driven specification generation (analyzes agent → produces scenarios + rubric + synthetic calibration)
- ✅ Volume at scale (1 scenario → 1,000+ T&S tests)
- ✅ **Voice quality scoring** (pronunciation, tone, cadence, accuracy beyond T&S functional correctness)
- ✅ Optional IaC integration (spec.json can be wrapped in Terraform for versioning)
- ✅ Unified reporting (T&S functional + voice quality scores, run-to-run deltas)

---

### Phase 2: Human Calibration Refinement — 6-8 validation days

**Contingent on:** MVP success + Spike 2 validation (Nova Sonic audio quality)

| Component | Validation days | What we refine |
|---|---|---|
| `/build` skill | 2-3 days | Production data collection (S3/CloudWatch); PII redaction gate; golden dataset partitioning |
| `/baseline` skill | 1 day | Human eval UI (CLI-driven); per-turn defect scoring; replaces synthetic calibration examples with human-scored |
| Enhanced `/run` skill | 2-3 days | Replace synthetic calibration with human-scored examples; improve accuracy from ~80% to 90%+ |
| Advanced `/test-report` | 1 day | Human vs automated comparison view; agreement rate calculation |
| **Phase 2 total** | **6-8 days** | **~48-64 hrs (18-25% of capacity)** |

**Full scope total:** 15-20 days (~120-160 hrs, 46-62% of capacity)

**Remaining capacity:** 54-38% for iteration, early adopter feedback, unknowns

---

**Out of scope:**
- Non-ACXD Connect agents (MVP) — Phase 3+
- Non-Connect platforms (Genesys, Twilio) — Phase 3+
- CI/CD integration — Phase 4+
- Hosted portal deployment — Phase 2+
- Production monitoring / alerting — not in scope

---

**MVP demo / definition of done:**

Run complete MVP workflow on Julian's ACXD "Any Company Insurance" agent:
1. **`/rubric-generation`:** Point at ACXD agent → LLM analyzes Terraform code, AWS resources, KB content → generates **spec.json** with:
   - 10+ scenarios (happy path + adversarial: `deductible_inquiry`, `policy_cancellation`, `accent_variations`, `interruptions`, etc.)
   - 4+ rubric dimensions (pronunciation, tone, cadence, accuracy)
   - 5+ synthetic calibration examples per dimension
2. **`/test-generate`:** Read spec.json → scenario explosion (1 scenario × 3 personas × 20 variations = 60 test cases) → AWS SDK creates 60 T&S test cases → T&S executes → track campaign
3. **T&S execution:** Synthetic customer conversations complete in ~15 minutes (5 concurrent, ~3 min/test) → produces S3 recordings
4. **`/run`:** Fetch S3 recordings → score voice quality via Nova Sonic (pronunciation, tone, cadence) + Bedrock (accuracy, guardrails, KB usage) using rubric from spec.json → produce voice quality scores
5. **`/test-report`:** Aggregate T&S functional + voice quality scores → HTML report with:
   - Overall: 57/60 T&S PASSED (95%), voice quality scores by dimension
   - By persona: calm 20/20 (avg voice quality: 0.85), frustrated 18/20 (avg: 0.78), confused 19/20 (avg: 0.72)
   - Failing scenarios with T&S explanations AND voice quality dimension breakdowns
   - Run-to-run comparison (before/after agent change, both T&S functional + voice quality deltas)
   - **Key insight:** 3 test cases T&S marked PASS but voice quality flagged pronunciation defects (demonstrates differentiated value)

**Demo shows:** Complete AI-driven workflow (specification generation → execution → voice quality scoring) in minutes. Demonstrates differentiated value: catches voice quality defects (pronunciation, tone, cadence) that T&S functional correctness misses.

---

**Open questions (Updated Dec 23, 2026 — Voice Quality MVP)**

- [x] ~~Transport spike (G-16)?~~ **RESOLVED:** Use T&S. No custom transport needed.
- [x] ~~Developer portal in MVP (G-18)?~~ **CLOSED:** Skills-only for MVP. Portal deferred to Phase 2.
- [x] ~~Gemini audio evaluation (G-13)?~~ **VALIDATED BUT REVERSED:** Gemini works (spike confirmed) but AWS constraint makes it unusable. Nova Sonic in MVP.
- [ ] **T&S SDK programmatic access (G-20)?** — **BLOCKS MVP** — Spike 1 this week (Adrian + Daniel, 4-6 hrs)
- [ ] **T&S output format (G-21)?** — **BLOCKS MVP** — Does T&S produce S3 recordings? (Part of Spike 1). **Critical:** Voice quality scoring requires recordings. If unavailable, revert to v3 T&S-only MVP.
- [ ] **Nova Sonic audio quality (G-22)?** — **BLOCKS MVP** — Spike 2 before build starts (Adrian, 1-2 days). Target: 80%+ accuracy. If inadequate, revert to v3 T&S-only MVP (6-7 days) or try 11 Labs (adds 1-2 days).
- [ ] **Early adopters (G-10)?** — Owner: Jamie. Julian's ACXD lab sufficient for MVP validation.

## Solution review readiness

**Updated Dec 23, 2026 — Voice Quality MVP Pivot**

- [x] Problem, why now and UVP updated for AI-driven specification + voice quality scoring
- [x] Goals updated: MVP includes voice quality scoring (differentiated value), Phase 2 is refinement via human calibration
- [x] Non-goals updated: MVP uses synthetic calibration (~80%), Phase 2 improves to 90%+ via human calibration
- [x] Requirements clearly split: MVP (FR-9, FR-8 optional, FR-10, FR-11, FR-12, FR-7a/b) vs Phase 2 (FR-1-6 refinement, FR-7c)
- [x] Success metrics updated: MVP includes voice quality defects caught as primary metric (differentiated value)
- [x] MVP fits capacity: 9-12 days = 28-37% of capacity (healthy buffer: 63-54% remaining)
- [x] MVP demo defined: Complete AI-driven workflow (/rubric-generation → /test-generate → /run → /test-report) demonstrates voice quality value
- [x] Dependencies updated: Both Spike 1 (T&S SDK + recordings) AND Spike 2 (Nova Sonic) BLOCK MVP
- [x] Risks updated: G-21 (recordings) and G-22 (Nova Sonic) block MVP; revert to v3 T&S-only if either fails
- [x] Architecture consistent with PRD: /rubric-generation primary entry point, voice quality scoring in MVP, Phase 2 refinement

**Readiness: Ready pending Spike 1 AND Spike 2** ⚠️

**Critical path before MVP build:**

1. **Execute Spike 1: T&S SDK & S3 Recordings** ⚠️ **BLOCKING MVP**
   - **Owner:** Adrian + Daniel
   - **Timeline:** This week (before Dec 25)
   - **Effort:** 4-6 hours
   - **Questions:**
     - Does `@aws-sdk/client-connect` have test case APIs?
     - Can we create/execute/fetch results programmatically?
     - **Critical:** Does T&S produce S3 recordings? (Voice quality scoring requires this)
     - Rate limits? (Can we scale to 1,000+ tests?)
   - **Impact:** If SDK works AND recordings available → proceed to Spike 2. If no recordings → **revert to v3 T&S-only MVP** (6-7 days, no voice quality).

2. **Execute Spike 2: Nova Sonic Audio Quality** ⚠️ **BLOCKING MVP**
   - **Owner:** Adrian
   - **Timeline:** Before build starts (early Jan, after Spike 1 completes)
   - **Effort:** 1-2 days
   - **Questions:**
     - Can Nova Sonic detect pronunciation, tone, cadence at 80%+ accuracy?
     - Test on 10-20 ACXD recordings with known defects
   - **Impact:** If Nova Sonic ≥80% → proceed with v4 MVP (9-12 days, voice quality scoring). If <80% → try 11 Labs (adds 1-2 days) OR **revert to v3 T&S-only MVP** (6-7 days, no voice quality).

3. **Update remaining deliverables:**
   - ✅ Architecture (03-architecture.md) — COMPLETE (commit 3805be2)
   - ✅ Build estimates v4 (build-estimates-v4-mvp-with-voice-scoring.md) — COMPLETE (commit 4eb4afa)
   - ✅ PRD (03-prd.md) — COMPLETE (this document)
   - [ ] Product Canvas (02-product-canvas.md) — IN PROGRESS
   - [ ] Canvas HTML (02-product-canvas.html) — PENDING canvas markdown update

4. **Prepare solution review presentation:**
   - MVP scope: AI-driven specification + voice quality scoring, 9-12 days, differentiated value
   - Spike 1 & 2 findings: SDK works? Recordings available? Nova Sonic accurate enough?
   - Decision gate: If either spike fails → revert to v3 T&S-only MVP (6-7 days, commodity value)
   - Extensibility strategy: T&S is configuration, designed for multi-platform

**Open gaps:**

- [ ] **G-20 (T&S SDK)** — **BLOCKS MVP** — Spike 1 this week validates programmatic access
- [ ] **G-21 (T&S recordings)** — **BLOCKS MVP** — Part of Spike 1. If unavailable, revert to v3.
- [ ] **G-22 (Nova Sonic audio)** — **BLOCKS MVP** — Spike 2 before build starts. If inadequate, revert to v3 or try 11 Labs.
- [x] ~~G-10 (early adopters)~~ — **LOW PRIORITY** — Julian's ACXD lab sufficient for MVP; external adopter nice-to-have
- [x] ~~G-16 (transport)~~ — **RESOLVED:** Use T&S
- [x] ~~G-18 (developer portal)~~ — **CLOSED:** Skills-only for MVP
