# Build Estimates v4: MVP with Voice Quality Scoring
## Updated Dec 23, 2026

## Summary

| Phase | Validation Days | Main Bottleneck |
|---|---|---|
| /rubric-generation | 1-2 | LLM prompt tuning for complete spec generation |
| /test-generate (T&S SDK) | 2-3 | T&S API integration, batch orchestration |
| /run (voice scoring) | 2-3 | Nova Sonic audio quality validation, rubric scoring |
| /test-report | 2 | Combined T&S + voice quality aggregation |
| Integration | 1 | End-to-end validation against Julian's ACXD agent |
| **MVP Total** | **9-12 days** | **~72-96 hrs (28-37% of capacity)** |

**vs Original Plan:** 26-33 days → **63% reduction**

**vs v3 (T&S-only MVP):** 6-7 days → +3-5 days to add voice quality value

**Capacity remaining:** 63-54% buffer for iteration, Spike 2 results, early adopter feedback

## Context: What Changed with Voice Quality in MVP

**v3 (Dec 21): T&S Orchestration Only**
- MVP: T&S SDK integration + reporting (6-7 days)
- Phase 2: Custom voice quality scoring (9-11 days)
- **Problem:** MVP delivers commodity value (T&S already does functional correctness)

**v4 (Dec 23): Voice Quality in MVP**
- MVP: T&S + voice quality scoring with synthetic calibration (9-12 days)
- Phase 2: Human calibration refinement (reduces to 6-8 days)
- **Value:** MVP delivers differentiation (catches voice nuances T&S misses)

**Key architectural insight:** Separating /rubric-generation from Terraform makes MVP flow cleaner:
- /rubric-generation is **entry point** (LLM generates everything)
- Terraform is **optional** (for IaC versioning)
- Reduces friction, increases AI-driven value

---

## Critical Spikes (BLOCK MVP)

### Spike 1: T&S SDK Access (This week) — ⚠️ BLOCKS MVP
- **Question:** Can we create/execute/fetch test cases via AWS SDK?
- **Effort:** 4-6 hours (Adrian + Daniel)
- **Impact:** If unavailable → manual test case import fallback (adds 1-2 days)

### Spike 2: Nova Sonic Audio Quality (This week or early Jan) — ⚠️ BLOCKS MVP
- **Question:** Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy with synthetic calibration?
- **Effort:** 1-2 days (Adrian)
- **Test setup:** 10-20 recordings with known defects (pronunciation "3,445", frustrated tone, unnatural pauses)
- **Impact:** If inadequate → pivot to 11 Labs alternative or T&S-only MVP (defer /run to Phase 2)

**Decision gate:** Spike 2 must complete BEFORE MVP build starts. If Nova Sonic fails validation, we revert to v3 MVP scope (6-7 days T&S-only).

---

## Phase-by-Phase Breakdown

### Phase 1: /rubric-generation (1-2 days)

**What we validate:**
- LLM can analyze ACXD agent from Terraform + AWS SDK inspection
- LLM generates complete spec.json: scenarios, rubric, synthetic calibration
- Output format works for /test-generate and /run
- Synthetic calibration examples are plausible (quality validated in Spike 2)

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| Agent analysis prompt | 4 hrs | LLM prompt: analyze Terraform code, AWS resources, KB content, infer agent purpose |
| Scenario generation prompt | 4 hrs | LLM prompt: generate test scenarios (reason_for_contact, expected_outcome, personas, variations) |
| Rubric generation prompt | 3 hrs | LLM prompt: generate voice quality dimensions (pronunciation, tone, cadence, accuracy) with criteria and weights |
| Synthetic calibration generation | 3 hrs | LLM prompt: generate few-shot examples (good/bad) for each rubric dimension |
| spec.json output formatting | 2 hrs | Combine LLM outputs into structured spec.json (T&S format + rubric extension) |
| Test against Julian's ACXD | 2 hrs | Run against "Any Company Insurance" agent, review generated scenarios and rubric for quality |

**Total:** ~18 hours = **1-2 validation days**

**Bottleneck:** LLM prompt tuning — getting complete, high-quality spec generation in one pass

**Risks:**
- LLM may not have access to ACXD agent details (KB content, prompts)
- Generated scenarios may be generic/low-quality
- Synthetic calibration examples may not be realistic

**Mitigation:**
- Start with Terraform code analysis (always available)
- Fallback: developer provides agent context as input ("insurance policy agent, handles deductible inquiries")
- Spike 2 validates synthetic calibration is "good enough" for MVP (80%+ target)

---

### Phase 2: /test-generate (T&S SDK) (2-3 days)

**What we validate:**
- AWS SDK integration (`@aws-sdk/client-connect`)
- Programmatic test case creation (`CreateTestCaseCommand`)
- Batch execution (`StartTestExecutionCommand`)
- Campaign tracking and status monitoring
- 5-concurrent T&S limit handling

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| AWS SDK setup | 2 hrs | Client initialization, IAM role configuration, error handling |
| Scenario explosion | 4 hrs | Read spec.json, explode into N T&S payloads, deterministic seeds |
| CreateTestCaseCommand integration | 6 hrs | Map explosion output to T&S format, batch creation, retry logic |
| StartTestExecutionCommand integration | 4 hrs | Queue management (5 concurrent), status polling, completion detection |
| Campaign orchestrator | 4 hrs | Campaign ID tracking, metadata tagging, progress reporting |
| Test against Julian's ACXD | 4 hrs | Create 60 test cases, execute batch, verify T&S handles correctly |

**Total:** ~24 hours = **2-3 validation days**

**Bottleneck:** T&S API integration — first time using these APIs, learning curve + debugging

**Risks:**
- **BLOCKING:** T&S SDK may not have programmatic APIs (Spike 1 validates)
- T&S rate limits may prevent 1,000+ test case creation
- T&S 5-concurrent execution may bottleneck large campaigns

**Mitigation:**
- **Spike 1 (this week):** Validate `@aws-sdk/client-connect` has required commands
- If SDK unavailable → fallback to manual test case import (adds 1-2 days)
- If rate limits hit → batch creation over time, demonstrate with 100 tests first

---

### Phase 3: /run (Voice Quality Scoring) (2-3 days) — NEW IN MVP

**What we validate:**
- Fetch T&S recordings from S3 (Spike 1 confirms T&S produces recordings)
- Nova Sonic audio transcription + quality assessment
- Bedrock rubric-driven scoring using synthetic calibration from spec.json
- Score aggregation per dimension (pronunciation, tone, cadence, accuracy)
- Combined verdict (T&S functional + voice quality)

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| S3 recording fetch | 2 hrs | AWS SDK: download recordings from T&S S3 bucket, correlate by test case ID |
| Nova Sonic integration | 6 hrs | Bedrock API: send audio → get transcription + audio quality signals |
| Rubric scoring logic | 6 hrs | Read rubric from spec.json, apply criteria per dimension, use synthetic calibration as few-shot context |
| Dimension aggregation | 4 hrs | Weight dimensions, compute overall voice quality score (0-1), combine with T&S pass/fail |
| Cost tracking | 2 hrs | Log Nova Sonic + Bedrock API costs per test case, estimate campaign costs |
| Test against Julian's campaigns | 4 hrs | Score 60 test cases, validate results make sense, compare with human spot-check |

**Total:** ~24 hours = **2-3 validation days**

**Bottleneck:** Nova Sonic audio quality validation — does it actually detect voice nuances at acceptable accuracy?

**Risks:**
- **BLOCKING:** Spike 1 — T&S may not produce S3 recordings (only JSON results)
- **BLOCKING:** Spike 2 — Nova Sonic may not detect pronunciation/tone/cadence adequately (<80% accuracy)
- Synthetic calibration may be insufficient for accurate scoring (Phase 2 addresses with human calibration)

**Mitigation:**
- **Spike 1 (this week):** Confirm T&S produces S3 recordings. If not → pivot to T&S-only MVP, defer /run to Phase 2
- **Spike 2 (this week or early Jan):** Validate Nova Sonic 80%+ accuracy. If not → 11 Labs alternative or T&S-only MVP
- Accept MVP accuracy ~80% (Phase 2 improves to 90%+ with human calibration)

---

### Phase 4: /test-report (2 days)

**What we validate:**
- Fetch T&S functional results + voice quality scores
- Aggregate by scenario label, persona (both T&S and voice dimensions)
- Run-to-run comparison (combined view: T&S + voice quality deltas)
- HTML report generation with both T&S pass/fail and voice quality scores

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| Combined result fetching | 3 hrs | Fetch T&S results (SDK) + voice quality scores (from /run output), correlate by test case |
| Aggregation logic | 5 hrs | Group by scenario/persona, compute T&S pass rates AND voice quality scores per dimension |
| Run comparison logic | 4 hrs | Compare two campaigns (before/after), show T&S deltas AND voice quality deltas |
| HTML report templates | 5 hrs | Dual view: T&S functional correctness table + voice quality dimensions table, collapsible details |
| Test against Julian's campaigns | 3 hrs | Generate reports for real campaigns with both T&S and voice quality, verify insights clear |

**Total:** ~20 hours = **2-3 validation days** (compressed to 2 with parallel work)

**Bottleneck:** Combined aggregation logic — handling both T&S and voice quality results in one view

**Risks:**
- Report may be overwhelming with two dimensions (T&S + voice)
- Voice quality scores may be noisy/inconsistent (synthetic calibration limitation)

**Mitigation:**
- Design clear separation: T&S functional = primary verdict, voice quality = secondary insights
- Phase 2 improves voice quality consistency with human calibration

---

### Phase 5: Integration (1 day)

**What we validate:**
- End-to-end: `/rubric-generation` → spec.json → `/test-generate` → T&S → `/run` → `/test-report`
- Skills interface (conversational UX in Claude Code)
- Error handling and failure modes across all skills
- Campaign tracking across full workflow

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| Full workflow test | 4 hrs | Run complete flow on Julian's ACXD agent: generate spec → 60 tests → score → report |
| Skills interface polish | 2 hrs | Conversational prompts, progress reporting, error messages |
| Error handling | 1 hr | Graceful degradation, clear error messages, retry logic |
| Documentation | 1 hr | Usage guide, example commands, troubleshooting |

**Total:** ~8 hours = **1 validation day**

---

## Capacity Analysis

**Available capacity:**
- 2 builders × 5 hrs/week × 26 weeks (Jan–June) = **260 hrs total**

**MVP allocation:**
- 9-12 days × 8 hrs/day = **72-96 hrs**
- **28-37% of capacity used**

**Remaining capacity:**
- **164-188 hrs (63-72%)** for:
  - Iteration based on Spike 2 results
  - Early adopter feedback (Julian's team)
  - Unknowns and edge cases
  - Phase 2 (if approved after MVP demo)

**Phase 2 (contingent on MVP success):**
- /build: 3-4 days (24-32 hrs)
- /baseline: 1 day (8 hrs)
- Enhanced /run with human calibration: 1-2 days (8-16 hrs)
- **Phase 2 total: 6-8 days (40-56 hrs, 15-22% capacity)**

**Full scope (MVP + Phase 2):**
- 15-20 days (112-152 hrs, 43-58% capacity)
- **Remaining buffer: 42-57% for unknowns**

---

## Risk Summary

| Risk | Likelihood | Mitigation | Impact on MVP |
|---|---|---|---|
| Spike 1: T&S SDK unavailable | Medium | Manual test case import fallback | +1-2 days |
| Spike 1: T&S no S3 recordings | Medium | Revert to v3 T&S-only MVP, defer /run to Phase 2 | -3-5 days (scope reduction) |
| Spike 2: Nova Sonic <80% accuracy | Medium | Try 11 Labs alternative, or revert to v3 | -3-5 days (scope reduction) or +1-2 days (11 Labs) |
| LLM spec generation quality low | Low | Developer provides agent context as input | +0.5 day (iteration) |
| Synthetic calibration insufficient | Medium | Accept MVP accuracy ~80%, Phase 2 improves | No impact (expected) |

---

## Decision Gates

### Before MVP Build Starts:
1. ✅ **Spike 1 complete** — T&S SDK validated, S3 recordings confirmed
2. ✅ **Spike 2 complete** — Nova Sonic 80%+ accuracy validated with synthetic calibration
3. ✅ **Julian's ACXD lab available** — test environment confirmed

If Spike 1 or Spike 2 fails → **revert to v3 MVP** (6-7 days T&S-only, defer /run to Phase 2)

### After MVP Demo:
- MVP delivers voice quality value (catches nuances T&S misses)
- Stakeholder decision: proceed to Phase 2 (human calibration refinement)?

---

## Comparison: v3 vs v4 MVP

| Aspect | v3 (T&S-only) | v4 (Voice Quality) |
|---|---|---|
| **Effort** | 6-7 days (18-22% capacity) | 9-12 days (28-37% capacity) |
| **Value** | T&S orchestration (commodity) | Voice quality differentiation |
| **Spikes** | Spike 1 (T&S SDK) | Spike 1 + Spike 2 (Nova Sonic) |
| **Skills** | /test-generate, /test-report | /rubric-generation, /test-generate, /run, /test-report |
| **Demo** | "1,000+ tests in <30 min" | "1,000+ tests + voice quality scoring in <30 min" |
| **Phase 2** | Custom scoring (9-11 days) | Human calibration refinement (6-8 days) |
| **Risk** | Low (T&S is proven) | Medium (Nova Sonic unvalidated) |

**Recommendation:** Proceed with v4 (voice quality MVP) contingent on Spike 2 validation. If Spike 2 fails, revert to v3.

---

## Next Steps

1. **Execute Spike 2** (this week or early Jan) — Nova Sonic audio quality validation
2. **Decision gate** — v4 MVP or revert to v3?
3. **MVP build starts** (January)
4. **MVP demo** (February, ~1-1.5 months calendar)
5. **Phase 2 decision** (contingent on MVP stakeholder feedback)
