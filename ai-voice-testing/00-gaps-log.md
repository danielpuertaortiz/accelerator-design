---
artifact: accelerator-gaps-log
accelerator: AI Voice Testing
updated: 2026-12-04
---

# Knowledge Gaps Log: AI Voice Testing

**Open:** 3 (⚠️ 1 before solution review) · **In research:** 0 · **Answered:** 14 (1 superseded) · **Parked:** 2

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
| G-11 | ~~What level of evaluator reproducibility is acceptable?~~ **Reframed — see below.** | Decision | Before build | PS-04 | Pod + Julian | Tuning target during `/run` build | Julian | Answered |
| G-12 | ~~Is Bedrock's human workforce service the right tool for gathering manual baselines?~~ Answered — see below | Unknown | Before build | PS-04 | AWS SA, pod | Desk research | Daniel | Answered |
| G-13 | ~~Are current Bedrock models good enough at processing and evaluating audio?~~ **Answered — see below.** | Assumption | Before solution review | PS-06 | Pod | Technical spike + pod decision | Adrian | Answered |
| G-15 | ~~Should the framework integrate Google Gemini for direct audio evaluation?~~ **Answered — see below.** | Decision | Before solution review | G-13 | Pod | Pod decision | Daniel | Answered |
| G-14 | ~~What is the current rate of production escapes — voice agent defects that slip through manual testing?~~ Answered — see below | Unknown | Deferred to build | Canvas-08 | Julian Garrido Rodriguez | SME interview (qualitative) → post-MVP sampling loop via eval UI | Julian | Answered |
| G-16 | Which telephony transport should the voice caller use to reach Connect: Chime SDK PSTN audio (SIP media application) or Connect WebRTC contact? | Decision | Before build | Architecture §4 | Pod | Technical spike (10 scripted calls per option: audio fidelity, barge-in, effort, cost/min) | Adrian | Open |
| G-17 | ~~Which Connect AI agent / prompt resources are covered by the `aws` / `awscc` Terraform providers, so tests can reference them in `covers`?~~ **Reframed — see below.** | Unknown | Before build | Architecture §1 | Pod, Julian | Desk research + hotel workshop CloudFormation template | Daniel | Answered |
| G-18 | Adopt the developer portal (skills as page modules) for MVP — local only — or ship skills only? | Decision | Before solution review | Architecture §8 | Pod + Jamie/Jake | Solution review | Pod | Open |
| G-19 | ~~How many observed contacts per flow path does `/sync` need for stable timing windows, and are configured-only profiles good enough for new flows?~~ **Reframed — see below.** | Unknown | Before build | Architecture §2 | Pod | Tuning target during `/sync` build | Adrian | Answered |

## Answered
| ID | Answer | Evidence / source | Date | Updated in |
|---|---|---|---|---|
| G-06 | The framework will use complete call recordings from S3, not individual audio chunks. This simplifies SDK integration — Connect already stores full recordings per contact ID. | Pod decision | 2026-11-18 | PS-05 |
| G-02 | No AWS co-sell or funding alignment assumed for MVP. If a partner play emerges later it can be added, but the accelerator is scoped as customer efficiency for now. | Pod decision | 2026-11-18 | PS-03 |
| G-01 | The framework is an **orchestration layer**, not a competitor to tools like DeepEval, AgentCore evals, or Connect native analytics. Those are pluggable components the framework can consume. The unique value is extensibility: it's platform-agnostic by design (Connect first, other voice platforms later), while existing tools are tightly coupled to AWS. The framework decides *what* to test and *how* to score; the tools provide capabilities it calls. | Pod decision | 2026-11-18 | PS-01, PS-06 |
| G-12 | No off-the-shelf AWS service fits. Ground Truth and A2I are closed to new customers; Bedrock Human Eval is text-only; MTurk shut down Sept 2026. **Decision: build a lightweight custom eval UI** (S3 + CloudFront + DynamoDB) that plays Connect recordings and collects human scores on a custom rubric. This also serves as the ongoing validation tool for score consistency (G-11). | Desk research (AWS docs, Nov 2026) | 2026-11-18 | PS-04 |
| G-13 | Amazon Nova Sonic 2.5 does **not** interpret audio directly — it transcribes first, then processes text. Voice-specific qualities (pronunciation, tone, cadence, timing, style) are lost before evaluation begins. Bedrock alone cannot support the voice-native UVP. **Resolved by G-15:** hybrid architecture uses Gemini for audio, Bedrock for text. | Technical research (Nov 2026) | 2026-11-23 | Canvas-04, Canvas riskiest assumption |
| G-15 | **Hybrid architecture: Gemini for audio evaluation, Bedrock for text-based assertions.** Voice quality scorer calls Google Gemini API directly, passing audio for direct interpretation of pronunciation, cadence, tone, and timing. All other assertion types (path match, intent persistence, data correctness, guardrail compliance, timing) stay on Bedrock via transcripts and execution traces. The cross-cloud dependency is acceptable — it's a narrow integration point (one assertion type), and it preserves the voice-native UVP that is the entire differentiation. | Pod decision | 2026-11-23 | Canvas-04, Canvas-09, Architecture |
| G-07 | ⚠️ **Superseded 2026-11-30 by the voice caller service (Architecture §4):** real simulated calls into a test Connect instance are now in scope, because without them voice quality can't be scored on a changed agent. Original answer: **Direct API calls, same hybrid split.** No telephony, no Polly, no agent-to-agent voice. The eval runner calls Gemini API for audio (voice quality assertions on existing recordings) and Bedrock API for everything else (text-based assertions via transcripts and execution traces). For generated scenarios without recordings, execution goes through Connect/Lex/Bedrock APIs directly to produce transcripts and traces — no audio generated, so no `voice_quality` assertions on those cases. | Pod decision | 2026-11-23 | Canvas-04, Architecture |
| G-08 | **Resolved by G-13/G-15.** Voice-specific quality (pronunciation, timing, cadence, tone) is evaluated by passing audio directly to Google Gemini API, which interprets audio natively. Text-based quality (intent, data correctness, guardrails) goes through Bedrock via transcripts. | Pod decision (follows from G-15) | 2026-11-23 | Canvas-04 |
| G-17 | **Not a blocker — reframed as degraded convenience.** Where Connect AI agent resources aren't in the `aws`/`awscc` Terraform providers, `covers` falls back to plain string IDs — the same mechanism the platform-agnostic boundary uses for non-Terraform teams. Change-aware test selection loses precision (those scenarios run unconditionally), but the spec validates, calls run, and scoring works. Desk research still useful to know which resources get the full experience. | Architecture review (Dec 2026) | 2026-12-04 | Architecture §1 |
| G-03 | **Up to 100 human-placed test calls per change**, depending on complexity. All calls are made manually by team members — no automated calling. The team uses the ACXD / AI Agents framework (replacing IVR flows). | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-04 | **Simple changes: several hours. Moderate/complex changes: a few days.** With tools like Kiro, the cycle is faster (apply changes, check logs, run tests). Without them, manual loop of calling → listening → reviewing CloudWatch logs → fixing dominates. | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-14 | **Yes — voice issues regularly surface only on real calls.** Voice always requires manual testing. Teams must fine-tune prompts for persona (male/female voice, accent, tone, speed) and empathy. Specific examples: acronym pronunciation, number reading ("3,4,4,5" instead of "3,445"). These issues are only caught by humans listening to actual calls, not from logs or transcripts. | SME interview — Julian Garrido Rodriguez | 2026-11-25 | PS-04 |
| G-11 | **Not a pre-build spike — reframed as a tuning target during `/run` development.** Score consistency depends on what variance the models actually produce, which levers are available (temperature, prompt structure, few-shot example selection), and where the practical floor is. These are only discoverable empirically during build. **Approach:** define a minimum acceptable bar early (e.g., same verdict on 90%+ of repeated runs), then iterate toward it during scoring prompt engineering. The tolerance may differ per assertion type — voice quality scoring via Gemini may have wider variance than text-based assertions via Bedrock. | Pod decision | 2026-12-09 | Architecture §5 |
| G-19 | **Not a pre-build spike — reframed as a tuning target during `/sync` development.** The required sample size depends on the actual variance in real contact timing data, which is only discoverable by building the timing extraction and running it against a real flow. **Approach:** build `/sync`, run it against real data, compute p50/p95 at 10, 20, and 30 contacts per path, see where stability plateaus. Configured-only profiles (for new flows with no traffic) use static flow timeouts as conservative windows — validated during the same build by placing test calls and checking if the caller lands in the right windows. | Pod decision | 2026-12-10 | Architecture §2 |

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
