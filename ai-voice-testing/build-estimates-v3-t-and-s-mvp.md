# Build Estimates v3: T&S-Based MVP
## Updated Dec 21, 2026

## Summary

| Phase | Validation Days | Main Bottleneck |
|---|---|---|
| Terraform module | 1 | spec.json validation against T&S API format |
| /test-generate (T&S SDK) | 2-3 | T&S API integration, batch orchestration |
| /test-report | 2 | Result aggregation, Terraform metadata correlation |
| Integration | 1 | End-to-end validation against Julian's ACXD agent |
| **MVP Total** | **6-7 days** | **~48-56 hrs (18-22% of capacity)** |

**vs Original Plan:** 26-33 days → **73% reduction**

**vs Generation-First:** 21-27 days → **67% reduction**

## Context: What Changed with T&S Pivot

**Before (Original + Generation-First):**
- Build custom voice testing framework from scratch
- Custom AI caller, transport layer, timing profiles
- Custom scoring engine (Nova Sonic + Bedrock)
- MVP: 14-27 days depending on approach

**After (T&S-Based):**
- Pivot to "T&S orchestration layer"
- T&S provides 60-70% of functionality out-of-the-box
- MVP: 6-7 days (T&S SDK integration + reporting only)
- Phase 2: Custom audio quality scoring (9-11 days)

**What T&S Eliminates:**
- `/sync` (3-4 days) — T&S handles timing automatically
- `/generate` custom transport (4-6 days) — T&S synthetic customer
- `/run` custom scoring logic MVP (4-6 days) — T&S expected outcome evaluation

---

## Phase-by-Phase Breakdown

### Phase 1: Terraform Module (1 day)

**What we validate:**
- Module structure and variable validation
- Scenario explosion logic (1 scenario × personas × variations → N T&S payloads)
- T&S API format output (spec.json)
- Change-aware selection (matches Terraform plan changes against `covers` lists)

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| Module scaffold | 2 hrs | HCL structure, variable definitions, T&S format schema |
| Scenario explosion logic | 2 hrs | Deterministic variation seeds, persona mapping |
| Validation rules | 1 hr | Terraform `validation` blocks for T&S format constraints |
| Output spec.json | 1 hr | JSON encoding, schema validation |
| Test against Julian's ACXD | 2 hrs | Real ACXD agent resources, verify explosion works |

**Total:** ~8 hours = **1 validation day**

**Risks:**
- T&S API format may differ from public docs → Spike 1 validates format
- ACXD resource references in Terraform may need `awscc` provider

**Mitigation:**
- Spike 1 (this week) documents actual T&S API format
- Fallback to plain string IDs if resources unavailable in providers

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

### Phase 3: /test-report (2 days)

**What we validate:**
- Fetch T&S results via SDK (`ListTestExecutionsCommand`, `GetTestExecutionCommand`)
- Aggregate by scenario label, persona
- Run-to-run comparison logic
- HTML report generation
- Terraform metadata correlation (which scenarios affected by plan?)

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| AWS SDK result fetching | 4 hrs | List test executions by campaign_id, fetch details, parse results |
| Aggregation logic | 4 hrs | Group by scenario/persona, compute pass rates, identify failures |
| Run comparison logic | 4 hrs | Compare two campaigns (before/after), detect flipped scenarios, compute deltas |
| Terraform metadata correlation | 2 hrs | Match scenarios to affected resources from Terraform plan |
| HTML report templates | 4 hrs | Sortable tables, color-coded pass/fail, collapsible details |
| Test against Julian's campaigns | 2 hrs | Generate reports for real campaigns, verify insights clear |

**Total:** ~20 hours = **2-3 validation days** (compressed to 2 with parallel work)

**Bottleneck:** T&S result format parsing — may need iteration to get aggregation right

**Risks:**
- T&S result schema may differ from docs
- Large campaigns (1,000+ tests) may need pagination handling

**Mitigation:**
- Spike 1 documents actual T&S result format
- Build pagination support from day one (AWS SDK best practice)

---

### Phase 4: Integration (1 day)

**What we validate:**
- End-to-end: Terraform → `/test-generate` → T&S → `/test-report`
- Skills interface (conversational UX in Claude Code)
- Error handling and failure modes
- Campaign tracking across full workflow

**Work blocks:**

| Block | Hours | What happens |
|---|---|---|
| End-to-end test run | 3 hrs | Full workflow on Julian's ACXD agent, 60 test cases |
| Skills interface polish | 2 hrs | Conversational prompts, error messages, progress updates |
| Edge case testing | 2 hrs | T&S failures, network issues, invalid Terraform |
| Documentation | 1 hr | Usage guide for skills, troubleshooting common issues |

**Total:** ~8 hours = **1 validation day**

**Risks:**
- Unexpected T&S behavior in production use
- Skills interface may need iteration for good UX

**Mitigation:**
- Julian's ACXD environment available for realistic testing
- Skills framework (Claude Code) provides good error handling defaults

---

## MVP Total: 6-7 Validation Days

**Breakdown:**
- Terraform: 1 day
- /test-generate: 2-3 days (T&S SDK integration is main variable)
- /test-report: 2 days
- Integration: 1 day

**Effort:** ~48-56 hours = **18-22% of available capacity (260 hrs)**

**Remaining capacity:** 204-212 hours (78-82%) for:
- Spike execution (G-20, G-21)
- Iteration based on Julian's feedback
- Early adopter support
- Unexpected issues

---

## Phase 2 (Deferred): Custom Scoring (9-11 days)

**Contingent on:** MVP success + Spike 2 validation (Nova Sonic audio quality)

| Component | Validation Days | Bottleneck |
|---|---|---|
| /build (production data collection) | 3-4 | PII redaction gate, collector integration |
| /baseline (human eval UI) | 1 | CLI reviewer interface |
| Enhanced /run (custom scoring) | 4-5 | Nova Sonic audio + Bedrock text scoring, rubric logic |
| Advanced /test-report | 1 | Human vs automated comparison view |
| **Phase 2 Total** | **9-11 days** | **~72-88 hrs (28-34% capacity)** |

**Full Scope Total:** 15-18 days (~120-144 hrs, 46-55% capacity)

**Reference:** See CONVERSATION-SUMMARY-DEC21.md, MVP-PHASE2-SPLIT-FINAL.md for detailed Phase 2 breakdown.

---

## Comparison: Original vs Generation-First vs T&S-Based

| Approach | Days | Main Work | Why |
|---|---|---|---|
| **Original (Pre-Dec)** | 26-33 | Build everything: transport, timing, caller, scoring | Custom framework from scratch |
| **Generation-First** | 21-27 | Prioritize /generate + /sync, defer /build | Prove generation before collection |
| **T&S-Based (Current)** | **6-7** | T&S SDK integration + reporting only | T&S provides 60-70% of functionality |

**Key insight:** T&S eliminates the need to build custom transport, timing, caller, and MVP scoring. We're a volume orchestration layer, not a testing framework.

---

## Risk & Contingency Planning

### Critical Path Risks

| Risk | Likelihood | Impact | Contingency | Days Added |
|---|---|---|---|---|
| **T&S SDK unavailable** | Medium | High | Manual test case import | +1-2 days |
| **T&S rate limits hit** | Low | Medium | Demonstrate with 100 tests first, batch over time | +0 days (adjust scope) |
| **T&S result format differs** | Medium | Low | Adjust parsing logic | +0.5 days |
| **Julian's ACXD environment unavailable** | Low | High | Use hotel workshop CloudFormation | +1 day (setup) |

### Decision Points

**After Spike 1 (this week):**
- ✅ **SDK works** → Proceed with 6-7 day MVP
- ⚠️ **SDK limited** → Adjust to 100 tests, demonstrate value (still 6-7 days)
- ❌ **SDK unavailable** → Manual test case import (8-10 days)

**After MVP (Jan):**
- ✅ **MVP success + Spike 2 validates Nova Sonic** → Proceed with Phase 2 (9-11 days)
- ⚠️ **MVP success but Nova Sonic inadequate** → Text-only custom scoring (7-9 days)
- ❌ **MVP insufficient value** → Stop at MVP, defer Phase 2

---

## Success Criteria

### MVP is Complete When:
- ✅ Terraform module generates 100+ T&S test cases from 1 scenario
- ✅ `/test-generate` creates and executes tests via T&S SDK
- ✅ T&S executes tests (5 concurrent, functional correctness evaluation)
- ✅ `/test-report` aggregates results with run-to-run comparison
- ✅ HTML report shows clear pass/fail insights per scenario
- ✅ Faster than manual testing (minutes vs hours/days)
- ✅ Julian validates: "This saves us time"

### Phase 2 is Worth Pursuing When:
- ✅ MVP proves volume orchestration value
- ✅ Spike 2 validates Nova Sonic can detect pronunciation/tone/cadence at 80%+ accuracy
- ✅ Customer/stakeholder ask for deeper audio quality analysis beyond T&S expected outcome

---

## Validation Environment

**ACXD Agent:** Julian Garrido Rodriguez's "Any Company Insurance"  
**Location:** Julian's AWS account  
**Setup Time:** ~1 hour  
**Status:** Available for validation  

**Synthetic Customer Data:**
- Customer IDs: CUST001, CUST002
- Policy numbers: POLICY123, POLICY456
- Known intents: policy lookup, deductible inquiry, customer ID verification

**Test Scenarios:**
- Deductible inquiry (happy path)
- Policy lookup (happy path)
- Adversarial (try to access other customer's data)
- Edge cases (alphanumeric, accents, phonetic)

---

## Calendar Projection

**Assumptions:**
- 2 builders × 5 hrs/wk = 10 hrs/week
- MVP: 48-56 hrs = **5-6 weeks** calendar time
- Phase 2: 72-88 hrs = **7-9 weeks** calendar time

**Timeline:**

| Milestone | Calendar | Work Hours |
|---|---|---|
| Spike 1 complete | Week of Dec 23 | 4-6 hrs |
| MVP build start | Early Jan 2027 | — |
| MVP complete | Mid Feb 2027 | 48-56 hrs |
| Spike 2 complete | Late Feb 2027 | 8-16 hrs |
| Phase 2 decision | Early Mar 2027 | — |
| Phase 2 complete (if approved) | Early May 2027 | 72-88 hrs |

**Buffer:** 54-45% of capacity remains for iteration, unknowns, early adopter support.

---

## References

- **CONVERSATION-SUMMARY-DEC21.md** — Strategic decisions, T&S analysis
- **AWS-TESTING-SIMULATION-ANALYSIS.md** — What T&S provides, what we add
- **MVP-PHASE2-SPLIT-FINAL.md** — Detailed scope split, architecture diagrams
- **REQUIRED-SPIKES-DEC21.md** — Spike 1 and Spike 2 details
- **build-estimates-v2-generation-first.md** — Previous estimate (21-27 days)
