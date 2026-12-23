const {
  Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, BorderStyle
} = require("docx");
const fs = require("fs");

const DARK_BLUE = "002FAF";
const BLUE = "0C62FB";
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
  });
}

// Helper for a body paragraph
function p(text, opts = {}) {
  const runs = typeof text === "string" ? [t(text, opts)] : text;
  return new Paragraph({
    children: runs,
    spacing: { after: opts.after ?? 120, before: opts.before ?? 0 },
    alignment: opts.alignment || AlignmentType.LEFT,
    ...(opts.heading ? { heading: opts.heading } : {}),
    ...(opts.indent ? { indent: opts.indent } : {}),
  });
}

// Section heading (blue)
function sectionHeading(text) {
  return new Paragraph({
    children: [t(text, { bold: true, size: 28, color: DARK_BLUE })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: BLUE } },
  });
}

// Sub heading
function subHeading(text) {
  return new Paragraph({
    children: [t(text, { bold: true, size: 24, color: BLUE })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
  });
}

// Bold label + normal text on same line
function labelLine(label, text) {
  return new Paragraph({
    children: [
      t(label, { bold: true, size: 22 }),
      t(" " + text, { size: 22 }),
    ],
    spacing: { after: 80 },
  });
}

// Bullet point
function bullet(text, level = 0) {
  return new Paragraph({
    children: [t(text, { size: 22 })],
    spacing: { after: 60 },
    indent: { left: 360 + (level * 360), hanging: 180 },
  });
}

// Build document
const doc = new Document({
  sections: [{
    properties: {
      page: {
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    children: [
      // Title
      new Paragraph({
        children: [t("Problem Statement", { bold: true, size: 48, color: DARK_BLUE })],
        spacing: { after: 80 },
      }),
      new Paragraph({
        children: [t("AI Voice Testing", { bold: true, size: 36, color: INK })],
        spacing: { after: 160 },
      }),

      // Metadata
      labelLine("Pod:", "Daniel Puerta, Adrian Gutierrez Rodriguez"),
      labelLine("Step:", "1 of 5"),
      labelLine("Status:", "ready-for-canvas"),
      labelLine("Updated:", "2026-12-23"),
      p(""),

      // The statement
      sectionHeading("The Statement"),
      p("Dev leads building voice agents in Amazon Connect CX Designer (ACXD) struggle to test and validate agent behavior at scale because every voice response must be heard by a human to evaluate conversational quality — capping test volume and leaving adversarial and edge cases uncovered.", { bold: true, after: 160 }),
      p("This matters now because enterprises are rapidly shifting from scripted IVR to ACXD agents, and Slalom sees high demand with limited delivery capacity."),
      p(""),
      p("We'll know it's solved when the framework automatically generates and executes 1,000+ test scenarios per agent change, scores them via AWS-native models (including voice quality dimensions), and surfaces failures in minutes — Julian's team currently runs up to 100 manual calls per change, taking hours (simple) to days (complex).", { bold: true }),

      // User segment
      sectionHeading("01 · User Segment"),
      subHeading("Primary user"),
      p("Dev leads and engineers who build AI voice agents using Amazon Connect CX Designer (ACXD) — they configure instructions, actions, knowledge bases, guardrails and handoff rules to human agents. ACXD is AWS's newest agentic voice platform (NLX acquisition)."),
      p(""),
      subHeading("Beneficiaries"),
      bullet("Customer — Enterprise teams deploying ACXD voice agents in contact centers who need confidence their agents work correctly before going live"),
      bullet("Slalom — Delivery teams building ACXD solutions for clients (high demand, low capacity in voice AI at Slalom)"),
      bullet("AWS — Amazon Connect CX Designer team and field — Julian's team confirmed the testing pain is real"),
      p(""),
      subHeading("Early adopters"),
      p("[TBD — G-10]"),

      // Pain points
      sectionHeading("02 · Pain Points"),
      subHeading("Today's workflow & where it breaks"),
      p("Testing ACXD voice agents is entirely manual. Builders make hand-dialed calls, or run chat-based tests hoping they behave the same as voice. Julian confirmed: \"when we are building Connect agents, voice experience, it's a lot of manual testing.\" They listen to recordings, check transcripts, analyze CloudWatch logs, and even paste logs into LLMs via Miro to diagnose why an agent didn't call the knowledge base."),
      p(""),
      p("The two pains are linked: a human must hear every voice response to evaluate it, and that bottleneck caps test volume. Chat tests miss voice-specific defects — pronunciation (\"8880\" looks fine in text but sounds wrong spoken aloud), response timing, cadence, and tone — so they can't substitute for listening. Because every evaluation requires a person on a call, teams can only run a handful of tests per change, leaving adversarial and edge cases uncovered. The framework must increase test volume without losing confidence on voice quality.", { bold: true }),
      p(""),
      subHeading("Current alternatives"),
      bullet("Manual phone calls to the agent, one at a time"),
      bullet("Connect's built-in chat test tool (text only — misses voice-specific issues)"),
      bullet("Contact search & transcripts in Connect console (post-hoc, not preventive)"),
      bullet("CloudWatch logs + manual LLM analysis via Miro"),
      bullet("DeepEval — customers starting to use it, but it's not voice-native"),
      p(""),
      subHeading("Severity / frequency"),
      p("Every agent change requires re-testing — Julian's team makes up to 100 human-placed calls per change to cover different scenarios. Simple changes take several hours end-to-end; moderate/complex changes take days. Voice always requires manual testing for persona tuning (accent, tone, speed, empathy) and catching pronunciation issues (e.g., acronyms, numbers read as \"3,4,4,5\" instead of \"3,445\")."),
      p(""),
      subHeading("Evidence"),
      p("Julian Garrido Rodriguez (Slalom Amazon Connect practice, builds Connect solutions for banks and enterprises) confirmed the pain directly: up to 100 manual test calls per change, hours-to-days cycle, voice issues (pronunciation, empathy, persona) only caught on real calls. Jamie sees \"lots of demand and little capacity at Slalom in voice AI.\""),

      // Business context
      sectionHeading("03 · Business Context"),
      subHeading("Why now"),
      p("Enterprises are rapidly adopting agentic voice experiences in contact centers. Amazon Connect's Agentic CX Designer (ACXD) is AWS's newest agentic voice platform (NLX acquisition). The shift from scripted IVR to ACXD agents means testing complexity has exploded — agents handle open-ended conversations, not fixed decision trees. AWS launched Testing & Simulation (re:Invent 2026) specifically for ACXD, providing native test orchestration."),
      p(""),
      subHeading("Value by audience"),
      bullet("Customer — Faster, more reliable voice agent releases; catch regressions before customers hear them; cover adversarial/edge cases that manual testing misses"),
      bullet("Slalom — Faster delivery (automated voice testing shortens the test cycle) + differentiated offering (\"we have automated voice testing, competitors don't\" is a win-rate lever for Connect pursuits). Reusable across engagements."),

      // Success criteria
      sectionHeading("04 · Success Criteria"),
      p("Test scenarios generated per agent:", { bold: true }),
      bullet("Baseline: ~100 manual calls/change"),
      bullet("Target: 10× coverage (1,000+ automated scenarios)"),
      p(""),
      p("Time to test a voice agent change:", { bold: true }),
      bullet("Baseline: Hours (simple) to days (complex)"),
      bullet("Target: Minutes per change"),
      p(""),
      p("Edge case / adversarial coverage:", { bold: true }),
      bullet("Target: 50+ adversarial/edge scenarios per agent"),
      p(""),
      p("Score consistency (run-to-run):", { bold: true }),
      bullet("Target: [TBD — G-11]"),

      // Constraints
      sectionHeading("05 · Constraints"),
      bullet("Program: AWS (Amazon Connect CX Designer) · ~5 hrs/week per builder · solution review wk of Dec 21 · build starts January"),
      bullet("ACXD-specific for MVP — Must work with ACXD's architecture: AI agents, Testing & Simulation APIs, transcripts, recordings in S3, CloudWatch logs"),
      bullet("AWS-native models only — Must use Bedrock (Nova Sonic, Claude) despite known limitations in native audio evaluation"),
      bullet("New build, not an extension — Inspired by AgentCore but independent build"),
      bullet("Leverage Testing & Simulation for test orchestration — native ACXD capability from re:Invent 2026"),
      bullet("Access: Julian's ACXD \"Any Company Insurance\" environment available (~1 hr setup) for validation"),

      // Open questions
      sectionHeading("06 · Open Questions"),
      bullet("Early adopters (G-10) — Who tries this first? Julian's ACXD lab projects available as internal target"),
      bullet("Score consistency threshold (G-11) — What run-to-run reproducibility is acceptable for voice quality scoring?"),
      p(""),
      p("Note: Technical validation questions (G-13, G-15, G-16, G-07, G-18, G-20, G-21, G-22) about specific AWS services, model capabilities, and implementation approach have been moved to Canvas \"Riskiest assumption\" and PRD \"Risks and dependencies\" sections — those are solution validation, not problem validation.", { italics: true, color: GRAY }),

      // Footer
      p(""),
      p(""),
      new Paragraph({
        children: [t("Slalom · Accelerator Solution Design · Step 1 of 5", { size: 20, color: GRAY })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 360 },
        border: { top: { style: BorderStyle.SINGLE, size: 1, color: GRAY } },
      }),
    ],
  }],
});

// Write to file
Packer.toBuffer(doc).then((buffer) => {
  const path = "/Users/danielpuerta/accelerator-design/ai-voice-testing/exports/AI-Voice-Testing_Problem-Statement.docx";
  fs.writeFileSync(path, buffer);
  console.log("Written to " + path);
});
