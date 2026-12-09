import fs from "node:fs";
import path from "node:path";
import PptxGenJS from "pptxgenjs";
import QRCode from "qrcode";

const COLORS = {
  paper: "FAF9F6",
  white: "FFFFFF",
  slateDark: "0F172A",
  slateMid: "475569",
  slateLight: "E2E8F0",
  border: "E2E0D8",
  formal: "3730A3",
  formalSoft: "EEF2FF",
  academic: "0F766E",
  academicSoft: "F0FDFA",
  amber: "B45309",
  amberSoft: "FFFBEB",
  rose: "BE123C",
  roseSoft: "FFF1F2",
  green: "047857",
  greenSoft: "ECFDF5",
};

const FONT_HEAD = "Calibri";
const FONT_BODY = "Calibri";

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.author = "Ylias & Wout";
pptx.company = "Thomas More — IT Factory";
pptx.title = "Formal & Academic Writing";
pptx.subject = "Student Class Presentation & Interactive Workshop";

function addHeader(slide, { section, title, speaker, accent, slideNum }) {
  slide.background = { color: COLORS.paper };

  // Subtle top accent bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.1,
    fill: { color: accent },
    line: { color: accent, width: 0 },
  });

  // Section pill
  slide.addText(section.toUpperCase(), {
    x: 0.7,
    y: 0.38,
    w: 6.5,
    h: 0.3,
    fontFace: FONT_BODY,
    fontSize: 10.5,
    bold: true,
    color: accent,
    charSpacing: 1.5,
  });

  // Speaker badge (top right)
  const speakerBg =
    speaker === "YLIAS"
      ? COLORS.formalSoft
      : speaker === "WOUT"
        ? COLORS.academicSoft
        : COLORS.amberSoft;
  const speakerFg =
    speaker === "YLIAS"
      ? COLORS.formal
      : speaker === "WOUT"
        ? COLORS.academic
        : COLORS.amber;

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 10.45,
    y: 0.35,
    w: 2.18,
    h: 0.38,
    fill: { color: speakerBg },
    line: { color: speakerFg, width: 0.75 },
    rectRadius: 0.18,
  });
  slide.addText(`SPEAKER: ${speaker}`, {
    x: 10.45,
    y: 0.37,
    w: 2.18,
    h: 0.34,
    align: "center",
    valign: "middle",
    fontFace: FONT_BODY,
    fontSize: 9.5,
    bold: true,
    color: speakerFg,
  });

  // Main slide title
  slide.addText(title, {
    x: 0.7,
    y: 0.72,
    w: 11.9,
    h: 0.65,
    fontFace: FONT_HEAD,
    fontSize: 28,
    bold: true,
    color: COLORS.slateDark,
  });

  // Footer
  slide.addShape(pptx.ShapeType.line, {
    x: 0.7,
    y: 7.02,
    w: 11.93,
    h: 0,
    line: { color: COLORS.border, width: 0.75 },
  });
  slide.addText("Formal & Academic Writing · Ylias & Wout", {
    x: 0.7,
    y: 7.08,
    w: 6.0,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 9.5,
    color: COLORS.slateMid,
  });
  slide.addText(`${slideNum} / 16`, {
    x: 11.4,
    y: 7.08,
    w: 1.23,
    h: 0.28,
    align: "right",
    fontFace: FONT_BODY,
    fontSize: 9.5,
    bold: true,
    color: COLORS.slateMid,
  });
}

function addCard(slide, { x, y, w, h, title, body, accent, fill = COLORS.white }) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    fill: { color: fill },
    line: { color: COLORS.border, width: 1 },
    rectRadius: 0.14,
  });
  if (accent) {
    slide.addShape(pptx.ShapeType.rect, {
      x: x + 0.2,
      y: y + 0.2,
      w: 0.45,
      h: 0.06,
      fill: { color: accent },
      line: { color: accent, width: 0 },
    });
  }
  slide.addText(title, {
    x: x + 0.2,
    y: y + 0.34,
    w: w - 0.4,
    h: 0.4,
    fontFace: FONT_HEAD,
    fontSize: 15,
    bold: true,
    color: COLORS.slateDark,
  });
  if (Array.isArray(body)) {
    slide.addText(
      body.map((line) => ({
        text: line,
        options: { bullet: { indent: 14 }, breakLine: true, paraSpaceAfter: 6 },
      })),
      {
        x: x + 0.2,
        y: y + 0.82,
        w: w - 0.4,
        h: h - 1.0,
        fontFace: FONT_BODY,
        fontSize: 12.5,
        color: COLORS.slateMid,
        valign: "top",
      }
    );
  } else {
    slide.addText(body, {
      x: x + 0.2,
      y: y + 0.82,
      w: w - 0.4,
      h: h - 1.0,
      fontFace: FONT_BODY,
      fontSize: 12.5,
      color: COLORS.slateMid,
      valign: "top",
    });
  }
}

// ============================================================================
// SLIDE 1 — TITLE SLIDE (YLIAS & WOUT · 0.5 min)
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: COLORS.slateDark };

  s.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 0.22,
    h: 7.5,
    fill: { color: COLORS.formal },
    line: { color: COLORS.formal, width: 0 },
  });
  s.addShape(pptx.ShapeType.rect, {
    x: 0.22,
    y: 0,
    w: 0.1,
    h: 7.5,
    fill: { color: COLORS.academic },
    line: { color: COLORS.academic, width: 0 },
  });

  s.addText("CLASSROOM WORKSHOP & PRESENTATION", {
    x: 1.0,
    y: 1.55,
    w: 10,
    h: 0.4,
    fontFace: FONT_BODY,
    fontSize: 12,
    bold: true,
    color: "A5B4FC",
    charSpacing: 2.5,
  });

  s.addText("Formal & Academic\nWriting", {
    x: 1.0,
    y: 2.05,
    w: 10.5,
    h: 2.1,
    fontFace: FONT_HEAD,
    fontSize: 52,
    bold: true,
    color: COLORS.white,
    lineSpacingMultiple: 1.05,
  });

  s.addText(
    "Practical workplace emails, evidence-based research writing,\nand a live auto-scored writing lab.",
    {
      x: 1.0,
      y: 4.25,
      w: 9.0,
      h: 0.9,
      fontFace: FONT_BODY,
      fontSize: 19,
      color: "CBD5E1",
    }
  );

  s.addShape(pptx.ShapeType.roundRect, {
    x: 1.0,
    y: 5.55,
    w: 5.2,
    h: 0.72,
    fill: { color: "1E293B" },
    line: { color: "334155", width: 1 },
    rectRadius: 0.14,
  });
  s.addText("Presented by Ylias & Wout  ·  Interactive Session", {
    x: 1.2,
    y: 5.63,
    w: 4.8,
    h: 0.55,
    valign: "middle",
    fontFace: FONT_BODY,
    fontSize: 14,
    bold: true,
    color: COLORS.white,
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 0:30]\n` +
      `- YLIAS: "Hey everyone! Today Wout and I are covering Formal and Academic Writing—and we promise not to just read definitions off a screen."\n` +
      `- WOUT: "We split today into two crisp theory parts followed by a live interactive website challenge where your writing gets auto-scored and we look at the class results together."\n` +
      `- HANDOFF: Ylias takes Slide 2.`
  );
}

// ============================================================================
// SLIDE 2 — AGENDA & WHY WRITING MATTERS (YLIAS · 1.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Introduction",
    title: "Why Strong Writing Matters (And Today's Plan)",
    speaker: "YLIAS",
    accent: COLORS.slateDark,
    slideNum: 2,
  });

  addCard(s, {
    x: 0.7,
    y: 1.75,
    w: 3.75,
    h: 4.65,
    accent: COLORS.formal,
    title: "1. Formal Writing",
    body: [
      "Emails to lecturers, clients & recruiters",
      "Clear structure, tone & calls to action",
      "Handling sensitive workplace situations",
      "Live Before / After email makeover",
    ],
  });

  addCard(s, {
    x: 4.78,
    y: 1.75,
    w: 3.75,
    h: 4.65,
    accent: COLORS.academic,
    title: "2. Academic Writing",
    body: [
      "Research questions, thesis & structure",
      "Literature review & avoiding plagiarism",
      "Critical analysis vs. plain summary",
      "Data presentation & APA 7th citations",
    ],
  });

  addCard(s, {
    x: 8.86,
    y: 1.75,
    w: 3.77,
    h: 4.65,
    accent: COLORS.amber,
    title: "3. Live Web Challenge",
    body: [
      "12 rapid-fire scenario questions (60 pts)",
      "2 auto-scored writing makeovers (40 pts)",
      "Instant rubric feedback on your screen",
      "Live class dashboard debrief together",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 1:00]\n` +
      `- Point out why this matters specifically for ICT / university students: even brilliant technical work gets ignored if your internship email looks sloppy or your bachelor thesis fails APA checks.\n` +
      `- Walk quickly across the three cards: Part 1 Formal (workplace/professional), Part 2 Academic (research/papers), Part 3 Live interactive website task (~8 mins) + results dashboard.\n` +
      `- HANDOFF: "Before diving into the rules, Wout will show how Formal and Academic writing overlap—and where they differ."`
  );
}

// ============================================================================
// SLIDE 3 — FORMAL VS ACADEMIC AT A GLANCE (WOUT · 1.5 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Big Picture",
    title: "Formal vs. Academic Writing at a Glance",
    speaker: "WOUT",
    accent: COLORS.slateDark,
    slideNum: 3,
  });

  const rows = [
    [
      { text: "Dimension", options: { bold: true, fill: COLORS.slateDark, color: COLORS.white } },
      { text: "Formal / Professional Writing", options: { bold: true, fill: COLORS.formal, color: COLORS.white } },
      { text: "Academic Writing", options: { bold: true, fill: COLORS.academic, color: COLORS.white } },
    ],
    [
      { text: "Primary Goal", options: { bold: true, fill: COLORS.white } },
      { text: "Inform, request, or trigger an action clearly", options: { fill: COLORS.formalSoft } },
      { text: "Investigate, argue, and contribute evidence-based knowledge", options: { fill: COLORS.academicSoft } },
    ],
    [
      { text: "Typical Formats", options: { bold: true, fill: COLORS.white } },
      { text: "Emails, cover letters, incident reports, client proposals", options: { fill: COLORS.white } },
      { text: "Research papers, literature reviews, bachelor theses, lab reports", options: { fill: COLORS.white } },
    ],
    [
      { text: "Voice & Tone", options: { bold: true, fill: COLORS.white } },
      { text: "Polite, direct, respectful ('I am writing to request...')", options: { fill: COLORS.formalSoft } },
      { text: "Objective, cautious/hedged ('Findings suggest that...')", options: { fill: COLORS.academicSoft } },
    ],
    [
      { text: "Evidence Style", options: { bold: true, fill: COLORS.white } },
      { text: "Concrete facts, dates, tickets, attachments", options: { fill: COLORS.white } },
      { text: "Peer-reviewed sources, data tables/graphs, APA 7th citations", options: { fill: COLORS.white } },
    ],
    [
      { text: "Structure", options: { bold: true, fill: COLORS.white } },
      { text: "Subject -> Salutation -> Purpose -> Details -> Call to Action -> Signature", options: { fill: COLORS.formalSoft } },
      { text: "Introduction (Thesis) -> Literature / Body -> Critical Analysis -> Conclusion", options: { fill: COLORS.academicSoft } },
    ],
  ];

  s.addTable(rows, {
    x: 0.7,
    y: 1.68,
    w: 11.93,
    colW: [2.3, 4.81, 4.82],
    rowH: [0.58, 0.85, 0.85, 0.85, 0.85, 0.92],
    border: { type: "solid", color: COLORS.border, pt: 1 },
    fontFace: FONT_BODY,
    fontSize: 13,
    color: COLORS.slateDark,
    valign: "middle",
    margin: [6, 10, 6, 10],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 1:30]\n` +
      `- People often lump Formal and Academic writing together—both avoid slang and messy grammar, yes, but their PURPOSE is totally different.\n` +
      `- Formal writing is action-oriented: get someone to approve, reply, or understand a status fast. First-person 'I' or 'We' is completely fine.\n` +
      `- Academic writing is inquiry-oriented: build a nuanced, evidence-backed argument and credit every scholarly source in APA.\n` +
      `- HANDOFF: "Let's start with Part 1: Formal Writing. Ylias is kicking off with the first 3 seconds of any email."`
  );
}

// ============================================================================
// SLIDE 4 — PART 1 FORMAL: EMAIL ANATOMY (YLIAS · 1.5 min)
// Terms: Subject Line Clarity, Appropriate Salutations, Purpose Statement
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 1 · Formal Writing",
    title: "First Impressions: Subject, Salutation & Purpose",
    speaker: "YLIAS",
    accent: COLORS.formal,
    slideNum: 4,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.formal,
    title: "Subject Line Clarity",
    body: [
      "Summarize topic + action in 5–10 words.",
      "Avoid vague labels ('Question', 'Help') or spammy caps ('URGENT!!!').",
      "Good: 'Extension Request — Cloud Security Lab 4 (Group 2B)'",
    ],
  });

  addCard(s, {
    x: 4.78,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.formal,
    title: "Appropriate Salutations",
    body: [
      "Match title & formality to the recipient.",
      "Use 'Dear Prof. Peeters,' or 'Dear Dr. Janssens,' until invited to use first names.",
      "Avoid 'Yo prof', 'Hey guys', or 'To whom it may concern' when you know their name.",
    ],
  });

  addCard(s, {
    x: 8.86,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.formal,
    title: "Purpose Statement",
    body: [
      "State WHY you are writing in sentence #1.",
      "Busy lecturers and managers scan the first two lines on mobile.",
      "Good: 'I am writing to request feedback on our sprint report before Friday.'",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 1:30]\n` +
      `- Canvas terms covered: Subject Line Clarity, Appropriate Salutations, Purpose Statement.\n` +
      `- Explain the 3-second inbox test: lecturers get 100+ emails a week. A clear subject line makes your message searchable and immediately understood.\n` +
      `- Salutation rule: default one notch more formal than you think (Dear Prof. / Dr. + surname). Only switch to first name after they sign off with it.\n` +
      `- Purpose statement: skip 4 lines of weather small talk—put the reason in line one.\n` +
      `- HANDOFF: "Once the reader opens the email, your tone decides how they feel about helping you—over to Wout."`
  );
}

// ============================================================================
// SLIDE 5 — FORMAL: TONE, LANGUAGE & COURTESY (WOUT · 1.5 min)
// Terms: Professional Tone, Use of Formal Language, Politeness & Courtesy Phrases
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 1 · Formal Writing",
    title: "Sounding Credible: Tone, Register & Courtesy",
    speaker: "WOUT",
    accent: COLORS.formal,
    slideNum: 5,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 5.75,
    h: 2.3,
    accent: COLORS.formal,
    title: "Professional Tone & Formal Language",
    body: [
      "Keep a calm, respectful register—no slang ('cuz', 'tmrw', 'lol') or text-speak.",
      "Expand casual contractions ('cannot', 'I am') in high-stakes emails.",
      "Avoid multiple exclamation marks ('!!') and emojis in formal contexts.",
    ],
  });

  addCard(s, {
    x: 0.7,
    y: 4.28,
    w: 5.75,
    h: 2.3,
    accent: COLORS.formal,
    title: "Politeness & Courtesy Phrases",
    body: [
      "Soften requests with modals: 'Could you please...', 'Would it be possible...'",
      "Acknowledge effort: 'Thank you for your time and assistance.'",
      "Be polite without groveling—confident + courteous wins.",
    ],
  });

  // Side Comparison Box
  s.addShape(pptx.ShapeType.roundRect, {
    x: 6.82,
    y: 1.72,
    w: 5.81,
    h: 4.86,
    fill: { color: COLORS.white },
    line: { color: COLORS.border, width: 1 },
    rectRadius: 0.14,
  });
  s.addText("Tone Upgrade Examples", {
    x: 7.1,
    y: 1.95,
    w: 5.2,
    h: 0.4,
    fontFace: FONT_HEAD,
    fontSize: 16,
    bold: true,
    color: COLORS.slateDark,
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.1,
    y: 2.5,
    w: 5.25,
    h: 1.65,
    fill: { color: COLORS.roseSoft },
    line: { color: "FECDD3", width: 1 },
    rectRadius: 0.1,
  });
  s.addText("TOO DEMANDING / CASUAL", {
    x: 7.3,
    y: 2.62,
    w: 4.8,
    h: 0.25,
    fontFace: FONT_BODY,
    fontSize: 10,
    bold: true,
    color: COLORS.rose,
  });
  s.addText(
    "\"Send me the slides asap. I cant find them on Canvas and need them for tmrw!!\"",
    {
      x: 7.3,
      y: 2.95,
      w: 4.85,
      h: 1.05,
      fontFace: FONT_BODY,
      fontSize: 13.5,
      italic: true,
      color: "881337",
    }
  );

  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.1,
    y: 4.4,
    w: 5.25,
    h: 1.85,
    fill: { color: COLORS.greenSoft },
    line: { color: "A7F3D0", width: 1 },
    rectRadius: 0.1,
  });
  s.addText("FORMAL & COURTEOUS", {
    x: 7.3,
    y: 4.52,
    w: 4.8,
    h: 0.25,
    fontFace: FONT_BODY,
    fontSize: 10,
    bold: true,
    color: COLORS.green,
  });
  s.addText(
    "\"Could you please share today's presentation slides? I was unable to locate them on Canvas and would appreciate reviewing them before tomorrow's lab.\"",
    {
      x: 7.3,
      y: 4.85,
      w: 4.85,
      h: 1.25,
      fontFace: FONT_BODY,
      fontSize: 13.5,
      color: "064E3B",
    }
  );

  s.addNotes(
    `[SPEAKER: Wout | TIME: 1:30]\n` +
      `- Canvas terms covered: Professional Tone, Use of Formal Language, Politeness & Courtesy Phrases.\n` +
      `- Notice how the casual example isn't even meant to be rude—it's just written like a quick chat message, which reads as demanding in email!\n` +
      `- Point out the magic of modal verbs ('Could you', 'Would it be possible') and replacing 'cant'/'asap'/'tmrw'.\n` +
      `- HANDOFF: "Now that the tone is right, how do we keep formal writing sharp instead of bloated? Ylias has the next three techniques."`
  );
}

// ============================================================================
// SLIDE 6 — FORMAL: CONCISENESS, VOICE & PARAGRAPHS (YLIAS · 1.5 min)
// Terms: Conciseness, Active vs. Passive Voice, Paragraph Structure
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 1 · Formal Writing",
    title: "Writing With Impact: Conciseness, Voice & Structure",
    speaker: "YLIAS",
    accent: COLORS.formal,
    slideNum: 6,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.formal,
    title: "Conciseness",
    body: [
      "Cut filler phrases—every word should earn its place.",
      "'Due to the fact that' -> 'Because'",
      "'In order to' -> 'To'",
      "'At this point in time' -> 'Now'",
      "Shorter emails get faster replies.",
    ],
  });

  addCard(s, {
    x: 4.78,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.formal,
    title: "Active vs. Passive Voice",
    body: [
      "Active = clear ownership & energy:\n'Our team patched the server.'",
      "Passive = diplomatic or process-focused:\n'The server was patched at 14:00.'",
      "Rule: Default to active; use passive intentionally for tact or neutrality.",
    ],
  });

  addCard(s, {
    x: 8.86,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.formal,
    title: "Paragraph Structure",
    body: [
      "One idea per short paragraph (2–4 sentences max).",
      "P1: Purpose statement",
      "P2: Key context or bullet list",
      "P3: Specific next step / closing",
      "Never send a 15-line wall of text.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 1:30]\n` +
      `- Canvas terms covered: Conciseness, Active vs. Passive Voice, Paragraph Structure.\n` +
      `- Common student myth: "Formal means long fancy words." Wrong! Formal means CLEAR and PRECISE.\n` +
      `- Active vs. Passive tip: Active voice owns responsibility ('We updated the firewall'). Passive voice is actually useful when you don't want to point fingers ('An error was introduced during deployment').\n` +
      `- Paragraph structure: think of three bite-sized blocks—Purpose, Details, Next Step.\n` +
      `- HANDOFF: "Wout will show us how to finish an email cleanly so people actually reply."`
  );
}

// ============================================================================
// SLIDE 7 — FORMAL: CTA, FORMATTING, GRAMMAR & SIGNATURE (WOUT · 1.5 min)
// Terms: Clear Call to Action, Proper Formatting, Grammar & Spelling, Email Signature
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 1 · Formal Writing",
    title: "Closing the Loop: CTA, Formatting, Grammar & Signature",
    speaker: "WOUT",
    accent: COLORS.formal,
    slideNum: 7,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 5.78,
    h: 2.3,
    accent: COLORS.formal,
    title: "Clear Call to Action (CTA)",
    body: [
      "Specify WHO should do WHAT and BY WHEN.",
      "Weak: 'Let me know what you think whenever.'",
      "Strong: 'Could you confirm by Thursday 12:00 if Friday's submission works?'",
    ],
  });

  addCard(s, {
    x: 6.85,
    y: 1.72,
    w: 5.78,
    h: 2.3,
    accent: COLORS.formal,
    title: "Proper Formatting (Line Breaks & Spacing)",
    body: [
      "Use blank lines between greeting, paragraphs, and sign-off.",
      "Convert 3+ questions or items into clean bullet points.",
      "Whitespace makes your message scannable in 5 seconds.",
    ],
  });

  addCard(s, {
    x: 0.7,
    y: 4.28,
    w: 5.78,
    h: 2.3,
    accent: COLORS.formal,
    title: "Grammar and Spelling",
    body: [
      "Typos quietly erode trust in formal communication.",
      "Double-check recipient names, dates, and homophones (their/there/they're).",
      "Always do one 15-second proofread before hitting Send.",
    ],
  });

  addCard(s, {
    x: 6.85,
    y: 4.28,
    w: 5.78,
    h: 2.3,
    accent: COLORS.formal,
    title: "Email Signature",
    body: [
      "Formal closing ('Kind regards,' / 'Sincerely,') + full name.",
      "Add context: Class group, Student ID, or job role.",
      "Never leave default 'Sent from my iPhone' as your only sign-off.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 1:30]\n` +
      `- Canvas terms covered: Clear Call to Action, Proper Formatting, Grammar and Spelling, Email Signature.\n` +
      `- Emphasize Call to Action: if a reader finishes your email and thinks "Okay... what do you want me to do?", they'll mark it unread and forget it.\n` +
      `- Signature tip for Thomas More students: always put your class/track or student ID under your name so lecturers don't have to hunt through 200 students in Canvas!\n` +
      `- HANDOFF: "Now Ylias covers two real-world skills that separate pros from amateurs: speed and tact."`
  );
}

// ============================================================================
// SLIDE 8 — FORMAL: PROMPT RESPONSES & TACT (YLIAS · 1.5 min)
// Terms: Responding Promptly and Appropriately, Handling Sensitive Topics with Tact
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 1 · Formal Writing",
    title: "Professional Etiquette: Speed & Tact",
    speaker: "YLIAS",
    accent: COLORS.formal,
    slideNum: 8,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 5.75,
    h: 4.85,
    accent: COLORS.formal,
    title: "Responding Promptly & Appropriately",
    body: [
      "Aim to reply within 24–48 business hours.",
      "Need more time? Send a 2-sentence holding reply:",
      "\"Thank you for your email. I am checking the server logs and will send a full update by tomorrow at 16:00.\"",
      "Match the thread context—reply-all only when everyone truly needs it.",
      "Radio silence causes more friction than saying 'I need 24 hours'.",
    ],
  });

  addCard(s, {
    x: 6.85,
    y: 1.72,
    w: 5.78,
    h: 4.85,
    accent: COLORS.amber,
    title: "Handling Sensitive Topics with Tact",
    body: [
      "Focus on objective facts & shared goals—not personal blame.",
      "Use neutral 'I noticed' statements instead of 'You always...'",
      "Example (missed group deadline):",
      "\"I noticed the API module is still open and submission is in 48 hours. Are there blockers we can tackle together today?\"",
      "Rule: If you're angry, draft it, wait 15 minutes, then soften it.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 1:30]\n` +
      `- Canvas terms covered: Responding Promptly and Appropriately, Handling Sensitive Topics with Tact.\n` +
      `- Holding reply trick: students often wait 4 days to reply because they haven't finished the task yet. A 20-second acknowledgment shows total reliability.\n` +
      `- Tact in group projects: attacking a teammate makes them defensive. Naming the shared deadline + asking about blockers gets the code shipped.\n` +
      `- HANDOFF: "Let's put all 15 Formal Writing rules together—Wout has a before-and-after makeover."`
  );
}

// ============================================================================
// SLIDE 9 — FORMAL WRITING MAKEOVER EXAMPLE (WOUT · 1.5 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 1 · Formal Writing in Action",
    title: "Formal Email Makeover: Before vs. After",
    speaker: "WOUT",
    accent: COLORS.formal,
    slideNum: 9,
  });

  // BEFORE box
  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.7,
    y: 1.72,
    w: 5.65,
    h: 4.9,
    fill: { color: COLORS.roseSoft },
    line: { color: "FECDD3", width: 1.2 },
    rectRadius: 0.14,
  });
  s.addText("BEFORE — INFORMAL & VAGUE", {
    x: 0.95,
    y: 1.92,
    w: 5.1,
    h: 0.35,
    fontFace: FONT_BODY,
    fontSize: 11,
    bold: true,
    color: COLORS.rose,
  });
  s.addText(
    "Subject: URGENT!!!\n\nhey prof,\nme and my group cant demo our project tmrw cuz our docker server crashed lol. can we move it?? thx\n- Sent from my iPhone",
    {
      x: 0.95,
      y: 2.38,
      w: 5.15,
      h: 2.6,
      fontFace: "Consolas",
      fontSize: 12.5,
      color: "881337",
    }
  );
  s.addText(
    "Missing: Clear subject · Proper salutation · Formal register · Specific new slot · Full signature",
    {
      x: 0.95,
      y: 5.6,
      w: 5.15,
      h: 0.8,
      fontFace: FONT_BODY,
      fontSize: 11.5,
      bold: true,
      color: COLORS.rose,
    }
  );

  // AFTER box
  s.addShape(pptx.ShapeType.roundRect, {
    x: 6.95,
    y: 1.72,
    w: 5.68,
    h: 4.9,
    fill: { color: COLORS.greenSoft },
    line: { color: "A7F3D0", width: 1.2 },
    rectRadius: 0.14,
  });
  s.addText("AFTER — CLEAR, FORMAL & ACTIONABLE", {
    x: 7.2,
    y: 1.92,
    w: 5.1,
    h: 0.35,
    fontFace: FONT_BODY,
    fontSize: 11,
    bold: true,
    color: COLORS.green,
  });
  s.addText(
    "Subject: Request to Reschedule Demo — Cloud Project (Group 4)\n\nDear Prof. Peeters,\n\nI am writing to request moving our Group 4 demo from tomorrow to Thursday. An unexpected container host failure disrupted our staging environment, and we are currently restoring the backup.\n\nWould Thursday at 14:00 or 15:30 work for you? We apologize for the short notice and appreciate your flexibility.\n\nKind regards,\nWout De Smet · 2ITF Cloud & Cybersecurity",
    {
      x: 7.2,
      y: 2.35,
      w: 5.2,
      h: 4.1,
      fontFace: FONT_BODY,
      fontSize: 12.2,
      color: "064E3B",
    }
  );

  s.addNotes(
    `[SPEAKER: Wout | TIME: 1:30]\n` +
      `- Walk the class through the makeover quickly—point out 5 concrete upgrades: specific subject, 'Dear Prof.', purpose in sentence 1, proposed Thursday time slots (clear CTA), and full signature.\n` +
      `- Foreshadow the activity: "Remember this structure—you'll be doing a similar email makeover live in a few minutes!"\n` +
      `- HANDOFF: "That wraps up Formal Writing. Now let's switch gears to Part 2: Academic Writing with Ylias."`
  );
}

// ============================================================================
// SLIDE 10 — PART 2 ACADEMIC: FOUNDATIONS (YLIAS · 1.5 min)
// Terms: Research Question / Hypothesis, Thesis Statement, Structure (Intro, Body, Conclusion)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 2 · Academic Writing",
    title: "Academic Foundations: Question, Thesis & Structure",
    speaker: "YLIAS",
    accent: COLORS.academic,
    slideNum: 10,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Research Question & Hypothesis",
    body: [
      "RQ defines the focused, researchable problem you investigate.",
      "Hypothesis = testable prediction in empirical studies.",
      "Weak: 'Is MFA good?'",
      "Strong: 'To what extent do FIDO2 hardware keys reduce student phishing compromises compared to SMS MFA?'",
    ],
  });

  addCard(s, {
    x: 4.78,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Thesis Statement",
    body: [
      "Your central, ARGUABLE claim—usually closing the introduction.",
      "Not a topic announcement ('This paper is about...') and not an obvious fact.",
      "Test: Could an informed expert reasonably debate your claim?",
    ],
  });

  addCard(s, {
    x: 8.86,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Core Structure (IBC)",
    body: [
      "Introduction: Broad context -> research gap -> thesis statement.",
      "Body: One focused claim per paragraph (Point -> Evidence -> Analysis -> Link).",
      "Conclusion: Synthesize findings & implications (no brand-new data!).",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 1:30]\n` +
      `- Canvas terms covered: Research Question / Hypothesis, Thesis Statement, Structure (Introduction, Body, Conclusion).\n` +
      `- Analogy: The Research Question is your destination on GPS; the Thesis Statement is your argued route; Intro-Body-Conclusion is the highway structure.\n` +
      `- Emphasize the biggest thesis mistake: writing "In this essay I will talk about X." That's a table of contents, not a thesis!\n` +
      `- HANDOFF: "Once you have a question and thesis, you need scholarly backing—Wout covers Literature Reviews, Citations, and Plagiarism."`
  );
}

// ============================================================================
// SLIDE 11 — ACADEMIC: LIT REVIEW, EVIDENCE, PARAPHRASING & PLAGIARISM (WOUT · 2.0 min)
// Terms: Literature Review, Use of Evidence & Citations, Paraphrasing vs. Quoting, Avoiding Plagiarism
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 2 · Academic Writing",
    title: "Research Integrity: Literature, Paraphrasing & Plagiarism",
    speaker: "WOUT",
    accent: COLORS.academic,
    slideNum: 11,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 5.78,
    h: 2.32,
    accent: COLORS.academic,
    title: "Literature Review",
    body: [
      "NOT a laundry list ('Author A said X. Author B said Y.').",
      "Synthesize studies by theme, compare methods, and spotlight the research GAP your work fills.",
    ],
  });

  addCard(s, {
    x: 6.85,
    y: 1.72,
    w: 5.78,
    h: 2.32,
    accent: COLORS.academic,
    title: "Use of Evidence & Citations",
    body: [
      "Back every non-obvious claim with peer-reviewed studies, benchmarks, or official datasets.",
      "Uncited claim = personal opinion, not academic argument.",
    ],
  });

  addCard(s, {
    x: 0.7,
    y: 4.28,
    w: 5.78,
    h: 2.32,
    accent: COLORS.academic,
    title: "Paraphrasing vs. Quoting",
    body: [
      "Paraphrase (~85% of the time): Restate ideas in your own syntax + STILL cite!",
      "Quote sparingly: Exact wording in quotation marks + page number when phrasing is iconic or technical.",
    ],
  });

  addCard(s, {
    x: 6.85,
    y: 4.28,
    w: 5.78,
    h: 2.32,
    accent: COLORS.rose,
    title: "Avoiding Plagiarism",
    body: [
      "Beware 'patchwriting': swapping 3 words with synonyms while keeping the original sentence skeleton.",
      "Pro tip: Close the paper, explain the idea in your own words, then add the citation.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 2:00]\n` +
      `- Canvas terms covered: Literature Review, Use of Evidence & Citations, Paraphrasing vs. Quoting, Avoiding Plagiarism.\n` +
      `- Call out 'patchwriting' specifically—it's the #1 accidental plagiarism trap in university papers (and it shows up in our quiz!).\n` +
      `- Remind everyone: paraphrasing STILL requires a citation. You are citing the IDEA, not just exact words.\n` +
      `- HANDOFF: "Now Ylias will show how to glue all that research together so your paper actually reads smoothly."`
  );
}

// ============================================================================
// SLIDE 12 — ACADEMIC: VOICE, FLOW & TRANSITIONS (YLIAS · 1.5 min)
// Terms: Formal Academic Tone, Logical Flow & Coherence, Transition Sentences
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 2 · Academic Writing",
    title: "Academic Voice, Coherence & Transition Sentences",
    speaker: "YLIAS",
    accent: COLORS.academic,
    slideNum: 12,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Formal Academic Tone",
    body: [
      "Objective, precise, and free from hype ('obviously', 'awesome', 'proves forever').",
      "Use cautious hedging: 'suggests', 'indicates', 'appears to'.",
      "Avoid contractions and casual first-person opinions ('I think...').",
    ],
  });

  addCard(s, {
    x: 4.78,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Logical Flow & Coherence",
    body: [
      "Order ideas deliberately: general -> specific, problem -> solution, or claim -> counter-claim.",
      "Given-before-new: start sentences with a known thread before introducing new info.",
      "Test: Read only your topic sentences—do they tell a coherent story?",
    ],
  });

  addCard(s, {
    x: 8.86,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Transition Sentences",
    body: [
      "Signpost the exact relationship between paragraphs:",
      "Contrast: 'However', 'Despite these gains...'",
      "Cause/Effect: 'Consequently', 'Therefore'",
      "Extension: 'Building on this finding...'",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 1:30]\n` +
      `- Canvas terms covered: Formal Academic Tone, Logical Flow & Coherence, Transition Sentences.\n` +
      `- Explain academic 'hedging': science rarely proves anything 100% forever—words like 'indicates' and 'suggests' sound MORE credible, not weaker.\n` +
      `- Give a concrete transition example: "While serverless cuts idle costs, cold-start latency can degrade real-time UX." One sentence links the old paragraph to the new one.\n` +
      `- HANDOFF: "Next up, Wout covers the single biggest grade-booster in higher education: Critical Analysis and Data."`
  );
}

// ============================================================================
// SLIDE 13 — ACADEMIC: ARGUMENT, CRITICAL ANALYSIS & DATA (WOUT · 2.0 min)
// Terms: Argument Development, Critical Analysis vs. Summary, Data Presentation (Tables & Graphs)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 2 · Academic Writing",
    title: "Thinking Critically: Arguments, Analysis & Data",
    speaker: "WOUT",
    accent: COLORS.academic,
    slideNum: 13,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Argument Development",
    body: [
      "Follow Claim -> Evidence -> Reasoning (Warrant).",
      "Address the strongest counterargument honestly—don't cherry-pick only friendly sources.",
      "Acknowledge scope & boundary conditions.",
    ],
  });

  addCard(s, {
    x: 4.78,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.amber,
    title: "Critical Analysis vs. Summary",
    body: [
      "Summary = WHAT the source said ('Vermeer found +14% output').",
      "Critical Analysis = WHY it matters & its limits ('Yet a 22% mentoring drop suggests hidden long-term costs').",
      "Always ask 'So what?' and 'What's missing?'",
    ],
  });

  addCard(s, {
    x: 8.86,
    y: 1.72,
    w: 3.78,
    h: 4.85,
    accent: COLORS.academic,
    title: "Data Presentation",
    body: [
      "Tables for exact numbers; graphs for trends & comparisons.",
      "Every table/figure needs a number, descriptive caption, units, and labeled axes.",
      "Always interpret the key takeaway in the body text—never just write 'See graph below.'",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 2:00]\n` +
      `- Canvas terms covered: Argument Development, Critical Analysis vs. Summary, Data Presentation (Tables and Graphs).\n` +
      `- Highlight the Summary vs. Critical Analysis card: summarizing gets you a 10/20; evaluating methodology, trade-offs, and implications gets you 16+/20.\n` +
      `- Data presentation pet peeve of every IT lecturer: pasting an unlabeled screenshot from Grafana or Excel without referencing 'Figure 2' in the text.\n` +
      `- HANDOFF: "To wrap up the Academic section, Ylias is covering Conclusions and everyone's favorite—APA 7th Referencing."`
  );
}

// ============================================================================
// SLIDE 14 — ACADEMIC: CONCLUSION & APA 7TH REFERENCING (YLIAS · 2.0 min)
// Terms: Conclusion & Implications, Proper APA Referencing Styles (in text & bibliography)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 2 · Academic Writing",
    title: "Conclusions, Implications & APA 7th Referencing",
    speaker: "YLIAS",
    accent: COLORS.academic,
    slideNum: 14,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 4.5,
    h: 4.85,
    accent: COLORS.academic,
    title: "Conclusion & Implications",
    body: [
      "Synthesize how your evidence answers the research question—don't copy-paste the intro.",
      "State practical implications (what should engineers/orgs change?).",
      "Note study limitations & propose future research.",
      "Never introduce brand-new evidence in the conclusion.",
    ],
  });

  // APA 7th Box
  s.addShape(pptx.ShapeType.roundRect, {
    x: 5.5,
    y: 1.72,
    w: 7.13,
    h: 4.85,
    fill: { color: COLORS.white },
    line: { color: COLORS.academic, width: 1.2 },
    rectRadius: 0.14,
  });
  s.addText("APA 7th Edition — Quick Syntax Guide", {
    x: 5.8,
    y: 1.95,
    w: 6.5,
    h: 0.4,
    fontFace: FONT_HEAD,
    fontSize: 16.5,
    bold: true,
    color: COLORS.academic,
  });

  s.addText("1. In-Text Citations (Surname + Year only — never first names!)", {
    x: 5.8,
    y: 2.48,
    w: 6.5,
    h: 0.3,
    fontFace: FONT_BODY,
    fontSize: 12.5,
    bold: true,
    color: COLORS.slateDark,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 5.8,
    y: 2.84,
    w: 6.53,
    h: 1.15,
    fill: { color: COLORS.academicSoft },
    line: { color: "99F6E4", width: 1 },
    rectRadius: 0.1,
  });
  s.addText(
    "Parenthetical:  ...output rose by 14% (Vermeer, 2024).\n" +
      "Narrative:       Vermeer (2024) reported a 14% rise...\n" +
      "Two authors:   (Janssens & Vermeulen, 2024)   |   3+: (Patel et al., 2023)",
    {
      x: 6.0,
      y: 2.94,
      w: 6.15,
      h: 0.98,
      fontFace: "Consolas",
      fontSize: 11.2,
      color: "134E4A",
    }
  );

  s.addText("2. Reference List / Bibliography (Alphabetical, Hanging Indent)", {
    x: 5.8,
    y: 4.2,
    w: 6.5,
    h: 0.3,
    fontFace: FONT_BODY,
    fontSize: 12.5,
    bold: true,
    color: COLORS.slateDark,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 5.8,
    y: 4.56,
    w: 6.53,
    h: 1.12,
    fill: { color: "F8FAFC" },
    line: { color: COLORS.border, width: 1 },
    rectRadius: 0.1,
  });
  s.addText(
    "Vermeer, S. (2024). Hybrid engineering workflows and team mentoring.\n" +
      "    Journal of Applied IT, 12(3), 45–61. https://doi.org/10.xxxx/jait.2024",
    {
      x: 6.0,
      y: 4.68,
      w: 6.15,
      h: 0.9,
      fontFace: "Consolas",
      fontSize: 11,
      color: COLORS.slateDark,
    }
  );

  s.addText("Golden Rule: Every in-text citation MUST match 1-to-1 with an entry in your References list.", {
    x: 5.8,
    y: 5.86,
    w: 6.53,
    h: 0.45,
    fontFace: FONT_BODY,
    fontSize: 11.5,
    bold: true,
    color: COLORS.amber,
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 2:00]\n` +
      `- Canvas terms covered: Conclusion & Implications, Proper APA Referencing Styles (in-text & bibliography).\n` +
      `- Walk through the 3 most common APA 7th mistakes: (1) putting first names in-text like '(Sarah Vermeer, 2024)' -> WRONG; (2) using 'and' instead of '&' inside parentheses; (3) pasting raw URLs in-text.\n` +
      `- Point out that our live challenge has an APA writing check—so remember '(Vermeer, 2024)' or 'Vermeer (2024)'!\n` +
      `- HANDOFF: "Enough talking from us—Wout is launching the interactive class challenge!"`
  );
}

// ============================================================================
// SLIDE 15 — PART 3: INTERACTIVE CLASS CHALLENGE (WOUT · 1 min + 8 min live)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Part 3 · Interactive Activity",
    title: "Your Turn: Live Writing Challenge (100 Points)",
    speaker: "WOUT",
    accent: COLORS.amber,
    slideNum: 15,
  });

  // Left instructions
  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 6.6,
    h: 4.88,
    accent: COLORS.amber,
    title: "How the Challenge Works (~8 Minutes)",
    body: [
      "Step 1: Open the workshop link (or scan the QR code on the live dashboard).",
      "Step 2: Enter your name or nickname + Session Code: CLASS1.",
      "Part 1 (30 pts): 6 Formal Writing scenario questions.",
      "Part 2 (30 pts): 6 Academic Writing & APA questions.",
      "Part 3 (40 pts): Fix a terrible email + upgrade a casual paragraph with APA 7th (instant auto-scoring!).",
      "Hit Submit to push your score to our live class dashboard!",
    ],
  });

  // Right QR / URL placeholder card
  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.65,
    y: 1.72,
    w: 4.98,
    h: 4.88,
    fill: { color: COLORS.slateDark },
    line: { color: COLORS.slateDark, width: 1 },
    rectRadius: 0.16,
  });
  s.addText("JOIN THE LIVE WORKSHOP", {
    x: 7.95,
    y: 2.02,
    w: 4.38,
    h: 0.35,
    align: "center",
    fontFace: FONT_BODY,
    fontSize: 11.5,
    bold: true,
    color: "FCD34D",
    charSpacing: 1.5,
  });
  const qrDataUrl = await QRCode.toDataURL(
    "https://formal-academic-writing.vercel.app/?session=CLASS1",
    { width: 480, margin: 1, color: { dark: "#0F172A", light: "#FFFFFF" } }
  );
  s.addShape(pptx.ShapeType.roundRect, {
    x: 8.84,
    y: 2.5,
    w: 2.6,
    h: 2.6,
    fill: { color: COLORS.white },
    line: { color: COLORS.white, width: 1 },
    rectRadius: 0.14,
  });
  s.addImage({
    data: qrDataUrl,
    x: 8.99,
    y: 2.65,
    w: 2.3,
    h: 2.3,
  });
  s.addText("Session Code: CLASS1", {
    x: 7.95,
    y: 5.3,
    w: 4.38,
    h: 0.4,
    align: "center",
    fontFace: "Consolas",
    fontSize: 17,
    bold: true,
    color: COLORS.white,
  });
  s.addText("formal-academic-writing.vercel.app", {
    x: 7.95,
    y: 5.82,
    w: 4.38,
    h: 0.4,
    align: "center",
    fontFace: "Consolas",
    fontSize: 12,
    bold: true,
    color: "93C5FD",
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 1:00 intro + 8:00 class activity]\n` +
      `- Switch the projector window over to your deployed Vercel '/dashboard' page so everyone can scan the live auto-generated QR code immediately!\n` +
      `- Tell classmates: "You can use your real first name or a fun nickname. We can also toggle 'Hide Names' on the projector during debrief."\n` +
      `- While the class completes the challenge (~8 mins), Ylias and Wout walk around to help anyone stuck, while watching submissions tick up live on /dashboard.\n` +
      `- HANDOFF: Once most submissions are in, bring everyone back together for Slide 16 + the Live Dashboard debrief.`
  );
}

// ============================================================================
// SLIDE 16 — LIVE DEBRIEF & KEY TAKEAWAYS (YLIAS & WOUT · 3.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Debrief & Wrap-Up",
    title: "Live Class Results & 4 Rules to Remember",
    speaker: "YLIAS & WOUT",
    accent: COLORS.slateDark,
    slideNum: 16,
  });

  addCard(s, {
    x: 0.7,
    y: 1.72,
    w: 5.78,
    h: 2.28,
    accent: COLORS.formal,
    title: "1. Respect the Reader's Time (Formal)",
    body: "Specific subject line, purpose in sentence #1, clean paragraph spacing, and an unmistakable call to action.",
  });

  addCard(s, {
    x: 6.85,
    y: 1.72,
    w: 5.78,
    h: 2.28,
    accent: COLORS.formal,
    title: "2. Stay Courteous & Tactful (Formal)",
    body: "Expand contractions, use polite modals, reply promptly with holding replies, and solve issues without blame.",
  });

  addCard(s, {
    x: 0.7,
    y: 4.28,
    w: 5.78,
    h: 2.28,
    accent: COLORS.academic,
    title: "3. Analyze, Don't Just Summarize (Academic)",
    body: "Pair a debatable thesis with synthesized evidence, balanced trade-offs, cautious hedging, and clear transitions.",
  });

  addCard(s, {
    x: 6.85,
    y: 4.28,
    w: 5.78,
    h: 2.28,
    accent: COLORS.academic,
    title: "4. Cite Every Borrowed Idea (APA 7th)",
    body: "Paraphrase in your own syntax (no patchwriting), cite as (Surname, Year), and match every citation in References.",
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 3:00 together]\n` +
      `- FIRST: Show '/dashboard' on the projector! (Toggle 'Hide Names' if preferred.)\n` +
      `- YLIAS reviews the 'Top Discussion Topics (Lowest Accuracy)' box and highlights 1–2 tricky quiz questions + the class Formal vs. Academic averages.\n` +
      `- WOUT opens the 'Writing Lab Spotlight' on /dashboard and walks through 1 strong anonymous Email Makeover + 1 strong Academic Paragraph so the class sees real peer examples.\n` +
      `- TOGETHER: Return to Slide 16 to recap the 4 golden rules, remind everyone they can bookmark '/reference' for all 30 Canvas terminologies before exams, and ask for questions!`
  );
}

const outDir = path.resolve(process.cwd(), "slides");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "Formal-and-Academic-Writing-Ylias-Wout.pptx");

await pptx.writeFile({ fileName: outFile });
console.log(`Generated slide deck: ${outFile}`);
