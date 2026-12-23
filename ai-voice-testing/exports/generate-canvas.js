const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, HeadingLevel, BorderStyle, ShadingType,
  PageBreak, convertInchesToTwip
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

// UVP callout box (simulated with shading and border)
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
        children: [t("Product Canvas", { bold: true, size: 36, color: DARK_BLUE })],
        heading: HeadingLevel.TITLE,
        spacing: { after: 120 },
      }),
      new Paragraph({
        children: [t("Step 2 of 5 · Accelerator Solution Design", { size: 20, color: GRAY })],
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
      sectionHeading("Unique Value Proposition"),
      uvpCallout("AI-driven test specification generation with voice quality scoring for ACXD agents — LLM generates complete test specs (scenarios + rubric + calibration), executes 1,000+ tests via AWS Testing & Simulation, and catches voice quality defects (pronunciation, tone, cadence) that manual testing and T&S functional evaluation miss."),

      // Block 1: Problem
      sectionHeading("1 · Problem"),
      bullet([t("Human bottleneck on voice evaluation", { bold: true }), t(" — Every voice response must be heard by a person to evaluate conversational quality. Julian's team makes up to 100 manual calls per change; simple changes take hours, complex ones take days. (G-03, G-04)")]),
      bullet([t("Manual test creation is slow and limited", { bold: true }), t(" — Each test requires a human to place a call, speak naturally, and listen to the response. Teams can only cover a handful of scenarios per change, leaving adversarial and edge cases untested.")]),
      bullet([t("Edge and adversarial cases go untested", { bold: true }), t(" — Because each test requires a human on a call, teams can't cover the long tail of scenarios — accent variations, interruptions, ambiguous intents, noisy environments — leaving regressions undiscovered until production.")]),
      p(""),
      subHeading("How it's solved today"),
      p("Manual phone calls one at a time (up to 100 per change, all human-placed), ACXD's Testing & Simulation (flow correctness only, not audio quality, 5-min/50-turn limit per test), post-hoc transcript and log review in the Connect console, CloudWatch logs pasted into LLMs via Miro for diagnosis. Tools like Kiro speed up the logs/fix cycle but calling is still manual."),

      // Block 2: Customer segments
      sectionHeading("2 · Customer segments"),
      p([t("Users: ", { bold: true }), t("Dev leads and engineers who build voice and chat agents in Amazon Connect — they configure instructions, actions, knowledge bases, guardrails, and handoff rules. (Persona: 'Rosa, dev lead')")]),
      p([t("Buyers / sponsors: ", { bold: true }), t("Engineering managers and contact center leaders at enterprises deploying AI voice agents — they own release quality and velocity.")]),
      subHeading("Beneficiaries"),
      bullet([t("Customer", { bold: true }), t(" — Enterprise teams who need confidence their voice agents work correctly before going live")]),
      bullet([t("Slalom", { bold: true }), t(" — Delivery teams building Connect solutions; high demand, low capacity in voice AI (Jamie)")]),
      bullet([t("AWS", { bold: true }), t(" — Amazon Connect team and field; Julian's team confirmed the pain is real")]),
      p(""),
      p([t("Early adopters: ", { bold: true, italics: true }), t("[TBD — G-10] Candidates: Julian's Connect practice team at Slalom, an active Slalom Connect delivery engagement, or a customer team that just shipped a voice agent and felt the testing pain. Jamie/Jake to identify.", { italics: true })]),

      // Block 3: UVP
      sectionHeading("3 · Unique value proposition"),
      p([t("One line: ", { bold: true }), t("AI-driven ACXD test specification generation with voice quality scoring — LLM analyzes your agent and generates complete test specs (scenarios + rubric + calibration), executes 1,000+ tests via T&S, and catches pronunciation, tone, and cadence defects that T&S functional evaluation misses.")]),
      p(""),
      subHeading("Value by audience"),
      bullet([t("Customer: ", { bold: true }), t("Ship ACXD agents with confidence. AI generates test specs automatically (no manual authoring). Cover adversarial and edge cases at scale (100 manual calls → 1,000+ automated scenarios). Catch voice quality defects (pronunciation, tone, cadence) T&S functional evaluation misses — differentiated value beyond commodity volume orchestration.")]),
      bullet([t("Slalom: ", { bold: true }), t('Differentiated offering for Connect pursuits ("we have automated ACXD voice quality testing built on AWS-native capabilities" is a win-rate lever). Faster delivery (AI-driven spec generation + automated voice quality scoring shortens test cycles). Higher quality (catch voice nuances manual testing misses).')]),
      bullet([t("AWS: ", { bold: true }), t("Showcases ACXD's Testing & Simulation capability + Nova Sonic voice quality scoring. Addresses a confirmed pain point in ACXD adoption. 100% AWS-native solution (Bedrock, Nova Sonic, Testing & Simulation).")]),

      // Block 4: Solution
      sectionHeading("4 · Solution"),
      p("Core engine with AI-driven test specification generation, execution, and voice quality scoring. Developers reach the engine through skills in AI-assisted dev tools (Claude Code, Kiro). Test specs can optionally be versioned in Terraform next to the agent."),
      p(""),
      subHeading("MVP (AI-driven specification + voice quality scoring)"),
      bullet([t("AI-driven specification generation", { bold: true }), t(" (/rubric-generation) — LLM analyzes ACXD agent (Terraform code, AWS resources, KB content) and generates complete spec.json with scenarios, rubric dimensions, and synthetic calibration examples in one pass.")]),
      bullet([t("Test generation", { bold: true }), t(" (/test-generate) — AWS SDK integration with Testing & Simulation. T&S provides synthetic customer (AI caller) and test execution. We provide scenario explosion (1 scenario → 1,000+ test cases) and campaign orchestration.")]),
      bullet([t("Voice quality scoring", { bold: true }), t(" (/run) — Nova Sonic (audio — pronunciation, tone, cadence) + Bedrock (text — accuracy, guardrails, KB usage) using rubric and synthetic calibration from spec.json. Catches voice nuances T&S expected outcome evaluation misses.")]),
      bullet([t("Reporting", { bold: true }), t(" (/test-report) — Fetches T&S functional results + voice quality scores, aggregates by scenario, generates HTML reports with run-to-run comparison (both T&S functional + voice quality deltas).")]),
      p(""),
      subHeading("Phase 2 (refinement via human calibration)"),
      bullet([t("Enhanced /run with human calibration", { bold: true }), t(" — Replace synthetic calibration examples with human-scored production examples to improve scoring accuracy from ~80% to 90%+.")]),
      bullet([t("Data collection", { bold: true }), t(" (/build) — Collect production ACXD recordings, transcripts, traces; PII redaction; golden dataset for human calibration and validation.")]),
      bullet([t("Human eval baseline", { bold: true }), t(" (/baseline) — CLI-driven per-turn defect scoring; produces human-scored calibration examples (replaces synthetic) + comparison baselines (90%+ agreement target).")]),

      // Block 5: Competitive landscape
      sectionHeading("5 · Competitive landscape"),
      p("Manual phone testing (status quo) — Doesn't scale. Up to 100 human-placed calls per change, taking hours to days. No structured coverage."),
      p(""),
      p("Connect Testing & Simulation (AWS built-in) — Covers flow correctness with a synthetic customer (path validation, attribute checks, expected outcomes). Does NOT evaluate voice quality — no audio-based scoring. 5-min/50-turn limit per test. Used by our framework as the transport layer for MVP."),
      p(""),
      p("DeepEval (OSS framework) — Customers starting to use it, but it's not voice-native. Evaluates text, not audio quality."),
      p(""),
      p([t("Positioning: ", { bold: true, color: BLUE }), t('The framework extends Testing & Simulation. T&S orchestrates the calls (synthetic customer → ACXD agent); our framework generates the scenarios (what to test), provides the AI caller behavior (persona, tactics, goals), and scores the results (AWS-native models: Nova Sonic + Bedrock). T&S handles "can the call happen"; we handle "what to call about and whether it worked." The unique value is end-to-end automated testing — from scenario generation through AI-driven execution to quality scoring — which no single tool provides today.')]),

      // Block 6: GTM
      sectionHeading("6 · GTM strategy"),
      p([t("Route to market: ", { bold: true }), t("Slalom delivery engagements → embedded in Connect projects as a testing accelerator. Not a standalone product sale.")]),
      bullet("Phase 1 (internal): Pod builds MVP. Validate with Julian's team or an active Connect engagement."),
      bullet("Phase 2 (Slalom-wide): Package as a reusable accelerator for all Slalom Connect delivery teams. Shortens project timelines → more projects per quarter."),
      bullet('Phase 3 (customer-facing): Offer as a differentiated capability in Connect proposals. "Automated voice agent testing included" as a win-rate lever.'),
      p(""),
      subHeading("Value levers"),
      bullet("Delivery efficiency — Reduce testing time per agent change by an order of magnitude"),
      bullet("Win rate — Differentiated testing capability competitors don't offer"),
      bullet("Reusability — Same framework across engagements, amortizing build cost"),

      // Block 7: Level of effort
      sectionHeading("7 · Level of effort"),
      p([t("MVP build: ", { bold: true }), t("9–12 validation days (~72–96 hrs, 28–37% capacity)")]),
      p([t("Phase 2: ", { bold: true }), t("6–8 days (~48–64 hrs, 18–25% capacity)")]),
      p([t("Full scope: ", { bold: true }), t("15–20 days (~120–160 hrs, 46–62% capacity)")]),
      p(""),
      p([t("Capacity: ", { bold: true }), t("2 builders × 5 hrs/wk × 26 weeks (Jan–June) = 260 hrs available. Healthy buffer: 54–38% remaining for iteration, unknowns, early adopter support.")]),
      p(""),
      subHeading("Critical spikes (BLOCK MVP)"),
      p([t("Spike 1 (this week): ", { bold: true, color: "CC0000" }), t("T&S SDK programmatic access + S3 recordings. Can we create/execute/fetch test cases via AWS SDK? Critical: Does T&S produce S3 recordings? (Voice quality scoring requires this.) If no recordings → revert to v3 T&S-only MVP.")]),
      p([t("Spike 2 (before build starts): ", { bold: true, color: "CC0000" }), t("Nova Sonic audio quality. Can Nova Sonic detect pronunciation/tone/cadence at 80%+ accuracy? Test on 10-20 ACXD recordings with known defects. If <80% → try 11 Labs or revert to v3 T&S-only MVP.")]),

      // Block 8: Key metrics
      sectionHeading("8 · Key metrics"),
      subHeading("MVP Metrics"),
      bullet([t("Test scenarios generated per agent: ", { bold: true }), t("~100 manual calls/change → 1,000+ T&S tests per change")]),
      bullet([t("Time to test a voice agent change: ", { bold: true }), t("Hours/days → Minutes per change (80%+ reduction)")]),
      bullet([t("Edge case / adversarial coverage: ", { bold: true }), t("Near zero (manual) → 50+ adversarial/edge scenarios per agent")]),
      bullet([t("Voice quality defects caught: ", { bold: true, color: BLUE }), t("Demonstrate voice quality scoring catches pronunciation/tone/cadence defects T&S misses (5+ defects in test runs that T&S marked as PASS)")]),
      p(""),
      subHeading("Phase 2 Metrics"),
      bullet([t("Scoring accuracy improvement: ", { bold: true }), t("~80% (MVP synthetic calibration) → ≥90% agreement with human judgment")]),
      bullet([t("Score consistency: ", { bold: true }), t("≥0.90 verdict agreement (run-to-run)")]),
      bullet([t("False negative rate: ", { bold: true }), t("≤5% (guardrail)")]),

      // Block 9: Differentiation
      sectionHeading("9 · Differentiation"),
      bullet([t("AI-driven specification generation", { bold: true }), t(" — LLM analyzes ACXD agent and generates complete test specs (scenarios + rubric + synthetic calibration) in one pass. Eliminates manual spec authoring. One /rubric-generation command → complete testing specification.")]),
      bullet([t("Voice quality scoring in MVP", { bold: true, color: BLUE }), t(" — Catches pronunciation, tone, cadence, and accuracy defects that T&S expected outcome evaluation misses. This is the differentiated value — not commodity volume orchestration, but catching voice nuances manual testing and T&S functional evaluation miss.")]),
      bullet([t("T&S orchestration + voice quality", { bold: true }), t(" — Built on AWS Testing & Simulation (re:Invent 2026) for ACXD. T&S provides synthetic customer and functional correctness; we add voice quality scoring.")]),
      bullet([t("End-to-end AI-driven workflow", { bold: true }), t(" — Single workflow: /rubric-generation (analyzes agent) → spec.json → /test-generate (explosion to 1,000+ tests) → T&S execution → /run (voice quality scoring) → /test-report (combined T&S functional + voice quality).")]),
      bullet([t("AWS-native scoring", { bold: true }), t(" — 100% Bedrock (Nova Sonic + Claude) for voice quality evaluation beyond T&S expected outcome. No external dependencies.")]),
      bullet([t("Slalom delivery moat", { bold: true }), t(" — Reusable across ACXD engagements. Each project sharpens Slalom's expertise. Customer data never pooled. Advantage accumulates in framework design and team know-how, not data.")]),

      // Riskiest assumption
      sectionHeading("Riskiest assumption"),
      p([t("⚠️ ", { color: "CC0000", bold: true }), t("Both Spike 1 (T&S SDK + recordings) AND Spike 2 (Nova Sonic audio quality) BLOCK MVP.", { bold: true, color: "CC0000" }), t(" Voice quality MVP depends on: (1) programmatic T&S SDK access, (2) T&S producing S3 recordings for voice quality scoring, and (3) Nova Sonic achieving 80%+ accuracy on pronunciation/tone/cadence detection.")]),
      p(""),
      subHeading("Impact"),
      bullet("✅ Both spikes pass → Voice Quality MVP proceeds as designed (9–12 days, differentiated value)"),
      bullet("⚠️ Spike 1 fails (no recordings) → Revert to v3 T&S-only MVP (6–7 days, commodity value: volume orchestration only, no voice quality)"),
      bullet("⚠️ Spike 2 fails (Nova Sonic <80%) → Try 11 Labs (adds 1-2 days) OR revert to v3 T&S-only MVP (6–7 days)"),

      // Footer
      p("", { after: 480 }),
      new Paragraph({
        children: [t("Slalom · Accelerator Solution Design · Step 2 of 5", { size: 18, color: GRAY })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 480 },
        border: { top: { style: BorderStyle.SINGLE, size: 2, color: GRAY } },
      }),
    ],
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync("/Users/danielpuerta/accelerator-design/ai-voice-testing/exports/AI-Voice-Testing_Product-Canvas.docx", buffer);
  console.log("Canvas Word document generated successfully");
});
