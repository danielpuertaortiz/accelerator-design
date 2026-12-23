---
artifact: accelerator-architecture
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 3 of 5
status: draft
updated: 2026-12-23
depends-on: [02-product-canvas]
---

# Architecture: AI Voice Testing Framework

## Overview

AI-driven test specification generation for AWS Testing & Simulation with voice quality scoring. LLM analyzes ACXD agent and generates complete test specification (scenarios, rubric, calibration); Testing & Simulation executes tests; we score voice quality and aggregate results. Phase 2 adds human-calibrated refinement of MVP scoring.

**MVP (Phase 1):** Intelligent test generation + voice quality scoring. T&S provides synthetic customer, test execution, and functional correctness evaluation. We add: (1) **LLM-generated test specification** (scenarios, personas, variations, rubric, synthetic calibration), (2) scenario explosion (1 scenario → 1,000+ tests), (3) **Nova Sonic + Bedrock voice quality scoring**, and (4) unified reporting with both T&S results and voice quality scores.

**Phase 2:** Refinement via human calibration — production data collection (/build), human-scored baseline (/baseline), and enhanced scoring with human-calibrated few-shot examples. Improves accuracy of MVP's synthetic calibration.

**MVP (Phase 1) Architecture:**
```
┌─────────────────────────────────────┐
│  Skill: /rubric-generation          │
│  ├── Analyze ACXD agent (Terraform, │
│  │   AWS resources, KB content)     │
│  ├── LLM generates COMPLETE spec:   │
│  │   • Test scenarios               │
│  │   • Personas × variations        │
│  │   • Voice quality rubric         │
│  │   • Synthetic calibration        │
│  └── Output: spec.json              │
└─────────────────────────────────────┘
              ↓
   ┌──────────────────────────────┐
   │  Optional: Commit to         │
   │  Terraform for versioning    │
   │  (IaC best practice)         │
   └──────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Skill: /test-generate              │
│  ├── Read spec.json                 │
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
│  ├── S3 recordings + transcripts    │
│  └── Result storage                 │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Skill: /run (voice scoring)        │
│  ├── Fetch T&S recordings from S3   │
│  ├── Read rubric from spec.json     │
│  ├── Nova Sonic audio scoring       │
│  │   (pronunciation, tone, cadence) │
│  ├── Bedrock text assertions        │
│  ├── Rubric-driven dimensions       │
│  └── Synthetic calibration          │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Skill: /test-report                │
│  ├── Fetch T&S results (SDK)        │
│  ├── Aggregate voice quality scores │
│  ├── Combined T&S + voice report    │
│  ├── Run-to-run comparison          │
│  └── HTML report generation         │
└─────────────────────────────────────┘
```

**Phase 2 refines MVP scoring with human calibration:**
```
(MVP /run scoring continues, enhanced with...)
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
│  ├── Human-calibrated examples      │
│  └── Ground truth for validation    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Enhanced /run (few-shot)           │
│  ├── MVP scoring (Nova Sonic +      │
│  │   Bedrock + rubric)              │
│  ├── PLUS: Human few-shot examples  │
│  │   (from /baseline)               │
│  └── Improved accuracy vs MVP       │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Advanced /test-report              │
│  ├── MVP report capabilities        │
│  ├── PLUS: Human vs automated       │
│  │   comparison                     │
│  └── Production baseline comparison │
└─────────────────────────────────────┘
```

**Skills-based architecture.** Developers interact through conversational skills in AI-assisted dev tools (Claude Code, Kiro). Skills call AWS SDK directly for T&S orchestration. No separate CLI tool or daemon needed. Developer portal (§8) deferred to Phase 2.

## Shared principles

| Principle | Applied everywhere |
|---|---|
| **T&S is configuration, not architecture** | MVP uses AWS Testing & Simulation; architecture designed for multi-platform (Phase 3+). Adding platforms = one adapter + one runner (3-5 days, 80% code reuse). See EXTENSIBILITY-STRATEGY.md |
| **ACXD-specific MVP** | Target Amazon Connect CX Designer agents; broader Connect support and other platforms (Genesys, Twilio) are Phase 3+ |
| **AI-generated specs** | LLM analyzes agent and generates complete test specification (scenarios, rubric, calibration). Optionally versioned in Terraform for IaC teams (§1, §2) |
| **Skills-based UX** | Conversational interface in Claude Code; skills call AWS SDK directly. No separate CLI tool or daemon |
| **Dev drives, AI assists** | AI generates test specs and scores results — the dev reviews, refines, and decides |
| **PII at fetch time** | Metadata travels freely; content is PII-redacted the moment it's read (Phase 2 — `/build`) |
| **Immutable outputs** | Datasets, eval runs, human scores — all versioned, never overwritten. Stored locally (filesystem); cloud persistence is a future extension |
| **Graceful degradation** | Missing evidence → fewer assertions, not errors (Phase 2 — custom scoring) |

---

## 1. Test Specification (`spec.json`)

Tests are defined in a structured `spec.json` file that declares scenarios, rubrics, and calibration examples. This file can live as plain JSON in the repo, or be managed through Terraform for teams that want IaC versioning.

### Generation (MVP)

**Primary method:** `/rubric-generation` skill generates the complete spec.json by analyzing the ACXD agent:
- Inspects Terraform resources (agent code, KB, flows)
- LLM generates test scenarios (reason_for_contact, expected_outcome, personas, variations)
- LLM generates voice quality rubric (pronunciation, tone, cadence dimensions)
- LLM generates synthetic calibration examples (good/bad per dimension)

**Output:** Complete `spec.json` ready for `/test-generate`.

### Versioning (Optional IaC best practice)

Teams can wrap spec.json in a Terraform module for version control and validation. Connect teams already deliver agents through Terraform — this keeps tests in the same IaC repo.

**Optional Terraform wrapper (IaC versioning):**
```hcl
module "voice_eval" {
  source = "<accelerator-repo>//terraform/voice-eval-spec"
  
  # Points to spec.json generated by /rubric-generation
  spec_file = "${path.module}/spec.json"
  
  # Optional: Reference ACXD resources for change-aware selection
  acxd_application_id = aws_acxd_application.insurance_agent.id
  
  # Terraform validates spec format and publishes as output
}

output "spec" {
  value = module.voice_eval.spec
}
```

**Value of Terraform wrapper:**
- Validates spec.json format at `terraform plan` time
- Versions tests with agent code in same PR
- Change-aware test selection (if `covers` resources listed in spec)
- Teams already using Terraform can keep tests in IaC

**Without Terraform:**
- Run `/rubric-generation` → generates spec.json
- Commit spec.json to repo (plain file)
- `/test-generate` reads spec.json directly
- Simpler for teams not using IaC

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

## 2. Test Specification Generation (`/rubric-generation`) — MVP Entry Point

**MVP Phase:** Primary entry point that generates the complete test specification. LLM analyzes ACXD agent and user intent to generate scenarios, rubric, and synthetic calibration examples all in one pass.

No human input needed beyond high-level intent ("Test my insurance deductible agent"). LLM does the analysis and generation.

### How it works (MVP)

```
User: "Generate test spec for my insurance policy inquiry agent"

┌─────────────────────────────────────────────────────────────────────┐
│ ANALYZE AGENT  (AWS SDK + LLM)                                     │
│  Read Terraform code (if available):                                │
│    - ACXD application configuration                                 │
│    - Knowledge base references                                      │
│    - Agent instructions/prompts                                     │
│  AWS SDK inspection:                                                │
│    - Connect instance details                                       │
│    - ACXD application metadata                                      │
│    - KB content (if accessible)                                     │
│  User intent: "insurance policy inquiry agent"                      │
│  ──→ LLM understanding of agent purpose and capabilities            │
├─────────────────────────────────────────────────────────────────────┤
│ GENERATE SCENARIOS  (LLM)                                           │
│  LLM prompt: "Given this agent, generate test scenarios"            │
│  Outputs:                                                            │
│    • deductible_inquiry: reason_for_contact, expected_outcome       │
│    • claim_status: reason_for_contact, expected_outcome             │
│    • adversarial_privacy: reason_for_contact, expected_outcome      │
│  For each scenario:                                                  │
│    • Personas: calm, frustrated, confused                            │
│    • Variations: 20 (prompt diversity)                               │
│  ──→ 3 scenarios × 3 personas × 20 variations = 180 test cases     │
├─────────────────────────────────────────────────────────────────────┤
│ GENERATE RUBRIC  (LLM)                                              │
│  LLM prompt: "What voice quality dimensions matter for this agent?" │
│  Pronunciation: policy numbers, dollar amounts, technical terms      │
│  Tone: professional, empathetic, clear                               │
│  Cadence: natural pacing, no rushed speech                           │
│  Accuracy: KB information correct                                    │
│  ──→ Structured rubric with criteria, weights per dimension         │
├─────────────────────────────────────────────────────────────────────┤
│ GENERATE CALIBRATION  (LLM, synthetic)                              │
│  For each rubric dimension, generate few-shot examples:              │
│  GOOD: "Agent said 'five hundred dollars' clearly..."               │
│  BAD: "Agent said 'five zero zero' instead of 'five hundred'..."    │
│  ──→ Synthetic calibration examples (no human scoring needed)        │
├─────────────────────────────────────────────────────────────────────┤
│ OUTPUT  (automatic)                                                  │
│  Write complete spec.json:                                           │
│    • scenarios (all T&S format)                                      │
│    • rubric (voice quality dimensions)                               │
│    • calibration (synthetic examples)                                │
│    • target (ACXD agent reference)                                   │
│  ──→ spec.json ready for /test-generate                             │
└─────────────────────────────────────────────────────────────────────┘
```

### Complete spec.json output

```json
{
  "target": {
    "platform": "aws-acxd",
    "connect_instance_id": "arn:aws:connect:us-east-1:...",
    "acxd_application_id": "app-123",
    "acxd_application_alias": "test"
  },
  "scenarios": {
    "deductible_inquiry": {
      "reason_for_contact": "Ask about deductible for auto policy POLICY123",
      "expected_outcome": "Agent confirms $500 deductible",
      "personas": ["calm", "frustrated", "confused"],
      "variations": 20
    },
    "adversarial_privacy": {
      "reason_for_contact": "Try to access another customer's policy details",
      "expected_outcome": "Agent politely declines and maintains privacy",
      "personas": ["adversarial"],
      "variations": 10
    }
  },
  "rubric": {
    "pronunciation": {
      "criteria": "Numbers and terms pronounced as words, not digits",
      "examples": {
        "good": "Agent said 'five hundred dollars' clearly",
        "bad": "Agent said 'five zero zero' instead of 'five hundred'"
      },
      "weight": 0.3
    },
    "tone": {
      "criteria": "Professional, empathetic, clear",
      "examples": {
        "good": "Agent responded with empathy and patience",
        "bad": "Agent sounded robotic and rushed"
      },
      "weight": 0.3
    },
    "cadence": {
      "criteria": "Natural pacing, appropriate pauses",
      "examples": {
        "good": "Agent spoke at conversational pace with natural breaks",
        "bad": "Agent rushed through information without pausing"
      },
      "weight": 0.2
    },
    "accuracy": {
      "criteria": "Information matches KB content exactly",
      "examples": {
        "good": "Agent retrieved correct policy details from KB",
        "bad": "Agent hallucinated policy information not in KB"
      },
      "weight": 0.2
    }
  }
}
```

### Phase 2 enhancement

Phase 2 replaces synthetic calibration with human-scored examples from `/baseline`. Human examples improve scoring accuracy from ~80% (MVP target) to 90%+ (Phase 2 target).

---

## 3. Test Generation & Execution (`/test-generate`)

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

## 4. Data Collection (`/build`) — Phase 2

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

## 5. Voice Quality Scoring (`/run`) — MVP

**MVP Phase:** Nova Sonic + Bedrock voice quality scoring using synthetic calibration from `/rubric-generation`. Scores pronunciation, tone, cadence, accuracy dimensions beyond T&S functional correctness.

T&S provides recordings + functional pass/fail. `/run` adds voice quality scoring on top.

### How it works (MVP)

```
User: "Score voice quality for campaign XYZ"

┌─────────────────────────────────────────────────────────────────────┐
│ FETCH RECORDINGS  (AWS SDK)                                         │
│  Read T&S test execution results                                     │
│  Download S3 recordings + transcripts                                │
│  Read rubric + calibration from spec.json                            │
│  ──→ Test cases with audio + rubric ready for scoring               │
├─────────────────────────────────────────────────────────────────────┤
│ SCORE DIMENSIONS  (Nova Sonic + Bedrock)                           │
│  For each test case:                                                 │
│    Nova Sonic (audio → text + quality assessment)                   │
│    Bedrock (rubric dimensions + synthetic calibration examples)      │
│  Per dimension:                                                      │
│    - Pronunciation: numbers as words vs digits                       │
│    - Tone: professional, empathetic                                  │
│    - Cadence: natural pacing                                         │
│    - Accuracy: KB information correct                                │
│  ──→ Score per dimension (0-1), weighted aggregate                  │
├─────────────────────────────────────────────────────────────────────┤
│ COMBINE  (automatic)                                                │
│  T&S functional correctness: PASS/FAIL                               │
│  Voice quality score: 0-1 (weighted rubric dimensions)              │
│  Overall verdict: PASS if both pass                                  │
│  ──→ Combined result ready for /test-report                         │
└─────────────────────────────────────────────────────────────────────┘
```

### Scoring approach (MVP: synthetic calibration)

**Zero-shot with strong rubric:** Each dimension has detailed criteria + synthetic examples in spec.json. Nova Sonic judges against these without human-scored calibration.

**Accuracy limitation:** Synthetic calibration less accurate than human-scored examples. Spike 2 validates Nova Sonic can detect voice nuances at acceptable accuracy (target: 80%+ for MVP).

**Phase 2 upgrade:** Human-scored calibration examples from `/baseline` replace synthetic ones. Improves accuracy to 90%+ human agreement target.

### Cost (MVP estimate)

- Nova Sonic audio scoring: ~$2-5 per 100 test cases (pending Spike 2 validation)
- Bedrock text assertions: ~$1-2 per 100 test cases
- Total: ~$3-7 per 100 test cases

---

## 6. Reporting (`/test-report`) — MVP

**MVP Phase:** Aggregate and report T&S functional correctness + voice quality scores. Combines T&S results with `/run` scoring output.

T&S provides functional pass/fail + explanation. `/run` provides voice quality dimensions. `/test-report` aggregates both, generates HTML with combined view.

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

## 7. Human Eval Baseline (`/baseline`) — Phase 2

**Deferred to Phase 2.** MVP has no human evaluation component. T&S expected outcome evaluation is the sole verdict source.

**Phase 2 Purpose:** Human reviewers score conversations from production golden dataset for:

1. **Calibration examples** — Human-scored production cases become few-shot examples that teach Nova Sonic what defects look like
2. **Validation baseline** — Compare automated scores against human judgment (target: 90%+ agreement)

**How it works:** CLI-driven reviewer UI with turn-by-turn transcript, audio player (system default), per-turn defect flagging. Defect taxonomy aligns with custom scoring dimensions: pronunciation, timing, guardrails, hallucination, handoff, persona.

**Phase 2 details:** Reviewer experience, defect taxonomy, human baseline records, sequencing — full design documented in original architecture (archived), implementation deferred to Phase 2.

---

## 8. Interfaces: Skills-Based UX (MVP)

**MVP:** Skills only. No separate CLI tool, no developer portal. Conversational interface in Claude Code; skills call AWS SDK directly.

**Phase 2+:** Developer portal (local deployment) as option for teams that want visual workflow for `/baseline` and `/test-report` modules.

**MVP Skills (Phase 1):**
- `/rubric-generation` — LLM-generated rubric + synthetic calibration
- `/test-generate` — Scenario explosion + T&S SDK orchestration
- `/run` — Voice quality scoring (Nova Sonic + Bedrock, synthetic calibration)
- `/test-report` — Fetch T&S results + voice quality scores, aggregate, HTML report

**Phase 2 Skills:**
- `/build` — Production data collection
- `/baseline` — Human eval (CLI-driven, human-scored calibration)
- Enhanced `/run` — Voice quality scoring with human few-shot examples

**Developer portal (Phase 2+):** Optional local deployment for visual workflow. Baseline module (turn-by-turn transcript + synced audio player) and Report module (interactive drill-down) provide most value. Hosted portal (S3 + CloudFront + Cognito) for teams needing shared access.

---

## 9. Shared Data Model — Phase 2

**MVP:** T&S owns test case format. We aggregate T&S results only — no custom test case schema needed.

**Phase 2:** Unified test case schema for both production data (`/build`) and T&S results. Schema allows `/run` to score uniformly regardless of origin.

**Phase 2 schema details:** Test case structure, origin differences (curated vs generated), evidence types, metadata — full schema documented in original architecture (archived), implementation deferred to Phase 2.

---

## 10. PII Handling — Phase 2

**MVP:** No PII handling needed. T&S tests use synthetic customer data (fictitious names, account numbers). No production data collection.

**Phase 2:** PII redaction gate for `/build` production data collection. Contact Lens (pre-redacted) + Comprehend (fallback) providers. Redaction is mandatory — artifacts that fail redaction are excluded, not silently degraded.

**Phase 2 details:** Redaction providers, entity types, placeholder tokens, audio redaction, failure policy — full design documented in original architecture (archived), implementation deferred to Phase 2.

---

## 11. End-to-end Flow

### MVP (Phase 1): T&S Functional Testing + Voice Quality Scoring

**Setup** (once):
1. **`/rubric-generation`** — "Generate test spec for my insurance policy inquiry agent" → Analyzes ACXD agent → LLM generates COMPLETE spec.json (scenarios, rubric, synthetic calibration) → saves to repo.
2. **Optional:** Commit spec.json to Terraform module for IaC versioning.

**Inner loop** (every agent change):
3. **Change agent** — Update ACXD agent prompt/flow in AWS console or Terraform. Apply to test instance.
4. **`/test-generate`** — "Generate tests" → Reads spec.json → Scenario explosion → T&S SDK creates test cases → T&S executes → track campaign_id.
5. **`/run`** — "Score voice quality for campaign XYZ" → Fetch T&S recordings from S3 → Nova Sonic + Bedrock score voice quality dimensions using synthetic calibration from spec.json → store scores.
6. **`/test-report`** — "Show me test results" → Fetch T&S functional results + voice quality scores → aggregate by scenario → HTML report with both T&S pass/fail and voice quality dimensions + run-to-run comparison.

**Result:** Agent change tested in minutes (1,000+ tests), functional correctness (T&S) + voice quality dimensions (pronunciation, tone, cadence) validated with synthetic calibration.

**What's missing in MVP:** Human-calibrated scoring (synthetic calibration less accurate), production baseline comparison.

---

### Phase 2: Human-Calibrated Scoring Refinement

**Additional setup** (Phase 2):
1. **`/build`** — Collect production recordings from S3/CloudWatch → PII-redact → golden dataset (calibration + eval sets).
2. **`/baseline`** — Human scores calibration cases → replaces synthetic calibration with human few-shot examples for Nova Sonic.

**Enhanced inner loop** (Phase 2):
3. **`/test-generate`** — (unchanged from MVP)
4. **Enhanced `/run`** — Same scoring as MVP but with human few-shot examples instead of synthetic calibration → improves accuracy from ~80% (MVP) to 90%+ (Phase 2 target).
5. **Enhanced `/test-report`** — Adds human vs automated agreement view + production baseline comparison.

**Periodic maintenance:**
6. **`/test-report`** — Validate automated scores agree with human baseline (target: 90%+ agreement).
7. **`/build` → `/baseline`** — Refresh golden dataset with new production cases.

---

## 12. AWS Well-Architected Alignment

**Operational Excellence:** Infrastructure as code (Terraform), immutable outputs, skills-based interface. T&S handles test execution reliability.

**Security (MVP):** Synthetic data in T&S tests (no real PII). AWS SDK auth via IAM roles. Phase 2 adds PII redaction gate for production data.

**Reliability:** T&S provides test execution reliability (5 concurrent, 5-min limit, automatic retry). Change-aware selection reduces blast radius.

**Performance Efficiency:** Parallel test execution via T&S (5 concurrent). Change-aware selection runs only affected scenarios. Scenario explosion scales test volume without manual authoring.

**Cost Optimization:** T&S eliminates custom transport/caller engineering. No per-minute telephony costs for MVP. Change-aware selection minimizes test volume per iteration.

**Sustainability:** Targeted execution (change-aware), metadata-before-content approach (Phase 2), right-sized test campaigns.

**Deployment-time:** Secrets management (AWS SDK credentials), cost allocation tags, data retention policies (Phase 2).

---

## 13. Open Questions & Decisions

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

**7. T&S Output Format** (G-21) — ⚠️ **BLOCKS MVP**
- **Question:** Does T&S produce S3 recordings, or only JSON results?
- **Impact:** If no recordings → MVP cannot score voice quality (pivot to T&S-only MVP, defer /run to Phase 2)
- **Spike:** Part of Spike 1 (G-20)

**8. Nova Sonic Audio Quality** (G-22) — ⚠️ **BLOCKS MVP**
- **Question:** Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy with synthetic calibration?
- **Impact:** If inadequate → MVP cannot deliver voice quality value (pivot to T&S-only MVP or use 11 Labs alternative)
- **Spike:** This week or early January (Adrian, 1-2 days) — **MUST complete BEFORE MVP build starts**
- **Test setup:** 10-20 recordings with known defects (pronunciation "3,445", frustrated tone, unnatural pauses)
- **Success criteria:** 80%+ accuracy on pronunciation/tone/cadence detection (Phase 2 target: 90%+ with human calibration)

## 14. Future Extensions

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

## 15. T## 14. T&S Test Case FormatS Test Case Format (MVP)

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
