---
artifact: accelerator-product-canvas
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 2 of 5
status: ready-for-review
updated: 2026-12-11
evidence: { validated: 9, assumed: 5, gaps: 3 }
profile:
  value_play: customer-efficiency
  audiences: [Customer, Slalom]
  partner: none
  platform: AWS (Amazon Connect)
---

# Product Canvas — AI Voice Testing

> **UVP:** One automated framework to generate, execute, and score voice agent tests at scale — so teams catch pronunciation, timing, and conversational defects before customers hear them.

| Block | Status |
|---|---|
| 1 Problem | 🟢 | 2 Segments | 🟢 | 3 UVP | 🟢 | 4 Solution | 🟢 | 5 Competitive | 🟢 | 6 GTM | 🟡 | 7 Effort | 🟢 | 8 Metrics | 🟢 | 9 Differentiation | 🟢 |

## 1 · Problem  🟢 Drafted
1. **Human bottleneck on voice evaluation** — Every voice response must be heard by a person to evaluate pronunciation, timing, cadence, and conversational quality. Julian's team makes up to 100 manual calls per change; simple changes take hours, complex ones take days. (G-03, G-04)
2. **Chat tests miss voice defects** — Text-based alternatives (Connect's chat tester, transcript review) look fine on screen but miss how responses actually sound. "8880" reads correctly but sounds wrong spoken aloud. Julian confirmed: pronunciation (acronyms, numbers like "3,445" vs "3,4,4,5"), empathy tuning, and persona adjustments (accent, tone, speed) are only caught by humans on real calls. (G-14)
3. **Edge and adversarial cases go untested** — Because each test requires a human on a call, teams can't cover the long tail of scenarios — accent variations, interruptions, ambiguous intents, noisy environments — leaving regressions undiscovered until production.

**How it's solved today:** Manual phone calls one at a time (up to 100 per change, all human-placed), Connect's built-in chat test tool (text only), post-hoc transcript and log review in the Connect console, CloudWatch logs pasted into LLMs via Miro for diagnosis, and early adoption of DeepEval (not voice-native). The team uses the ACXD / AI Agents framework (replacing IVR flows). Tools like Kiro speed up the logs/fix cycle but calling is still manual.

## 2 · Customer segments  🟢 Drafted
**Users:** Dev leads and engineers who build voice and chat agents in Amazon Connect — they configure instructions, actions, knowledge bases, guardrails, and handoff rules. (Persona: "Rosa, dev lead")
**Buyers / sponsors:** Engineering managers and contact center leaders at enterprises deploying AI voice agents — they own release quality and velocity.
**Beneficiaries:**
- **Customer** — Enterprise teams who need confidence their voice agents work correctly before going live
- **Slalom** — Delivery teams building Connect solutions; high demand, low capacity in voice AI (Jamie)
- **AWS** — Amazon Connect team and field; Julian's team confirmed the pain is real

**Early adopters:** [TBD — G-10] Candidates: Julian's Connect practice team at Slalom, an active Slalom Connect delivery engagement, or a customer team that just shipped a voice agent and felt the testing pain. Jamie/Jake to identify.

## 3 · Unique value proposition  🟢 Drafted
**One line:** Automated voice agent testing that hears what chat tests can't — catch pronunciation, timing, and conversational defects at 10× the volume before customers do.

**Value by audience:**
- **Customer:** Ship voice agents with confidence. Cover adversarial and edge cases that manual testing misses. Catch regressions before they reach callers.
- **Slalom:** Faster delivery (automated testing shortens the test cycle on Connect engagements, so Slalom can take more projects in a high-demand area) + differentiated offering ("we have automated voice testing, competitors don't" is a win-rate lever for Connect pursuits).
- **AWS:** Strengthens the Connect ecosystem. Addresses a confirmed pain point in the platform's adoption path.

## 4 · Solution  🟢 Drafted — all architecture decisions resolved
Six capabilities backed by a shared core engine. Developers reach the engine through skills in AI-assisted dev tools (Claude Code, Kiro), and optionally through a developer portal UI (§8 of architecture). Tests and rubrics are declared as code in Terraform next to the agent they test.

| Problem | Capability that solves it |
|---|---|
| Every test requires a human on a phone call | **Data collection + Eval runner** (`/build` + `/run`) — Collect production artifacts, build a golden dataset with PII redaction, score via Gemini (audio) + Bedrock (text). Customizable score matrix declared in Terraform. |
| Voice quality can only be judged by listening | **Voice caller + Voice quality scorer** (`/generate` + `/run`) — Place real simulated calls into a test Connect instance with an AI-driven caller, then score recordings via Gemini API for pronunciation, cadence, tone, timing. Tests the *current* agent version, not just old recordings. |
| Results are scattered across logs and transcripts | **Score & report** (`/report`) — Self-contained HTML reports with three views: run summary, run comparison, human vs. automated validation. Timing regressions visible per turn. |
| No baseline for "good enough" | **Human eval baseline** (`/baseline`) — CLI-driven per-turn defect scoring; produces calibration data (few-shot examples for the LLM judge) + comparison baselines. Developer portal option adds synced audio player. |
| Manual test creation is slow and inconsistent | **Test definition as code + Flow sync** (Terraform + `/sync`) — Scenarios, rubrics, and expected outcomes declared in Terraform. Flow sync builds timing profiles so the simulated caller speaks at the right moment. Change-aware test selection runs only affected scenarios. |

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
| Connect Testing & Simulation | AWS built-in (re:Invent 2026) | Covers flow correctness with a synthetic customer (path validation, attribute checks, expected outcomes). Does **not** evaluate voice quality — no pronunciation, timing, cadence, or tone scoring. 5-min/50-turn limit per test. | re:Invent 2026 |

**Positioning:** The framework is an **orchestration layer**, not a competitor to these tools. DeepEval, AgentCore, Connect analytics, and Connect Testing & Simulation are pluggable components it can consume or wrap. Connect's native testing covers flow correctness — the framework scores voice quality on actual audio, which no native tool evaluates. The unique value is end-to-end voice testing — from scenario generation through voice execution to audio quality scoring — which no single tool covers today.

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

## 7 · Level of effort  🟢 Drafted — validation-based estimates, MVP scope decided

With AI coding tools (Claude Code, Kiro), code generation is hours not days. The bottleneck is **validating outputs against real environments**: do collectors return correct data from real S3/CloudWatch, does PII redaction gate properly, do scoring prompts produce consistent results, does the timing profile match reality, does the generated caller behave realistically.

**Pre-build: spikes** (resolve before build starts — not counted in build time):
- Audio evaluation spike: Gemini on 20 recordings with known defects (riskiest assumption)
- Transport spike (G-16): three options — Chime PSTN (if account has access; closed to new customers Oct 2026), WebRTC, Connect Testing & Simulation APIs

**MVP build — full scope (validation-based, targeted at Julian's ACXD flow):**

| Phase | Validation days | Main bottleneck |
|---|---|---|
| Terraform `voice_eval` module | 1 | Low — fast feedback from `terraform plan` |
| `/sync` — flow parser, timing measurement, profile | 3–4 | ACXD CloudWatch log format |
| `/build` — collectors, merge, inventory, snapshot, PII gate | 3–4 | PII redaction gate logic (provider does detection) |
| `/generate` — caller agent, transport, orchestrator | 7–10 | Transport stability (longest phase, flow-agnostic) |
| `/baseline` — CLI reviewer flow, audio playback | 1 | Low — simple UI over existing data |
| `/run` — hybrid model split, rubric-driven scoring | 5–7 | Scoring prompt consistency (prompt iteration) |
| `/report` — HTML reports, three views | 3 | Comparison logic edge cases |
| Integration and testing | 2–3 | End-to-end flow |
| **Total** | **~25–33 days** | |

**MVP / Phase 2 split:**
- **MVP (4 skills: `/build`, `/run`, `/baseline`, `/report`):** ~13–16 validation days → ~2–2.5 months calendar
- **Phase 2 (`/sync`, `/generate`, Terraform module):** ~12–17 validation days → ~2–2.5 months calendar

**Why estimates are tighter:** Julian's ACXD "Any Company Insurance" environment is available (~1 hr setup), synthetic customer data simplifies PII validation, known flow structure eliminates discovery time, and the scoring engine is rubric-driven — domain knowledge lives in spec.json and calibration data, not in framework code. Build general, validate narrow.

**Capacity:** ~5 hrs/week per builder (2 builders = 10 hrs/week). Full scope: ~3.5–4.5 months calendar. MVP: ~2–2.5 months. Full scope now fits within capacity (200–264 hrs vs. 260 hrs available). Solution review week of Dec 7; build starts January.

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

## 9 · Differentiation  🟢 Drafted
**What makes this defensible:**
1. **Voice-native evaluation** — Every alternative evaluates text. This framework evaluates what the caller actually hears: pronunciation, timing, cadence, and conversational quality on real audio.
2. **End-to-end orchestration** — Single framework covers test definition → flow sync → data collection → simulated calls → audio scoring → reporting. No stitching together manual steps or separate tools.
3. **Tests as code** — Scenarios, rubrics, and expected outcomes declared in Terraform next to the agent, versioned in the same PR. Change-aware test selection runs only affected scenarios — a prompt change doesn't re-run the whole suite.
4. **Platform-extensible by design** — Connect is the beachhead, but the architecture separates platform-specific collectors and caller transports from platform-agnostic capabilities (scoring, reporting, timing). Extending to other voice platforms (Genesys, Twilio, etc.) means writing a new collector, not rebuilding the framework.
5. **Human-calibrated scoring** — The CLI-driven baseline flow produces ongoing human baselines, so the framework's automated scores stay validated against real human judgment — not just model self-assessment.
6. **Slalom delivery moat** — Reusable across engagements. Each Connect project that uses the framework sharpens Slalom's expertise with it — better scenario patterns, refined rubrics, lessons on what assertions catch real defects — but customer data is never shared or pooled. Each engagement's data stays with that customer. The advantage accumulates in the framework's design and the team's know-how, not in a central data repository.

## Coherence check
- [x] Features ↔ problems — Each problem in block 1 maps to a specific capability in block 4
- [x] UVP ↔ early adopters — UVP speaks to dev leads building Connect agents; early adopters are exactly that audience
- [x] Effort ↔ capacity — Full scope: ~25–33 validation days at 10 hrs/week = ~3.5–4.5 months — fits within capacity (200–264 hrs vs. 260 hrs). MVP: ~13–16 days (~2–2.5 months). Phase 2 adds `/sync`, `/generate`, Terraform (~12–17 days). Capacity math confirmed in PRD-7 and project plan.
- [x] Metrics ↔ UVP — "10× volume" and "score consistency" directly validate the UVP claims

## Riskiest assumption
⚠️ **Can Gemini reliably evaluate voice quality from audio?** The framework needs native audio evaluation for `voice_quality` assertions — pronunciation, cadence, tone, timing. **Google Gemini** (proven multimodal audio interpretation) is the only viable candidate. Nova Sonic 2.5 (re:Invent 2026) was investigated but is a *conversational* speech-to-speech model for building voice agents, not an audio *evaluation* model — it can't analytically score audio quality. If Gemini doesn't work, the voice-native UVP collapses to text-only, same as every competitor. **Audio evaluation spike in Milestone 0: test Gemini on 20 recordings with known defects.**

*Previous riskiest (resolved):* G-13 / G-15 — whether Bedrock models could handle audio evaluation. Answer: no. Nova Sonic v1 transcribed first; Nova Sonic 2.5 is speech-to-speech but designed to converse, not evaluate (confirmed Dec 2026). Decision: hybrid architecture with Gemini for audio.
