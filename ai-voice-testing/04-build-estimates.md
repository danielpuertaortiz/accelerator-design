---
artifact: accelerator-build-estimates
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 4 of 5
status: draft
updated: 2026-12-09
depends-on: [03-architecture]
---

# Build Estimates: AI Voice Testing Framework

Effort estimates reframed around validation time (not coding time), assuming AI dev tools and spikes resolved. 2 devs at 5 hrs/week each = 10 hrs/week combined.

## Summary

| Phase | Validation days | Biggest risk |
|---|---|---|
| Terraform module | 1–2 | spec.json schema changes later |
| `/sync` | 4–6 | CloudWatch log format, real environment needed |
| `/build` | 6–8 | PII redaction correctness |
| `/generate` | 10–15 | Transport stability, caller realism |
| `/baseline` | 1–2 | Defect taxonomy fit |
| `/run` | 7–10 | Scoring prompt consistency (G-11 tuning) |
| `/report` | 3–4 | Rubric drift between runs |
| Integration | 3–5 | Contract mismatches between phases |
| **Total** | **~35–52 days** | |

### Calendar time at 10 hrs/week

- **Full scope:** ~5–7 months
- **MVP** (`/build`, `/run`, `/baseline`, `/report`): ~3–4 months
- **Phase 2** (`/sync`, `/generate`, Terraform): ~3–4 months after MVP

### Key assumptions

- Bottleneck is validation against real environments, not writing code
- AI dev tools handle most coding effort
- Transport spike (G-16) is resolved before `/generate` starts
- G-11 (score consistency) and G-19 (timing sample size) are tuning targets during build, not pre-build spikes
- A real Connect test instance with Contact Lens is available for validation

---

## Phase: Terraform Module (`voice_eval`) — 1–2 validation days

A reusable Terraform module that accepts `target`, `rubric`, and `scenarios` as HCL variables, validates inputs at `terraform plan` time, and outputs `spec.json` — the contract the engine reads. No infrastructure created.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **HCL variables + validation blocks** | ~0.5 day | Variable types for target, rubric, scenarios. Validation blocks enforce thresholds 0.0–1.0, scored_by enum, evidence types. Covers handling for both resource refs and plain string IDs (G-17 fallback) |
| **spec.json output + example usage** | ~0.5 day | Flatten HCL into the JSON schema the engine expects. Write a realistic example with 3–4 scenarios. S3 output optional |
| **Validation against a real Connect IaC repo** | ~0.5–1 day | Resource refs resolve, plain string IDs work, spec.json is well-formed, rubric round-trips correctly, change-aware selection via `terraform show -json` identifies changed `covers` resources |

### Why the range is 1–2 days

**1 day** if we validate against an existing Connect IaC repo.

**2 days** if spec.json needs iteration after downstream phases reveal schema gaps.

### Key risks

- spec.json schema may change when building `/run` or `/generate` — design against the full architecture first
- Validation blocks can't express cross-field constraints (e.g., "if scored_by=gemini then requires must include recording") — document which validations are plan-time vs. engine-time

### Dependencies

- Blocks everything — every phase reads spec.json
- No spike dependencies

---

## Phase: Flow Sync (`/sync`) — 4–6 validation days

Reads a Connect flow definition, samples real contact timing data, and produces a timing profile — per-turn windows that tell the voice caller when to speak, stay silent, or interrupt.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Flow graph parser** | ~1.5 days | Point it at 2–3 real exported flow JSONs. Does it correctly identify all paths, turns, and configured timeouts? Do retry loops and error branches get handled? |
| **Timing extraction + profile composition** | ~2–3 days | Point it at a real Connect instance with Contact Lens + CloudWatch logs. Does the profile produce accurate caller windows? Compare against a manual review of the same recordings. This is where the range lives — depends on how clean the log data is |
| **Staleness + degraded modes** | ~0.5 day | New flow with no traffic → configured-only profile works (uses static flow settings as conservative windows). Changed flow → staleness warning fires. Sparse path → falls back to configured-only for just that path |

### Why the range is 4–6 days

**4 days** if Julian's team gives us a Connect instance with recent traffic and Contact Lens enabled.

**6 days** if we need to stand up our own test flow and generate traffic first.

### Key risks

- CloudWatch log format is poorly documented — timing extraction needs empirical validation
- Sample size for stable p95 windows (G-19) is a tuning target during this phase — build the extraction, test at 10/20/30 contacts, see where it stabilizes
- AI agent turns have non-deterministic latency, so windows will be wider there

### Dependencies

- Needs a real Connect environment for validation (biggest dependency)
- Shares the collector contract with `/build` — whoever goes first defines it
- VERIFY step (probe calls) waits for `/generate`

---

## Phase: Data Collection (`/build`) — 6–8 validation days

Collects production conversation artifacts (recordings, transcripts, traces), merges them by conversation ID, lets the dev select and tag cases, then snapshots them into an immutable golden dataset — PII-redacted.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Collectors + merge** | ~2 days | Point collectors at a real Connect S3 bucket and CloudWatch log group. Do they find recordings, transcripts, and traces? Does merge correctly correlate them into conversations by contact ID? Check with 50–100 real contacts |
| **Interactive inventory + selection** | ~1 day | Dev can browse, search, filter, tag, and select conversations. AI-assisted search works. Transcripts are PII-redacted at display time |
| **PII redaction + snapshot** | ~2–3 days | Redaction via Contact Lens pre-redacted artifacts and Comprehend fallback. Every artifact must pass redaction or get excluded. Validate: no PII leaks into the dataset, redaction failures are logged and excluded, placeholder tokens are consistent. The range lives here — depends on how messy real transcript/trace data is |
| **Dataset partitioning + versioning** | ~0.5 day | Calibration vs. eval split works. Random seed is reproducible. Re-running `/build` adds new cases without breaking existing versions |

### Why the range is 6–8 days

**6 days** if Contact Lens pre-redacted artifacts cover most content and Comprehend only handles CloudWatch traces.

**8 days** if real transcripts and traces contain unexpected PII patterns that Comprehend misses — requires tuning entity types and validating iteratively.

### Key risks

- PII redaction correctness is the biggest compliance risk in the entire project — a leak is an incident
- Conversation ID correlation assumes Connect's naming conventions are consistent
- CloudWatch traces often contain inline customer data that Contact Lens doesn't cover

### Dependencies

- Needs a real Connect environment with production (or production-like) data
- Defines the collector contract that `/sync` and `/generate` reuse
- Output feeds into `/baseline` and `/run`

---

## Phase: Voice Caller Service (`/generate`) — 10–15 validation days

An AI-driven simulated caller that places real phone calls into a test Connect instance, playing out scenarios from the Terraform spec. Each call produces a recording, transcript, and trace of the current agent version.

This is the largest and riskiest phase.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Scenario expander** | ~1.5 days | Give it a Terraform scenario with personas and variations. Does it produce diverse, realistic caller briefs? Deterministic seeds for reproducibility. Golden dataset mining proposes new scenarios |
| **Caller agent** | ~3–4 days | The LLM that plays the caller in real time. Does it stay on-goal, respond naturally, and end the call correctly? Validate across happy-path, edge-case, and adversarial scenarios. Range depends on prompt engineering iteration |
| **Turn scheduler + timing** | ~1.5 days | Uses the `/sync` timing profile correctly — speaks inside the window for normal calls, deliberately interrupts or stays silent for timing tests |
| **Telephony transport** | ~2–3 days | Whichever option spike G-16 picks (Chime PSTN or WebRTC). Connect a call, stream audio both ways, handle turn-taking. Pure integration work — getting audio flowing reliably is fiddly |
| **Call orchestrator + safety** | ~1.5–2 days | Campaign execution: concurrency, budget, retries, contact tagging. Allowlist enforcement. Dry-run cost accuracy. Validate with a 20-call campaign |

### Why the range is 10–15 days

**10 days** if the transport spike goes cleanly and the caller agent behaves well on early iterations.

**15 days** if transport has audio quality or barge-in issues, the caller agent goes off-script on adversarial scenarios, or real-time turn-taking has unexpected edge cases.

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

## Phase: Human Eval Baseline (`/baseline`) — 1–2 validation days

An interface where a human reviewer listens to recordings, reads redacted transcripts, and flags defects per turn. Human scores serve as calibration examples for the LLM judge and ground truth to validate automated results.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Presentation + scoring flow** | ~1 day | Show conversation turn by turn, play recording, flag defects from taxonomy. Can a reviewer score a 3-minute conversation in under 10 minutes? |
| **Record + partition awareness** | ~0.5 day | Scores saved as immutable baselines. Calibration vs. eval label visible. Eval runner can find and load calibration scores as few-shot examples |

### Why this phase is small

It's a UI over existing data. The golden dataset is already built and PII-redacted by `/build`. No AWS integration, no model calls, no transport.

### Key risk

Defect taxonomy doesn't match what reviewers actually see — may need to extend categories after the first scoring session.

### Dependencies

- Needs golden dataset from `/build`
- Output feeds into `/run` (calibration) and `/report` (comparison)
- Should be built before `/run`

---

## Phase: Eval Runner (`/run`) — 7–10 validation days

The scoring engine. Takes test cases, loads calibration examples from `/baseline`, and scores each case through the right model — Gemini for audio, Bedrock for text.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Scoring prompt engineering** | ~3–4 days | Build scoring prompts for each assertion type, inject calibration few-shot examples, iterate until scores are consistent and meaningful. This is where the range lives — prompt tuning is empirical |
| **Hybrid model orchestration** | ~2 days | Audio → Gemini, text → Bedrock, results merge per test case. Correct routing by `available_sources[]` and `scored_by`. Missing recordings → voice assertions skip gracefully. Parallel execution within API quotas |
| **Resource handling + cost control** | ~1.5 days | Long transcripts chunked, large traces summarized, audio segmented — all within model limits. Token budget enforcement. A 200-case run stays within 10% of dry-run estimate |
| **Run record + reproducibility** | ~1 day | Same inputs + same config = same scores (within tolerance). Immutable record captures spec hash, git commit, model IDs, rubric version |

### Why the range is 7–10 days

**7 days** if scoring prompts produce consistent scores within 2–3 iterations per assertion type.

**10 days** if Gemini is inconsistent on pronunciation/timing, calibration examples don't anchor well enough, or edge cases in real transcripts confuse the scorer.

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

## Phase: Score & Report (`/report`) — 3–4 validation days

Reads eval run records and human baselines, computes comparisons, and generates a self-contained HTML report.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Run summary + comparison logic** | ~1.5 days | Pass rates, failing cases, cost summary. Run comparison: score deltas, flipped verdicts, regressions by category. Does the report correctly surface what improved and regressed after a prompt change? |
| **Human vs. automated agreement** | ~1 day | Agreement rate, false negatives, false positives on overlapping eval cases. Disagreements point to real scorer weaknesses, not reporting bugs |
| **HTML generation + UX** | ~1 day | Sortable tables, color-coded pass/fail, collapsible detail. A dev unfamiliar with the tool can understand what changed in under 2 minutes |

### Why the range is 3–4 days

**3 days** if comparison logic is straightforward.

**4 days** if rubric changes between runs complicate comparisons, or the HTML needs iteration for usability.

### Key risks

- Rubric drift between runs — report must flag when scores aren't directly comparable
- Misleading aggregations — overall 95% pass rate can hide a category at 60%

### Dependencies

- Eval run records from `/run`
- Human baseline records from `/baseline`
- spec.json for rubric version detection

---

## Phase: Integration — 3–5 validation days

Nothing new built. This phase runs the full end-to-end flow on a real agent — all phases connected.

### Work blocks

| Block | Effort | What we validate |
|---|---|---|
| **Initial setup flow** | ~1.5–2 days | Terraform spec → `/sync` → `/build` → `/baseline` → `/run` → `/report`. Does the entire chain work from zero to a scored report? Do contracts between phases hold? |
| **Inner loop** | ~1–1.5 days | Make a real agent change, apply to test instance → `/sync` → `/generate` → `/run` → `/report` comparison. Does the report show the impact? Is the cycle fast enough? |
| **Edge cases + recovery** | ~1 day | Failures mid-flow: a call fails, a scorer times out, a recording is missing, a profile is stale. Graceful degradation or confusing breakage? |

### Why the range is 3–5 days

**3 days** if each phase was well-validated individually and contracts hold.

**5 days** if integration surfaces mismatches — field name differences, format interpretation gaps, calibration format issues. These are the bugs you only find when everything runs together.

### Key risk

Contract mismatches between phases — each phase was validated against its own inputs/outputs, but handoff points are where assumptions diverge.

### Dependencies

- Everything must be built first
- Real Connect test instance with deployed agent, phone number, and Contact Lens
