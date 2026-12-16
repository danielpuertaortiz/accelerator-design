const pptxgen = require("pptxgenjs");

// === THEME & COLORS ===
const THEME = {
  name: "Slalom AI Voice Testing",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1E2761",    // Slalom navy/dark blue
    lt1: "FFFFFF",    // white
    dk2: "36454F",    // charcoal gray
    lt2: "F5F5F5",    // light gray background
    accent1: "0C62FB", // bright blue
    accent2: "1BE1F2", // cyan
    accent3: "84B59F", // sage green
    accent4: "F96167", // coral
    accent5: "97BC62", // moss green
    accent6: "B85042", // terracotta
    hlink: "0C62FB",
    folHlink: "002FAF",
  }
};

const NAVY = "1E2761";
const BLUE = "0C62FB";
const CYAN = "1BE1F2";
const WHITE = "FFFFFF";
const LIGHT_GRAY = "F5F5F5";
const CHARCOAL = "36454F";
const SAGE = "84B59F";
const CORAL = "F96167";

const pres = new pptxgen();
pres.author = "Daniel Puerta, Adrian Gutierrez Rodriguez";
pres.company = "Slalom";
pres.subject = "AI Voice Testing: Solution Review";
pres.title = "AI Voice Testing Solution Review";
pres.layout = "LAYOUT_16x9";

// === SLIDE 1: COVER ===
let slide = pres.addSlide();
slide.background = { color: NAVY };

slide.addText("SOLUTION REVIEW  ·  STEP 4 OF 5", {
  x: 0.5, y: 1.0, w: 9.0, h: 0.3,
  fontSize: 14, bold: true, color: CYAN, align: "left",
  fontFace: "Calibri"
});

slide.addText("AI Voice Testing", {
  x: 0.5, y: 2.0, w: 9.0, h: 1.0,
  fontSize: 54, bold: true, color: WHITE, align: "left",
  fontFace: "Calibri"
});

slide.addText("Catch pronunciation, timing, and conversational defects\nbefore customers hear them.", {
  x: 0.5, y: 3.2, w: 7.0, h: 0.8,
  fontSize: 20, color: WHITE, align: "left",
  fontFace: "Calibri"
});

slide.addText("Daniel Puerta  ·  Adrian Gutierrez Rodriguez", {
  x: 0.5, y: 4.8, w: 9.0, h: 0.3,
  fontSize: 14, color: WHITE, align: "left",
  fontFace: "Calibri"
});

slide.addText("December 2026", {
  x: 0.5, y: 5.1, w: 9.0, h: 0.3,
  fontSize: 14, color: CYAN, align: "left",
  fontFace: "Calibri"
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "CCCCCC", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 2: THE PROBLEM ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("The problem we're solving", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

// Accent shape (optional decorative element)
slide.addShape(pres.ShapeType.rect, {
  x: 8.5, y: 1.2, w: 1.5, h: 3.5,
  fill: { color: CYAN, transparency: 85 },
  line: { type: "none" }
});

slide.addText([
  { text: "Julian's team makes ", options: { fontSize: 18, color: CHARCOAL } },
  { text: "up to 100 manual calls per change", options: { fontSize: 18, bold: true, color: NAVY } },
  { text: " :  taking ", options: { fontSize: 18, color: CHARCOAL } },
  { text: "hours to days", options: { fontSize: 18, bold: true, color: NAVY } },
  { text: " per cycle.", options: { fontSize: 18, color: CHARCOAL } }
], {
  x: 0.5, y: 1.5, w: 7.5, h: 0.4,
  fontFace: "Calibri"
});

slide.addText("Every voice response must be heard by a human to evaluate:", {
  x: 0.5, y: 2.2, w: 7.5, h: 0.3,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri"
});

const problems = [
  "Pronunciation :  \"8880\" reads correctly but sounds wrong",
  "Timing :  long pauses, interruptions, cadence issues",
  "Conversational quality :  empathy, tone, persona"
];

let yPos = 2.7;
problems.forEach((problem, i) => {
  slide.addText("→", {
    x: 0.8, y: yPos, w: 0.3, h: 0.25,
    fontSize: 18, bold: true, color: BLUE, fontFace: "Calibri"
  });
  slide.addText(problem, {
    x: 1.2, y: yPos, w: 7.0, h: 0.25,
    fontSize: 16, color: CHARCOAL, fontFace: "Calibri"
  });
  yPos += 0.4;
});

slide.addText("The result:", {
  x: 0.5, y: 4.0, w: 7.5, h: 0.3,
  fontSize: 16, bold: true, color: NAVY, fontFace: "Calibri"
});

slide.addText("Test volume capped at a handful of calls. Edge cases go untested.\nVoice defects regularly escape to production.", {
  x: 0.5, y: 4.3, w: 7.5, h: 0.5,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri", italic: true
});

slide.addText("This framework addresses AI voice testing in general :  MVP focused on Amazon Connect and ACXD flows specifically.", {
  x: 0.5, y: 4.9, w: 7.5, h: 0.3,
  fontSize: 13, color: BLUE, fontFace: "Calibri", italic: true
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 3: WHY NOW ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Why this matters now", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

slide.addShape(pres.ShapeType.rect, {
  x: 8.5, y: 1.2, w: 1.5, h: 3.5,
  fill: { color: SAGE, transparency: 85 },
  line: { type: "none" }
});

slide.addText("The market is shifting :  fast.", {
  x: 0.5, y: 1.5, w: 7.5, h: 0.4,
  fontSize: 20, bold: true, color: NAVY, fontFace: "Calibri"
});

const whyNow = [
  { label: "From:", value: "Scripted IVR (press 1 for sales)" },
  { label: "To:", value: "Agentic voice (open-ended conversations)" },
  { label: "", value: "" },
  { label: "Impact:", value: "Testing complexity has exploded" }
];

yPos = 2.2;
whyNow.forEach((item) => {
  if (item.label) {
    slide.addText(item.label, {
      x: 0.8, y: yPos, w: 1.0, h: 0.3,
      fontSize: 16, bold: true, color: BLUE, fontFace: "Calibri"
    });
    slide.addText(item.value, {
      x: 1.9, y: yPos, w: 6.0, h: 0.3,
      fontSize: 16, color: CHARCOAL, fontFace: "Calibri"
    });
  }
  yPos += 0.4;
});

slide.addText("Amazon Connect launched Agentic CX Designer. Enterprises are rapidly adopting.\nSlalom sees high demand and low capacity in voice AI delivery.", {
  x: 0.5, y: 3.8, w: 7.5, h: 0.6,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri"
});

slide.addText([
  { text: "The old testing tools ", options: { fontSize: 18, color: CHARCOAL } },
  { text: "weren't built for this.", options: { fontSize: 18, bold: true, color: NAVY } }
], {
  x: 0.5, y: 4.6, w: 7.5, h: 0.3,
  fontFace: "Calibri"
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 4: THE SOLUTION (UVP) ===
slide = pres.addSlide();
slide.background = { color: NAVY };

slide.addText("What we're building", {
  x: 0.5, y: 1.2, w: 9.0, h: 0.6,
  fontSize: 36, bold: true, color: WHITE, align: "left",
  fontFace: "Calibri"
});

slide.addText("One automated framework to generate, execute, and score\nvoice agent tests at scale.", {
  x: 0.5, y: 2.1, w: 9.0, h: 0.7,
  fontSize: 24, bold: true, color: CYAN, align: "left",
  fontFace: "Calibri"
});

slide.addText("So teams catch pronunciation, timing, and conversational defects\nbefore customers hear them.", {
  x: 0.5, y: 3.0, w: 9.0, h: 0.6,
  fontSize: 20, color: WHITE, align: "left",
  fontFace: "Calibri"
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "CCCCCC", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 5: SECTION DIVIDER: HOW IT WORKS ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("How it works", {
  x: 0.5, y: 2.5, w: 9.0, h: 0.8,
  fontSize: 44, bold: true, color: NAVY, align: "center",
  fontFace: "Calibri"
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 6: ROSA'S WORKFLOW ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Rosa's workflow (dev lead)", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

slide.addText("From recordings to scored report in 4 steps :  all through Claude Code skills.", {
  x: 0.5, y: 1.1, w: 9.0, h: 0.3,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri", italic: true
});

// Flow: 4 boxes with arrows
const steps = [
  { num: "1", title: "/build", desc: "Collect production\nrecordings + transcripts" },
  { num: "2", title: "/baseline", desc: "Human scores\ncalibration cases" },
  { num: "3", title: "/run", desc: "Automated scoring\nvia Gemini + Bedrock" },
  { num: "4", title: "/report", desc: "HTML report with\npass rates + findings" }
];

let xPos = 0.7;
steps.forEach((step, i) => {
  // Box
  slide.addShape(pres.ShapeType.rect, {
    x: xPos, y: 2.0, w: 2.0, h: 2.0,
    fill: { color: LIGHT_GRAY },
    line: { color: BLUE, width: 2 }
  });

  // Number circle
  slide.addShape(pres.ShapeType.ellipse, {
    x: xPos + 0.75, y: 2.2, w: 0.5, h: 0.5,
    fill: { color: BLUE },
    line: { type: "none" }
  });

  slide.addText(step.num, {
    x: xPos + 0.75, y: 2.2, w: 0.5, h: 0.5,
    fontSize: 20, bold: true, color: WHITE, align: "center", valign: "middle",
    fontFace: "Calibri"
  });

  // Title
  slide.addText(step.title, {
    x: xPos + 0.1, y: 2.85, w: 1.8, h: 0.3,
    fontSize: 18, bold: true, color: NAVY, align: "center",
    fontFace: "Calibri"
  });

  // Description
  slide.addText(step.desc, {
    x: xPos + 0.1, y: 3.2, w: 1.8, h: 0.6,
    fontSize: 14, color: CHARCOAL, align: "center",
    fontFace: "Calibri"
  });

  // Arrow (except after last)
  if (i < steps.length: 1) {
    slide.addShape(pres.ShapeType.rightArrow, {
      x: xPos + 2.1, y: 2.9, w: 0.3, h: 0.3,
      fill: { color: BLUE },
      line: { type: "none" }
    });
  }

  xPos += 2.4;
});

slide.addText("Skills-only MVP :  no portal needed. Julian validated: \"terminal is fine, it will be useful.\"", {
  x: 0.5, y: 4.6, w: 9.0, h: 0.3,
  fontSize: 14, color: CHARCOAL, fontFace: "Calibri", italic: true
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 7: MVP DEFINITION OF DONE ===
slide = pres.addSlide();
slide.background = { color: LIGHT_GRAY };

slide.addText("MVP definition of done", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

// Callout box
slide.addShape(pres.ShapeType.rect, {
  x: 1.0, y: 1.5, w: 8.0, h: 2.5,
  fill: { color: WHITE },
  line: { color: BLUE, width: 3 }
});

slide.addText("A conversation where the agent\nmispronounced an account number.", {
  x: 1.5, y: 2.0, w: 7.0, h: 0.6,
  fontSize: 20, bold: true, color: NAVY, align: "center",
  fontFace: "Calibri"
});

slide.addText([
  { text: "The human reviewer catches it. ", options: { fontSize: 18, color: CHARCOAL } },
  { text: "The framework catches it too.", options: { fontSize: 18, bold: true, color: BLUE } }
], {
  x: 1.5, y: 2.8, w: 7.0, h: 0.4,
  align: "center", fontFace: "Calibri"
});

slide.addText("Run /build on Julian's ACXD environment → human scores calibration via /baseline\n→ /run scores the eval set → /report shows the mispronunciation flagged with\nexplanation and human agreement.", {
  x: 0.5, y: 4.5, w: 9.0, h: 0.6,
  fontSize: 14, color: CHARCOAL, fontFace: "Calibri", italic: true
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 8: BEFORE VS AFTER ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("What gets better", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

// Two columns: Before | After
slide.addShape(pres.ShapeType.rect, {
  x: 0.5, y: 1.3, w: 4.3, h: 3.5,
  fill: { color: LIGHT_GRAY },
  line: { color: CHARCOAL, width: 1 }
});

slide.addText("WITHOUT the framework", {
  x: 0.7, y: 1.5, w: 4.0, h: 0.3,
  fontSize: 16, bold: true, color: CORAL, fontFace: "Calibri"
});

const before = [
  "Up to 100 manual calls per change",
  "Hours to days per test cycle",
  "Edge cases untested",
  "Voice defects escape to production"
];

yPos = 2.0;
before.forEach((item) => {
  slide.addText("✗", {
    x: 0.9, y: yPos, w: 0.3, h: 0.25,
    fontSize: 16, bold: true, color: CORAL, fontFace: "Calibri"
  });
  slide.addText(item, {
    x: 1.3, y: yPos, w: 3.3, h: 0.25,
    fontSize: 14, color: CHARCOAL, fontFace: "Calibri"
  });
  yPos += 0.5;
});

slide.addShape(pres.ShapeType.rect, {
  x: 5.2, y: 1.3, w: 4.3, h: 3.5,
  fill: { color: LIGHT_GRAY },
  line: { color: BLUE, width: 2 }
});

slide.addText("WITH the framework", {
  x: 5.4, y: 1.5, w: 4.0, h: 0.3,
  fontSize: 16, bold: true, color: BLUE, fontFace: "Calibri"
});

const after = [
  "1,000+ automated scenarios",
  "Minutes per test cycle (80% reduction)",
  "50+ edge/adversarial cases covered",
  "Defects caught before customers hear them"
];

yPos = 2.0;
after.forEach((item) => {
  slide.addText("✓", {
    x: 5.6, y: yPos, w: 0.3, h: 0.25,
    fontSize: 16, bold: true, color: SAGE, fontFace: "Calibri"
  });
  slide.addText(item, {
    x: 6.0, y: yPos, w: 3.3, h: 0.25,
    fontSize: 14, color: CHARCOAL, fontFace: "Calibri"
  });
  yPos += 0.5;
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 9: SECTION DIVIDER: DELIVERY PLAN ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Delivery plan", {
  x: 0.5, y: 2.5, w: 9.0, h: 0.8,
  fontSize: 44, bold: true, color: NAVY, align: "center",
  fontFace: "Calibri"
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 10: MVP SCOPE ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("MVP: What ships first", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

slide.addShape(pres.ShapeType.rect, {
  x: 8.5, y: 1.2, w: 1.5, h: 3.5,
  fill: { color: BLUE, transparency: 85 },
  line: { type: "none" }
});

slide.addText("Score existing recordings :  prove the framework works.", {
  x: 0.5, y: 1.1, w: 7.5, h: 0.3,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri", italic: true
});

// Stats row
slide.addShape(pres.ShapeType.rect, {
  x: 0.7, y: 1.7, w: 2.3, h: 1.0,
  fill: { color: LIGHT_GRAY },
  line: { type: "none" }
});

slide.addText("14 to 17", {
  x: 0.7, y: 1.85, w: 2.3, h: 0.4,
  fontSize: 36, bold: true, color: BLUE, align: "center",
  fontFace: "Calibri"
});

slide.addText("validation days", {
  x: 0.7, y: 2.25, w: 2.3, h: 0.25,
  fontSize: 14, color: CHARCOAL, align: "center",
  fontFace: "Calibri"
});

slide.addShape(pres.ShapeType.rect, {
  x: 3.3, y: 1.7, w: 2.3, h: 1.0,
  fill: { color: LIGHT_GRAY },
  line: { type: "none" }
});

slide.addText("2 to 2.5", {
  x: 3.3, y: 1.85, w: 2.3, h: 0.4,
  fontSize: 36, bold: true, color: BLUE, align: "center",
  fontFace: "Calibri"
});

slide.addText("months calendar", {
  x: 3.3, y: 2.25, w: 2.3, h: 0.25,
  fontSize: 14, color: CHARCOAL, align: "center",
  fontFace: "Calibri"
});

slide.addShape(pres.ShapeType.rect, {
  x: 5.9, y: 1.7, w: 2.3, h: 1.0,
  fill: { color: LIGHT_GRAY },
  line: { type: "none" }
});

slide.addText("43 to 52%", {
  x: 5.9, y: 1.85, w: 2.3, h: 0.4,
  fontSize: 36, bold: true, color: BLUE, align: "center",
  fontFace: "Calibri"
});

slide.addText("of capacity", {
  x: 5.9, y: 2.25, w: 2.3, h: 0.25,
  fontSize: 14, color: CHARCOAL, align: "center",
  fontFace: "Calibri"
});

// What's included
slide.addText("What's included:", {
  x: 0.5, y: 3.1, w: 7.5, h: 0.3,
  fontSize: 16, bold: true, color: NAVY, fontFace: "Calibri"
});

const mvpItems = [
  "/build :  Collect recordings, transcripts, PII redaction gate",
  "/baseline :  Human reviewer scoring flow",
  "/run :  Hybrid scoring (Gemini for audio, Bedrock for text)",
  "/report :  HTML reports with 3 views (summary, comparison, agreement)"
];

yPos = 3.5;
mvpItems.forEach((item) => {
  slide.addText("→", {
    x: 0.8, y: yPos, w: 0.3, h: 0.25,
    fontSize: 16, bold: true, color: SAGE, fontFace: "Calibri"
  });
  slide.addText(item, {
    x: 1.2, y: yPos, w: 7.0, h: 0.25,
    fontSize: 14, color: CHARCOAL, fontFace: "Calibri"
  });
  yPos += 0.35;
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 11: PHASE 2 ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Phase 2: What comes next", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

slide.addShape(pres.ShapeType.rect, {
  x: 8.5, y: 1.2, w: 1.5, h: 3.5,
  fill: { color: SAGE, transparency: 85 },
  line: { type: "none" }
});

slide.addText("Generate and score new calls :  test the current agent version.", {
  x: 0.5, y: 1.1, w: 7.5, h: 0.3,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri", italic: true
});

// Stats
slide.addShape(pres.ShapeType.rect, {
  x: 0.7, y: 1.7, w: 2.3, h: 1.0,
  fill: { color: LIGHT_GRAY },
  line: { type: "none" }
});

slide.addText("12 to 17", {
  x: 0.7, y: 1.85, w: 2.3, h: 0.4,
  fontSize: 36, bold: true, color: SAGE, align: "center",
  fontFace: "Calibri"
});

slide.addText("validation days", {
  x: 0.7, y: 2.25, w: 2.3, h: 0.25,
  fontSize: 14, color: CHARCOAL, align: "center",
  fontFace: "Calibri"
});

slide.addShape(pres.ShapeType.rect, {
  x: 3.3, y: 1.7, w: 2.3, h: 1.0,
  fill: { color: LIGHT_GRAY },
  line: { type: "none" }
});

slide.addText("2 to 2.5", {
  x: 3.3, y: 1.85, w: 2.3, h: 0.4,
  fontSize: 36, bold: true, color: SAGE, align: "center",
  fontFace: "Calibri"
});

slide.addText("months calendar", {
  x: 3.3, y: 2.25, w: 2.3, h: 0.25,
  fontSize: 14, color: CHARCOAL, align: "center",
  fontFace: "Calibri"
});

// What's added
slide.addText("What's added:", {
  x: 0.5, y: 3.1, w: 7.5, h: 0.3,
  fontSize: 16, bold: true, color: NAVY, fontFace: "Calibri"
});

const phase2Items = [
  "/sync :  Build timing profiles from real call data",
  "/generate :  Place simulated calls with AI-driven caller",
  "Terraform module :  Tests as code, versioned with the agent"
];

yPos = 3.5;
phase2Items.forEach((item) => {
  slide.addText("→", {
    x: 0.8, y: yPos, w: 0.3, h: 0.3,
    fontSize: 16, bold: true, color: SAGE, fontFace: "Calibri"
  });
  slide.addText(item, {
    x: 1.2, y: yPos, w: 7.0, h: 0.3,
    fontSize: 14, color: CHARCOAL, fontFace: "Calibri"
  });
  yPos += 0.4;
});

slide.addText("Full scope: 26 to 34 days total → fits within capacity (208 to 272 hrs vs 260 hrs available)", {
  x: 0.5, y: 4.6, w: 7.5, h: 0.3,
  fontSize: 14, color: CHARCOAL, fontFace: "Calibri", italic: true
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 12: READY FOR MVP ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Ready for MVP", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

slide.addText("Project is scoped, validated, and ready to build.", {
  x: 0.5, y: 1.1, w: 9.0, h: 0.3,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri", italic: true
});

slide.addShape(pres.ShapeType.rect, {
  x: 8.5, y: 1.5, w: 1.5, h: 3.5,
  fill: { color: SAGE, transparency: 85 },
  line: { type: "none" }
});

// Current estimates callout
slide.addShape(pres.ShapeType.rect, {
  x: 1.0, y: 1.8, w: 7.3, h: 1.1,
  fill: { color: "D1FAE5" },
  line: { color: SAGE, width: 2 }
});

slide.addText("Full scope (26 to 34 validation days) fits within capacity", {
  x: 1.3, y: 2.0, w: 6.7, h: 0.3,
  fontSize: 18, bold: true, color: NAVY, fontFace: "Calibri"
});

slide.addText("208 to 272 hours estimated vs. 260 hours available", {
  x: 1.3, y: 2.4, w: 6.7, h: 0.3,
  fontSize: 16, color: CHARCOAL, fontFace: "Calibri"
});

slide.addText("Why we're confident:", {
  x: 0.5, y: 3.2, w: 9.0, h: 0.3,
  fontSize: 16, bold: true, color: NAVY, fontFace: "Calibri"
});

const whyConfident = [
  "Julian's ACXD \"Any Company Insurance\" environment available (1 hour setup)",
  "Synthetic customer data simplifies PII validation",
  "Known flow structure eliminates discovery time",
  "Rubric-driven scoring (domain knowledge lives in spec.json + calibration, not in code)"
];

yPos = 3.6;
whyConfident.forEach((item) => {
  slide.addText("✓", {
    x: 0.8, y: yPos, w: 0.3, h: 0.25,
    fontSize: 16, bold: true, color: SAGE, fontFace: "Calibri"
  });
  slide.addText(item, {
    x: 1.2, y: yPos, w: 7.5, h: 0.25,
    fontSize: 14, color: CHARCOAL, fontFace: "Calibri"
  });
  yPos += 0.4;
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 13: SECTION DIVIDER: IMPACT ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Impact", {
  x: 0.5, y: 2.5, w: 9.0, h: 0.8,
  fontSize: 44, bold: true, color: NAVY, align: "center",
  fontFace: "Calibri"
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 14: IMPACT BY AUDIENCE ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Impact by audience", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

// Three cards
const impacts = [
  {
    title: "Customer",
    color: BLUE,
    items: [
      "Ship voice agents with confidence",
      "Cover edge cases manual testing misses",
      "Catch regressions before callers experience them"
    ]
  },
  {
    title: "Slalom",
    color: SAGE,
    items: [
      "Faster delivery :  automated testing shortens test cycle",
      "Differentiated offering :  \"we have automated voice testing\"",
      "Win-rate lever for Connect pursuits"
    ]
  },
  {
    title: "AWS",
    color: CORAL,
    items: [
      "Strengthens Connect ecosystem",
      "Addresses confirmed pain point",
      "Supports platform adoption path"
    ]
  }
];

xPos = 0.7;
impacts.forEach((impact) => {
  slide.addShape(pres.ShapeType.rect, {
    x: xPos, y: 1.5, w: 2.8, h: 3.2,
    fill: { color: LIGHT_GRAY },
    line: { color: impact.color, width: 2 }
  });

  slide.addText(impact.title, {
    x: xPos + 0.2, y: 1.7, w: 2.4, h: 0.4,
    fontSize: 20, bold: true, color: impact.color, align: "center",
    fontFace: "Calibri"
  });

  let itemY = 2.3;
  impact.items.forEach((item) => {
    slide.addText("•", {
      x: xPos + 0.3, y: itemY, w: 0.2, h: 0.2,
      fontSize: 14, color: CHARCOAL, fontFace: "Calibri"
    });
    slide.addText(item, {
      x: xPos + 0.6, y: itemY, w: 2.0, h: 0.5,
      fontSize: 13, color: CHARCOAL, fontFace: "Calibri"
    });
    itemY += 0.7;
  });

  xPos += 3.0;
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 15: BUSINESS READINESS ===
slide = pres.addSlide();
slide.background = { color: WHITE };

slide.addText("Business readiness", {
  x: 0.5, y: 0.5, w: 9.0, h: 0.5,
  fontSize: 36, bold: true, color: NAVY, align: "left",
  fontFace: "Calibri"
});

slide.addShape(pres.ShapeType.rect, {
  x: 8.5, y: 1.2, w: 1.5, h: 3.5,
  fill: { color: SAGE, transparency: 85 },
  line: { type: "none" }
});

slide.addText("De-risked and validated:", {
  x: 0.5, y: 1.3, w: 7.5, h: 0.3,
  fontSize: 16, bold: true, color: NAVY, fontFace: "Calibri"
});

// Success callout
slide.addShape(pres.ShapeType.rect, {
  x: 0.7, y: 1.8, w: 7.8, h: 1.1,
  fill: { color: "D1FAE5" },
  line: { color: SAGE, width: 2 }
});

slide.addText("✓  Audio quality evaluation validated", {
  x: 1.0, y: 2.0, w: 7.2, h: 0.3,
  fontSize: 16, bold: true, color: SAGE, fontFace: "Calibri"
});

slide.addText("Gemini spike confirmed: tone detection, pronunciation issues, and language identification work reliably. Riskiest technical assumption de-risked.", {
  x: 1.0, y: 2.35, w: 7.2, h: 0.5,
  fontSize: 13, color: CHARCOAL, fontFace: "Calibri"
});

slide.addText("What drives confidence:", {
  x: 0.5, y: 3.3, w: 7.5, h: 0.3,
  fontSize: 16, bold: true, color: NAVY, fontFace: "Calibri"
});

const confidenceItems = [
  "Julian's ACXD environment available for validation (~1 hour setup)",
  "Known flow structure eliminates discovery time",
  "Validation-based estimates account for prompt tuning iterations",
  "Full scope fits within capacity (208 to 272 hours vs 260 hours available)"
];

yPos = 3.7;
confidenceItems.forEach((item) => {
  slide.addText("→", {
    x: 0.8, y: yPos, w: 0.3, h: 0.25,
    fontSize: 16, bold: true, color: BLUE, fontFace: "Calibri"
  });
  slide.addText(item, {
    x: 1.2, y: yPos, w: 7.0, h: 0.3,
    fontSize: 13, color: CHARCOAL, fontFace: "Calibri"
  });
  yPos += 0.4;
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "999999", align: "center",
  fontFace: "Calibri"
});

// === SLIDE 16: CLOSE ===
slide = pres.addSlide();
slide.background = { color: NAVY };

slide.addText("Catch pronunciation, timing,\nand conversational defects", {
  x: 0.5, y: 1.8, w: 9.0, h: 0.9,
  fontSize: 40, bold: true, color: WHITE, align: "center",
  fontFace: "Calibri"
});

slide.addText("before customers hear them.", {
  x: 0.5, y: 2.8, w: 9.0, h: 0.6,
  fontSize: 32, bold: true, color: CYAN, align: "center",
  fontFace: "Calibri"
});

slide.addText("Next steps:", {
  x: 0.5, y: 3.8, w: 9.0, h: 0.3,
  fontSize: 16, bold: true, color: WHITE, align: "center",
  fontFace: "Calibri"
});

slide.addText("Early adopter confirmation  ·  Transport spike  ·  Build starts January 2027", {
  x: 0.5, y: 4.1, w: 9.0, h: 0.3,
  fontSize: 14, color: CYAN, align: "center",
  fontFace: "Calibri"
});

slide.addText("Slalom. All Rights Reserved. Proprietary and Confidential.", {
  x: 0.5, y: 5.3, w: 9.0, h: 0.2,
  fontSize: 9, color: "CCCCCC", align: "center",
  fontFace: "Calibri"
});

// === SAVE ===
const OUTPUT = "/Users/danielpuerta/accelerator-design/ai-voice-testing/exports/AI-Voice-Testing_Solution-Review.pptx";
pres.writeFile({ fileName: OUTPUT }).then(() => {
  console.log("Written to", OUTPUT);
});
