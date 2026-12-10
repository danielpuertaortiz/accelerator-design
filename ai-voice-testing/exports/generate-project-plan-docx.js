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

// --- SECTION 1: TEAM TABLE ---
const TEAM_COL = [2000, 2200, 2360, 2800];
const teamTable = makeTable(
  ["Name", "Role", "Organization", "Responsibility"],
  [
    ["Daniel Puerta", "Solution owner", "Slalom", "Solution vision, scope, roadmap; customer and Slalom alignment; architecture coaching"],
    ["Adrian Gutierrez Rodriguez", "Lead developer and architect", "Slalom", "Architecture, engine implementation, technical leadership, spike execution (G-16)"],
    ["Julian Garrido Rodriguez", "Subject matter expert", "Slalom (Connect practice)", "Testing methodology, Connect domain expertise, voice agent workflow validation, early adopter"],
    ["Jamie", "SGI reviewer / sponsor", "Slalom (SGI leadership)", "Strategic alignment, go-to-market, early adopter identification (G-10)"],
    ["Jake", "SGI reviewer", "Slalom (SGI leadership)", "Technical review, AWS ecosystem alignment"],
  ],
  TEAM_COL
);

// --- SECTION 3: PLATFORM TABLE ---
const PLAT_COL = [1800, 7560];
const platformTable = makeTable(
  ["Role", "Services"],
  [
    ["Primary", "Amazon Connect (contact flows, Contact Lens, recordings in S3, CloudWatch logs), Amazon Bedrock (text assertions), Google Gemini API (audio evaluation)"],
    ["Supporting", "Amazon S3 (artifact storage), CloudWatch (execution traces), Comprehend (PII redaction fallback), Polly (voice rendering — Phase 2), Chime SDK PSTN or WebRTC (telephony — Phase 2, pending G-16)"],
    ["Dev tooling", "Claude Code, Kiro (skill front ends), Terraform (test spec authoring)"],
  ],
  PLAT_COL
);

// --- SECTION 6: SUCCESS CRITERIA ---
const criteria = [
  ["1.", "Data collection engine", "Collectors for Connect S3 recordings, Contact Lens transcripts, and CloudWatch traces; merge by conversation ID; PII redaction gate; immutable dataset with calibration/eval partitioning", "FR-1, FR-2, FR-3"],
  ["2.", "Human eval baseline tool", "CLI-driven per-turn defect scoring with audio playback and redacted transcript; immutable baseline records", "FR-4"],
  ["3.", "Hybrid eval runner", "Gemini audio scoring + Bedrock text assertions with calibration few-shot context; immutable eval run records with spec hash, model IDs, and per-case results", "FR-5, FR-6, NFR-3"],
  ["4.", "Score and report generator", "Self-contained HTML reports: run summary, run-to-run comparison, human vs. automated agreement", "FR-7"],
  ["5.", "Shared spec format", "spec.json contract consumed by all engine modules; hand-written for MVP, Terraform module in Phase 2", "FR-8 (Phase 2)"],
  ["6.", "Platform-extensible engine", "No AWS-specific dependencies in the core; adding a new platform requires only new collectors and transport", "NFR-4"],
  ["7.", "Safety and compliance", "PII redaction gate end-to-end; eval run cost within 10% of dry-run estimate", "NFR-1, NFR-2"],
  ["8.", "Integration validation", "End-to-end flow demonstrated on real Connect: /build → /baseline → /run → /report", "—"],
];

const SC_COL = [400, 2200, 4560, 2200];
const criteriaTable = makeTable(
  ["#", "Deliverable", "Description", "Requirements"],
  criteria,
  SC_COL
);

// --- SECTION 7: TEAM STRUCTURE ---
const STRUCT_COL = [2600, 2400, 1000, 3360];
const structTable = makeTable(
  ["Role", "Assigned to", "Hours", "Primary responsibility"],
  [
    ["Solution owner", "Daniel Puerta", "~130 hrs", "Solution vision, scope, design coaching, stakeholder alignment, PRD/plan ownership"],
    ["Lead developer and architect", "Adrian Gutierrez Rodriguez", "~130 hrs", "Engine architecture, implementation, spike execution (G-16), integration validation"],
    ["Subject matter expert", "Julian Garrido Rodriguez", "~20 hrs", "Connect domain validation, voice agent testing workflows, early adopter feedback"],
    ["Total", "", "~280 hrs", ""],
  ],
  STRUCT_COL
);

// --- SECTION 8: MILESTONES ---
const MS_COL = [600, 2800, 5960];
const milestonesTable = makeTable(
  ["#", "Milestone Focus", "Deliverables"],
  [
    ["0", "Pre-build spikes and setup — weeks 0–2 (January)", "Transport spike completed (G-16). Connect test environment provisioned. Gemini API access secured. spec.json hand-written. Demo: spike results presented; transport decision made. Risks: Connect env not available; Gemini access delayed."],
    ["1", "Golden dataset and human baseline — weeks 3–8", "Data collection engine operational on real Connect (FR-1, FR-2, FR-3). Human baseline tool functional (FR-4). Demo: real golden dataset, reviewer scoring a conversation, calibration partition ready. Risks: PII redaction edge cases; Connect data format surprises."],
    ["2", "Scoring engine and reports — weeks 9–16", "Hybrid eval runner scoring (FR-5, FR-6, NFR-3). Score consistency tuned to ≥90% (G-11). HTML reports (FR-7). Platform extensibility verified (NFR-4). Demo: score, report, comparison. Risks: Gemini inconsistency; score floor too low."],
    ["3", "Integration and MVP release — weeks 17–20", "End-to-end flow validated on real Connect: /build → /baseline → /run → /report. Cost within 10% of estimate (NFR-2). Framework packaged. Demo: full cycle from raw data to scored report. Risks: contract mismatches; capacity squeeze."],
  ],
  MS_COL
);

const P2_COL = [600, 2800, 5960];
const phase2Table = makeTable(
  ["#", "Milestone Focus", "Deliverables"],
  [
    ["4", "Flow sync and Terraform module", "/sync operational: timing profiles from real flows (FR-9). Terraform voice_eval module: spec authoring and plan-time validation (FR-8)."],
    ["5", "Voice caller and generated calls", "/generate operational: simulated calls placed into test instance (FR-10, FR-11, FR-12). Safety controls validated (allowlist, budget, dry-run)."],
  ],
  P2_COL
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
              children: [t("Slalom  ·  Accelerator Solution Design  ·  Step 5 of 5", { size: 16, color: GRAY })],
              alignment: AlignmentType.CENTER,
              border: { top: { style: BorderStyle.SINGLE, size: 1, color: LIGHT_GRAY, space: 4 } },
            }),
          ],
        }),
      },
      children: [
        // ===== COVER PAGE =====
        p("PROJECT PLAN  ·  STEP 5 OF 5", { size: 18, color: BLUE, bold: true, after: 60 }),

        new Paragraph({
          children: [t("AI Voice Testing", { bold: true, size: 52, color: DARK_BLUE })],
          spacing: { after: 40 },
        }),
        new Paragraph({
          children: [t("Project Plan", { bold: true, size: 36, color: BLUE })],
          spacing: { after: 240 },
        }),

        labelLine("Pod:", "Daniel Puerta, Adrian Gutierrez Rodriguez"),
        labelLine("Date:", "December 10, 2026"),
        labelLine("Status:", "Ready for review"),
        labelLine("Readiness:", "Ready with gaps (2) — G-10 early adopters, G-18 developer portal"),
        labelLine("Platform:", "AWS (Amazon Connect)"),
        labelLine("Value play:", "Customer efficiency"),
        p("", { after: 200 }),

        // Overview callout
        new Paragraph({
          children: [t("ACCELERATOR OVERVIEW", { bold: true, size: 18, color: CYAN })],
          spacing: { before: 0, after: 60 },
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
        }),
        new Paragraph({
          children: [
            t("A customer-hosted testing framework for Amazon Connect voice agents. Collects production recordings, builds a PII-redacted golden dataset, scores conversations through a hybrid model split — Gemini for audio quality, Bedrock for text assertions — and produces HTML reports showing whether an agent change helped or hurt.", { size: 22, color: WHITE }),
          ],
          spacing: { before: 0, after: 120 },
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
        }),
        new Paragraph({
          children: [
            t("In Phase 2, it places real simulated calls into a test instance with an AI-driven caller, so teams can test the current agent version before customers hear it.", { size: 22, color: WHITE }),
          ],
          spacing: { before: 0, after: 200 },
          shading: { type: ShadingType.CLEAR, fill: DARK_BLUE },
          indent: { left: 180, right: 180 },
        }),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 1 =====
        sectionHeading("1 · Solution Design Team"),
        teamTable,

        // ===== SECTION 2 =====
        sectionHeading("2 · Accelerator Overview"),
        p("The AI Voice Testing Accelerator is a customer-hosted testing framework for Amazon Connect voice agents. It collects production recordings, builds a PII-redacted golden dataset, scores conversations through a hybrid model split — Google Gemini for audio quality (pronunciation, timing, cadence, tone) and Amazon Bedrock for text-based assertions — and produces HTML reports that show whether an agent change helped or hurt."),
        p("In Phase 2, it places real simulated calls into a test Connect instance with an AI-driven caller, so teams can test the current agent version before customers hear it. Developers reach the framework through skills in AI-assisted dev tools (Claude Code, Kiro), with tests and rubrics declared as code in Terraform next to the agent they test."),

        // ===== SECTION 3 =====
        sectionHeading("3 · Business Justification and Strategic Alignment"),
        subHeading("Business problem or opportunity"),
        p("Enterprises are rapidly shifting from scripted IVR to agentic voice in contact centers. Amazon Connect's AI agents handle open-ended conversations, not fixed decision trees — and testing complexity has exploded with them. Every voice response must be heard by a human to evaluate pronunciation, timing, cadence, and conversational quality. Julian's Connect practice team at Slalom makes up to 100 manual calls per agent change, with simple changes taking hours and complex ones taking days."),
        p("Chat-based alternatives (Connect's chat tester, transcript review, DeepEval) look fine on screen but miss how responses actually sound — \"8880\" reads correctly but sounds wrong spoken aloud. Edge and adversarial cases go untested because every test requires a person on a call. The result: voice defects reach customers, and teams ship with low confidence."),

        subHeading("The accelerator"),
        p([t("Define", { bold: true }), t(" — Test scenarios, scoring rubrics, and expected outcomes declared in Terraform, versioned with the agent")]),
        p([t("Collect", { bold: true }), t(" — Production recordings, transcripts, and traces gathered into a PII-redacted golden dataset")]),
        p([t("Calibrate", { bold: true }), t(" — Human reviewers score calibration cases that teach the LLM judge what defects look like")]),
        p([t("Score", { bold: true }), t(" — Hybrid model split: Gemini evaluates audio quality, Bedrock handles text assertions, using calibration examples as few-shot context")]),
        p([t("Report", { bold: true }), t(" — HTML reports with run summary, run-to-run comparison, and human vs. automated agreement")]),
        p([t("Generate (Phase 2)", { bold: true }), t(" — AI-driven simulated caller places real calls into a test instance, producing recordings of the current agent version")]),

        subHeading("Strategic alignment"),
        p([t("Customer: ", { bold: true }), t("Ship voice agents with confidence. Cover adversarial and edge cases that manual testing misses. Catch regressions before callers hear them. Reduce testing cycle from hours/days to minutes.")]),
        p([t("Slalom: ", { bold: true }), t("Two levers. First, faster delivery — automated testing shortens the test cycle on Connect engagements. Second, differentiated offering — \"we have automated voice testing, competitors don't\" is a win-rate lever for Connect pursuits.")]),

        subHeading("Platform and services used"),
        platformTable,

        subHeading("How it creates value"),
        p([t("Customer time and risk reduced: ", { bold: true }), t("Testing cycle drops from hours/days to minutes per change (80%+ reduction target). Test coverage increases from ~100 manual calls to 1,000+ automated scenarios, catching defects before customers hear them.")]),
        p([t("Slalom services revenue supported: ", { bold: true }), t("Faster testing means faster delivery on Connect engagements. The framework is reusable — each engagement sharpens rubrics and scenario patterns without sharing customer data. The differentiated testing capability strengthens Connect pursuit win rate.")]),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 4 =====
        sectionHeading("4 · Customer and Market Impact"),
        subHeading("Primary use case"),
        p("Rosa, a dev lead building a voice agent for a bank's customer service line, changes a prompt to improve how the agent reads account numbers. Today she would make dozens of calls, listen to each response, check CloudWatch logs, and iterate over hours. With the framework, she runs /build once to collect production recordings into a golden dataset, has a reviewer score calibration cases via /baseline, then after each prompt change runs /run to score the dataset — Gemini evaluates pronunciation on the actual audio while Bedrock checks text accuracy. /report shows the comparison: \"number readback improved on 3 scenarios, no regressions.\" The cycle that took a day takes minutes."),

        subHeading("Market and industry relevance"),
        p("The problem is sharpest in financial services and healthcare — industries where voice agents handle sensitive information (account numbers, drug names, appointment details) and mispronunciation has compliance and trust consequences. These are also the industries most rapidly adopting Connect AI agents."),
        p([t("First market: ", { bold: true }), t("Slalom's Amazon Connect delivery practice — Julian's team and active Connect engagements where voice agents are already in production. This is the narrowest path to validation: the team feels the pain daily, has the infrastructure in place, and can provide immediate feedback.")]),

        // ===== SECTION 5 =====
        sectionHeading("5 · Technical Overview"),
        subHeading("High-level architecture"),
        p([t("Core engine", { bold: true }), t(" — deterministic library + CLI implementing six capabilities (sync, build, generate, baseline, run, report). Skills and the optional portal are thin front ends.")]),
        p([t("Test definition as code", { bold: true }), t(" — Terraform module (voice_eval) declares scenarios, rubrics, and expected outcomes; outputs spec.json consumed by the engine.")]),
        p([t("Data collection", { bold: true }), t(" — Pluggable collectors scan Connect S3 and CloudWatch, merge by conversation ID, PII-redact (Contact Lens + Comprehend fallback), and snapshot into an immutable golden dataset.")]),
        p([t("Hybrid scoring", { bold: true }), t(" — Gemini API for audio quality; Bedrock for text assertions. Calibration few-shot examples from /baseline.")]),
        p([t("Voice caller (Phase 2)", { bold: true }), t(" — AI-driven simulated caller places real calls into a test Connect instance using timing profiles from /sync.")]),
        p([t("PII handling", { bold: true }), t(" — Cross-cutting gate: no unredacted content reaches any model or persisted dataset.")]),

        p(""),
        p([t("Platform and services: ", { bold: true }), t("Amazon Connect, Bedrock, S3, CloudWatch, Comprehend, Google Gemini API. Phase 2 adds Polly and Chime SDK PSTN or WebRTC (pending G-16).")]),

        subHeading("Slalom contribution"),
        p("Slalom builds the core engine, the skill layer, the collector implementations for Connect, the scoring prompts, the HTML report generator, and the Terraform module. The platform (Connect, Bedrock, Gemini) provides the APIs and services the engine consumes."),

        subHeading("Deployment model"),
        p("Customer-hosted. The framework runs in the customer's AWS account, reading their Connect artifacts, using their Bedrock access, and storing results locally or in their S3. The Gemini API is the only external call — a narrow integration point for audio evaluation. Customer data never leaves the customer's environment except for audio sent to Gemini for scoring. No Slalom-hosted infrastructure."),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 6 =====
        sectionHeading("6 · Project Success Criteria"),
        p("Slalom will deliver:"),
        criteriaTable,

        // ===== SECTION 7 =====
        sectionHeading("7 · Team Structure"),
        structTable,
        p(""),
        p([t("Capacity: ", { bold: true }), t("2 builders × 5 hrs/wk × 26 wks (Jan–June 2027) = 260 hrs available. Julian's SME time is intermittent, not weekly.")]),
        p([t("MVP estimate: ", { bold: true }), t("~18–26 validation days × 8 hrs = ~144–208 hrs (55–80% of builder capacity).")]),
        p("The buffer (52–116 hrs) accounts for unexpected validation issues — likely given the empirical nature of the work (PII redaction edge cases, scoring prompt tuning, Connect data format surprises)."),
        p([t("Open seats: ", { bold: true }), t("None. The pod is staffed for MVP scope. Phase 2 may need additional capacity depending on G-16 outcome.")]),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 8 =====
        sectionHeading("8 · Milestones"),
        subHeading("MVP (Milestones 0–3)"),
        milestonesTable,
        p(""),
        subHeading("Phase 2 (after MVP)"),
        phase2Table,

        // ===== SECTION 9 =====
        sectionHeading("9 · How Success Will Be Measured"),
        subHeading("Solution quality"),
        p([t("Score consistency: ", { bold: true }), t("≥90% verdict agreement on repeated runs with identical inputs. Measured during Milestone 2 by scoring the same 20 conversations 5 times each. Tuning target — may differ per assertion type.")]),
        p([t("False negative rate: ", { bold: true }), t("≤5% (framework passes a conversation a human would fail). Measured post-MVP via sampling loop.")]),

        subHeading("Adoption"),
        p([t("Early adopter validated: ", { bold: true }), t("at least one Connect engagement or Julian's team uses the framework to test a real agent change. Target: during or immediately after Milestone 3.")]),
        p([t("Reuse: ", { bold: true }), t("framework deployed on a second engagement within 6 months of MVP.")]),

        subHeading("Customer outcome"),
        p([t("Test cycle time reduction: ", { bold: true }), t("from hours/days to minutes. Target: 80%+ reduction on the early adopter's workflow.")]),
        p([t("Test coverage increase: ", { bold: true }), t("from ~100 manual calls per change to 1,000+ automated scenarios.")]),

        subHeading("Delivery efficiency (Slalom)"),
        p([t("Engagement testing time reduced: ", { bold: true }), t("estimated hours saved per Connect engagement by replacing manual testing. Measured after the first two engagements that adopt it.")]),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== SECTION 10 =====
        sectionHeading("10 · Approval and Sign-off"),
        p([t("Submitted by: ", { bold: true }), t("Daniel Puerta, Adrian Gutierrez Rodriguez")]),
        p([t("Date: ", { bold: true }), t("[TBD — before solution review]")]),
        p(""),
        p([t("SGI reviewer approval: ", { bold: true }), t("______________________________")]),
        p("Jamie — SGI leadership", { color: GRAY, italics: true }),
        p(""),
        p([t("SGI reviewer approval: ", { bold: true }), t("______________________________")]),
        p("Jake — SGI leadership", { color: GRAY, italics: true }),

        new Paragraph({ children: [new PageBreak()] }),

        // ===== READINESS GATE =====
        sectionHeading("Solution Review Readiness"),
        p([t("[x]", { bold: true, color: BLUE }), t(" Accelerator overview is 3–4 sentences and matches the PRD and UVP")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Platform and services match across sections 3, 5 and the architecture diagram")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Sections 3, 4, 9 and 10 fit the accelerator profile (no partner content)")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Every success-criteria deliverable traces to a Must-have FR-n")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Roles are named, with gaps flagged; capacity math matches the scope")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Every milestone ends in something you can demo, with timing")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" Risks and dependencies sit on the timeline (against a milestone)")]),
        p([t("[x]", { bold: true, color: BLUE }), t(" No unsourced statistics, savings or consumption figures")]),
        p([t("[ ]", { bold: true, color: "CC6600" }), t(" Gaps log: G-10 and G-18 still open before solution review")]),
        p(""),
        new Paragraph({
          children: [t("Readiness: Ready with gaps (2)", { bold: true, size: 24, color: WHITE })],
          shading: { type: ShadingType.CLEAR, fill: BLUE },
          indent: { left: 180, right: 180 },
          spacing: { before: 120, after: 120 },
        }),
        p(""),
        p([t("Top 3 to close before the solution review:", { bold: true })]),
        p("1. G-18 (developer portal) — decide skills-only vs. local portal for MVP. Affects scope.", { indent: { left: 360 } }),
        p("2. G-10 (early adopters) — identify who validates the MVP. Affects Milestone 3 demo audience.", { indent: { left: 360 } }),
        p("3. Gemini API access — secure before Milestone 0 ends. Without it, voice quality scoring can't be validated.", { indent: { left: 360 } }),
      ],
    },
  ],
});

const OUTPUT = "/Users/danielpuerta/accelerator-design/ai-voice-testing/exports/AI-Voice-Testing_Project-Plan.docx";
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUTPUT, buf);
  console.log("Written to", OUTPUT);
});
