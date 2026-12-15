const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, HeadingLevel, BorderStyle, ShadingType,
  PageBreak, Footer,
} = require("docx");
const fs = require("fs");

const DARK_BLUE = "002FAF";
const BLUE = "0C62FB";
const CYAN = "1BE1F2";
const WHITE = "FFFFFF";
const LIGHT_GRAY = "E6E6E6";
const TINT = "E6EFFF";
const INK = "111111";
const GRAY = "666666";
const FONT = "Arial";
const TABLE_WIDTH = 9360;

function t(text, opts = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size || 22,
    bold: opts.bold || false,
    italics: opts.italics || false,
    color: opts.color || INK,
    ...(opts.break ? { break: opts.break } : {}),
  });
}

function p(text, opts = {}) {
  const runs = typeof text === "string" ? [t(text, opts)] : text;
  return new Paragraph({
    children: runs,
    spacing: { after: opts.after ?? 120, before: opts.before ?? 0, line: opts.line ?? 276 },
    alignment: opts.alignment || AlignmentType.LEFT,
    ...(opts.heading ? { heading: opts.heading } : {}),
    ...(opts.indent ? { indent: opts.indent } : {}),
    ...(opts.shading ? { shading: { type: ShadingType.CLEAR, fill: opts.shading } } : {}),
  });
}

function sectionHeading(text) {
  return new Paragraph({
    children: [t(text, { bold: true, size: 28, color: DARK_BLUE })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: BLUE } },
  });
}

function subHeading(text) {
  return new Paragraph({
    children: [t(text, { bold: true, size: 24, color: BLUE })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
  });
}

function labelLine(label, text) {
  return new Paragraph({
    children: [t(label, { bold: true }), t("  " + text)],
    spacing: { after: 80 },
  });
}

function cell(text, opts = {}) {
  const runs = typeof text === "string"
    ? [new Paragraph({ children: [t(text, { size: opts.fontSize || 20, bold: opts.bold || false, color: opts.color || INK })], spacing: { after: 40, before: 40 } })]
    : [new Paragraph({ children: text, spacing: { after: 40, before: 40 } })];
  return new TableCell({
    children: runs,
    width: { size: opts.width || 2000, type: WidthType.DXA },
    shading: opts.shading ? { type: ShadingType.CLEAR, fill: opts.shading } : undefined,
    verticalAlign: "center",
  });
}

function makeTable(headers, rows, colWidths) {
  return new Table({
    width: { size: TABLE_WIDTH, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({
        children: headers.map((h, j) =>
          cell(h, { width: colWidths[j], bold: true, shading: DARK_BLUE, color: WHITE })
        ),
      }),
      ...rows.map((row, i) =>
        new TableRow({
          children: row.map((val, j) =>
            cell(val, { width: colWidths[j], shading: i % 2 === 0 ? TINT : WHITE, fontSize: 18 })
          ),
        })
      ),
    ],
  });
}

// --- NON-GOALS TABLE ---
const NG_COL = [3000, 6360];
const nonGoalsTable = makeTable(
  ["Non-goal", "Why it's out"],
  [
    ["Replace manual testing entirely", "The framework augments human judgment — humans score calibration cases, validate automated results, and handle subjective quality calls."],
    ["Support non-voice channels", "Text-based testing is covered by existing tools (DeepEval, AgentCore). This framework's differentiation is voice-native evaluation."],
    ["General-purpose AI eval framework", "The framework orchestrates voice-specific testing. General evaluation is handled by pluggable components."],
    ["Test non-Connect platforms in MVP", "Connect is the first target. Adding another platform means writing new collectors and transport, not rebuilding the engine. No AWS lock-in in the core."],
    ["Tool specific to ACXD", "The framework tests any Connect voice agent regardless of how it was built. The testing surface is the flow and its artifacts, not the authoring tool."],
    ["Replace Connect's native Testing & Simulation", "Connect (re:Invent 2026) has built-in flow correctness testing with a synthetic customer. We score voice quality on actual audio, which Connect doesn't evaluate. The framework may wrap the native APIs but doesn't rebuild what they already do."],
    ["Automate full CI/CD pipeline", "MVP is developer-driven. CI/CD integration is a future extension."],
    ["Production monitoring or alerting", "Testing tool for the dev cycle. Surfaces errors in its own records/reports, but doesn't watch live production agents."],
    ["Pool customer data across engagements", "Each engagement's data stays with that customer. The moat is in framework design and team know-how."],
  ],
  NG_COL
);

// --- USE CASES TABLE ---
const UC_COL = [600, 4760, 1600, 600];
const useCasesTable = makeTable(
  ["ID", "Use case", "Persona", "First"],
  [
    ["UC-1", "As a dev lead, I want to run automated voice quality tests after changing a prompt so that I know if pronunciation, timing, or tone regressed.", "Rosa", "★"],
    ["UC-2", "As a dev lead, I want to define test scenarios and scoring rubrics in Terraform next to my agent.", "Rosa", ""],
    ["UC-3", "As a dev lead, I want to build a golden dataset from production recordings.", "Rosa", ""],
    ["UC-4", "As a reviewer, I want to score conversations by listening and flagging defects for calibration and baseline.", "Rosa/Alex", ""],
    ["UC-5", "As a dev lead, I want to compare two eval runs side by side.", "Rosa", ""],
    ["UC-6", "As a dev lead, I want simulated callers to place real calls into my test instance.", "Rosa", ""],
  ],
  UC_COL
);

// --- REQUIREMENTS TABLE ---
const FR_COL = [600, 3200, 600, 1360, 3600];
const frTable = makeTable(
  ["ID", "Requirement", "Pri", "Traces to", "How we'll verify"],
  [
    ["FR-1", "Collect production recordings, transcripts, and traces from Connect S3/CloudWatch into a structured inventory", "Must", "PC-4, UC-3", "50+ contacts; all evidence types found and merged"],
    ["FR-2", "PII-redact all content before dataset entry — gate, not best-effort", "Must", "PS-05", "Review 20 conversations; no PII leaks; failed artifacts excluded"],
    ["FR-3", "Partition dataset into calibration and eval sets with reproducible seed", "Must", "Arch §3", "Re-run with same seed; identical split"],
    ["FR-4", "Present conversations to reviewer for per-turn defect scoring with audio", "Must", "PC-4, UC-4", "10 conversations scored in under 100 minutes"],
    ["FR-5", "Score via Gemini (audio) and Bedrock (text) with calibration few-shot context", "Must", "G-15, UC-1", "50 test cases; correct model routing; structured scores"],
    ["FR-6", "Produce immutable eval run records with spec hash, git commit, model IDs", "Must", "Arch §5", "Identical inputs + config produce consistent scores"],
    ["FR-7", "Generate HTML reports: run summary, comparison, human vs. automated", "Must", "PC-4, UC-5", "Dev understands what changed in under 2 minutes"],
    ["FR-8", "Terraform module: scenarios, rubrics, expected outcomes; validate at plan time", "Must", "PC-4, UC-2", "Invalid inputs fail at plan time; spec.json well-formed"],
    ["FR-9", "Build timing profile: parse flow graph, sample p50/p95 per turn per path", "Must", "Arch §2", "Profile windows match manual review of same recordings"],
    ["FR-10", "Place simulated calls with AI caller following scenario briefs and timing", "Must", "PC-4, UC-6", "20-call campaign; contacts tagged; caller on-goal"],
    ["FR-11", "Expand scenarios into caller briefs with deterministic seeds", "Must", "Arch §4", "3 personas × 20 variations = 60 briefs; reproducible"],
    ["FR-12", "Safety: allowlist-only dialing, budget limits, dry-run cost estimation", "Must", "PS-05", "Non-allowlisted number refused; budget enforced"],
    ["FR-13", "Change-aware test selection via Terraform plan", "Nice", "Arch §1", "Changed Lambda triggers only matching scenarios"],
    ["FR-14", "Mine golden dataset to propose new test scenarios", "Nice", "Arch §4", "Proposed scenarios are relevant; dev accepts/rejects"],
    ["FR-15", "Developer portal (local): web UI with audio player for baseline module", "Nice", "G-18", "Pending G-18 decision"],
  ],
  FR_COL
);

// --- NFR TABLE ---
const NFR_COL = [700, 4260, 600, 1600, 2200];
const nfrTable = makeTable(
  ["ID", "Requirement", "Pri", "Traces to", "How we'll verify"],
  [
    ["NFR-1", "No unredacted PII reaches any model, AI tool, or persisted dataset", "Must", "PS-05", "End-to-end audit with synthetic PII patterns"],
    ["NFR-2", "Eval run cost within 10% of dry-run estimate for 200 cases", "Must", "Arch §5", "Compare actual vs. projected spend"],
    ["NFR-3", "Score consistency: ≥90% verdict agreement on repeated runs (tuning target)", "Must", "G-11, PC-8", "Score 20 conversations 5× each; measure agreement"],
    ["NFR-4", "Platform-extensible: new platform = new collectors + transport only. No AWS lock-in in core", "Must", "SME interviews", "Verify no Connect-specific deps in scoring/reporting/spec"],
  ],
  NFR_COL
);

// --- AI BEHAVIOR TABLE ---
const AI_COL = [600, 3200, 2960, 2600];
const aiTable = makeTable(
  ["ID", "AI behavior required", "How evaluated", "Pass rule"],
  [
    ["AI-1", "Caller stays on-goal, handles timeouts gracefully, never reveals it's an AI", "Review caller turns against briefs", "TBD during build"],
    ["AI-2", "Caller ends call correctly — no infinite loops; timeouts are deliberate only", "Check outcome field on generated calls", "TBD during build"],
    ["AI-3", "Scoring judge doesn't hallucinate defects; grounded by calibration examples", "Compare explanations against evidence", "TBD during build"],
    ["AI-4", "Scoring prompts separate instructions from user data (prompt hygiene)", "Review prompt structure", "Structural separation verified"],
  ],
  AI_COL
);

// --- METRICS TABLE ---
const MET_COL = [1800, 1000, 1600, 1600, 1000, 2360];
const metricsTable = makeTable(
  ["Metric", "Category", "Baseline", "Target", "By when", "How measured"],
  [
    ["Test scenarios per agent", "Adoption", "~100 manual calls/change (Julian 2026-11-25)", "1,000+ automated", "End MVP", "Count automated vs. manual"],
    ["Time to test a change", "Efficiency", "Hours (simple) to days (complex) per change (Julian 2026-11-25)", "Minutes per change (80%+ cut)", "End MVP", "Wall-clock: manual test cycle vs. framework inner loop"],
    ["Score consistency", "Reliability", "Determined empirically during /run build (G-11)", "≥0.90 verdict agreement", "During build", "Pass same recordings N times; measure verdict variance. Tuning target"],
    ["Edge/adversarial coverage", "Quality", "Near zero (manual can't cover long tail)", "50+ adversarial/edge scenarios", "End MVP", "Count adversarial and edge-case scenarios in Terraform spec executed per run"],
    ["Human eval throughput", "Baseline", "N/A", "50 recordings scored/hr via /baseline", "During build", "Measure time per conversation in reviewer sessions"],
    ["False negatives (guardrail)", "Quality", "Qualitative — Julian confirmed voice issues regularly escape manual testing (G-14)", "≤5% false negative rate", "Post-MVP", "Framework scores run → human reviews sample → (framework-pass ∩ human-fail) / total human-fail"],
    ["Defect rate", "Quality", "TBD — human eval UI during build", "Trend downward across agent iterations", "Post-MVP", "Flagged defect turns / total turns, tracked per agent version"],
  ],
  MET_COL
);

// --- DEPENDENCIES TABLE ---
const DEP_COL = [2600, 1000, 1200, 4560];
const depsTable = makeTable(
  ["Dependency", "Owner", "Status", "Impact if late"],
  [
    ["Connect test instance with Contact Lens, deployed agent, phone number, recent traffic", "Julian/Pod", "✅ Available — Julian's ACXD \"Any Company Insurance\" (~1hr setup). Collectors confirmed compatible with ACXD artifacts (G-09)", "Low risk — environment available. Verify Contact Lens enabled during setup"],
    ["Gemini API access for audio evaluation", "Pod", "✅ Capability validated — spike completed Dec 2026. API access to be secured before build", "Gemini successfully evaluated tone, pronunciation, and language from audio (spike: identified \"frustrated\" tone with elevated pitch, English/Spanish code-switching, scored across dimensions). Cross-cloud dependency is narrow (one assertion type). API access straightforward"],
    ["Bedrock API access with pinned model IDs", "Pod", "Available via Slalom AWS account", "Low risk — standard access"],
    ["Transport spike (G-16) completed before /generate build", "Adrian", "Open", "Blocks largest build phase (10–15 days). Must resolve before January"],
    ["Early adopter identified (G-10)", "Jamie/Jake", "Open", "Affects who we validate with. MVP can proceed but feedback loop weaker"],
  ],
  DEP_COL
);

// --- RISKS TABLE ---
const RISK_COL = [3200, 700, 700, 3560, 1200];
const risksTable = makeTable(
  ["Risk", "Like.", "Impact", "Mitigation", "Gap"],
  [
    ["✅ Gemini can't reliably evaluate voice quality from audio — scores are inconsistent or miss subtle defects", "Low", "Low", "✅ Spike validated (Dec 2026): Gemini identified \"frustrated\" tone with elevated pitch, English/Spanish code-switching, pronunciation issues, and scored (pronunciation: 5, tone: 4, pace: 4, clarity: 5). Adrian's prior work confirmed language accuracy. Risk de-risked.", "Validated (G-13)"],
    ["PII leaks into dataset despite redaction gate", "Low", "High", "Layered redaction (Contact Lens + Comprehend fallback), gate policy (failed redaction = excluded), manual audit during /build validation", "NFR-1"],
    ["Transport spike reveals no option works well for simulated calls", "Low", "High", "Three options post re:Invent: Chime PSTN (if account has access), WebRTC, Connect Testing & Simulation APIs. Text API fast lane as fallback; defer full voice to Phase 2 if needed", "G-16"],
    ["Score consistency (G-11) floor is too low for trust", "Med", "Med", "Tuning target during build; multiple levers (temp, prompt, few-shot). If floor unacceptable for one type, that type falls back to human-only", "G-11"],
    ["Connect test environment not available in time for Jan build start", "Low", "High", "✅ Julian's ACXD environment available (~1 hr setup). Hotel workshop CloudFormation as additional backup", "—"],
    ["Part-time capacity (10 hrs/wk) stretches timeline beyond stakeholder patience", "Med", "Med", "MVP/Phase 2 split already designed; cut to 4 skills if needed", "—"],
  ],
  RISK_COL
);

// --- MVP SCOPE TABLE ---
const MVP_COL = [2400, 4560, 2400];
const mvpTable = makeTable(
  ["Requirements", "What", "Validation days"],
  [
    ["FR-1, FR-2, FR-3", "/build — collectors, merge, PII redaction, snapshot, partitioning", "3–4"],
    ["FR-4", "/baseline — human reviewer scoring flow", "1"],
    ["FR-5, FR-6, NFR-3", "/run — hybrid scoring, calibration, consistency tuning (spike required prompt iteration)", "6–8"],
    ["FR-7", "/report — HTML reports, three views", "3"],
    ["", "Integration", "1"],
    ["", "MVP total", "~14–17 days"],
  ],
  MVP_COL
);

// --- BUILD THE DOCUMENT ---
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT, size: 22, color: INK },
        paragraph: { spacing: { after: 120, line: 276 } },
      },
      heading1: {
        run: { font: FONT, size: 28, bold: true, color: DARK_BLUE },
        paragraph: { spacing: { before: 360, after: 160 }, keepNext: true },
      },
      heading2: {
        run: { font: FONT, size: 24, bold: true, color: BLUE },
        paragraph: { spacing: { before: 240, after: 100 }, keepNext: true },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, bottom: 1080, left: 1440, right: 1440 },
        },
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              children: [t("Slalom  ·  Accelerator Solution Design  ·  Step 4 of 5", { size: 16, color: GRAY })],
              alignment: AlignmentType.CENTER,
              border: { top: { style: BorderStyle.SINGLE, size: 1, color: LIGHT_GRAY, space: 4 } },
            }),
          ],
        }),
      },
      children: [
        // ===== COVER PAGE =====
        p("PRODUCT REQUIREMENTS DOCUMENT  ·  STEP 4 OF 5", { size: 18, color: BLUE, bold: true, after: 60 }),

        new Paragraph({
          children: [t("AI Voice Testing", { bold: true, size: 52, color: DARK_BLUE })],
          spacing: { after: 40 },
        }),
        new Paragraph({
          children: [t("Product Requirements Document", { bold: true, size: 36, color: BLUE })],
          spacing: { after: 240 },
        }),

        labelLine("Pod:", "Daniel Puerta, Adrian Gutierrez Rodriguez"),
        labelLine("Date:", "December 15, 2026"),
        labelLine("Status:", "Ready for review"),
        labelLine("Readiness:", "Ready with gap (1) — G-10 early adopters only. Riskiest assumption validated."),
        labelLine("Platform:", "AWS (Amazon Connect)"),
        labelLine("Value play:", "Customer efficiency"),
        p("", { after: 200 }),

        // Problem + UVP callout
        new Paragraph({
          children: [t("PROBLEM", { bold: true, size: 18, color: CYAN })],
          spacing: { before: 0, after: 60 },
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
        }),
        new Paragraph({
          children: [
            t("Dev leads building voice agents in Amazon Connect struggle to test at scale because every voice response must be heard by a human — capping test volume and leaving edge cases uncovered.", { size: 22, color: WHITE }),
          ],
          spacing: { before: 0, after: 120 },
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
        }),
        new Paragraph({
          children: [t("UVP", { bold: true, size: 18, color: CYAN })],
          spacing: { before: 0, after: 60 },
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
        }),
        new Paragraph({
          children: [
            t("One automated framework to generate, execute, and score voice agent tests at scale — so teams catch pronunciation, timing, and conversational defects before customers hear them.", { size: 22, bold: true, color: WHITE }),
          ],
          spacing: { before: 0, after: 200 },
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
        }),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 1 =====
        sectionHeading("1 · Problem and Context"),
        p([t("Problem statement: ", { bold: true }), t("Dev leads building voice agents in Amazon Connect struggle to test and validate agent behavior at scale because every voice response must be heard by a human to evaluate pronunciation, timing, and conversational quality — capping test volume and leaving adversarial and edge cases uncovered.")]),
        p(""),
        p([t("Why now: ", { bold: true }), t("Enterprises are rapidly shifting from scripted IVR to agentic voice. Testing complexity has exploded — agents handle open-ended conversations, not fixed decision trees. Julian's team makes up to 100 manual calls per change, taking hours to days. Slalom sees high demand and low capacity in voice AI delivery.")]),
        p(""),
        p([t("Solution summary: ", { bold: true }), t("Six capabilities backed by a shared core engine. Hybrid model split: Gemini for audio quality, Bedrock for text assertions. Tests declared in Terraform next to the agent. Developers reach the engine through skills (Claude Code, Kiro) or an optional developer portal.")]),

        // ===== SECTION 2 =====
        sectionHeading("2 · Goals and Non-Goals"),
        subHeading("Goals"),
        p([t("1. ", { bold: true }), t("Increase test volume by an order of magnitude — from ~100 manual calls to 1,000+ automated scenarios.")]),
        p([t("2. ", { bold: true }), t("Reduce test cycle time from hours/days to minutes.")]),
        p([t("3. ", { bold: true }), t("Catch voice-specific defects before customers hear them — pronunciation, timing, cadence, tone, persona.")]),
        p([t("4. ", { bold: true }), t("Validate automated scoring against human judgment — calibration + ongoing comparison.")]),
        p(""),
        subHeading("Non-Goals"),
        nonGoalsTable,

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 3 =====
        sectionHeading("3 · Users and Use Cases"),
        subHeading("Personas"),
        p([t("Rosa, dev lead (primary): ", { bold: true }), t("Builds and maintains voice agents in Connect. On a Slalom engagement, also onboards the framework. The framework must work as a single-person workflow.")]),
        p([t("Alex, QA reviewer (optional): ", { bold: true }), t("On larger teams, scores conversations for the human eval baseline. On smaller teams, Rosa does this herself.")]),
        p(""),
        subHeading("Use Cases"),
        useCasesTable,

        // ===== SECTION 4 =====
        sectionHeading("4 · Requirements"),
        subHeading("Functional Requirements"),
        frTable,
        p(""),
        subHeading("Non-Functional Requirements"),
        nfrTable,
        p(""),
        subHeading("AI Behavior"),
        p("The framework uses AI in two roles: simulated caller agent and LLM scoring judge.", { italics: true, color: GRAY }),
        aiTable,

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 5 =====
        sectionHeading("5 · Success Metrics"),
        metricsTable,
        p(""),
        p([t("Primary metric for solution review: ", { bold: true }), t("Time to test a voice agent change.")]),
        p([t("Guardrail: ", { bold: true }), t("False negative rate — the framework must not give false confidence by passing conversations a human would fail.")]),

        // ===== SECTION 6 =====
        sectionHeading("6 · Risks and Dependencies"),
        subHeading("Dependencies"),
        depsTable,
        p(""),
        subHeading("Risks"),
        risksTable,
        p(""),
        new Paragraph({
          children: [t("✅ Riskiest assumption: Gemini can reliably evaluate voice quality from audio — VALIDATED", { bold: true, size: 22, color: WHITE })],
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
          spacing: { before: 120, after: 60 },
        }),
        new Paragraph({
          children: [t("Spike completed (Dec 2026): Gemini successfully identified tone (\"frustrated\" with elevated pitch and sharp articulation), pronunciation issues, language (English/Spanish code-switching), and scored across dimensions (pronunciation: 5, tone: 4, pace: 4, clarity: 5). Adrian's prior work confirmed language accuracy. Risk de-risked.", { size: 22, color: WHITE })],
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
          spacing: { before: 0, after: 200 },
        }),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 7 =====
        sectionHeading("7 · MVP Scope and Open Questions"),
        p([t("Capacity: ", { bold: true }), t("2 builders × 5 hrs/wk × 26 wks (Jan–June) = 260 hrs")]),
        p([t("Must-have estimate (targeted at Julian's ACXD flow): ", { bold: true }), t("Full scope: ~26–34 days × 8 hrs = ~208–272 hrs — fits capacity. MVP (4 skills): ~14–17 days × 8 hrs = ~112–136 hrs (~43–52% of capacity).")]),
        p(""),
        subHeading("In MVP (4 skills — score existing recordings)"),
        mvpTable,
        p(""),
        subHeading("Later (Phase 2) — generate and score new calls"),
        p("FR-8 (Terraform module): 1 day — Useful but not required; MVP can read hand-written spec.json", { indent: { left: 360 } }),
        p("FR-9 (/sync — timing profiles): 3–4 days — Only needed for /generate", { indent: { left: 360 } }),
        p("FR-10, FR-11, FR-12 (/generate — voice caller): 7–10 days — Largest phase; needs transport spike (G-16) resolved", { indent: { left: 360 } }),
        p("FR-13 (change-aware test selection) — nice-to-have, depends on Terraform module", { indent: { left: 360 } }),
        p("FR-14 (scenario mining) — nice-to-have", { indent: { left: 360 } }),
        p("FR-15 (developer portal) — deferred; skills-only for MVP (G-18 closed, Julian validated Dec 2026)", { indent: { left: 360 } }),
        p([t("Phase 2 total: ~12–17 days", { bold: true })], { indent: { left: 360 } }),
        p(""),
        subHeading("Out"),
        p("Non-Connect platforms, CI/CD integration, hosted portal, production monitoring", { indent: { left: 360 } }),
        p(""),
        subHeading("MVP Demo / Definition of Done"),
        p("Run /build on a real Connect environment → human scores calibration cases via /baseline → /run scores the eval set using Gemini (audio) + Bedrock (text) → /report shows pass rates, failing assertions, and human vs. automated agreement. The demo shows: \"here's a conversation where the agent mispronounced an account number — the human caught it, and so did the framework.\""),
        p(""),
        subHeading("Open Questions"),
        p("[ ] Who are the early adopters? — Owner: Jamie/Jake (G-10). Julian's ACXD lab projects available as internal target."),
        p("[ ] Transport: Chime PSTN (if account has access), WebRTC, or Connect Testing & Simulation APIs? — Owner: Adrian (G-16)"),
        p("[x] Developer portal in MVP or skills only? — ✅ Closed: skills-only for MVP, portal deferred to Phase 2 (G-18, Julian validated Dec 2026)"),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== READINESS GATE =====
        sectionHeading("Solution Review Readiness"),
        p([t("[x]", { bold: true, color: BLUE }), t(" Problem, why now and UVP consistent across Steps 1, 2 and 4")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Goals, metrics and dependencies fit the accelerator profile")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Non-goals are written down, not implied")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Must-haves are split from nice-to-haves")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Every requirement traces to the problem and has a verification")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Success metrics have baseline/target/date or dated measurement plan")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" MVP fits capacity (math shown) and ends in a demo")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Open questions have an owner; riskiest assumption has a de-risk plan")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Requirements are consistent with the Step 3 architecture")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Gaps log: G-18 closed (skills-only for MVP, Julian validated Dec 2026). G-09 closed (ACXD collectors compatible). Open: G-10 only")]),
        p(""),
        new Paragraph({
          children: [t("Readiness: Ready with gap (1)", { bold: true, size: 24, color: WHITE })],
          shading: { type: ShadingType.CLEAR, fill: BLUE },
          indent: { left: 180, right: 180 },
          spacing: { before: 120, after: 120 },
        }),
        p(""),
        p([t("Top 3 to close before the solution review:", { bold: true })]),
        p("1. ~~G-18 (developer portal)~~ ✅ Closed — skills-only for MVP (Julian validated Dec 2026).", { indent: { left: 360 } }),
        p("2. G-10 (early adopters) — identify who validates the MVP. Julian's ACXD lab projects serve as internal target; Jamie/Jake to confirm external early adopter.", { indent: { left: 360 } }),
        p("3. ~~Riskiest assumption~~ ✅ Validated — Gemini audio evaluation spike completed (Dec 2026). Gemini successfully identified tone, pronunciation, and language from audio. Risk de-risked.", { indent: { left: 360 } }),
      ],
    },
  ],
});

const OUTPUT = "/Users/danielpuerta/accelerator-design/ai-voice-testing/exports/AI-Voice-Testing_PRD.docx";
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUTPUT, buf);
  console.log("Written to", OUTPUT);
});
