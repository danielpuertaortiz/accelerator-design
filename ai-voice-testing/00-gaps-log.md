---
artifact: accelerator-gaps-log
accelerator: AI Voice Testing
updated: 2026-11-18
---

# Knowledge Gaps Log: AI Voice Testing

**Open:** 2 (⚠️ 0 before solution review) · **In research:** 0 · **Answered:** 11 · **Parked:** 2

## Open & in research
| ID | Gap (question or assumption) | Type | Priority | Raised in | Who can answer | How we'll find out | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| G-01 | ~~Competitive positioning vs. existing tools~~ Answered — see below | Unknown | Before solution review | PS-01, PS-06 | AWS AI/ML SA, AgentCore team, market research | Desk research + SME interview | Daniel | Answered |
| G-02 | ~~Is there AWS co-sell, funding or program alignment?~~ Answered — see below | Unknown | Before solution review | PS-03 | Jamie, Jake, AWS partner team | SME interview | Jamie | Answered |
| G-03 | ~~What does manual voice agent testing volume look like today?~~ Answered — see below | Unknown | Before solution review | PS-04 | Julian Garrido Rodriguez, Connect delivery teams | SME interview | Julian | Answered |
| G-04 | ~~How long does it take to manually test a voice agent change end-to-end?~~ Answered — see below | Unknown | Before solution review | PS-04 | Julian Garrido Rodriguez | SME interview | Julian | Answered |
| G-07 | ~~What does the eval runner look like — agent-to-agent voice conversations?~~ **Answered — see below.** | Decision | Before build | PS-06 | Pod | Pod decision | Adrian | Answered |
| G-08 | ~~How do we evaluate voice-specific quality (pronunciation, timing, cadence, tone) beyond text correctness?~~ **Answered — see below.** | Unknown | Before build | PS-06 | Pod | Resolved by G-13/G-15 | Adrian | Answered |
| G-10 | Who are the early adopters — Julian's team, a specific Slalom engagement, or a customer team? Who feels the pain badly enough to try something new? | Unknown | Before build | PS-01 | Jamie, Jake, Julian | SME interview | Jamie | Open |
| G-11 | What level of evaluator reproducibility is acceptable? Score consistency here means: pass the same conversation to the same scoring agent with the same prompt, model, and config → the output should be nearly identical each run. Wording may differ, but the scores, verdicts, and intent of the evaluation should be stable. What's the tolerance for run-to-run variance? | Decision | Before build | PS-04 | Pod + Julian | Technical spike (run same recording N times, measure score variance) | Julian | Open |
| G-12 | ~~Is Bedrock's human workforce service the right tool for gathering manual baselines?~~ Answered — see below | Unknown | Before build | PS-04 | AWS SA, pod | Desk research | Daniel | Answered |
| G-13 | ~~Are current Bedrock models good enough at processing and evaluating audio?~~ **Answered — see below.** | Assumption | Before solution review | PS-06 | Pod | Technical spike + pod decision | Adrian | Answered |
| G-15 | ~~Should the framework integrate Google Gemini for direct audio evaluation?~~ **Answered — see below.** | Decision | Before solution review | G-13 | Pod | Pod decision | Daniel | Answered |
| G-14 | ~~What is the current rate of production escapes — voice agent defects that slip through manual testing?~~ Answered — see below | Unknown | Deferred to build | Canvas-08 | Julian Garrido Rodriguez | SME interview (qualitative) → post-MVP sampling loop via eval UI | Julian | Answered |

## Answered
| ID | Answer | Evidence / source | Date | Updated in |
|---|---|---|---|---|
| G-06 | The framework will use complete call recordings from S3, not individual audio chunks. This simplifies SDK integration — Connect already stores full recordings per contact ID. | Pod decision | 2026-11-18 | PS-05 |
| G-02 | No AWS co-sell or funding alignment assumed for MVP. If a partner play emerges later it can be added, but the accelerator is scoped as customer efficiency for now. | Pod decision | 2026-11-18 | PS-03 |
| G-01 | The framework is an **orchestration layer**, not a competitor to tools like DeepEval, AgentCore evals, or Connect native analytics. Those are pluggable components the framework can consume. The unique value is extensibility: it's platform-agnostic by design (Connect first, other voice platforms later), while existing tools are tightly coupled to AWS. The framework decides *what* to test and *how* to score; the tools provide capabilities it calls. | Pod decision | 2026-11-18 | PS-01, PS-06 |
| G-12 | No off-the-shelf AWS service fits. Ground Truth and A2I are closed to new customers; Bedrock Human Eval is text-only; MTurk shut down Sept 2026. **Decision: CLI-driven baseline flow (`/baseline` skill)** in the same dev environment (Claude Code, Kiro). Displays transcripts turn by turn, plays audio via system media player, collects human scores per turn using a standard defect taxonomy. No web UI infrastructure needed — local JSON storage. This also serves as the ongoing validation tool for score consistency (G-11). *(Updated 2026-11-30: changed from web UI to CLI-driven per architecture consolidation.)* | Desk research (AWS docs, Nov 2026) + Architecture decision (Nov 2026) | 2026-11-30 | PS-04, Architecture |
| G-13 | Amazon Nova Sonic 2.5 does **not** interpret audio directly — it transcribes first, then processes text. Voice-specific qualities (pronunciation, tone, cadence, timing, style) are lost before evaluation begins. Bedrock alone cannot support the voice-native UVP. **Resolved by G-15:** hybrid architecture uses Gemini for audio, Bedrock for text. | Technical research (Nov 2026) | 2026-11-23 | Canvas-04, Canvas riskiest assumption |
| G-15 | **Hybrid architecture: Gemini for audio evaluation, Bedrock for text-based assertions.** Voice quality scorer calls Google Gemini API directly, passing audio for direct interpretation of pronunciation, cadence, tone, and timing. All other assertion types (path match, intent persistence, data correctness, guardrail compliance, timing) stay on Bedrock via transcripts and execution traces. The cross-cloud dependency is acceptable — it's a narrow integration point (one assertion type), and it preserves the voice-native UVP that is the entire differentiation. | Pod decision | 2026-11-23 | Canvas-04, Canvas-09, Architecture |
| G-07 | **Direct API calls, same hybrid split.** No telephony, no Polly, no agent-to-agent voice. The eval runner calls Gemini API for audio (voice quality assertions on existing recordings) and Bedrock API for everything else (text-based assertions via transcripts and execution traces). For generated scenarios without recordings, execution goes through Connect/Lex/Bedrock APIs directly to produce transcripts and traces — no audio generated, so no `voice_quality` assertions on those cases. | Pod decision | 2026-11-23 | Canvas-04, Architecture |
| G-08 | **Resolved by G-13/G-15.** Voice-specific quality (pronunciation, timing, cadence, tone) is evaluated by passing audio directly to Google Gemini API, which interprets audio natively. Text-based quality (intent, data correctness, guardrails) goes through Bedrock via transcripts. | Pod decision (follows from G-15) | 2026-11-23 | Canvas-04 |
| G-03 | **Up to 100 human-placed test calls per change**, depending on complexity. All calls are made manually by team members — no automated calling. The team uses the ACXD / AI Agents framework (replacing IVR flows). | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-04 | **Simple changes: several hours. Moderate/complex changes: a few days.** With tools like Kiro, the cycle is faster (apply changes, check logs, run tests). Without them, manual loop of calling → listening → reviewing CloudWatch logs → fixing dominates. | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-14 | **Yes — voice issues regularly surface only on real calls.** Voice always requires manual testing. Teams must fine-tune prompts for persona (male/female voice, accent, tone, speed) and empathy. Specific examples: acronym pronunciation, number reading ("3,4,4,5" instead of "3,445"). These issues are only caught by humans listening to actual calls, not from logs or transcripts. | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |

## Parked
| ID | Gap | Why parked |
|---|---|---|
| G-05 | What does "good coverage" look like for voice agent testing — how many edge/adversarial cases matter? | Coverage depends on each business's specific use case and dataset. The framework will accept whatever test data the user provides; defining "good coverage" is out of scope for the framework itself. |
| G-09 | Does the new Agentic CX Designer (NLX acquisition) change the testing surface area? | Out of scope for MVP. Focus is on Connect agents, not Agentic CX Designer. To be confirmed with the team. |

## SME interview prep

### Julian Garrido Rodriguez (Amazon Connect practice, Slalom)
- G-03: How many test calls do you typically make per agent change? What does a typical testing session look like?
- G-04: End to end, from making a change to being confident it works — how long does that take?
- G-11: When you run the same test twice, how consistent do you expect the results to be? If an automated scorer gives slightly different wording but the same verdict each time, is that good enough — or do you need near-identical output?

### Jamie / Jake (SGI leadership)
- G-01: What existing tools or accelerators overlap with this? Where's the gap?
- G-10: Who should try this first — a current Connect engagement, Julian's team, or a specific customer?

### AWS Bedrock / Connect / AI team
- G-08: What's the state of the art for evaluating voice-specific quality (pronunciation, timing, natural-sounding responses) programmatically?
- G-13: How well do current Bedrock models handle audio input for evaluation tasks? What are the known limitations on pronunciation/cadence/tone judgment?
