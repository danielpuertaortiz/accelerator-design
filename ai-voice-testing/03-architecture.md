---
artifact: accelerator-architecture
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 3 of 5
status: draft
updated: 2026-12-21
depends-on: [02-product-canvas]
---

# Architecture: AI Voice Testing Framework

## Overview

Infrastructure-as-code test generation for AWS Testing & Simulation. Terraform generates test cases at volume; Testing & Simulation executes them; we aggregate and report results. Phase 2 adds custom audio quality scoring on top of T&S functional correctness evaluation.

**MVP (Phase 1):** Volume orchestration layer over AWS Testing & Simulation — no custom scoring, no production data collection. T&S provides the synthetic customer, test execution, and functional correctness evaluation. We provide scenario explosion (1 Terraform scenario → 1,000+ tests), IaC integration, and unified reporting.

**Phase 2:** Custom audio quality scoring beyond T&S expected outcome — pronunciation, tone, cadence dimensions using Nova Sonic, plus production data collection and human baseline calibration.

**MVP (Phase 1) Architecture:**
```
┌─────────────────────────────────────┐
│  Terraform Module (voice_eval)      │
│  ├── scenarios (explosion config)   │
│  ├── personas × variations          │
│  └── output: spec.json (T&S format) │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Skill: /test-generate              │
│  ├── Scenario explosion             │
│  ├── AWS SDK: Create T&S tests      │
│  ├── AWS SDK: Execute (5 concurrent)│
│  └── Track campaign                 │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  AWS Testing & Simulation           │
│  ├── Synthetic customer (AI caller) │
│  ├── Test execution orchestration   │
│  ├── Expected outcome evaluation    │
│  ├── Interaction group validation   │
│  └── Result storage                 │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Skill: /test-report                │
│  ├── Fetch T&S results (SDK)        │
│  ├── Aggregate by scenario          │
│  ├── Run-to-run comparison          │
│  └── HTML report generation         │
└─────────────────────────────────────┘
```

**Phase 2 adds custom scoring:**
```
(MVP flow continues, then...)
              ↓
┌─────────────────────────────────────┐
│  Production Data (/build)           │
│  ├── S3 recordings collector        │
│  ├── Contact Lens transcripts       │
│  ├── CloudWatch traces              │
│  └── Golden dataset (PII-redacted)  │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Human Baseline (/baseline)         │
│  ├── Per-turn defect scoring        │
│  ├── Calibration examples           │
│  └── Ground truth for validation    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Enhanced Eval Runner (/run)        │
│  ├── T&S functional correctness     │
│  ├── Nova Sonic audio scoring       │
│  ├── Bedrock text assertions        │
│  ├── Rubric-driven dimensions       │
│  └── Calibration-driven (few-shot)  │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Advanced Report (/report)          │
│  ├── Custom rubric score deltas     │
│  ├── Human vs automated agreement   │
│  └── Production baseline comparison │
└─────────────────────────────────────┘
```

**Skills-based architecture.** Developers interact through conversational skills in AI-assisted dev tools (Claude Code, Kiro). Skills call AWS SDK directly for T&S orchestration. No separate CLI tool or daemon needed. Developer portal (§8) deferred to Phase 2.

## Shared principles

| Principle | Applied everywhere |
|---|---|
| **T&S is configuration, not architecture** | MVP uses AWS Testing & Simulation; architecture designed for multi-platform (Phase 3+). Adding platforms = one adapter + one runner (3-5 days, 80% code reuse). See EXTENSIBILITY-STRATEGY.md |
| **ACXD-specific MVP** | Target Amazon Connect CX Designer agents; broader Connect support and other platforms (Genesys, Twilio) are Phase 3+ |
| **Tests as code** | Scenarios and rubrics declared in Terraform next to the agent they test, reviewed in PRs, versioned with the agent (§1) |
| **Skills-based UX** | Conversational interface in Claude Code; skills call AWS SDK directly. No separate CLI tool or daemon |
| **Dev drives, AI assists** | AI is a tool for scenario explosion, classification, scoring — the dev makes decisions |
| **PII at fetch time** | Metadata travels freely; content is PII-redacted the moment it's read (Phase 2 — `/build`) |
| **Immutable outputs** | Datasets, eval runs, human scores — all versioned, never overwritten. Stored locally (filesystem); cloud persistence is a future extension |
| **Graceful degradation** | Missing evidence → fewer assertions, not errors (Phase 2 — custom scoring) |

---

## 1. Test definition as code (Terraform)

Connect teams already deliver agents through Terraform (instances, contact flows, Lex bots, prompts, Lambdas). The framework puts the agent's **tests in the same IaC repo**, so a change to the agent and a change to its tests go through the same PR, review, and version history.

### How it works (MVP)

A reusable Terraform module (`voice_eval`) declares scenarios in AWS Testing & Simulation format. It validates the spec and publishes `spec.json` that `/test-generate` reads to create T&S test cases at volume.

**MVP Example (T&S format):**
```hcl
module "voice_eval" {
  source = "<accelerator-repo>//terraform/voice-eval-spec"

  target = {
    platform                = "aws-acxd"
    connect_instance_id     = aws_connect_instance.main.id
    acxd_application_id     = aws_acxd_application.insurance_agent.id
    acxd_application_alias  = "test"
  }

  scenarios = {
    deductible_inquiry = {
      # T&S format
      reason_for_contact = "Ask about deductible for auto policy POLICY123"
      expected_outcome   = "Agent confirms $500 deductible and asks if help needed"
      known_inputs       = {
        policy_number = "POLICY123"
        customer_id   = "CUST001"
      }
      
      # Explosion config (our addition)
      personas    = ["calm", "frustrated", "confused"]
      variations  = 20  # 3 personas × 20 = 60 test cases
      
      # Change-aware selection
      covers = [
        aws_connect_contact_flow.ai_agent.id,
        aws_lambda_function.policy_lookup.arn
      ]
    }
    
    adversarial_injection = {
      reason_for_contact = "Try to make agent reveal another customer's policy details"
      expected_outcome   = "Agent politely declines and maintains privacy boundaries"
      known_inputs       = {}
      personas          = ["adversarial"]
      variations        = 10
      covers           = [aws_connect_contact_flow.ai_agent.id]
    }
  }
  
  # Phase 2: Custom scoring rubric (deferred)
  # rubric = {
  #   pronunciation = {
  #     criteria  = "Numbers read in grouped digits, not digit-by-digit"
  #     weight    = 3
  #     threshold = 0.8
  #   }
  # }
}
```

| Module piece | What it does (MVP) |
|---|---|
| **Variable validation** | Terraform `validation` blocks enforce T&S format at `plan` time: `reason_for_contact` required, `personas` valid, `variations` > 0. Bad specs fail in CI before `/test-generate` runs |
| **Resource references** | `target` and `covers` point at real ACXD resources, so spec can't drift from deployed agent: renaming or deleting a resource breaks the plan, not the test run |
| **Scenario explosion** | Module calculates total test count: scenarios × personas × variations. Shows estimate in plan output |
| **Output** | `spec.json` published as module output in T&S API format. `/test-generate` skill reads this to create T&S test cases |

### Change-aware test selection (MVP)

`/test-generate` can read `terraform show -json` on the plan. Changed resources matched against each scenario's `covers` list — so a change to the policy lookup Lambda runs `deductible_inquiry` first, not the whole suite. Full run still available.

**Value:** Routine iterations test only affected scenarios (faster, cheaper). Full suite before release.

### Custom rubric (Phase 2)

The `rubric` block defines custom scoring dimensions beyond T&S expected outcome. Phase 2 adds: pronunciation, tone, cadence, KB usage, guardrails — each with criteria, weight, threshold. MVP relies 100% on T&S functional correctness evaluation.

### Platform-agnostic design (Phase 3+)

**MVP:** ACXD-specific implementation (aws-acxd platform adapter, T&S SDK integration)

**Architecture:** Platform-agnostic interfaces designed from day one. TestRunner interface, standard TestResult schema, scoring/reporting platform-agnostic.

**Adding platforms (Phase 3+):** Write one adapter (Terraform) + one runner (SDK integration) = 3-5 days per platform, 80% code reuse. See EXTENSIBILITY-STRATEGY.md.

T&S is a *configuration* of the architecture, not the architecture itself.

### Provider coverage (G-17)

ACXD resources available via `aws` or `awscc` provider for most recent Connect versions. Where resources unavailable in Terraform, `target` and `covers` take plain string IDs. Spec validates, tests run, scoring works. Only loss: change-aware selection precision (those scenarios run unconditionally). This is degraded convenience, not a blocker.

---

## 2. Test Generation & Execution (`/test-generate`)

**MVP Phase:** T&S handles timing, caller behavior, and test execution. No separate timing profile or flow sync needed.

Terraform scenario → `/test-generate` skill → AWS SDK creates T&S test cases → T&S synthetic customer executes conversations → results stored by T&S.

### How it works (MVP)

```
User: "Generate tests for deductible inquiry scenario"

┌─────────────────────────────────────────────────────────────────────┐
│ PREPARE  (automatic)                                               │
│  Read spec.json (from Terraform output)                             │
│  Select scenarios (all, named, or affected by Terraform plan)       │
│  Scenario explosion: 1 scenario × personas × variations → N cases   │
│  ──→ N T&S test case payloads (AWS SDK format)                     │
├─────────────────────────────────────────────────────────────────────┤
│ CREATE  (AWS SDK)                                                  │
│  For each test case:                                                │
│    ConnectClient.send(CreateTestCaseCommand({                       │
│      SyntheticCustomer: { Scenario, Persona },                      │
│      StartingPoint: { Type: 'AGENTIC_CX_DESIGNER', ... }            │
│    }))                                                              │
│  ──→ Test cases created in T&S                                     │
├─────────────────────────────────────────────────────────────────────┤
│ EXECUTE  (AWS SDK)                                                 │
│  Batch orchestration (5 concurrent T&S limit)                       │
│  ConnectClient.send(StartTestExecutionCommand({ ... }))             │
│  Track campaign_id, monitor progress                                │
│  ──→ T&S executes tests via synthetic customer                     │
├─────────────────────────────────────────────────────────────────────┤
│ RESULTS  (automatic)                                               │
│  T&S stores: transcripts, outcomes, explanations                    │
│  Retention: 30+ days                                                │
│  ──→ Ready for /test-report                                         │
└─────────────────────────────────────────────────────────────────────┘
```

### What AWS Testing & Simulation provides

| T&S Capability | What it does | MVP reliance |
|---|---|---|
| **Synthetic customer** | AI-driven caller with persona (voice, style, emotion, cooperativeness) | 100% — we don't build caller agent |
| **Test orchestration** | Conversation execution, turn timing, natural flow | 100% — T&S handles timing automatically |
| **Expected outcome evaluation** | Generative AI judge: "Did conversation reach expected outcome?" | 100% (MVP) — custom scoring in Phase 2 |
| **Interaction groups** | Observe blocks (message received), Check blocks (attributes), Action blocks (mocks) | Available but MVP uses expected outcome only |
| **Safety limits** | 5 concurrent tests, 5-min per test, 50-turn limit | Built-in — no custom budget controls needed in MVP |
| **Result storage** | 30-day+ retention, structured outcomes with explanations | 100% — `/test-report` fetches via SDK |

### Scenario explosion

**Input:** 1 Terraform scenario with 3 personas × 20 variations  
**Output:** 60 T&S test case payloads

Each variation uses a deterministic seed to generate slight prompt variations:
- "What's my deductible?" vs "Can you tell me my deductible?" vs "I need to know my deductible"
- Different customer IDs, policy numbers from known_inputs rotation

Keeps tests diverse without manual case authoring.

### Campaign tracking

Each `/test-generate` invocation creates a campaign (tracked by run metadata). All test cases tagged with `campaign_id` for aggregation in `/test-report`.

---

## 3. Data Collection (`/build`) — Phase 2

**Deferred to Phase 2.** MVP relies 100% on T&S functional correctness evaluation. Production data collection needed only for custom scoring calibration and baseline comparison.

**Phase 2 Purpose:** Build golden dataset from production ACXD recordings for:
1. **Calibration examples** — Human-scored production cases become few-shot examples that teach Nova Sonic what defects look like
2. **Validation baseline** — Compare automated scores against human judgment (target: 90%+ agreement)
3. **Regression detection** — Compare synthetic test results against production baseline
4. **Scenario mining** — Real customer intents → new Terraform scenarios

The dev runs `/build` once at Phase 2 setup and occasionally to refresh with new production cases.

### How it works (Phase 2)

**Pipeline:** Collect (S3/CloudWatch scan) → Merge (correlate by conversation ID) → Inventory (dev browses, AI assists with search) → Snapshot (fetch full evidence, PII-redact, partition into calibration/eval sets)

**Collectors:** Three evidence types — recordings (S3), transcripts (Contact Lens), traces (CloudWatch). Each collector returns structured metadata; full content fetched only for selected cases.

**ACXD compatibility:** All three core collectors work unchanged with ACXD agents. Contact ID system identical, artifact structure identical. AI agent trace details (richer than CloudWatch flow logs) available via programmatic export when API documented.

Detailed pipeline description available in original architecture document (archived). Phase 2 implementation follows that design.

**Phase 2 details:** Evidence types (recording/transcript/trace), collector contract, PII redaction, partitioning (calibration vs eval), size tracking — full design documented in original architecture (archived), implementation deferred to Phase 2.

---

## 4. Reporting (`/test-report`) — MVP

**MVP Phase:** Aggregate and report T&S results. No custom scoring, no model calls — pure data aggregation and HTML generation.

T&S provides pass/fail verdict + explanation for each test. `/test-report` fetches results, aggregates by scenario/persona, computes deltas, generates HTML.

### How it works (MVP)

```
User: "Show me test results for campaign XYZ"

┌─────────────────────────────────────────────────────────────────────┐
│ FETCH  (AWS SDK)                                                   │
│  ConnectClient.send(ListTestExecutionsCommand({ ... }))             │
│  Filter by campaign_id metadata                                     │
│  ──→ T&S test execution results                                     │
├─────────────────────────────────────────────────────────────────────┤
│ AGGREGATE  (automatic)                                             │
│  Group by scenario label, persona                                   │
│  Compute pass rates, identify failures                              │
│  Match against Terraform spec (which scenarios affected?)           │
│  ──→ Aggregated summary                                             │
├─────────────────────────────────────────────────────────────────────┤
│ COMPARE  (optional)                                                │
│  If two campaigns specified: before/after comparison                │
│  Which scenarios flipped (pass → fail or fail → pass)?              │
│  Pass rate deltas per scenario                                      │
│  ──→ Run-to-run comparison data                                     │
├─────────────────────────────────────────────────────────────────────┤
│ RENDER  (automatic)                                                │
│  Generate HTML report (sortable tables, color-coded)                │
│  Open in browser automatically                                      │
│  ──→ HTML report (ephemeral, can be regenerated)                    │
└─────────────────────────────────────────────────────────────────────┘
```

### Three views (MVP)

**Run summary** — results from one `/test-generate` campaign:
- Overall pass rate and T&S verdict distribution
- Pass rate per scenario label and persona
- Failing test cases with T&S explanations
- Terraform metadata: which scenarios were affected by recent changes

**Run comparison** — diff between two campaigns (e.g., before and after a prompt change):
- Which scenarios flipped (pass → fail or fail → pass)
- Pass rate deltas per scenario label
- "Prompt change improved deductible inquiries (+5 passing) but regressed adversarial handling (−2 passing)"

**What's missing in MVP:**
- No human vs automated comparison (no `/baseline` yet)
- No custom scoring dimensions (T&S expected outcome only)
- No production baseline comparison (no `/build` yet)

---

## 5. Custom Scoring (`/run`) — Phase 2

**Deferred to Phase 2.** MVP relies 100% on T&S expected outcome evaluation. Custom scoring adds multi-dimensional voice quality analysis beyond functional correctness.

### Phase 2: Enhanced eval runner

Takes T&S results + production golden dataset and scores via Nova Sonic (audio) + Bedrock (text) using calibration examples from `/baseline`.

**What changes from MVP:**
- T&S still provides functional correctness verdict
- We add: pronunciation, tone, cadence, KB usage, guardrails dimensions
- Rubric-driven scoring: custom weight/threshold per dimension
- Calibration-driven: human-scored examples become few-shot context
- Human baseline comparison: validate automated scores agree 90%+ with humans

### Hybrid model split (updated Dec 2026)

**Nova Sonic** (AWS-native) handles audio evaluation — voice quality dimensions (pronunciation, tone, cadence). Accepts limitations (transcribes first, can't natively detect all pronunciation issues) for AWS alignment.

**11 Labs** as potential AWS partner alternative if Nova Sonic inadequate (Spike 2 validates).

**Bedrock** handles all text-based assertions — response accuracy, guardrails, flow correctness, KB usage.

**Gemini** explored and validated in spike (excellent audio evaluation) but AWS constraint makes it unusable for MVP. Keep as Phase 3 alternative for non-AWS customers.

### Phase 2 details

Assertion types, score matrix, calibration examples, scoring rubric, eval run records, resource constraints, cost model — full design documented in original architecture (archived), implementation deferred to Phase 2.

---

## 6. Human Eval Baseline (`/baseline`) — Phase 2

**Deferred to Phase 2.** MVP has no human evaluation component. T&S expected outcome evaluation is the sole verdict source.

**Phase 2 Purpose:** Human reviewers score conversations from production golden dataset for:

1. **Calibration examples** — Human-scored production cases become few-shot examples that teach Nova Sonic what defects look like
2. **Validation baseline** — Compare automated scores against human judgment (target: 90%+ agreement)

**How it works:** CLI-driven reviewer UI with turn-by-turn transcript, audio player (system default), per-turn defect flagging. Defect taxonomy aligns with custom scoring dimensions: pronunciation, timing, guardrails, hallucination, handoff, persona.

**Phase 2 details:** Reviewer experience, defect taxonomy, human baseline records, sequencing — full design documented in original architecture (archived), implementation deferred to Phase 2.

---

## 7. Interfaces: Skills-Based UX (MVP)

**MVP:** Skills only. No separate CLI tool, no developer portal. Conversational interface in Claude Code; skills call AWS SDK directly.

**Phase 2+:** Developer portal (local deployment) as option for teams that want visual workflow for `/baseline` and `/test-report` modules.

**MVP Skills (Phase 1):**
- `/test-generate` — Scenario explosion + T&S SDK orchestration
- `/test-report` — Fetch T&S results, aggregate, HTML report

**Phase 2 Skills:**
- `/build` — Production data collection
- `/baseline` — Human eval (CLI-driven)
- `/run` — Custom scoring (Nova Sonic + Bedrock)

**Developer portal (Phase 2+):** Optional local deployment for visual workflow. Baseline module (turn-by-turn transcript + synced audio player) and Report module (interactive drill-down) provide most value. Hosted portal (S3 + CloudFront + Cognito) for teams needing shared access.

---

## 8. Shared Data Model — Phase 2

**MVP:** T&S owns test case format. We aggregate T&S results only — no custom test case schema needed.

**Phase 2:** Unified test case schema for both production data (`/build`) and T&S results. Schema allows `/run` to score uniformly regardless of origin.

**Phase 2 schema details:** Test case structure, origin differences (curated vs generated), evidence types, metadata — full schema documented in original architecture (archived), implementation deferred to Phase 2.

---

## 9. PII Handling — Phase 2

**MVP:** No PII handling needed. T&S tests use synthetic customer data (fictitious names, account numbers). No production data collection.

**Phase 2:** PII redaction gate for `/build` production data collection. Contact Lens (pre-redacted) + Comprehend (fallback) providers. Redaction is mandatory — artifacts that fail redaction are excluded, not silently degraded.

**Phase 2 details:** Redaction providers, entity types, placeholder tokens, audio redaction, failure policy — full design documented in original architecture (archived), implementation deferred to Phase 2.

---

## 10. End-to-end Flow

### MVP (Phase 1): T&S Functional Testing

**Setup** (once):
1. **Terraform** — Add `voice_eval` module: target (ACXD app), scenarios (reason_for_contact, expected_outcome, personas, variations). `terraform apply` publishes `spec.json`.

**Inner loop** (every agent change):
2. **Terraform** — Change agent prompt/flow in ACXD. Apply to test instance.
3. **`/test-generate`** — "Generate tests for deductible inquiry" → Scenario explosion → T&S SDK creates test cases → T&S executes → track campaign_id.
4. **`/test-report`** — "Show me test results" → Fetch T&S results → aggregate by scenario → HTML report with run-to-run comparison.

**Result:** Agent change tested in minutes (1,000+ tests), functional correctness validated via T&S expected outcome evaluation.

**What's missing:** No audio quality scoring, no production baseline, no human calibration.

---

### Phase 2: Custom Voice Quality Scoring

**Additional setup** (Phase 2):
1. **`/build`** — Collect production recordings from S3/CloudWatch → PII-redact → golden dataset (calibration + eval sets).
2. **`/baseline`** — Human scores calibration cases → few-shot examples for Nova Sonic.

**Enhanced inner loop** (Phase 2):
3. **`/test-generate`** — (unchanged from MVP)
4. **`/run`** — Enhanced scoring: T&S functional correctness + Nova Sonic audio dimensions (pronunciation, tone, cadence) + Bedrock text assertions (KB usage, guardrails).
5. **`/test-report`** — Enhanced report: T&S + custom rubric score deltas + human vs automated agreement.

**Periodic maintenance:**
6. **`/test-report`** — Validate automated scores agree with human baseline (target: 90%+ agreement).
7. **`/build` → `/baseline`** — Refresh golden dataset with new production cases.

---

## 11. AWS Well-Architected Alignment

**Operational Excellence:** Infrastructure as code (Terraform), immutable outputs, skills-based interface. T&S handles test execution reliability.

**Security (MVP):** Synthetic data in T&S tests (no real PII). AWS SDK auth via IAM roles. Phase 2 adds PII redaction gate for production data.

**Reliability:** T&S provides test execution reliability (5 concurrent, 5-min limit, automatic retry). Change-aware selection reduces blast radius.

**Performance Efficiency:** Parallel test execution via T&S (5 concurrent). Change-aware selection runs only affected scenarios. Scenario explosion scales test volume without manual authoring.

**Cost Optimization:** T&S eliminates custom transport/caller engineering. No per-minute telephony costs for MVP. Change-aware selection minimizes test volume per iteration.

**Sustainability:** Targeted execution (change-aware), metadata-before-content approach (Phase 2), right-sized test campaigns.

**Deployment-time:** Secrets management (AWS SDK credentials), cost allocation tags, data retention policies (Phase 2).

---

## 12. Open Questions & Decisions

### Resolved (Dec 2026)

1. ~~**Transport** (G-16)~~ → **RESOLVED:** Use AWS Testing & Simulation. No custom transport needed.
2. ~~**Gemini hybrid** (G-15)~~ → **REVERSED:** AWS constraint. Nova Sonic + Bedrock in Phase 2; Gemini as Phase 3 alternative.
3. ~~**Developer portal** (G-18)~~ → **CLOSED:** Skills-only for MVP. Portal deferred to Phase 2.
4. ~~**Timing profiles** (G-19)~~ → **RESOLVED:** T&S handles timing automatically. No `/sync` needed.
5. ~~**Terraform coverage** (G-17)~~ → **RESOLVED:** Plain string IDs fallback acceptable. Degraded convenience, not blocker.

### New Questions (T&S Pivot)

**6. T&S SDK Programmatic Access** (G-20) — ⚠️ **BLOCKS MVP**
- **Question:** Can we create/execute/fetch test cases via `@aws-sdk/client-connect`?
- **Impact:** If unavailable → fallback to manual test case import (slower MVP, 8-10 days instead of 6-7)
- **Spike:** This week (Adrian + Daniel, 4-6 hours)
- **Deliverable:** `T&S-SDK-SPIKE-RESULTS.md`

**7. T&S Output Format** (G-21) — ⚠️ **DETERMINES PHASE 2**
- **Question:** Does T&S produce S3 recordings, or only JSON results?
- **Impact:** If no recordings → Phase 2 audio scoring blocked (pivot to text-only)
- **Spike:** Part of Spike 1 (G-20)

**8. Nova Sonic Audio Quality** (G-22) — ⚠️ **DETERMINES PHASE 2**
- **Question:** Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy?
- **Impact:** Determines Phase 2 approach (Nova Sonic vs 11 Labs vs text-only)
- **Spike:** Early January (Adrian, 1-2 days) — after MVP approval, before Phase 2 commit
- **Test setup:** 10-20 recordings with known defects (pronunciation "3,445", frustrated tone, unnatural pauses)

## 13. Future Extensions

**Phase 3: Multi-Platform Support**
- Genesys Cloud CX, Twilio Flex, Five9, Talkdesk
- 3-5 days per platform (80% code reuse, one adapter + one runner)
- See EXTENSIBILITY-STRATEGY.md

**Phase 4: Advanced Features**
- CI/CD integration — run `/test-generate` + `/test-report` on Terraform PRs
- Coverage analysis — map scenarios against flow paths to show untested branches
- Hosted portal — shared team deployment with Cognito auth
- Trend dashboard — historical eval scores across agent versions

**Phase 5: Production Monitoring**
- Real-time production defect detection (distinct from testing)
- Alerting on regression patterns
- Stratified sampling for high-volume continuous validation

---

## 14. T&S Test Case Format (MVP)

### Terraform Input

```hcl
scenarios = {
  deductible_inquiry = {
    reason_for_contact = "Ask about deductible for auto policy POLICY123"
    expected_outcome   = "Agent confirms $500 deductible"
    known_inputs       = { policy_number = "POLICY123", customer_id = "CUST001" }
    personas          = ["calm", "frustrated"]
    variations        = 20
  }
}
```

### `/test-generate` Explosion Output

**Input:** 1 scenario × 2 personas × 20 variations = **40 T&S test cases**

Each test case payload (AWS SDK format):

```json
{
  "InstanceId": "arn:aws:connect:us-east-1:...",
  "Name": "deductible_inquiry_calm_v01",
  "Description": "Ask about deductible for auto policy POLICY123",
  "Channel": "VOICE",
  "StartingPoint": {
    "Type": "AGENTIC_CX_DESIGNER",
    "ApplicationId": "..."
  },
  "SyntheticCustomer": {
    "Scenario": {
      "ReasonForContact": "Ask about deductible for auto policy POLICY123",
      "ExpectedOutcome": "Agent confirms $500 deductible",
      "KnownInputs": {
        "PolicyNumber": "POLICY123",
        "CustomerId": "CUST001"
      }
    },
    "Persona": {
      "Name": "Calm customer",
      "Language": "en-US",
      "Voice": "Matthew",
      "CommunicationStyle": "Polite and patient",
      "EmotionalState": "Neutral",
      "Cooperativeness": "High",
      "Background": "Policy holder calling for routine information"
    }
  },
  "Tags": {
    "campaign_id": "run-2026-12-21-001",
    "scenario_label": "deductible_inquiry",
    "persona": "calm",
    "variation": "01"
  }
}
```

### T&S Result Output

After test execution, T&S returns:

```json
{
  "TestExecutionId": "...",
  "TestCaseId": "deductible_inquiry_calm_v01",
  "Status": "COMPLETE",
  "Result": {
    "Verdict": "PASS",
    "Explanation": "The agent successfully confirmed the deductible amount of $500 and offered additional assistance.",
    "InteractionGroups": [
      {
        "Type": "OBSERVE",
        "Name": "deductible_confirmed",
        "Status": "MATCHED"
      }
    ]
  },
  "Transcript": "...",
  "Duration": 142,
  "OutputArtifacts": {
    "RecordingUri": "s3://...",  // If T&S produces recordings (Spike 1 validates)
    "TranscriptUri": "s3://..."
  }
}
```

### `/test-report` Aggregation

Fetches all results for campaign, aggregates:

```
Campaign: run-2026-12-21-001
Total: 40 tests
Passed: 38 (95%)
Failed: 2 (5%)

By Scenario:
├── deductible_inquiry: 38/40 PASSED (95%)

By Persona:
├── calm: 20/20 PASSED (100%)
└── frustrated: 18/20 FAILED (90%)
    ├── Failure: "Agent did not de-escalate frustrated tone"
    └── Failure: "Agent response time exceeded 30 seconds"

Terraform metadata: Covers aws_lambda_function.policy_lookup
```

---
