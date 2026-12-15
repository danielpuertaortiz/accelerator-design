---
artifact: accelerator-prd
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 4 of 5
status: ready-for-review
readiness: Ready with gaps (2)
updated: 2026-12-15
profile:
  value_play: customer-efficiency
  audiences: [Customer, Slalom]
  partner: none
  platform: AWS (Amazon Connect)
sources: [01-problem-statement.md, 02-product-canvas.md, 03-architecture.md, build-estimates.md]
---

# PRD — AI Voice Testing

## 1 · Problem and context  ✅

**Problem statement:**
> Dev leads building voice agents in Amazon Connect struggle to test and validate agent behavior at scale because every voice response must be heard by a human to evaluate pronunciation, timing, and conversational quality — capping test volume and leaving adversarial and edge cases uncovered. (PS-01)

**Why now:** Enterprises are rapidly shifting from scripted IVR to agentic voice in contact centers. Amazon Connect launched Agentic CX Designer (NLX acquisition). Testing complexity has exploded — agents handle open-ended conversations, not fixed decision trees. Slalom sees high demand and low capacity in voice AI delivery. Julian's team makes up to 100 manual calls per change, taking hours to days. (PS-03, G-03, G-04)

**UVP:** One automated framework to generate, execute, and score voice agent tests at scale — so teams catch pronunciation, timing, and conversational defects before customers hear them. (PC-3)

**Solution summary:** Six capabilities backed by a shared core engine: test definition as code (Terraform), flow sync (`/sync`), data collection (`/build`), voice caller (`/generate`), human eval baseline (`/baseline`), eval runner (`/run`), and score & report (`/report`). Developers reach the engine through skills in AI-assisted dev tools (Claude Code, Kiro), and optionally through a developer portal UI. The eval runner uses a hybrid model split: Gemini for audio quality evaluation, Bedrock for text-based assertions. Tests and rubrics are declared in Terraform next to the agent they test, versioned in the same PR. (PC-4, Architecture)

## 2 · Goals and non-goals  ✅

**Goals**
1. **Increase test volume by an order of magnitude** — from ~100 manual calls per change to 1,000+ automated scenarios, covering adversarial and edge cases that manual testing can't reach. (PS-02, PC-1)
2. **Reduce test cycle time from hours/days to minutes** — a prompt change produces a scored report in minutes, not a day of manual calling and log review. (PS-02, PC-1)
3. **Catch voice-specific defects before customers hear them** — pronunciation, timing, cadence, tone, and persona issues detected automatically on real audio, not just on text. (PS-02, PC-1)
4. **Validate automated scoring against human judgment** — human baselines anchor the LLM judge, and ongoing comparison ensures the framework's scores stay trustworthy. (PC-8, G-11)

**Non-goals**
| Non-goal | Why it's out |
|---|---|
| Replace manual testing entirely | The framework augments human judgment — humans score calibration cases, validate automated results, and handle subjective quality calls. Full replacement is not the goal. |
| Support non-voice channels (chat, email) | Text-based testing is covered by existing tools (DeepEval, AgentCore). This framework's differentiation is voice-native evaluation. Chat tests are out of scope. (PC-5) |
| Build a general-purpose AI evaluation framework | The framework orchestrates voice-specific testing. General evaluation (text accuracy, RAG quality) is handled by pluggable components like DeepEval or AgentCore. (PC-5, G-01) |
| Test non-Connect voice platforms in MVP | Connect is the first target, but the framework is designed so adding another platform (Genesys, Twilio) means writing new collectors and transport, not rebuilding the engine. No AWS-specific dependencies in the core. (PS-05, SME interviews) |
| Build a tool specific to ACXD / AI Agents framework | The framework tests any Connect voice agent regardless of how it was built. Julian's team uses ACXD, and research confirms ACXD artifacts (recordings, transcripts, logs) use standard Connect structure — no ACXD-specific collectors needed. The testing surface is the Connect flow and its artifacts, not the authoring tool. (SME interviews, Dec 2026 research) |
| Replace Connect's native Testing & Simulation | Connect (re:Invent 2026) now has built-in flow correctness testing with a synthetic customer. That covers path validation — we score voice quality on the actual audio, which Connect's native testing doesn't evaluate. The framework may wrap the native APIs (G-16 spike decides) but doesn't rebuild what they already do. |
| Automate the full CI/CD pipeline | MVP is developer-driven — the dev runs skills manually during the inner loop. CI/CD integration (run on Terraform PRs, attach reports) is a future extension. |
| Production monitoring or alerting | The framework is a testing tool for the dev cycle, not a production observability layer. It surfaces errors from its own runs (failed collectors, redaction failures, call outcomes, scoring issues) in the same immutable records and reports — but it doesn't watch a live production agent or send alerts. Post-deployment monitoring stays with Connect's native tools. |
| Pooling or sharing customer data across engagements | Each engagement's data stays with that customer. The reusability moat is in the framework design and team know-how, not a central data repository. (PC-9) |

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

| ID | Requirement | Priority | Traces to | How we'll verify |
|---|---|---|---|---|
| FR-1 | Collect production recordings, transcripts, and execution traces from Connect S3 and CloudWatch into a structured inventory, correlated by conversation ID | Must | PC-4, UC-3 | Point collectors at a real Connect environment with 50+ contacts; verify all three evidence types are found and correctly merged |
| FR-2 | PII-redact all content before it enters the dataset — redaction is a gate, not best-effort; artifacts that fail redaction are excluded | Must | PS-05, Architecture | Review redacted output against originals for a sample of 20 conversations; confirm no PII leaks; confirm failed artifacts are excluded with logged reason |
| FR-3 | Partition the golden dataset into calibration (few-shot examples) and eval (scored by the runner) sets with a reproducible random seed | Must | Architecture §3, UC-4 | Build a dataset, verify partition labels, re-run with same seed and confirm identical split |
| FR-4 | Present conversations to a human reviewer for per-turn defect scoring, with audio playback and redacted transcript | Must | PC-4, UC-4 | A reviewer scores 10 conversations in under 100 minutes; scores are saved as immutable baselines |
| FR-5 | Score test cases via Gemini (audio — voice quality) and Bedrock (text — response accuracy, guardrails, flow correctness) using calibration examples as few-shot context | Must | PC-4, G-15, UC-1 | Run scorer on 50 test cases with calibration examples loaded; verify correct model routing by evidence type and scored_by; verify scores are structured per the assertion schema |
| FR-6 | Produce immutable eval run records with spec hash, git commit, model IDs, and per-test-case assertion results | Must | Architecture §5, UC-5 | Run the scorer twice with identical inputs and config; verify records are complete and scores are within the consistency tolerance (G-11) |
| FR-7 | Generate self-contained HTML reports with three views: run summary, run-to-run comparison, and human vs. automated agreement | Must | PC-4, UC-5 | Generate reports for each view; verify a dev unfamiliar with the tool can understand what changed in under 2 minutes |
| FR-8 | Declare test scenarios, scoring rubrics (criteria, weights, thresholds), and expected outcomes in a Terraform module; validate at `plan` time; output `spec.json` | Must | PC-4, UC-2 | Run `terraform plan` with invalid inputs (bad threshold, missing field); verify plan-time errors. Run with valid inputs; verify spec.json matches expected schema |
| FR-9 | Build a timing profile for a Connect flow by parsing the flow graph and sampling real contact timing data (p50/p95 per turn per path) | Must | Architecture §2, UC-6 | Point at a real flow with 20+ contacts; verify profile windows match a manual review of the same recordings |
| FR-10 | Place real simulated calls into a test Connect instance with an AI-driven caller that follows scenario briefs, respects timing profiles, and tags contacts for collection | Must | PC-4, UC-6 | Run a 20-call campaign; verify every contact is tagged, caller stays on-goal, calls end correctly, recordings and transcripts are produced |
| FR-11 | Expand Terraform scenarios into concrete caller briefs (persona × variation) with deterministic seeds for reproducibility | Must | Architecture §4, UC-6 | Expand a scenario with 3 personas and 20 variations; verify 60 unique briefs; re-run with same seed and confirm identical output |
| FR-12 | Enforce safety controls: allowlist-only dialing, per-campaign budget and minute limits, dry-run cost estimation | Must | Architecture §4, PS-05 | Attempt to dial a number not in spec.json — verify refusal. Set a 5-call budget — verify enforcement. Compare dry-run estimate to actual cost |
| FR-13 | Support change-aware test selection: match Terraform plan changes against scenario `covers` lists to run only affected scenarios | Nice | Architecture §1 | Change a Lambda in Terraform; verify only scenarios with that Lambda in `covers` are selected |
| FR-14 | Mine golden dataset transcripts to propose new test scenarios for the dev to accept or reject | Nice | Architecture §4 | Feed 50 production transcripts; verify proposed scenarios are relevant and diverse; verify dev can accept/reject |
| FR-15 | Developer portal (local): web UI where each skill is a page module, with audio player synced to transcript for the baseline module | Nice | Architecture §8, G-18 | [TBD — pending G-18 decision] |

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

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Test scenarios generated per agent | Adoption | ~100 manual calls/change (G-03, Julian 2026-11-25) | 1,000+ automated scenarios per change | End of MVP | Count automated scenarios vs. manual per agent change |
| Time to test a voice agent change | Efficiency | Hours (simple) to days (complex) (G-04, Julian 2026-11-25) | Minutes per change (80%+ reduction) | End of MVP | Wall-clock time: manual test cycle vs. framework inner loop (`/generate` → `/run` → `/report`) |
| Score consistency (run-to-run) | Reliability | Determined empirically during `/run` build (G-11) | ≥0.90 verdict agreement across repeated runs | During build | Pass same recordings to same scorer N times with identical config; measure verdict variance. Tuning target — may differ per assertion type |
| Edge case / adversarial coverage | Quality | Near zero (manual testing can't cover the long tail) | 50+ adversarial/edge scenarios per agent | End of MVP | Count adversarial and edge-case scenarios in the Terraform spec executed per run |
| Human eval throughput | Baseline tool | N/A | 50 recordings scored/hr via `/baseline` | During build | Measure time per conversation in reviewer sessions |
| **Guardrail:** Agent quality — false negatives | Quality | Qualitative — Julian confirmed voice issues regularly escape manual testing (G-14) | ≤5% false negative rate | Post-MVP | Framework scores a run → human reviews a sample → (framework-pass ∩ human-fail) / total human-fail |
| Conversation defect rate | Quality | TBD — human eval UI during build | Trend downward across agent iterations | Ongoing post-MVP | Flagged defect turns / total turns, tracked per agent version |

**Primary metric for solution review:** Time to test a voice agent change — the most tangible improvement for the target audience and the clearest proof the framework works.

**Guardrail:** False negative rate — the framework must not give false confidence by passing conversations a human would fail.

## 6 · Risks and dependencies  ✅

**Dependencies**

| Dependency | Owner | Status | Impact if late |
|---|---|---|---|
| Real Connect test instance with Contact Lens enabled, deployed agent, phone number, and recent traffic | Julian / Pod | ✅ Available — Julian's ACXD "Any Company Insurance" environment (~1 hr setup). Collectors confirmed compatible with ACXD artifacts (G-09) | Low risk — environment available. Verify Contact Lens is enabled during setup |
| Gemini API access for audio evaluation (G-13) | Pod | ✅ Capability validated — spike completed Dec 2026. API access to be secured before build | Gemini successfully evaluated tone, pronunciation, and language from audio (spike: identified "frustrated" tone with elevated pitch, English/Spanish code-switching, scored across dimensions). The cross-cloud dependency is narrow (one assertion type). API access is straightforward |
| Bedrock API access with pinned model IDs | Pod | Available via Slalom AWS account | Low risk — standard access |
| Transport spike (G-16) completed before `/generate` build | Adrian | Open | Blocks the largest build phase (10–15 days). Must resolve before January |
| Early adopter identified (G-10) | Jamie / Jake | Open | Affects who we validate with. MVP can proceed without it but validation feedback loop is weaker |
| Developer portal decision (G-18) | Pod + Jamie/Jake | Open — before solution review | Affects MVP scope: skills-only vs. skills + local portal |

**Risks**

| Risk | Likelihood | Impact | Mitigation | Gap |
|---|---|---|---|---|
| ✅ Gemini can't reliably evaluate voice quality from audio — scores are inconsistent or miss subtle pronunciation/timing defects | ~~Medium~~ **Low** | ~~High~~ **Low** — **Spike validated (Dec 2026):** Gemini successfully identified tone, pronunciation, language (code-switching), and scored across dimensions | Spike completed: Gemini identified "frustrated" tone with elevated pitch and sharp articulation, English/Spanish code-switching, pronunciation issues, and scored (pronunciation: 5, tone: 4, pace: 4, clarity: 5). Adrian's prior work confirmed language accuracy. **Risk de-risked.** | ~~Riskiest assumption~~ **Validated** (G-13) |
| PII leaks into the dataset despite redaction gate | Low | High — compliance incident | Layered redaction (Contact Lens + Comprehend fallback), gate policy (failed redaction = excluded artifact), manual audit of redacted output during `/build` validation | NFR-1 |
| Transport spike reveals no option works well for simulated calls | Low | High — `/generate` architecture needs rethinking | Three options post re:Invent: Chime PSTN (if account has access — closed to new customers Oct 2026), WebRTC, or Connect Testing & Simulation APIs. Text API fast lane as fallback; defer full voice calls to Phase 2 if needed | G-16 |
| Score consistency (G-11) floor is too low for trust | Medium | Medium — framework produces results but teams don't trust them | Tuning target during build; multiple levers (temperature, prompt structure, few-shot selection). If floor is unacceptable for one assertion type, that type falls back to human-only scoring | G-11 |
| Connect test environment not available in time for January build start | Low | High — blocks all validation work | ✅ Julian's ACXD environment available (~1 hr setup). Hotel workshop CloudFormation as additional backup | — |
| Part-time capacity (10 hrs/week) stretches the timeline beyond stakeholder patience | Medium | Medium — scope must be aggressive on cuts | MVP/Phase 2 split already designed; cut to 4 skills if needed | — |

## 7 · MVP scope and open questions  ✅

**Capacity:** 2 builders × 5 hrs/wk × 26 wks (Jan–June) = **260 hrs**

**Must-have estimate (from build estimates, targeted at Julian's ACXD flow):**
- Full scope: ~26–34 validation days × 8 hrs = ~208–272 hrs — fits capacity  
- MVP (4 skills): ~14–17 validation days × 8 hrs = ~112–136 hrs (~43–52% of capacity)
- Full scope now fits within capacity. Significant buffer for unexpected issues.

**In MVP** (4 skills — score existing recordings, validated against Julian's "Any Company Insurance" ACXD flow):
| ID | What | Validation days |
|---|---|---|
| FR-1, FR-2, FR-3 | `/build` — collectors, merge, PII redaction gate, snapshot, partitioning | 3–4 |
| FR-4 | `/baseline` — human reviewer scoring flow | 1 |
| FR-5, FR-6, NFR-3 | `/run` — hybrid scoring, calibration, consistency tuning (spike required prompt iteration) | 6–8 |
| FR-7 | `/report` — HTML reports, three views | 3 |
| | Integration | 1 |
| | **MVP total** | **~14–17 days → ~112–136 hrs** |

**Later (Phase 2)** — generate and score new calls:
| What | Validation days | Why later |
|---|---|---|
| FR-8 (Terraform module) | 1 | Useful but not required — MVP can read a hand-written spec.json |
| FR-9 (`/sync` — timing profiles) | 3–4 | Only needed for `/generate` |
| FR-10, FR-11, FR-12 (`/generate` — voice caller) | 7–10 | Largest phase; needs transport spike (G-16) resolved; MVP proves scoring works first |
| FR-13 (change-aware test selection) | — | Nice-to-have, depends on Terraform module |
| FR-14 (scenario mining from golden dataset) | — | Nice-to-have |
| FR-15 (developer portal) | — | Deferred — skills only for MVP (G-18, Julian validated Dec 2026) |
| | **Phase 2 total: ~12–17 days** | |

**Out:**
- Non-Connect platforms (Genesys, Twilio) — future extension
- CI/CD integration — future extension
- Hosted portal deployment — future extension
- Production monitoring / alerting — not in scope

**MVP demo / definition of done:**
Run `/build` on a real Connect environment → human scores calibration cases via `/baseline` → `/run` scores the eval set using Gemini (audio) + Bedrock (text) with calibration few-shot examples → `/report` shows pass rates, failing assertions with explanations, and human vs. automated agreement. The demo shows: "here's a conversation where the agent mispronounced an account number — the human caught it, and so did the framework."

**Open questions**
- [ ] Who are the early adopters? — Owner: Jamie (G-10)
- [ ] Transport: Chime PSTN (if account has access), WebRTC, or Connect Testing & Simulation APIs? — Owner: Adrian (G-16)
- [x] ~~Can Nova Sonic 2.5 evaluate voice quality from audio, eliminating Gemini dependency?~~ No — it's a conversational model, not an evaluation model. Gemini confirmed as audio scorer (G-13, Dec 2026)
- [x] ~~Developer portal in MVP (local only) or skills only?~~ Skills only for MVP. Julian validated: "terminal is fine, it will be useful." Portal deferred to Phase 2. (G-18, Dec 2026)

## Solution review readiness

- [x] Problem, why now and UVP are consistent across Steps 1, 2 and 4
- [x] Goals, metrics and dependencies fit the accelerator profile (customer-efficiency, no partner content)
- [x] Non-goals are written down, not implied
- [x] Must-haves are split from nice-to-haves
- [x] Every requirement traces to the problem or a canvas block and has a verification
- [x] Success metrics have baseline/target/date or a dated measurement plan
- [x] MVP fits capacity (math shown) and ends in a demo
- [x] Open questions have an owner; ⚠️ riskiest assumption has a de-risk plan
- [x] Requirements are consistent with the Step 3 architecture
- [x] Gaps log: G-18 closed (skills-only for MVP, Julian validated Dec 2026). G-10 still open — need Jamie/Jake follow-up for external early adopter

**Readiness: Ready with gap (1)**

Top 3 to close before the solution review:
1. ~~**G-18 (developer portal)**~~ ✅ Closed — skills-only for MVP (Julian validated Dec 2026).
2. **G-10 (early adopters)** — identify who validates the MVP. Julian's ACXD lab projects available as internal target; Jamie/Jake to confirm external early adopter.
3. **Riskiest assumption** — Gemini audio evaluation spike: test on 20 recordings with known defects. Must complete before build starts in January. Julian's ACXD environment provides real recordings for the spike. Nova Sonic 2.5 ruled out (conversational model, not evaluative).
