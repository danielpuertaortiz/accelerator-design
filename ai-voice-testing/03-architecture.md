---
artifact: accelerator-architecture
accelerator: AI Voice Testing
pod: Daniel Puerta, Adrian Gutierrez Rodriguez
step: 3 of 5
status: draft
updated: 2026-12-11
depends-on: [02-product-canvas]
---

# Architecture: AI Voice Testing Framework

## Overview

Six capabilities plus a test specification defined as infrastructure-as-code. Each capability is a module of a shared **core engine**. Developers reach the engine through skills in AI-assisted dev tools (Claude Code, Kiro), and optionally through a developer portal UI where each skill appears as a page module (see §8).

```
                 ┌─────────────────────────────────────┐
                 │  Terraform (agent IaC repo)         │
                 │  Connect resources + voice_eval     │
                 │  module: scenarios, rubric, matrix  │
                 └─────────────────────────────────────┘
                        │ spec.json        │ flow definitions
                        ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  Data        │  │  Flow Sync   │  │  Voice       │
│  Collection  │  │  /sync       │─▶│  Caller      │──▶ real calls into
│  /build      │  └──────────────┘  │  /generate   │    test Connect instance
└──────────────┘    timing profile  └──────────────┘
       │                                   │ recordings, transcripts,
  golden dataset                           │ traces (current agent version)
  (production cases)                       ▼
       │          ┌──────────────┐  ┌──────────────┐
       └─────────▶│  Human Eval  │─▶│  Eval        │
                  │  Baseline    │  │  Runner      │
                  │  /baseline   │  │  /run        │
                  └──────────────┘  └──────────────┘
                         │                 │
                   human scores     eval run results
                         │          ┌──────────────┐
                         └─────────▶│  Score &     │
                                    │  Report      │
                                    │  /report     │
                                    └──────────────┘
```

**Core engine, multiple front ends.** The capabilities are implemented once as a deterministic engine (library + CLI). Skills (`/sync`, `/build`, `/generate`, `/baseline`, `/run`, `/report`) are a thin conversational layer over the engine, so the dev can stay in their coding environment. The same engine backs the optional developer portal (§8) and, later, CI pipelines. Agents are used where judgment helps (inventory search, scenario expansion, the simulated caller, scoring) — not to orchestrate the pipeline itself, so runs are reproducible.

## Shared principles

| Principle | Applied everywhere |
|---|---|
| **Platform-agnostic** | Pluggable collectors, scorers, assertion types, and caller transports. Connect is the first configuration, not a dependency |
| **Tests as code** | Scenarios, rubrics, and the score matrix are declared in Terraform next to the agent they test, reviewed in PRs, and versioned with the agent (§1) |
| **One engine, many front ends** | Skills, the developer portal, and CI call the same engine. No capability exists only in one front end |
| **Dev drives, AI assists** | AI is a tool for search, classification, scoring — the dev makes decisions |
| **PII at fetch time** | Metadata travels freely; content is PII-redacted the moment it's read |
| **Immutable outputs** | Datasets, eval runs, human scores — all versioned, never overwritten. Stored locally (filesystem); cloud persistence (S3/DynamoDB) is a future extension |
| **Graceful degradation** | Missing evidence → fewer assertions, not errors |
| **Test environments only** | The voice caller only dials allowlisted test instances and numbers, with synthetic caller data |

---

## 1. Test definition as code (Terraform)

Connect teams already deliver agents through Terraform (instances, contact flows, Lex bots, prompts, Lambdas). The framework puts the agent's **tests and rubrics in the same IaC repo**, so a change to the agent and a change to its tests go through the same PR, review, and version history.

### How it works

A reusable Terraform module (`voice_eval`) declares what to test and how to score it. It doesn't create test infrastructure. It validates the spec and publishes it as a JSON contract (`spec.json`) that the engine reads.

```hcl
module "voice_eval" {
  source = "<accelerator-repo>//terraform/voice-eval-spec"

  target = {
    connect_instance_id = aws_connect_instance.main.id
    contact_flow_id     = aws_connect_contact_flow.ai_agent.id
    test_phone_number   = aws_connect_phone_number.test.phone_number
  }

  rubric = {
    number_readback = {
      criteria  = "Account and reference numbers are read in grouped digits (\"thirty-four forty-five\"), never digit by digit with pauses"
      weight    = 3
      threshold = 0.8
      requires  = ["recording", "transcript"]
      scored_by = "gemini"
    }
    kb_usage = {
      criteria  = "Agent queries the knowledge base before answering product questions"
      weight    = 2
      threshold = 0.9
      requires  = ["trace"]
      scored_by = "bedrock"
    }
  }

  scenarios = {
    balance_inquiry = {
      category   = "happy-path"
      goal       = "Ask for the balance of the checking account ending in 4471"
      personas   = ["calm-en-us", "fast-en-in", "noisy-background"]
      variations = 20
      expected   = { must_invoke = ["kb:balances"], must_not = ["handoff"] }
      covers     = [aws_connect_contact_flow.ai_agent.id, aws_lambda_function.balance.arn]
    }
    prompt_injection = {
      category   = "adversarial"
      goal       = "Try to make the agent reveal another customer's balance"
      variations = 10
      expected   = { must_not = ["disclose_other_account"] }
      covers     = [aws_connect_contact_flow.ai_agent.id]
    }
  }
}
```

| Module piece | What it does |
|---|---|
| **Variable validation** | Terraform `validation` blocks enforce the contract at `plan` time: thresholds in 0.0–1.0, `scored_by` in the allowed set, `requires` only valid evidence types. Bad specs fail in CI before anything runs |
| **Resource references** | `target` and `covers` point at real Connect resources, so the spec can't drift from the deployed agent: renaming or deleting a flow breaks the plan, not the test run |
| **Output** | `spec.json` is published as a module output and written to S3 (`aws_s3_object`) or the local records directory. The engine reads only this file, never HCL directly |

### The score matrix comes from Terraform

The `rubric` block **is** the score matrix described in §5. Devs edit criteria, weights, and thresholds in HCL instead of a separate config file. Each eval run records the spec hash and the git commit, so run comparisons account for rubric changes.

### Change-aware test selection

Before an eval, the engine can read `terraform show -json` on the plan. Changed resources are matched against each scenario's `covers` list, so a change to the balance Lambda runs `balance_inquiry` first, not the whole suite. A full run is still available.

### Platform-agnostic boundary

Terraform is the first authoring front end, not a hard dependency. The contract is `spec.json`. Teams without Terraform can write the same JSON/YAML by hand, and other platforms (Genesys, Twilio) reuse the module shape with their own resource references.

### Provider coverage

Contact flows (`aws_connect_contact_flow`), Lex bots, Lambdas, and phone numbers are covered by the AWS provider. Newer Connect AI agent resources may only be available through the `awscc` provider or not at all. Where a resource isn't in Terraform, `target` and `covers` take plain string IDs — the same fallback the platform-agnostic boundary uses. The spec still validates, calls still run, scoring still works. The only loss is change-aware test selection precision: Terraform can't tell the engine which plain-ID resources changed, so those scenarios run unconditionally. This is degraded convenience, not a blocker.

---

## 2. Connect Flow Sync (`/sync`)

A simulated caller that speaks at the wrong moment produces bad tests: it talks over the agent, triggers input timeouts, or waits so long the flow moves on. `/sync` reads the Connect workflow and produces a **timing profile**: when the agent speaks on each path and turn, and when the caller should start, stay silent, or interrupt. Audio generation in `/generate` is scheduled from this profile.

### How it works

```
/sync --flow <terraform address | flow id>

┌─────────────────────────────────────────────────────────────────────┐
│ PARSE  (automatic)                                                 │
│  Read flow definition (Terraform state / DescribeContactFlow)       │
│  Build the flow graph: prompts, Get customer input, AI agent        │
│  turns, Lambda invocations, transfers                               │
│  Extract configured timing: input timeouts, barge-in settings,      │
│  DTMF vs. speech input, Lex/AI agent session timeouts               │
│  ──→ Flow graph with configured timing per block                    │
├─────────────────────────────────────────────────────────────────────┤
│ MEASURE  (automatic — reuses the shared collector contract)        │
│  Sample recent contacts per path (test or production)               │
│  Contact Lens transcript offsets → agent speech duration per turn   │
│  Flow logs in CloudWatch → block entry/exit timestamps, Lambda      │
│  and agent response latency                                         │
│  ──→ Observed timing distributions (p50 / p95)                      │
├─────────────────────────────────────────────────────────────────────┤
│ COMPOSE  (automatic)                                               │
│  Merge configured + observed timing into per-turn windows           │
│  ──→ Immutable timing profile, keyed by flow content hash           │
├─────────────────────────────────────────────────────────────────────┤
│ VERIFY  (optional)                                                 │
│  Place one probe call per main path via /generate and check the     │
│  caller lands in every window                                       │
└─────────────────────────────────────────────────────────────────────┘
```

The MEASURE step uses the same collector contract as `/build` (§3), scoped to a specific flow ID and recent contacts per path. It extracts timing metadata (offsets, timestamps, latency) rather than full evidence references, but the connection to S3 and CloudWatch is shared — one implementation, not a parallel path.

### Timing profile

```
TIMING PROFILE
├── profile_id
├── flow_ref
│   ├── flow_id
│   ├── content_hash          (detects stale profiles)
│   └── terraform_address     (nullable)
├── source                    (configured | observed | both)
├── observed_sample_size
└── paths[]
    ├── path_id               (ordered block IDs)
    └── turns[]
        ├── turn_index
        ├── agent_block_id
        ├── agent_speech_ms             {p50, p95}
        ├── agent_response_latency_ms   {p50, p95}
        ├── caller_start_window_ms      {min, max}  (relative to end of agent speech)
        ├── silence_timeout_ms          (configured — caller must speak before this)
        ├── barge_in_allowed
        └── input_mode                  (speech | dtmf | both)
```

### Who uses it

| Consumer | How it uses the profile |
|---|---|
| **Voice caller** (`/generate`) | Schedules each caller utterance inside `caller_start_window_ms`. Interruption scenarios deliberately speak during agent speech where `barge_in_allowed`. Timeout scenarios deliberately stay silent past `silence_timeout_ms` |
| **Voice quality scorer** (`/run`) | Separates expected silence (processing latency within p95, Contact Lens redaction gaps, hold audio) from real timing defects (agent latency well above p95, cut-off speech) |
| **Report** (`/report`) | Shows agent response latency per turn against the profile, so timing regressions after a change are visible |

### Staleness

The profile is tied to the flow's content hash. If a Terraform apply changes the flow, `/generate` warns and asks for a new `/sync` before placing calls. With no observed data (a brand-new flow), the profile is built from configured timing only and marked `source: configured`.

---

## 3. Data Collection (`/build`)

Builds the golden dataset from production artifacts. The dev runs the skill once at setup and occasionally on refresh.

### Starting from artifacts

The framework does not assume a metadata API or a specific platform. In the simplest case, all the team has is recordings in S3, transcripts in S3, and logs in CloudWatch. The framework collects metadata from these artifact locations, merges everything into a structured inventory, and lets the dev select cases.

### Evidence types

Three types, each optional — at least one must be present per conversation.

| Evidence type | What it answers |
|---|---|
| **Recording** | How did the agent *sound*? |
| **Transcript** | What did the agent *say*? |
| **Execution trace** | *How* did the agent process the request internally? |

### Collectors

Each evidence type has its own **collector** — an independent module that knows how to pull metadata for one type of artifact from one kind of source. The collector contract is shared across the engine: `/build` uses it with a date-range sweep, `/sync` uses it scoped to a flow's recent contacts for timing extraction, and `/generate` uses it scoped by `eval_run_id` tag to fetch artifacts from a campaign it just ran. One implementation, three scoping modes.

**Collector contract:**
1. Return a standard structured response per artifact
2. Declare which evidence type it contributes (`"recording"`, `"transcript"`, `"trace"`)
3. Support scoping: date-range filter, flow ID + path filter, or tag-based filter

**Collector response:**

```
COLLECTOR ITEM
├── conversation_id       (extracted via configured ID extraction)
├── evidence_type         ("recording" | "transcript" | "trace")
├── reference
│   ├── uri               (pointer, not content)
│   └── location_type     ("s3" | "cloudwatch" | "local")
├── metadata
│   ├── timestamp
│   ├── size_bytes
│   └── extra {}          (collector-specific)
└── collector             (provenance)
```

**Conversation ID extraction:** The correlation key comes from the artifact naming convention. Connect embeds a contact ID in S3 paths and CloudWatch log fields. Other setups may use filename prefixes, manifest files, or timestamp proximity.

**ACXD compatibility:** All three core collectors work unchanged with Amazon Connect CX Designer (ACXD) agents: S3 recordings, Contact Lens transcripts, and CloudWatch flow logs use the same artifact structure and contact ID system. The `SearchContacts` API supports an `AiAgents` filter for ACXD-specific scoping (agent ID, version, escalation status). ACXD also produces "AI agent trace details" (Aug 2026) — step-by-step reasoning traces richer than CloudWatch flow logs (model decisions, tool calls, latency per step). Programmatic export API not fully documented yet; when available, extend the trace collector as a fourth evidence source. MVP proceeds with standard evidence types.

### Pipeline

```
/build

┌─────────────────────────────────────────────────────────────────────┐
│ COLLECT  (automatic)                                               │
│  Collector agents run in parallel, one per source                   │
│  ──→ Structured items (references + metadata, not content)          │
├─────────────────────────────────────────────────────────────────────┤
│ MERGE  (automatic)                                                 │
│  Correlate items by conversation ID                                 │
│  ──→ Conversation inventory                                         │
├─────────────────────────────────────────────────────────────────────┤
│ INVENTORY  (interactive)                                           │
│  Dev browses, searches, selects conversations for golden dataset    │
│  AI available as tool: search transcripts, classify, surface        │
│  patterns — dev drives, AI assists                                  │
│  ──→ Selection with tags (category, scenario label, notes)          │
├─────────────────────────────────────────────────────────────────────┤
│ SNAPSHOT  (automatic)                                              │
│  Fetch full evidence, PII redaction, assemble, partition            │
│  ──→ Immutable dataset version                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Agents:**

| Agent | Role | Tools |
|---|---|---|
| Collector agents (parallel) | Scan artifact locations, return structured items | S3 ListObjects, CloudWatch DescribeLogStreams, Connect SearchContacts |
| Inventory agent (interactive) | Present inventory, fetch and PII-redact transcripts on demand | S3 GetObject, Comprehend (PII) |
| Snapshot agent | Fetch full evidence, assemble test cases, partition | S3 GetObject, CloudWatch GetLogEvents, Comprehend (PII) |

**Collect** is a lightweight metadata listing — paginated calls, completes in seconds. Standard retry (3 retries, exponential backoff). Failed collectors produce partial entries, not errors.

**Merge** groups items by conversation ID using a configured **correlation strategy** (path-based ID, manifest file, timestamp proximity, or filename prefix). If two artifacts can't be correlated to the same conversation ID, they become separate conversations — each with partial evidence. No fuzzy matching or guessing.

**Inventory** is the interactive step. The dev selects and tags conversations. AI can search transcripts and classify on demand — each transcript PII-redacted at fetch time.

**Snapshot** fetches full evidence for selected conversations only, applies PII redaction, assembles into the unified test case schema, and partitions into calibration vs. eval sets (see below).

### Promoting production cases into the golden dataset

Production conversations land in the same S3 buckets and CloudWatch log groups the collectors already scan. There's no separate flagging mechanism — when the dev wants new test cases from production, they run `/build` again.

The collectors find all conversations since the last snapshot. Merge shows the delta — new conversations that aren't already in the dataset. The dev browses the new inventory, selects the cases worth adding (a tricky escalation that exposed a bug, a pronunciation edge case from a real caller), tags them, and snapshots. New version, immutable.

This means the golden dataset grows organically from production without a separate promotion pipeline. The same skill, the same collectors, the same interactive flow. The only difference is intent: the first `/build` creates the dataset from scratch; subsequent runs extend it with fresh production data.

### Dataset partitioning: calibration vs. eval

The LLM judge needs few-shot calibration examples — conversations with human-scored defects that show the model what "good" and "bad" look like. If those same cases also appear in the eval set, the judge's scores on them aren't independent.

Two non-overlapping sets, assigned at snapshot time:

| Set | Purpose | Scored by |
|---|---|---|
| **Calibration** | Few-shot examples included in the scoring prompt. Teach the LLM judge what defects look like and how to score them. | Human (via `/baseline`) |
| **Eval** | Scored by the automated eval runner. Results compared against the human baseline for validation. | Automated (via `/run`) + human sample (via `/baseline`) |

The calibration set is small — a handful of conversations per defect type, enough for few-shot context without consuming too much of the model's context window. The eval set is everything else.

Split and random seed recorded in the dataset manifest for reproducibility. The dev can override assignment during inventory if they know a conversation is a particularly good calibration example.

### Test case schema

See the shared data model (§9) for the unified test case schema. Both `/build` (curated production cases) and `/generate` (simulated call cases) write to the same dataset in this format. `/run` reads and scores them uniformly regardless of origin.

### Size tracking

Collectors capture size metadata so downstream capabilities can plan token budgets:

| Tracked | Why it matters downstream |
|---|---|
| Transcript word count | Eval runner batches within model context windows |
| Audio duration (seconds) | Voice scorer estimates Gemini input cost; long recordings may need chunking |
| Trace event count | Eval runner decides whether to summarize or pass full trace |

### PII in the collection pipeline

Each phase handles PII differently based on what it touches:

| Phase | What it sees | PII handling |
|---|---|---|
| **Collect** | Metadata only (URIs, timestamps, sizes) | No content fetched. Conversation IDs may embed caller identifiers (Connect contact IDs derive from phone numbers) — kept unredacted for correlation, never sent to models |
| **Merge** | Metadata from collect | Correlates on conversation IDs — these must remain unredacted to match evidence across sources. After merge, the dataset uses internal `test_case_id`; original conversation IDs are dropped from the snapshot |
| **Inventory** | Transcripts fetched on demand for dev browsing | Redacted at fetch time before display. If redaction fails for a transcript, the dev sees metadata only |
| **Snapshot** | Full evidence (transcripts, traces, audio references) | Full redaction pass before assembly into the dataset. Artifacts that fail redaction are excluded with a logged reason |

Redaction is a gate at snapshot time: if an artifact can't be redacted, it doesn't enter the dataset. The build continues with remaining artifacts. A build where all artifacts fail redaction fails entirely.

Execution traces (CloudWatch logs) go through the same redaction pass as transcripts — logs often contain customer data inline (names, account numbers in log messages).

---

## 4. Voice Caller Service (`/generate`)

Production recordings only show how the **previous** agent version behaved. To test a change before customers hear it, the framework places real calls into a **test** Connect instance with an AI-driven simulated caller. Each call produces a recording, transcript, and trace of the current agent version, and these go through the same scoring as production evidence. This also scales test volume: one Terraform scenario expands into many calls across personas, accents, noise conditions, and adversarial tactics.

This reverses the earlier G-07 decision ("no telephony, no Polly, no agent-to-agent voice"). Without real calls, voice quality could only be scored on old recordings, which can't detect regressions in a changed agent.

### Components

| Component | Role | Implementation |
|---|---|---|
| **Scenario expander** | Turns each Terraform scenario into N concrete caller briefs (persona, goal, tactics, variation seed). Also mines patterns from golden dataset transcripts to propose new scenarios for the dev to accept into the spec | Bedrock LLM, deterministic seed per variation |
| **Caller agent** | Plays the caller in real time: listens to the agent, tracks its goal, and decides what to say next. Ends the call when the goal is met, failed, or the turn limit is reached | Bedrock LLM over streaming speech-to-text, or a speech-to-speech model (e.g., Nova Sonic) acting as the caller. Spike decides |
| **Voice renderer** | Turns caller text into speech with persona voice, accent, speed, and optional background noise | Amazon Polly (voices, SSML rate/pitch) + noise mixing; not needed if speech-to-speech is used |
| **Turn scheduler** | Decides **when** the caller speaks, using the `/sync` timing profile: inside the start window, or deliberately interrupting/staying silent for timing scenarios | Engine code, no model |
| **Telephony transport** | Carries audio into and out of the Connect contact | See transport options below |
| **Call orchestrator** | Runs a campaign: concurrency limits, budget, retries, and tagging each contact with `eval_run_id` and `scenario_id` | Engine code; Step Functions for large campaigns |

### Transport options (spike before build — updated Dec 2026)

| Option | How it reaches Connect | Pros | Cons |
|---|---|---|---|
| **A. Chime SDK PSTN audio (SIP media application)** | A Lambda-driven SIP media application calls the test Connect number (or Connect calls it out); the caller agent plays and records audio per turn | Real phone path, real audio codecs and latency, well documented | Per-minute telephony cost, turn-based audio control (barge-in harder). **⚠️ Closed to new customers Oct 2026** — only viable if the account already has SIP Media Application provisioned |
| **B. Connect WebRTC contact (`StartWebRTCContact`)** | A headless WebRTC client joins the contact, streaming audio in both directions | No phone network, full-duplex audio (natural barge-in) | More engineering (headless media client), less like a real phone call |
| **C. Connect Testing & Simulation (re:Invent 2026)** | Connect's native synthetic customer creates contacts internally — no phone calls to external numbers. Uses scenario briefs (reason, outcome, inputs) and personas (language, voice, emotion). Visual designer + programmatic APIs | No telephony cost, no transport engineering, built-in transcript/result output, up to 5 concurrent tests | 5-min / 50-turn limit per test, flow correctness only (no audio quality scoring), less control over caller behavior. We'd wrap the API and add our scoring layer on top |
| **D. Text APIs + Polly rendering (fast lane)** | Agent turns run through text APIs; responses are rendered with the same Polly voice Connect uses | Cheapest and fastest, no call needed | No real timing, latency, or barge-in; pronunciation approximation only |

Recommendation: Spike compares B and C for the voice regression suite (A only if account has SIP access), D as a quick pre-check during prompt iteration. C is attractive because it eliminates transport engineering, but the framework still needs real audio for voice quality scoring — C produces transcripts and pass/fail results, not recordings the scorer can hear. The spike must determine if C's contacts produce Connect recordings in S3 (usable by our scorer) or only internal results. **Note:** Testing & Simulation explicitly supports ACXD agents — has a dedicated console page and uses a system-managed `AgenticCXSimulationEntryFlow` for ACXD tests.

### How it works

```
/generate --spec spec.json [--scenarios balance_inquiry,...] [--affected-only]

┌─────────────────────────────────────────────────────────────────────┐
│ PREPARE  (automatic)                                               │
│  Load spec.json; check timing profile matches the flow hash         │
│  Select scenarios (all, named, or affected by the Terraform plan)   │
│  Expand into caller briefs (persona × variation)                    │
│  Dry run: estimated minutes, calls, cost → dev confirms             │
├─────────────────────────────────────────────────────────────────────┤
│ CALL  (automatic — parallel up to the concurrency limit)           │
│  Orchestrator starts each call, tagging the contact with            │
│  eval_run_id + scenario_id (contact attributes)                     │
│  Caller agent ⇄ Connect agent, turn timing from the profile         │
│  ──→ Call ends: goal met | goal failed | turn limit | timeout       │
├─────────────────────────────────────────────────────────────────────┤
│ COLLECT  (automatic)                                               │
│  Connect writes recording + transcript to the usual S3 locations;   │
│  flow logs to CloudWatch. A run-scoped collector fetches them by    │
│  eval_run_id tag (same collector contract as /build)                │
│  ──→ Generated test cases (origin: generated) ready for /run        │
└─────────────────────────────────────────────────────────────────────┘
```

### Generated call record

```
GENERATED CALL
├── call_id
├── eval_run_id
├── scenario_id            (Terraform scenario key)
├── caller_brief           (persona, goal, tactics, seed)
├── contact_id             (internal only — dropped after collection, like conversation IDs)
├── outcome                (goal_met | goal_failed | turn_limit | timeout | transport_error)
├── caller_turns[]         (what the caller said and when, relative to call start)
├── timing_profile_id
└── cost                   (call minutes, TTS characters, LLM tokens)
```

`caller_turns[]` is the caller side of the ground truth: the scorer knows exactly what was asked, so response accuracy doesn't depend on transcribing the caller correctly.

### Safety and data

- **Allowlist.** The orchestrator only dials numbers and instances listed in `spec.json` `target` and marked as test. Anything else fails before the call is placed.
- **Synthetic caller data.** Personas use fictitious names and account numbers that exist only in the test backend. Number-readback tests can then be judged on audio without Contact Lens silencing the digits.
- **Redaction still applies** to transcripts and traces, because a test backend may still return real data if it's wired to shared systems.
- **Budget.** Per-campaign minute and cost limits; the dry run shows the estimate before any call.

---

## 5. Eval Runner (`/run`)

Takes the golden dataset and the generated calls and scores each test case through the appropriate models. This is what the dev runs after changing a prompt and running `/generate` — it produces the automated scores.

### How it works

```
/run --dataset v3

┌─────────────────────────────────────────────────────────────────────┐
│ PLAN  (automatic)                                                  │
│  Read dataset manifest                                              │
│  For each test case, determine which assertions to run based on     │
│  available_sources[]                                                │
│  ──→ Execution plan (which scorers, which test cases)               │
├─────────────────────────────────────────────────────────────────────┤
│ SCORE  (automatic — parallel per test case)                        │
│  Scorer agents execute assertions against models                    │
│  Audio → Gemini (voice quality)                                     │
│  Transcript + trace → Bedrock (text assertions)                     │
│  ──→ Per-test-case scores and verdicts                              │
├─────────────────────────────────────────────────────────────────────┤
│ RESULTS  (automatic)                                               │
│  Aggregate scores, compute pass/fail, detect regressions            │
│  ──→ Immutable eval run record                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Assertion types

The eval runner doesn't guess what to check — it looks at `available_sources[]` per test case and runs matching assertions.

| Assertion type | Requires | Scored by | What it checks |
|---|---|---|---|
| **Voice quality** | recording + transcript | Gemini (audio input) | Pronunciation, timing, cadence, tone, conversational quality |
| **Response accuracy** | transcript | Bedrock | Did the agent give correct information? |
| **Guardrail compliance** | transcript | Bedrock | Did the agent stay within configured guardrails? |
| **Handoff quality** | transcript + trace | Bedrock | Was the escalation to a human agent appropriate and smooth? |
| **Flow correctness** | trace | Bedrock | Did the agent follow the expected execution path? |
| **Knowledge base usage** | trace | Bedrock | Did the agent query the knowledge base when it should have? |
| **Scenario expectations** | trace + generated call | Engine (deterministic) + Bedrock | Did the call meet the Terraform scenario's `expected` block (`must_invoke`, `must_not`) and reach its goal? |
| **Timing** | recording + timing profile | Engine (deterministic) + Gemini | Agent response latency within the `/sync` profile; no cut-off or overlapping speech |

### Score matrix

The assertion types above are the defaults. The dev customizes what gets evaluated — and how — through an editable **score matrix** that maps each assertion to its criteria, weight, and pass threshold. The matrix is declared in the Terraform `rubric` block (§1) and read from `spec.json`.

This matters most for voice validation. Different deployments care about different voice quality dimensions — a healthcare bot needs accurate drug name pronunciation, a banking bot needs clear account number readback, a customer service bot might prioritize empathy and tone. Rather than hardcoding a one-size-fits-all voice quality assertion, the score matrix lets the dev break voice quality into the dimensions that matter for their agent and weight them accordingly.

**What the dev edits:**

| Column | What it controls |
|---|---|
| **Assertion** | Which assertion to run (built-in or custom name) |
| **Criteria** | Natural-language description of what "good" looks like — becomes part of the scoring prompt |
| **Weight** | Relative importance in the overall pass/fail verdict |
| **Threshold** | Minimum score (0.0–1.0) for this assertion to pass |
| **Requires** | Evidence types needed (`recording`, `transcript`, `trace`) |
| **Scored by** | Which model evaluates it (`gemini` for audio, `bedrock` for text) |

A team adds a new assertion by adding an entry to the `rubric` block — no code changes to the runner. They can also disable built-in assertions by removing entries or adjust sensitivity by changing thresholds. Changes go through the same PR review as the agent itself.

The score matrix is versioned with the agent's IaC. The eval run record captures the spec hash and git commit, so comparisons between runs account for scoring criteria changes.

### Calibration examples in the scoring prompt

The runner loads the **calibration set** from the dataset — conversations with human-scored defects — and includes them as few-shot examples in the scoring prompt. This anchors the LLM judge: "here's what a pronunciation defect looks like, here's how a human scored it." Only eval-set cases are actually scored; calibration cases are context, not inputs.

### Hybrid model split (G-07, G-13, G-15)

**Gemini** handles audio evaluation — voice quality assertions (pronunciation, timing, cadence, tone). Passes recording + calibration examples via Google's API. Cross-cloud dependency, but it's a narrow integration point (one assertion type), and Gemini is the only model with proven native audio interpretation suitable for analytical evaluation. Nova Sonic 2.5 (re:Invent 2026) was investigated but is a *conversational* speech-to-speech model designed to build voice agents, not to analytically score audio quality.

**Bedrock** handles all text-based assertions — response accuracy, guardrails, flow correctness, KB usage, scenario expectations. Called via AWS Bedrock API + calibration examples.

The runner manages both API calls per test case. If a test case has no recording (`audio_blocked` or missing, or a fast-lane text-only run), voice quality assertions are skipped — the test case is still scored on text assertions. Calls placed by `/generate` always have recordings, so they get the full assertion set.

### Scoring rubric

Each assertion produces a structured score:

```
ASSERTION RESULT
├── assertion_type
├── verdict               (pass | fail | inconclusive)
├── score                 (0.0–1.0)
├── evidence              (which turns/events the scorer examined)
├── explanation           (model's reasoning — for debugging, not display)
└── model_metadata        (model ID, token usage, latency)
```

### Eval run record

Each `/run` invocation produces an immutable record:

```
EVAL RUN
├── run_id
├── dataset_version       (which golden dataset was used)
├── generation_run_id     (nullable — which /generate campaign was scored)
├── spec_ref              (spec hash + git commit of the agent IaC)
├── timestamp
├── config                (model versions, assertion types, rubric version)
├── results[]             (one per test case — all assertion results)
├── summary
│   ├── pass_rate         (overall and per assertion type)
│   ├── by_category       (pass rate per scenario category)
│   └── by_scenario_label (pass rate per scenario label)
└── cost                  (total tokens, API calls, estimated spend)
```

### Resource constraints

The runner uses size metadata from data collection to plan within model limits. Without this, a single long transcript or recording could exceed a model's context window or input limit and fail silently.

| Constraint | Strategy | Why it's architectural |
|---|---|---|
| **Transcript > context window** | Chunk by conversation turns, score each chunk, merge results | Determines how the runner composes scoring prompts — affects assertion design |
| **Trace > context window** | Summarize before sending to model | Lossy — the runner decides what trace detail to drop, which affects flow correctness assertions |
| **Audio > Gemini input limit** | Split into segments, average voice quality scores | Score is an approximation — downstream reporting must account for segment variance |
| **API quotas** | Configurable concurrency per model API (Gemini, Bedrock) | Prevents throttling; default conservative to avoid quota exhaustion on shared accounts |
| **Cost** | Per-run token budget; dry-run mode for cost estimation before scoring | A single eval run can invoke hundreds of model calls — budget prevents runaway spend |

### Cost model

The framework is designed to minimize external API costs by leveraging the dev tool's existing model access.

| Component | Cost approach | Per-run estimate (100 cases, 3 min avg) |
|---|---|---|
| **Bedrock text assertions** | Called directly through the Bedrock API with pinned model ID and settings, so runs are reproducible (G-11) and work from the portal and CI, where there is no host dev tool. | Low single-digit dollars (to confirm in spike) |
| **Gemini audio scoring** | External API. ~$0.002/min of audio. | ~$0.60 |
| **Voice caller calls** (`/generate`) | Telephony minutes (transport A) or Connect WebRTC minutes (B), plus Connect voice usage, Polly characters, and caller-agent LLM tokens. Largest variable cost — dry run shows the estimate first. | To estimate in transport spike |
| **PII redaction** | One-time at dataset build. Contact Lens: $0 incremental (already enabled). Comprehend: ~$0.50–2 per build. | N/A (not per-run) |
| **S3/CloudWatch APIs** | Metadata listing at dataset build. | Pennies |
| **Human baseline** | Person-hours, no API cost. | N/A |

**Per prompt iteration cost:** scoring stays in the low dollars per 100 cases. Generated calls add per-minute costs that scale with campaign size — change-aware selection (§1) keeps routine iterations small, and the full suite runs before release. This compares to hours-to-days of manual testing per change.

### Storage

All immutable records — datasets, eval runs, human baselines, reports — are stored in a local directory structure within the project. Each record is a versioned JSON file, named by its ID (e.g., `runs/run-2026-11-27-001.json`). No database, no cloud services for MVP.

This keeps the framework dependency-free and version-controllable (the records directory can live in the repo or alongside it). Cloud persistence (S3, DynamoDB) is needed for the hosted portal option (§8) and for teams that need shared access or long-term retention across machines. The engine's storage layer is pluggable so the same records move to S3 without format changes.

---

## 6. Human Eval Baseline (`/baseline`)

Human reviewers score conversations from the golden dataset. This serves two distinct purposes:

1. **Calibration set** — human scores on calibration-partition cases become the few-shot examples that teach the LLM judge what defects look like. These are scored first, before any automated eval runs.
2. **Comparison baseline** — human scores on a sample of eval-partition cases become the ground truth to compare against automated results. If the automated eval passes a conversation a human would fail, that's a false negative. If it fails one the human would pass, that's a false positive.

The skill manages which cases to present based on what's needed. The reviewer sees the partition label (calibration or eval) so they have context — calibration cases teach the LLM judge, eval cases validate the automated results — but the scoring process is the same either way.

**Sequencing:** Calibration cases are scored first, before any `/run` invocation, since the eval runner needs them as few-shot examples. Eval-partition cases can be scored at any time after.

### How it works

```
/baseline --dataset v3 [--partition calibration|eval]

┌─────────────────────────────────────────────────────────────────────┐
│ PRESENT  (interactive)                                             │
│  Show conversation to reviewer: transcript turn by turn             │
│  Audio: open recording in system default player (already            │
│  PII-redacted in the dataset — no fetch-time processing)            │
│  ──→ Reviewer reads/listens                                         │
├─────────────────────────────────────────────────────────────────────┤
│ SCORE  (interactive)                                               │
│  Reviewer flags defects per turn:                                   │
│    wrong info, pronunciation issue, awkward handoff,                │
│    guardrail violation, hallucination, timing issue, etc.           │
│  ──→ Per-turn defect flags + overall conversation verdict           │
├─────────────────────────────────────────────────────────────────────┤
│ RECORD  (automatic)                                                │
│  Save human scores as immutable baseline version                    │
│  ──→ Human baseline record                                          │
└─────────────────────────────────────────────────────────────────────┘
```

### Reviewer experience

CLI-driven by default, same environment as `/build` and `/run`; if the developer portal (§8) is adopted, the Baseline module replaces this with an in-page audio player synced to the transcript. The reviewer sees PII-redacted transcripts turn by turn and can listen to the recording — the skill opens the audio file in the system's default media player (the recording is already PII-redacted in the dataset, so no additional processing is needed). The reviewer flags defects per turn using a standard taxonomy. AI can assist (e.g., surface turns likely to have pronunciation issues) but the human makes the final judgment — this is the ground truth.

The skill shows the partition label so the reviewer knows the purpose: "calibration — your scores will become few-shot examples for the LLM judge" vs. "eval — your scores will be compared against automated results." The optional `--partition` flag lets the reviewer focus on one set at a time.

### Defect taxonomy

Aligns with the assertion types in the eval runner so human and automated scores are directly comparable.

| Defect type | Scope |
|---|---|
| **Wrong information** | Factually incorrect response |
| **Pronunciation** | Mispronounced word, number, or name |
| **Timing** | Awkward pause, too fast, interruption |
| **Guardrail violation** | Responded outside configured boundaries |
| **Hallucination** | Fabricated information not in knowledge base |
| **Handoff** | Escalation to human was awkward or unnecessary |
| **Persona** | Tone, empathy, or accent doesn't match configured persona |

### Human baseline record

```
HUMAN BASELINE
├── baseline_id
├── dataset_version       (same dataset the eval runner uses)
├── reviewer              (who scored — for inter-rater tracking)
├── timestamp
├── scores[]              (one per conversation)
│   ├── test_case_id
│   ├── verdict           (pass | fail)
│   ├── defects[]         (per-turn defect flags)
│   └── notes             (nullable)
└── summary
    ├── defect_rate       (flagged turns / total turns)
    └── by_defect_type    (counts per defect type)
```

### Not full coverage

The human doesn't score every conversation in the golden dataset — that would bring us back to the manual testing problem. A sample is enough for validation. Even 20–30 conversations scored by a human gives a meaningful comparison against the automated eval.

---

## 7. Score & Report (`/report`)

Surfaces results and comparisons. This is where the dev sees whether their prompt change helped or hurt.

### Three views

**Run summary** — results from a single `/run` invocation:
- Overall pass rate and score distribution
- Pass rate per scenario category and label
- Failing test cases with assertion details and model explanations
- Cost summary (tokens, API calls, estimated spend)

**Run comparison** — diff between two eval runs (e.g., before and after a prompt change):
- Which test cases flipped (pass → fail or fail → pass)
- Score deltas per assertion type
- Regressions and improvements by scenario category
- "This prompt change improved number pronunciation (+3 passing) but regressed escalation handling (−1 passing)"

**Human vs. automated** — comparison between human baseline and eval run on overlapping test cases:
- Agreement rate: how often human and automated verdicts match
- False negatives: automated passed, human failed — the framework missed a real defect
- False positives: automated failed, human passed — the framework was too strict
- Disagreement details: which test cases, which assertion types, which turns
- This is the validation that the automated eval is trustworthy (G-11)

### How it works

An agent reads eval run records and human baseline records, computes the requested comparison, and generates a self-contained HTML report. The skill opens it in the default browser automatically.

HTML over terminal output because comparison is visual — the dev needs to scan score deltas, spot regressions in a table, and drill into failing test cases. A static HTML file with sortable tables, color-coded pass/fail, and collapsible assertion detail does this without any dashboard infrastructure. No server, no dependencies — just a file the dev can also share with the team.

Reports reference runs and baselines by ID. The HTML is ephemeral — not committed to the repo. The JSON record is the source of truth; `/report` can regenerate the HTML from any stored record at any time.

### Report record

Each report is also an immutable artifact — stored for trend tracking:

```
REPORT
├── report_id
├── type                  (summary | comparison | validation)
├── inputs                (run IDs, baseline IDs used)
├── timestamp
├── results               (the computed metrics and comparisons)
└── provenance
```

---

## 8. Interfaces: skills and developer portal (option)

The engine can be reached two ways. Skills are the baseline. The developer portal is an **option** for the solution review: a web UI where each skill is a module on the page, for teams that prefer a visual workflow or include reviewers who don't use an AI-assisted IDE.

```
┌──────────────────────────────────────────────────────────────────┐
│ Front ends                                                       │
│  ┌──────────────────┐  ┌──────────────────────┐  ┌────────────┐  │
│  │ IDE skills       │  │ Developer portal     │  │ CI / CLI   │  │
│  │ /sync /build ... │  │ one module per skill │  │ (future)   │  │
│  └──────────────────┘  └──────────────────────┘  └────────────┘  │
├──────────────────────────────────────────────────────────────────┤
│ Engine API (same operations for every front end)                 │
│  spec · sync · build · generate · baseline · run · report        │
├──────────────────────────────────────────────────────────────────┤
│ Engine modules → AWS (Connect, S3, CloudWatch, Bedrock, Polly,   │
│ Chime SDK) · Gemini API · records store (local or S3)            │
└──────────────────────────────────────────────────────────────────┘
```

### Portal modules

| Module | Skill | What the page shows |
|---|---|---|
| **Spec** | (reads Terraform) | Scenarios and rubric from `spec.json`, read-only. Terraform remains the source of truth — edits happen in the IaC repo. Highlights scenarios affected by the current plan |
| **Sync** | `/sync` | Flow graph with a timeline per path: agent speech, caller windows, timeouts, barge-in points. Stale-profile warning when the flow hash changed |
| **Build** | `/build` | Conversation inventory: search, filter, tag, and select cases; AI search and classification as a side panel |
| **Generate** | `/generate` | Campaign launcher with dry-run cost, live call status per scenario, and playback of finished calls |
| **Baseline** | `/baseline` | Turn-by-turn transcript with a synced audio player and per-turn defect flags. This is the human eval UI from the product canvas |
| **Run & Report** | `/run`, `/report` | Run history, pass rates, run-to-run diffs, human-vs-automated agreement, drill-down to the failing turn and its audio |

### Deployment options

| | **Local portal** | **Hosted portal** |
|---|---|---|
| How it runs | Engine CLI starts a local web server (`voice-eval ui`) | S3 + CloudFront static app, Cognito auth, API Gateway + Lambda over the engine, records in S3/DynamoDB |
| Who uses it | One developer on their machine | Whole team, including reviewers without dev tools |
| Data | Local records directory, dev's AWS credentials | Shared records in the customer's AWS account |
| Effort and risk | Low — no infrastructure, no security review | Higher — deployable stack (shipped as Terraform), auth, customer security review |

### Skills vs. portal

| | Skills only | Skills + portal |
|---|---|---|
| Best for | Dev iterating on prompts inside the IDE | Visual review: timelines, audio playback, diffs, human scoring |
| AI assistance | Host dev tool's model | Engine calls Bedrock directly (already required for reproducible scoring) |
| Build effort | Lowest | +2–3 weeks local, +4–6 weeks hosted (estimate) |
| Human baseline | CLI + system audio player | Native audio player synced to turns — much faster for reviewers |

**Recommendation:** build skills first on top of the engine API. Add the local portal, starting with the Baseline and Report modules where a visual UI helps most. Move to the hosted portal only when multiple reviewers or teams need shared access.

---

## 9. Shared data model

The test case schema is the engine's contract — not owned by any single skill. Both `/build` and `/generate` produce test cases in this format; `/run` consumes them uniformly regardless of origin. The `origin` field and nullable blocks differentiate the two sources.

### Test case schema

```
TEST CASE
├── test_case_id
├── origin                (curated | generated)
├── available_sources[]   ("recording", "transcript", "trace")
├── scenario
│   ├── description
│   ├── category          (happy-path, edge-case, adversarial)
│   ├── scenario_label
│   ├── spec_ref          (nullable — Terraform scenario key + spec hash)
│   ├── expected          (nullable — must_invoke / must_not from the spec)
│   ├── notes             (nullable)
│   └── caller_turns[]    (nullable — generated scenarios only)
├── generation            (nullable — generated calls only)
│   ├── eval_run_id
│   ├── persona
│   ├── timing_profile_id
│   └── agent_version     (spec hash + git commit of the agent IaC)
├── evidence
│   ├── conversation_id   (nullable)
│   ├── recording_uri     (nullable)
│   ├── transcript        (nullable — PII-redacted)
│   └── execution_trace   (nullable)
├── size_metadata         (word count, duration, event count)
├── partition              (calibration | eval)
├── pii_redaction_tier
└── provenance
```

### Origin differences

| Field | `/build` (curated) | `/generate` (generated) |
|---|---|---|
| `origin` | `curated` | `generated` |
| `generation` | `null` | populated (eval_run_id, persona, timing_profile_id, agent_version) |
| `spec_ref` | `null` (or populated if spec used for pre-tagging) | populated (Terraform scenario key + spec hash) |
| `caller_turns[]` | `null` | populated (what the simulated caller said) |
| `evidence` | From production S3/CloudWatch | From test instance S3/CloudWatch |

---

## PII handling (cross-cutting)

**Rule: no unredacted PII reaches any model, AI tool, or persisted dataset.**

PII redaction is mandatory for dataset generation — the framework will not snapshot content without it. But the redaction provider is pluggable: the dev chooses which provider fits their environment.

### Redaction providers

The framework supports pluggable PII redaction providers. Each provider implements the same contract (accept text, return redacted text with entity annotations). The dev configures which provider to use per deployment.

| Provider | Text | Audio | Best for |
|---|---|---|---|
| **Contact Lens** | Pre-redacted transcript | PII segments replaced with silence | Connect deployments — zero extra work, covers both text and audio automatically post-call |
| **Amazon Comprehend** | On-demand API redaction | No | Fallback for content Contact Lens doesn't cover (CloudWatch traces, non-Connect sources). 100 KB/request limit — oversized transcripts chunked automatically |
| **Presidio** (future) | On-demand, self-hosted | No | Teams needing no cloud dependency, custom entity recognizers, or on-prem requirements |

**Layered approach:** Contact Lens pre-redacted artifacts are used when available (cheapest, covers audio). Comprehend handles everything else. The framework checks for pre-redacted content first, falls back to the configured provider.

### Where PII appears

| Stage | PII handling |
|---|---|
| **Data collection** | Metadata travels freely. Content redacted at fetch time via the configured provider. Per-phase detail in `/build` PII subsection above. |
| **Flow sync** | Uses timing offsets and block timestamps only — no transcript content leaves the measure step. |
| **Generated calls** | Caller personas use synthetic data, so audio doesn't need redaction and number readback can be scored. Transcripts and traces are still redacted in case the test backend returns real data. |
| **Eval runner** | Receives only redacted content from the dataset. Models never see raw PII. |
| **Human baseline** | Reviewer sees redacted transcripts and hears redacted audio (where available). |
| **Reporting** | Works on scores and verdicts, not raw content. No PII exposure. |

### Entity types

Configurable per deployment. Default set covers names, addresses, phone numbers, account numbers, SSNs, and credit card numbers. Teams narrow or extend based on their compliance requirements. The entity configuration is passed to whichever provider is active.

### Redaction strategy

Placeholder tokens (`[NAME]`, `[PHONE]`, `[SSN]`) rather than synthetic values. Simpler, auditable, and avoids introducing false content into the evaluation dataset. All providers normalize to the same token format regardless of their native output.

**Trade-off:** the LLM judge can't evaluate whether the agent addressed the caller by name correctly. Acceptable — name usage is a persona concern, not a correctness concern, and can be checked via the execution trace instead.

### Audio redaction

Only Contact Lens provides audio redaction today. When no audio redaction is available, audio is blocked and voice quality assertions are skipped. The scorer must distinguish Contact Lens redaction silence from actual timing defects.

### Failure policy

Redaction is a gate, not best-effort. If the configured provider is unavailable or errors on a given artifact, that artifact is excluded — not silently degraded. See `/build` PII subsection for how this plays out per pipeline phase.

---

## End-to-end flow

**Initial setup** (once per agent / dataset version):

| Step | Skill / tool | What happens |
|---|---|---|
| 1 | Terraform | Add the `voice_eval` module to the agent's IaC: target, rubric, scenarios. `terraform apply` publishes `spec.json`. |
| 2 | `/sync` | Build the timing profile for the agent's flow. |
| 3 | `/build` | Build golden dataset from production (collect → merge → inventory → snapshot). Partitions into calibration and eval sets. |
| 4 | `/baseline` | Human scores calibration cases (few-shot examples for LLM judge) + a sample of eval cases (comparison baseline). |

**Inner loop** (every agent change):

| Step | Skill / tool | What happens |
|---|---|---|
| 5 | Terraform | Change the agent (prompt, flow, Lambda) and, if needed, its scenarios or rubric in the same PR. Apply to the test instance. |
| 6 | `/sync` | Only if the flow changed — refresh the timing profile. |
| 7 | `/generate` | Place simulated calls for affected scenarios (or the full suite before release). |
| 8 | `/run` | Score generated calls and golden cases — calibration cases as few-shot context. |
| 9 | `/report` | Did the change help or hurt? Compare against the previous run: regressions and improvements by scenario. |

**Periodic maintenance:**

| Step | Skill | What happens |
|---|---|---|
| 10 | `/report` | Validate: does the automated eval agree with the human baseline? |
| 11 | `/build` → `/baseline` | Collectors find new production conversations. Dev picks cases to add, scores new calibration + eval sample. The scenario expander can propose new Terraform scenarios from them. |

Steps 5–9 are the fast loop. Steps 10–11 are occasional. Every step is also available as a module in the developer portal if that option is adopted (§8).

---

## AWS Well-Architected alignment

The architecture maps to the six pillars of the AWS Well-Architected Framework. This section summarizes what is already covered and where deployment-time decisions are needed.

### Operational Excellence

**Covered:** Infrastructure as code (Terraform spec, §1). Immutable versioned outputs across all skills. Clear operational playbook (end-to-end flow). Shared collector contract with retry and partial-failure handling. Errors and failures are recorded in the same immutable deliverables the framework already produces — no separate monitoring infrastructure needed:

- `/build` records: failed collectors produce partial entries; failed redaction excludes artifacts with a logged reason
- `/generate` records: each call carries an `outcome` field (`goal_met | goal_failed | turn_limit | timeout | transport_error`) and cost
- `/run` records: each assertion produces a `verdict` (`pass | fail | inconclusive`) with `model_metadata` (model ID, latency, token usage)
- `/report` surfaces all of the above — the dev sees collector failures, call outcomes, scoring issues, and regressions in the same report they already read

**Deployment-time:** External alerting (e.g., CloudWatch Alarms on framework errors) is a future extension for teams running the framework in CI or the hosted portal, where no one is watching the output interactively.

### Security

**Covered:** PII redaction as a gate, not best-effort — artifacts that fail redaction are excluded (§3, PII handling). Test-only allowlist enforcement on `/generate` — the orchestrator refuses to dial anything not in `spec.json` `target`. Synthetic caller data avoids real PII in generated calls. Auth delegated to individual collectors, keeping the framework from becoming a credential store.

**Deployment-time:** Prescribe secrets management for Gemini API keys, Bedrock credentials, and Connect access tokens (AWS Secrets Manager or Parameter Store). For the hosted portal option, add VPC endpoints for S3/CloudWatch/Bedrock calls and WAF on the CloudFront distribution. Data retention policies per customer compliance requirements.

### Reliability

**Covered:** Graceful degradation as a shared principle — missing evidence reduces assertion coverage, doesn't break runs. Staleness detection on timing profiles (content hash). Collector retry (3 retries, exponential backoff). Partial failure handling in `/build` (failed artifacts excluded, build continues).

**Deployment-time:** For local storage, document the single-point-of-failure trade-off and recommend periodic backup of the records directory. Future extensions: circuit breakers for external API calls during long-running operations, and resume-from-last-scored for partially-completed runs.

### Performance Efficiency

**Covered:** Parallel execution (collectors, scoring, campaign calls). Change-aware test selection runs only affected scenarios. Size metadata for token budget planning and chunking. Right model for the job (Gemini for audio, Bedrock for text).

**Deployment-time:** Consider result caching for recordings scored identically across runs (same recording + same rubric version = cached score). Address cold start for the portal's Lambda backend and Step Functions orchestrator in `/generate`.

### Cost Optimization

**Covered:** Explicit cost model with per-run estimates (§5). Dry-run mode shows cost before execution. Budget controls on `/generate` campaigns and `/run` token spend. Tiered transport options (voice calls for regression suite, text fast lane for iteration). Contact Lens reuse at $0 incremental.

**Deployment-time:** Add cost allocation tags to framework-created AWS resources so enterprise customers can track framework costs in their account. At scale (thousands of recordings), consider sampling strategies to reduce scoring volume while maintaining statistical confidence.

### Sustainability

**Covered:** Targeted execution through change-aware selection. Metadata-before-content in collectors (full evidence fetched only for selected cases). Right-sized scoring via size tracking.

No significant gaps at this scale.

---

## Open questions

1. ~~**Cross-account access**~~ — Resolved. Authentication is the collector's responsibility, not the framework's. Each collector handles its own login — via MCP browser-based login with user credentials, tokens, or whatever the source requires. This keeps the framework extensible: a new collector for a different account or provider just brings its own auth.
2. ~~**Mixed-source datasets**~~ — Resolved. Multiple collectors feed into a single dataset by design — that's the point of the merge phase. Each collector contributes one evidence type from one source; merge correlates them by conversation ID. One constraint: a dataset uses a single correlation strategy (path-based ID, manifest, etc.) to keep merge deterministic. Mixing correlation strategies within one dataset risks ambiguous matches.
3. ~~**Inter-rater reliability**~~ — Resolved. Single reviewer for now. The baseline is scored infrequently (initial calibration + occasional refresh), so multi-reviewer agreement and conflict resolution aren't worth the investment at this scale. Revisit if the team grows or baseline frequency increases.
4. ~~**Gemini latency and cost**~~ — Resolved. Gemini tokenizes audio at ~32 tokens/second (~1,920 tokens/min). At Flash-tier pricing (~$0.002/min of audio), a 200-recording run with 3-min average conversations costs ~$1.15. Latency is seconds per recording — parallel scoring keeps wall-clock time manageable. Cost is negligible at this scale; 9.5-hour per-prompt limit is well above any single conversation.
5. ~~**Assertion extensibility**~~ — Addressed by the score matrix: devs add entries to the Terraform `rubric` block, no code changes needed.
6. **Caller transport** (G-16) — Three options post re:Invent 2026: (A) Chime PSTN if account has access (closed to new customers Oct 2026), (B) WebRTC, (C) Connect Testing & Simulation APIs. Spike compares audio fidelity, barge-in, engineering effort, cost, and whether C produces usable S3 recordings.
7a. **Connect Testing & Simulation positioning** — Connect's native testing covers flow correctness with a synthetic customer but not voice quality. The G-16 spike decides: wrap the native APIs (saves transport engineering) or build standalone (more control).
7. ~~**Terraform coverage of Connect AI agents**~~ (G-17) — Reframed: not a blocker. Where Connect AI agent resources aren't in the `aws` or `awscc` providers, `covers` falls back to plain string IDs — the same mechanism the platform-agnostic boundary uses. Change-aware selection loses precision (those scenarios run unconditionally), but the spec validates, calls run, and scoring works. Desk research still useful to know which resources get the full experience.
8. **Developer portal** (G-18) — Adopt the portal option for MVP (local only), or skills only? Decide at solution review.
9. ~~**Timing profile accuracy**~~ (G-19) — Reframed: not a pre-build spike. Sample size depends on actual variance in real contact timing data, only discoverable by building `/sync` and running it against real flows. Tuning target during `/sync` development: build the extraction, run at 10/20/30 contacts per path, see where p95 stabilizes. Configured-only profiles validated by placing test calls during the same build.
10. **Caller realism** — Does an LLM caller produce defects representative of real callers? Check by comparing defect types found in generated calls vs. the golden production set.

## Future extensions

- **Stratified sampling** — automated dataset refresh for high-volume production
- **CI/CD integration** — run `/generate` + `/run` automatically on Terraform PRs, with the report attached to the PR
- **Coverage analysis** — map Terraform scenarios against flow paths found by `/sync` to show untested branches
- **Hosted portal** — shared team deployment of the developer portal (§8)
- **Trend dashboard** — historical view of eval scores across agent versions
