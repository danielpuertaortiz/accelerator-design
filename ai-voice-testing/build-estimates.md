---
artifact: accelerator-build-estimates
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 4 of 5
status: draft
updated: 2026-12-15
depends-on: [03-architecture]
---

# Build Estimates: AI Voice Testing Framework

Effort estimates reframed around validation time (not coding time), assuming AI dev tools and spikes resolved. 2 devs at 5 hrs/week each = 10 hrs/week combined.

## Summary

| Phase | Validation days | Biggest risk |
|---|---|---|
| Terraform module | 1 | spec.json schema changes later |
| `/sync` | 3–4 | CloudWatch log format |
| `/build` | 3–4 | PII redaction gate logic |
| `/generate` | 7–10 | Transport stability, caller realism |
| `/baseline` | 1 | Defect taxonomy fit |
| `/run` | 6–8 | Scoring prompt consistency (Gemini spike required multiple prompt iterations) |
| `/report` | 3 | Rubric drift between runs |
| Integration | 2–3 | Contract mismatches between phases |
| **Total** | **~26–34 days** | |

### Calendar time at 10 hrs/week

- **Full scope:** ~3.5–4.5 months
- **MVP** (`/build`, `/run`, `/baseline`, `/report`): ~2–2.5 months
- **Phase 2** (`/sync`, `/generate`, Terraform): ~2–2.5 months after MVP

### Key assumptions

- Bottleneck is validation against real environments, not writing code
- AI dev tools handle most coding effort
- Transport spike (G-16) is resolved before `/generate` starts
- G-11 (score consistency) and G-19 (timing sample size) are tuning targets during build, not pre-build spikes
- A real Connect test instance with Contact Lens is available for validation
- Julian's ACXD "Any Company Insurance" environment is available (~1 hr setup) — collectors confirmed compatible with ACXD artifacts (G-09)
- MVP validated against Julian's "Any Company Insurance" flow: synthetic customer data (CUST001/CUST002), known S3/CloudWatch paths, known intents (policy lookup, deductible inquiry, customer ID verification). Framework code is general; validation target is specific
- Scoring engine is rubric-driven and calibration-driven — domain knowledge lives in spec.json and human baselines, not in framework code. No framework changes needed for new flows
- PII redaction is provider responsibility (Contact Lens, Comprehend); framework builds the gate logic and provider interface, not the detection

---

## Phase: Terraform Module (`voice_eval`) — 1 validation day

A reusable Terraform module that accepts `target`, `rubric`, and `scenarios` as HCL variables, validates inputs at `terraform plan` time, and outputs `spec.json` — the contract the engine reads. No infrastructure created.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **HCL variables + validation blocks** | ~0.5 day | Variable types for target, rubric, scenarios. Validation blocks enforce thresholds 0.0–1.0, scored_by enum, evidence types. Covers handling for both resource refs and plain string IDs (G-17 fallback) |
| **spec.json output + validation against Julian's ACXD flow** | ~0.5 day | Flatten HCL into the JSON schema the engine expects. Validate against Julian's Any Company Insurance flow IaC. Resource refs resolve, spec.json is well-formed, rubric round-trips correctly |

### Why 1 day

Known flow with known IaC structure. Fast feedback from `terraform plan`. spec.json schema designed against full architecture first, so downstream schema changes are unlikely.

### Key risks

- spec.json schema may change when building `/run` or `/generate` — design against the full architecture first
- Validation blocks can't express cross-field constraints (e.g., "if scored_by=gemini then requires must include recording") — document which validations are plan-time vs. engine-time

### Dependencies

- Blocks everything — every phase reads spec.json
- No spike dependencies

---

## Phase: Flow Sync (`/sync`) — 3–4 validation days

Reads a Connect flow definition, samples real contact timing data, and produces a timing profile — per-turn windows that tell the voice caller when to speak, stay silent, or interrupt.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Flow graph parser** | ~1 day | Point it at Julian's ACXD flow definition. Does it correctly identify all paths, turns, and configured timeouts? |
| **Timing extraction + profile composition** | ~1.5–2 days | Point it at Julian's ACXD instance with Contact Lens + CloudWatch logs. Does the profile produce accurate caller windows? Compare against a manual review of the same recordings. Range depends on how clean the ACXD log data is |
| **Staleness + degraded modes** | ~0.5 day | New flow with no traffic → configured-only profile works (uses static flow settings as conservative windows). Changed flow → staleness warning fires. Sparse path → falls back to configured-only for just that path |

### Why the range is 3–4 days

**3 days** if ACXD CloudWatch logs are clean and timing extraction is straightforward.

**4 days** if ACXD's agentic turns produce non-deterministic latency patterns that require wider windows or additional log parsing logic.

### Key risks

- CloudWatch log format is poorly documented — timing extraction needs empirical validation
- Sample size for stable p95 windows (G-19) is a tuning target during this phase — build the extraction, test at 10/20/30 contacts, see where it stabilizes
- AI agent turns have non-deterministic latency, so windows will be wider there

### Dependencies

- Needs a real Connect environment for validation (biggest dependency)
- Shares the collector contract with `/build` — whoever goes first defines it
- VERIFY step (probe calls) waits for `/generate`

---

## Phase: Data Collection (`/build`) — 3–4 validation days

Collects production conversation artifacts (recordings, transcripts, traces), merges them by conversation ID, lets the dev select and tag cases, then snapshots them into an immutable golden dataset — PII-redacted.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Collectors + merge** | ~1.5 days | Point collectors at Julian's ACXD S3 bucket and CloudWatch log group. Known paths, known contact ID pattern. Do they find recordings, transcripts, and traces? Does merge correctly correlate them into conversations by contact ID? |
| **Interactive inventory + selection** | ~0.5 day | Dev can browse, search, filter, tag, and select conversations. AI-assisted search works. Smaller dataset from one known flow |
| **PII redaction + snapshot** | ~0.5–1 day | Julian's flow uses synthetic customer data (CUST001/CUST002, fictitious policies). PII redaction is provider responsibility (Contact Lens + Comprehend) — framework validates gate logic: provider called correctly, failures excluded with logged reason, placeholder tokens consistent. Synthetic data means minimal real PII to catch |
| **Dataset partitioning + versioning** | ~0.5 day | Calibration vs. eval split works. Random seed is reproducible. Re-running `/build` adds new cases without breaking existing versions |

### Why the range is 3–4 days

**3 days** if synthetic data passes cleanly through the redaction gate and collectors find all evidence types on the first try.

**4 days** if the ACXD flow connects to a shared backend that returns real data in traces, requiring Comprehend entity type tuning.

### Key risks

- PII redaction gate logic must work correctly even with synthetic data — the gate is the safety net for real deployments later
- Conversation ID correlation pattern for ACXD contacts — confirm standard Connect naming conventions apply (research says yes, validate empirically)

### Dependencies

- Needs a real Connect environment with production (or production-like) data — ✅ Julian's ACXD environment available
- Defines the collector contract that `/sync` and `/generate` reuse
- Output feeds into `/baseline` and `/run`

---

## Phase: Voice Caller Service (`/generate`) — 7–10 validation days

An AI-driven simulated caller that places real phone calls into a test Connect instance, playing out scenarios from the Terraform spec. Each call produces a recording, transcript, and trace of the current agent version.

This is the largest and riskiest phase.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Scenario expander** | ~1 day | Give it insurance scenarios (policy lookup, deductible inquiry, customer ID verification) with personas and variations. Does it produce diverse, realistic caller briefs? Deterministic seeds for reproducibility |
| **Caller agent** | ~2–3 days | The LLM that plays the caller in real time. Does it stay on-goal, respond naturally, and end the call correctly? Validate against Julian's known intents. Range depends on prompt engineering iteration |
| **Turn scheduler + timing** | ~1 day | Uses the `/sync` timing profile correctly — speaks inside the window for normal calls, deliberately interrupts or stays silent for timing tests. One timing profile to validate |
| **Telephony transport** | ~2–3 days | Whichever option spike G-16 picks (Chime PSTN, WebRTC, or Connect Testing & Simulation). Connect a call, stream audio both ways, handle turn-taking. Pure integration work — getting audio flowing reliably is fiddly. Flow-agnostic; this block doesn't shrink with a targeted flow |
| **Call orchestrator + safety** | ~1–1.5 days | Campaign execution: concurrency, budget, retries, contact tagging. Allowlist enforcement. Dry-run cost accuracy. Validate with a 20-call campaign against Julian's flow |

### Why the range is 7–10 days

**7 days** if the transport spike goes cleanly and the caller agent behaves well on the insurance intents.

**10 days** if transport has audio quality or barge-in issues, or real-time turn-taking has unexpected edge cases. Transport is the largest block and doesn't benefit from a targeted flow.

### Key risks

- Transport stability — audio streaming failure modes only appear under real conditions
- Caller realism — an LLM caller might be too cooperative, giving false confidence
- Real-time turn-taking — listening, deciding, speaking, and timing within milliseconds
- Cost control — budget enforcement is safety-critical for runaway campaigns

### Dependencies

- **Spike G-16 must be resolved** before this phase starts (transport choice)
- `/sync` timing profile
- `spec.json` for scenarios and personas
- Golden dataset from `/build` for scenario expander mining
- Real Connect test instance with phone number

---

## Phase: Human Eval Baseline (`/baseline`) — 1 validation day

An interface where a human reviewer listens to recordings, reads redacted transcripts, and flags defects per turn. Human scores serve as calibration examples for the LLM judge and ground truth to validate automated results.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Presentation + scoring flow** | ~0.5 day | Show conversation turn by turn, play recording, flag defects from taxonomy. Known defect types for insurance flow (number readback, policy details, customer ID verification). Can a reviewer score a 3-minute conversation in under 10 minutes? |
| **Record + partition awareness** | ~0.5 day | Scores saved as immutable baselines. Calibration vs. eval label visible. Eval runner can find and load calibration scores as few-shot examples |

### Why 1 day

It's a UI over existing data. The golden dataset is already built and PII-redacted by `/build`. No AWS integration, no model calls, no transport. Known defect types from Julian's flow make taxonomy fit straightforward.

### Key risk

Defect taxonomy doesn't match what reviewers actually see — may need to extend categories after the first scoring session.

### Dependencies

- Needs golden dataset from `/build`
- Output feeds into `/run` (calibration) and `/report` (comparison)
- Should be built before `/run`

---

## Phase: Eval Runner (`/run`) — 6–8 validation days

The scoring engine. Takes test cases, loads calibration examples from `/baseline`, and scores each case through the right model — Gemini for audio, Bedrock for text. The engine is rubric-driven and calibration-driven — scoring prompts are composed at runtime from spec.json criteria and human baseline few-shot examples. No framework changes needed for new flows; a new flow means new spec.json + new calibration data.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Scoring prompt composition** | ~2–3 days | Validate the prompt composition logic: rubric criteria injected correctly, calibration few-shot examples anchored properly, scores are consistent. Test against Julian's insurance rubric (policy number readback, deductible accuracy, customer ID verification). The range lives here — Gemini audio consistency is empirical |
| **Hybrid model orchestration** | ~1.5 days | Audio → Gemini, text → Bedrock, results merge per test case. Correct routing by `available_sources[]` and `scored_by`. Missing recordings → voice assertions skip gracefully. Parallel execution within API quotas |
| **Resource handling + cost control** | ~1 day | Transcripts chunked, traces summarized, audio segmented — all within model limits. Token budget enforcement. Known transcript/recording sizes from one flow simplify planning |
| **Run record + reproducibility** | ~0.5 day | Same inputs + same config = same scores (within tolerance). Immutable record captures spec hash, git commit, model IDs, rubric version |

### Why the range is 6–8 days

**6 days** if scoring prompt composition produces consistent scores quickly and Gemini handles insurance recordings well.

**8 days** if Gemini requires multiple prompt iterations to stabilize (as the Dec 2026 spike showed), or calibration examples need refinement to anchor the scorer. Buffer added based on spike experience where tone/pronunciation detection required prompt tuning.

### Key risks

- Score consistency (G-11) — tuning target during this phase, not a pre-build spike. Define minimum bar early (e.g., same verdict on 90%+ of repeated runs), iterate toward it empirically
- Calibration quality — bad few-shot examples produce bad scores
- Gemini audio interpretation — the voice quality differentiator depends on Gemini hearing subtle defects consistently

### Dependencies

- Calibration scores from `/baseline` must exist first
- Golden dataset from `/build` and/or generated cases from `/generate`
- spec.json for rubric
- Gemini and Bedrock API access

---

## Phase: Score & Report (`/report`) — 3 validation days

Reads eval run records and human baselines, computes comparisons, and generates a self-contained HTML report.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Run summary + comparison logic** | ~1 day | Pass rates, failing cases, cost summary. Run comparison: score deltas, flipped verdicts, regressions by category. Does the report correctly surface what improved and regressed after a prompt change? |
| **Human vs. automated agreement** | ~1 day | Agreement rate, false negatives, false positives on overlapping eval cases. Disagreements point to real scorer weaknesses, not reporting bugs |
| **HTML generation + UX** | ~1 day | Sortable tables, color-coded pass/fail, collapsible detail. A dev unfamiliar with the tool can understand what changed in under 2 minutes |

### Why 3 days

Report logic is flow-agnostic — it reads eval run records and computes comparisons regardless of flow. Single targeted flow means fewer comparison edge cases during validation.

### Key risks

- Rubric drift between runs — report must flag when scores aren't directly comparable
- Misleading aggregations — overall 95% pass rate can hide a category at 60%

### Dependencies

- Eval run records from `/run`
- Human baseline records from `/baseline`
- spec.json for rubric version detection

---

## Phase: Integration — 2–3 validation days

Nothing new built. This phase runs the full end-to-end flow on Julian's ACXD agent — all phases connected.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Initial setup flow** | ~1 day | Terraform spec → `/sync` → `/build` → `/baseline` → `/run` → `/report`. Does the entire chain work from zero to a scored report on Julian's insurance flow? Do contracts between phases hold? |
| **Inner loop** | ~1 day | Make a real agent change (e.g., modify how the agent reads policy numbers), apply to test instance → `/sync` → `/generate` → `/run` → `/report` comparison. Does the report show the impact? Is the cycle fast enough? |
| **Edge cases + recovery** | ~0.5–1 day | Failures mid-flow: a call fails, a scorer times out, a recording is missing, a profile is stale. Graceful degradation or confusing breakage? |

### Why the range is 2–3 days

**2 days** if each phase was well-validated individually and contracts hold. Known environment and single flow reduce surprise surface.

**3 days** if integration surfaces contract mismatches — field name differences, format interpretation gaps, calibration format issues.

### Key risk

Contract mismatches between phases — each phase was validated against its own inputs/outputs, but handoff points are where assumptions diverge.

### Dependencies

- Everything must be built first
- Real Connect test instance with deployed agent, phone number, and Contact Lens — ✅ Julian's ACXD environment available
