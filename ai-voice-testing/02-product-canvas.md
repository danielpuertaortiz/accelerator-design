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

**MVP (generation-first):**
| Problem | Capability that solves it |
|---|---|
| Manual test creation is slow and limited | **Test definition as code** (Terraform) — Scenarios, personas, and rubrics declared in Terraform. One scenario expands into many calls across variations. |
| Every test requires a human on a phone call | **Voice caller + AI caller agent** (`/generate`) — AI-driven simulated caller places real calls into test ACXD instance via Testing & Simulation (native ACXD capability). Tests the *current* agent version automatically. |
| Flow timing must be known for realistic calls | **Flow sync** (`/sync`) — Parses ACXD agent definition and samples real contact timing to build per-turn windows for the caller. |
| Voice quality can only be judged by listening | **Eval runner** (`/run`) — Scores test results via AWS-native models: Nova Sonic (audio evaluation after transcription) + Bedrock (text assertions). Customizable score matrix from Terraform. |
| Results are scattered across logs | **Score & report** (`/report`) — Self-contained HTML reports: pass rates, failing scenarios, score deltas after agent changes. |

**Phase 2 (validation and baselines):**
| Problem | Capability that solves it |
|---|---|
| Need production baseline for comparison | **Data collection** (`/build`) — Collect production ACXD recordings, transcripts, traces; PII redaction; structured inventory. |
| Automated scores need human calibration | **Human eval baseline** (`/baseline`) — CLI-driven per-turn defect scoring; produces calibration examples (few-shot for LLM judge) + comparison baselines. |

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

## 7 · Level of effort  🟢 Drafted — validation-based estimates, **generation-first MVP** (Dec 21)

With AI coding tools (Claude Code, Kiro), code generation is hours not days. The bottleneck is **validating outputs against real environments**: does Testing & Simulation integration work, do timing profiles match reality, does the AI caller behave realistically, do scoring prompts produce consistent results with Nova Sonic.

**Pre-build: spikes** (resolve before build starts):
- ~~Audio evaluation spike: Gemini~~ — **Reversed**: AWS constraint prohibits Gemini. Use Nova Sonic (transcribes first, known limitations on deep audio quality).
- ~~Transport spike (G-16)~~ — **Resolved**: Use Testing & Simulation (native ACXD capability). Eliminates transport engineering risk.
- **New spike needed:** Does Testing & Simulation produce S3 recordings for audio scoring, or only transcripts/results?

**MVP build — generation-first (validation-based, targeted at Julian's ACXD flow):**

| Phase | Validation days | Main bottleneck |
|---|---|---|
| Terraform `voice_eval` module | 1 | Low — fast feedback from `terraform plan` |
| `/sync` — ACXD agent parser, timing measurement, profile | 3–4 | ACXD timing extraction (AI agent turns have non-deterministic latency) |
| `/generate` — caller agent, Testing & Simulation integration, orchestrator | 6–8 | Testing & Simulation API integration, caller realism (reduced from 7–10 because transport is provided) |
| `/run` — AWS-native scoring (Nova Sonic + Bedrock), rubric-driven | 6–8 | Nova Sonic scoring consistency, prompt engineering for transcription-based audio eval |
| `/report` — HTML reports, run summary and comparison | 3 | Report logic is flow-agnostic |
| Integration and testing | 2–3 | End-to-end flow with Testing & Simulation |
| **Total** | **~21–27 days** | |

**Phase 2 (validation and baselines):**
- `/build` — collectors, merge, inventory, snapshot, PII gate: 3–4 days
- `/baseline` — CLI reviewer flow, audio playback: 1 day
- Advanced reporting (human vs. automated comparison): 1 day
- **Phase 2 total:** ~5–6 days

**Why estimates changed:** Testing & Simulation eliminates transport engineering (biggest risk), reducing `/generate` from 7–10 to 6–8 days. Julian's ACXD "Any Company Insurance" environment is available (~1 hr setup), synthetic customer data simplifies PII validation, known flow structure eliminates discovery time, and the scoring engine is rubric-driven — domain knowledge lives in spec.json, not in framework code. Build general, validate narrow.

**Capacity:** ~5 hrs/week per builder (2 builders = 10 hrs/week). Generation-first MVP: ~21–27 validation days = ~168–216 hrs = **~3–3.5 months calendar**. Full scope (MVP + Phase 2): ~26–33 days = ~208–264 hrs = **~3.5–4.5 months**. Fits capacity (260 hrs available through June). Solution review week of Dec 21; build starts January.

**Run-cost drivers:**
- Gemini Flash API calls for audio evaluation (~$3 per 100 test cases)
- Bedrock text assertions — called directly with pinned model ID for reproducibility (low single-digit dollars per 100 cases)
- Voice caller calls (`/generate`) — telephony or WebRTC minutes, Polly characters, caller-agent LLM tokens (largest variable cost; dry run shows estimate first)
- PII redaction — Contact Lens: $0 incremental. Comprehend fallback: ~$0.50–2 per build
- S3/CloudWatch API calls for data collection (pennies per build)

**Support owner:** Pod (Daniel + Adrian) through MVP. Handoff plan TBD for Slalom-wide adoption.

## 8 · Key metrics  🟢 Drafted — baselines confirmed (G-03, G-04, G-14); G-11 tuning target during `/run` build

**Baseline collection plan:**
- **✅ Confirmed (2026-11-25):** Julian interview → G-03 (up to 100 manual calls/change) and G-04 (hours to days per cycle). These anchor the two primary metrics.
- **✅ Confirmed (2026-11-25):** Julian interview → G-14 (voice issues regularly escape to real calls — pronunciation, persona, empathy). Qualitative baseline established; formal false-negative rate deferred to post-MVP.
- **During build phase:** Tuning target during `/run` development → G-11 (score consistency). Define a minimum acceptable bar early (e.g., same verdict on 90%+ of repeated runs), then iterate empirically through prompt tuning, temperature settings, and few-shot example selection.

| Metric | Category | Baseline | Target | By when | How measured |
|---|---|---|---|---|---|
| Test scenarios generated per agent | Adoption | ~100 manual calls/change (G-03, Julian 2026-11-25) | 10× manual volume (1,000+ automated scenarios) | End of MVP | Count automated scenarios vs. manual per agent change |
| Time to test a voice agent change | Efficiency | Hours (simple) to days (complex) (G-04, Julian 2026-11-25) | Minutes per change (80%+ reduction) | End of MVP | Wall-clock time: manual test cycle vs. framework run |
| Edge case / adversarial coverage | Quality | Near zero (manual) | 50+ scenarios per agent | End of MVP | Count of adversarial/edge scenarios executed per run |
| Score consistency (run-to-run) | Reliability | Determined empirically during `/run` build (G-11) | ≥0.90 agreement across repeated runs | During build | Pass the same recording to the same scoring agent N times with identical prompt/model/config; measure score and verdict variance across runs |
| Agent quality — false negatives | Guardrail | Qualitative — Julian confirmed voice issues regularly escape manual testing: pronunciation (acronyms, number formatting), persona tuning (accent, tone, speed, empathy). Formal false-negative rate deferred to post-MVP. (G-14, Julian 2026-11-25) | ≤5% false negative rate | Post-MVP | **Sampling loop:** Framework scores a test run → human evaluators review a random sample of the same recordings via the eval UI → any recording the framework passed but the human failed is a false negative. Rate = (framework-pass ∩ human-fail) / total human-fail. Related to G-11 (G-11 measures run-to-run reproducibility; this measures whether the scorer catches real defects). |
| Conversation defect rate | Quality | TBD — human eval UI during build | Trend downward across agent iterations | Ongoing post-MVP | Human reviewers flag defects per turn. Defect rate = flagged turns / total turns. Tracked per agent version to show whether changes improve or regress quality. |
| Human eval throughput | Baseline tool | N/A | 50 recordings scored/hr | During build | Eval UI usage metrics |

## 9 · Differentiation  🟢 Drafted — updated Dec 21
**What makes this defensible:**
1. **AI-driven test generation at scale** — One Terraform scenario expands into 1,000+ calls across personas, accents, tactics, and adversarial variations. Competitors require manual test creation. 10× volume increase vs. manual testing (100 manual calls → 1,000+ automated).
2. **ACXD-native integration** — Built specifically for Amazon Connect CX Designer using Testing & Simulation (re:Invent 2026). Leverages AWS's newest agentic voice platform, not generic Connect flows. Showcases AWS capabilities.
3. **End-to-end orchestration** — Single framework covers test definition → timing profiles → AI-driven calls → quality scoring → reporting. No stitching together manual steps or separate tools. Testing & Simulation handles transport; we provide scenario intelligence and scoring.
4. **Tests as code** — Scenarios, personas, and rubrics declared in Terraform next to the agent, versioned in the same PR. Change-aware test selection runs only affected scenarios — a prompt change doesn't re-run the whole suite.
5. **AWS-native scoring** — Uses Bedrock (Nova Sonic + Claude) for evaluation, not external dependencies. Aligns with AWS partner requirements. Scoring prompts are rubric-driven — domain knowledge lives in spec.json, not framework code.
6. **Slalom delivery moat** — Reusable across ACXD engagements. Each project sharpens Slalom's expertise — better scenario patterns, refined rubrics, lessons on what assertions catch real defects. Customer data never pooled. Advantage accumulates in framework design and team know-how, not data.

## Coherence check
- [x] Features ↔ problems — Each problem in block 1 maps to a specific capability in block 4
- [x] UVP ↔ early adopters — UVP speaks to dev leads building Connect agents; early adopters are exactly that audience
- [x] Effort ↔ capacity — Full scope: ~25–33 validation days at 10 hrs/week = ~3.5–4.5 months — fits within capacity (200–264 hrs vs. 260 hrs). MVP: ~13–16 days (~2–2.5 months). Phase 2 adds `/sync`, `/generate`, Terraform (~12–17 days). Capacity math confirmed in PRD-7 and project plan.
- [x] Metrics ↔ UVP — "10× volume" and "score consistency" directly validate the UVP claims

## Riskiest assumption
⚠️ **Testing & Simulation produces usable artifacts for quality scoring — TBD.** The MVP depends on Testing & Simulation to orchestrate calls. **Open question:** Does T&S write call recordings to S3 (enabling Nova Sonic audio evaluation), or only produce internal transcripts/results (limiting scoring to text assertions only)?

**De-risk plan:** Verify T&S output artifacts before January build start:
1. Run a T&S test against Julian's ACXD "Any Company Insurance" agent
2. Check S3 for recordings and CloudWatch for detailed logs
3. If recordings exist → MVP proceeds as designed (audio + text scoring)
4. If only transcripts → MVP is text-only scoring; defer audio evaluation to Phase 2 when native AWS audio capabilities improve

**AWS model constraint accepted:** Gemini spike (Dec 2026) proved native audio evaluation works, but AWS will reject non-AWS models. Nova Sonic transcribes first (can't natively detect pronunciation/tone/cadence) — this is a known limitation. MVP uses Nova Sonic for basic audio evaluation; deep audio quality deferred to Phase 2 pending AWS-native capabilities.
