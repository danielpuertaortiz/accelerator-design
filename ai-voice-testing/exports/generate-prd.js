const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, HeadingLevel, BorderStyle, ShadingType
} = require("docx");
const fs = require("fs");

const DARK_BLUE = "002FAF";
const BLUE = "0C62FB";
const CYAN = "1BE1F2";
const WHITE = "FFFFFF";
const TINT = "E6EFFF";
const INK = "111111";
const GRAY = "666666";
const FONT = "Arial";

// Helper to make a styled text run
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

// Helper for a body paragraph
function p(text, opts = {}) {
  const runs = typeof text === "string" ? [t(text, opts)] : text;
  return new Paragraph({
    children: runs,
    spacing: { after: opts.after ?? 240, before: opts.before ?? 0 },
    alignment: opts.alignment || AlignmentType.LEFT,
    ...(opts.heading ? { heading: opts.heading } : {}),
  });
}

// Section heading (blue)
function sectionHeading(text) {
  return new Paragraph({
    children: [t(text, { bold: true, size: 28, color: DARK_BLUE })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 480, after: 240 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLUE } },
  });
}

// Sub heading
function subHeading(text) {
  return new Paragraph({
    children: [t(text, { bold: true, size: 24, color: BLUE })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 180 },
  });
}

// Bullet point
function bullet(text, level = 0) {
  const runs = typeof text === "string" ? [t(text, { size: 22 })] : text;
  return new Paragraph({
    children: runs,
    spacing: { after: 120 },
    indent: { left: 360 + level * 360, hanging: 180 },
  });
}

// UVP callout box
function uvpCallout(text) {
  return new Paragraph({
    children: [t(text, { size: 24, bold: true, color: DARK_BLUE })],
    spacing: { before: 240, after: 240 },
    shading: { type: ShadingType.CLEAR, fill: TINT },
    border: {
      top: { style: BorderStyle.SINGLE, size: 2, color: BLUE },
      bottom: { style: BorderStyle.SINGLE, size: 2, color: BLUE },
      left: { style: BorderStyle.SINGLE, size: 2, color: BLUE },
      right: { style: BorderStyle.SINGLE, size: 2, color: BLUE },
    },
    indent: { left: 240, right: 240 },
  });
}

const doc = new Document({
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 }, // US Letter
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }, // 1 inch
      },
    },
    children: [
      // Title page
      new Paragraph({
        children: [t("Product Requirements Document", { bold: true, size: 36, color: DARK_BLUE })],
        heading: HeadingLevel.TITLE,
        spacing: { after: 120 },
      }),
      new Paragraph({
        children: [t("Step 4 of 5 · Accelerator Solution Design", { size: 20, color: GRAY })],
        spacing: { after: 480 },
      }),
      new Paragraph({
        children: [t("AI Voice Testing", { bold: true, size: 32, color: INK })],
        spacing: { after: 240 },
      }),
      p("Pod: Daniel Puerta, Adrian Gutierrez Rodriguez", { after: 120 }),
      p("Updated: 2026-12-23", { after: 120 }),
      p("Status: Ready for review", { after: 480 }),

      // UVP
      sectionHeading("UVP (MVP)"),
      uvpCallout("AI-driven test specification generation with voice quality scoring for AWS Testing & Simulation — LLM analyzes your ACXD agent and generates complete test specs (scenarios + rubric + calibration), executes 1,000+ tests via T&S, and scores voice quality (pronunciation, tone, cadence, accuracy) beyond T&S functional correctness. Catch voice nuances that manual testing and T&S expected outcome evaluation miss."),

      // Section 1: Problem and context
      sectionHeading("1 · Problem and context"),
      subHeading("Problem statement"),
      p("Dev leads building voice agents in Amazon Connect struggle to test and validate agent behavior at scale because every voice response must be heard by a human to evaluate pronunciation, timing, and conversational quality — capping test volume and leaving adversarial and edge cases uncovered."),
      p(""),
      subHeading("Why now"),
      p('Enterprises are rapidly shifting from scripted IVR to agentic voice in contact centers. Amazon Connect launched Agentic CX Designer (NLX acquisition). Testing complexity has exploded — agents handle open-ended conversations, not fixed decision trees. Slalom sees high demand and low capacity in voice AI delivery. Julian\'s team makes up to 100 manual calls per change, taking hours to days.'),

      // Section 2: Goals and non-goals
      sectionHeading("2 · Goals and non-goals"),
      subHeading("MVP Goals (Phase 1)"),
      bullet([t("1. ", { bold: true }), t("Increase test volume by an order of magnitude — from ~100 manual calls per change to 1,000+ T&S-executed scenarios")]),
      bullet([t("2. ", { bold: true }), t("Reduce test cycle time from hours/days to minutes — agent change tested in minutes via T&S")]),
      bullet([t("3. ", { bold: true }), t("Demonstrate differentiated value: voice quality scoring — catch pronunciation, tone, cadence, and accuracy defects that T&S expected outcome evaluation misses")]),
      bullet([t("4. ", { bold: true }), t("Prove AI-driven specification generation — LLM analyzes ACXD agent and generates complete test specs in one pass")]),
      p(""),
      subHeading("Phase 2 Goals"),
      bullet([t("5. ", { bold: true }), t("Refine voice quality scoring with human calibration — replace MVP's synthetic calibration with production data and human-scored examples to improve scoring accuracy from ~80% to 90%+")]),
      p(""),
      subHeading("Non-goals"),
      bullet("Achieve human-level scoring accuracy in MVP (MVP uses synthetic calibration ~80%; Phase 2 adds human calibration to improve to 90%+)"),
      bullet("Support non-ACXD Connect agents in MVP (MVP targets ACXD only; broader support is Phase 3+)"),
      bullet("Replace manual testing entirely (framework augments human judgment)"),
      bullet("Support non-voice channels (voice-native evaluation is the differentiation)"),
      bullet("Build custom transport / caller agent (T&S provides synthetic customer and test execution)"),
      bullet("Automate the full CI/CD pipeline (MVP is developer-driven skills; CI/CD is Phase 4+)"),

      // Section 3: Users and use cases
      sectionHeading("3 · Users and use cases"),
      subHeading("Primary persona: Rosa, dev lead"),
      p("Builds and maintains voice agents in Amazon Connect. Configures instructions, actions, knowledge bases, guardrails, and handoff rules. Uses Claude Code or Kiro. The primary user — the framework must work well as a single-person workflow."),
      p(""),
      p([t("Key workflow: ", { bold: true }), t("Setup: Terraform spec → /build → /baseline → first /run. Inner loop: change prompt → /generate + /run → /report → iterate")]),
      p(""),
      subHeading("Use cases"),
      bullet([t("UC-1: ", { bold: true }), t("As a dev lead, I want to run automated voice quality tests after changing a prompt so that I know if pronunciation, timing, or tone regressed before deploying")]),
      bullet([t("UC-2: ", { bold: true }), t("As a dev lead, I want to define test scenarios and scoring rubrics in Terraform next to my agent so that tests are versioned, reviewed, and tracked with the agent code")]),
      bullet([t("UC-3: ", { bold: true }), t("As a dev lead, I want to compare two eval runs side by side so that I can see exactly which scenarios improved or regressed after a change")]),

      // Section 4: Requirements
      sectionHeading("4 · Requirements"),
      subHeading("MVP Requirements (Phase 1) — 9-12 validation days"),
      bullet([t("FR-9: ", { bold: true }), t("Generate complete test specification via /rubric-generation: LLM analyzes ACXD agent and produces spec.json with scenarios, rubric dimensions, and synthetic calibration examples")]),
      bullet([t("FR-8: ", { bold: true }), t("(Optional) Declare test scenarios in Terraform module for versioning: spec.json from /rubric-generation can be wrapped in Terraform module for IaC workflows")]),
      bullet([t("FR-10: ", { bold: true }), t("Generate test cases via AWS SDK from spec.json scenarios with scenario explosion; execute via T&S SDK")]),
      bullet([t("FR-12: ", { bold: true }), t("Score voice quality via /run: Nova Sonic (audio — pronunciation, tone, cadence) + Bedrock (text — accuracy, guardrails, KB usage) using rubric and synthetic calibration from spec.json")]),
      bullet([t("FR-7a/b: ", { bold: true }), t("Generate HTML report (MVP): run summary, per-scenario pass rates, run-to-run comparison with voice quality score changes")]),
      p(""),
      subHeading("Phase 2 Requirements — 6-8 validation days"),
      bullet([t("FR-1: ", { bold: true }), t("Collect production recordings, transcripts, and execution traces from ACXD S3 and CloudWatch into structured inventory")]),
      bullet([t("FR-2: ", { bold: true }), t("PII-redact all content before entering dataset")]),
      bullet([t("FR-4: ", { bold: true }), t("Present conversations to human reviewer for per-turn defect scoring, with audio playback and redacted transcript")]),
      bullet([t("FR-5: ", { bold: true }), t("Enhanced /run: Replace MVP's synthetic calibration with human-scored calibration examples")]),

      // Section 5: Success metrics
      sectionHeading("5 · Success metrics"),
      subHeading("MVP Success Metrics (Phase 1)"),
      bullet([t("Test scenarios generated per agent: ", { bold: true }), t("~100 manual calls/change → 1,000+ T&S tests per change")]),
      bullet([t("Time to test a voice agent change: ", { bold: true }), t("Hours/days → Minutes per change (80%+ reduction)")]),
      bullet([t("Edge case / adversarial coverage: ", { bold: true }), t("Near zero (manual) → 50+ adversarial/edge scenarios per agent")]),
      bullet([t("Voice quality defects caught: ", { bold: true, color: BLUE }), t("Demonstrate voice quality scoring catches pronunciation/tone/cadence defects T&S misses (5+ defects in test runs that T&S marked as PASS) — PRIMARY METRIC")]),
      p(""),
      subHeading("Phase 2 Success Metrics"),
      bullet([t("Scoring accuracy improvement: ", { bold: true }), t("~80% (MVP synthetic calibration) → ≥90% agreement with human judgment")]),
      bullet([t("Score consistency: ", { bold: true }), t("≥0.90 verdict agreement (run-to-run)")]),
      bullet([t("False negative rate: ", { bold: true }), t("≤5% (guardrail)")]),

      // Section 6: Risks and dependencies
      sectionHeading("6 · Risks and dependencies"),
      subHeading("Critical dependencies (BLOCK MVP)"),
      p([t("⚠️ Spike 1 (this week): ", { bold: true, color: "CC0000" }), t("T&S SDK programmatic access + S3 recordings. Can we create/execute/fetch test cases via AWS SDK? Critical: Does T&S produce S3 recordings? If no recordings → revert to v3 T&S-only MVP.")]),
      p([t("⚠️ Spike 2 (before build starts): ", { bold: true, color: "CC0000" }), t("Nova Sonic audio quality. Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy? Test on 10-20 ACXD recordings with known defects. If <80% → try 11 Labs or revert to v3 T&S-only MVP.")]),
      p(""),
      subHeading("Key risks"),
      bullet([t("T&S SDK not programmatically accessible (Medium likelihood, High impact): ", { bold: true }), t("Spike 1 validates. Fallback: manual test case import (adds 1-2 days)")]),
      bullet([t("T&S doesn't produce S3 recordings (Medium likelihood, High impact): ", { bold: true }), t("Spike 1 validates. If unavailable → revert to v3 T&S-only MVP (6-7 days, no voice quality scoring)")]),
      bullet([t("Nova Sonic audio quality inadequate (Medium likelihood, High impact): ", { bold: true }), t("Spike 2 validates. Fallback: Try 11 Labs (adds 1-2 days) OR revert to v3 T&S-only MVP")]),

      // Section 7: MVP scope
      sectionHeading("7 · MVP scope and open questions"),
      subHeading("Capacity"),
      p("2 builders × 5 hrs/wk × 26 wks (Jan–June) = 260 hrs"),
      p(""),
      subHeading("MVP (Phase 1): AI-Driven Specification + Voice Quality Scoring — 9-12 validation days"),
      bullet("/rubric-generation skill: 1-2 days (LLM analyzes ACXD agent → generates complete spec.json)"),
      bullet("/test-generate skill: 2-3 days (AWS SDK integration, batch orchestration)"),
      bullet("/run skill (voice scoring): 2-3 days (Nova Sonic audio + Bedrock text scoring; rubric-driven)"),
      bullet("/test-report skill: 2 days (Fetch T&S + voice quality scores; run-to-run comparison)"),
      bullet("Integration: 1 day (End-to-end workflow on Julian's ACXD agent)"),
      p([t("MVP total: ", { bold: true }), t("9–12 days (~72–96 hrs, 28–37% of capacity)")]),
      p(""),
      subHeading("Phase 2: Human Calibration Refinement — 6-8 validation days"),
      bullet("/build skill: 2-3 days (Production data collection, PII redaction, golden dataset)"),
      bullet("/baseline skill: 1 day (Human eval UI, replaces synthetic calibration)"),
      bullet("Enhanced /run skill: 2-3 days (Replace synthetic with human calibration, improve to 90%+)"),
      bullet("Advanced /test-report: 1 day (Human vs automated comparison)"),
      p([t("Phase 2 total: ", { bold: true }), t("6–8 days (~48–64 hrs, 18–25% of capacity)")]),
      p(""),
      p([t("Full scope total: ", { bold: true }), t("15-20 days (~120-160 hrs, 46-62% of capacity)")]),
      p([t("Remaining capacity: ", { bold: true }), t("54-38% for iteration, early adopter feedback, unknowns")]),
      p(""),
      subHeading("MVP demo / definition of done"),
      p("Run complete MVP workflow on Julian's ACXD 'Any Company Insurance' agent:"),
      bullet("/rubric-generation: Point at ACXD agent → LLM generates spec.json with 10+ scenarios, 4+ rubric dimensions, 5+ synthetic calibration examples per dimension", 1),
      bullet("/test-generate: Read spec.json → scenario explosion (1 scenario × 3 personas × 20 variations = 60 test cases) → AWS SDK creates 60 T&S test cases → T&S executes", 1),
      bullet("T&S execution: Synthetic customer conversations complete in ~15 minutes → produces S3 recordings", 1),
      bullet("/run: Fetch S3 recordings → score voice quality via Nova Sonic (pronunciation, tone, cadence) + Bedrock (accuracy) using rubric from spec.json", 1),
      bullet("/test-report: Aggregate T&S functional + voice quality scores → HTML report with overall pass rate, per-persona breakdown, failing scenarios with T&S explanations AND voice quality dimension breakdowns, run-to-run comparison, KEY INSIGHT: 3 test cases T&S marked PASS but voice quality flagged pronunciation defects", 1),
      p(""),
      p([t("Demo shows: ", { bold: true, color: BLUE }), t("Complete AI-driven workflow (specification generation → execution → voice quality scoring) in minutes. Demonstrates differentiated value: catches voice quality defects (pronunciation, tone, cadence) that T&S functional correctness misses.")]),

      // Footer
      p("", { after: 480 }),
      new Paragraph({
        children: [t("Slalom · Accelerator Solution Design · Step 4 of 5", { size: 18, color: GRAY })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 480 },
        border: { top: { style: BorderStyle.SINGLE, size: 2, color: GRAY } },
      }),
    ],
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync("/Users/danielpuerta/accelerator-design/ai-voice-testing/exports/AI-Voice-Testing_PRD.docx", buffer);
  console.log("PRD Word document generated successfully");
});
