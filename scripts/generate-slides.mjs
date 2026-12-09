import fs from "node:fs";
import path from "node:path";
import PptxGenJS from "pptxgenjs";
import QRCode from "qrcode";

const COLORS = {
  paper: "FAF9F6",
  white: "FFFFFF",
  slateDark: "0F172A",
  slateMid: "475569",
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
const TOTAL_SLIDES = 24;
const LIVE_URL = "https://formal-academic-writing.vercel.app";

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.author = "Ylias & Wout";
pptx.company = "Thomas More — IT Factory";
pptx.title = "Formal & Academic Writing (90-Minute Interactive Lecture)";
pptx.subject = "Student Class Presentation & 2-Round Live Workshop";

const qrDataUrl = await QRCode.toDataURL(`${LIVE_URL}/?session=CLASS1`, {
  width: 480,
  margin: 1,
  color: { dark: "#0F172A", light: "#FFFFFF" },
});

const refQrDataUrl = await QRCode.toDataURL(`${LIVE_URL}/reference`, {
  width: 420,
  margin: 1,
  color: { dark: "#0F172A", light: "#FFFFFF" },
});

function addHeader(slide, { section, title, speaker, accent, slideNum, timeTag }) {
  slide.background = { color: COLORS.paper };

  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.1,
    fill: { color: accent },
    line: { color: accent, width: 0 },
  });

  slide.addText(section.toUpperCase(), {
    x: 0.7,
    y: 0.36,
    w: 7.2,
    h: 0.28,
    fontFace: FONT_BODY,
    fontSize: 10.5,
    bold: true,
    color: accent,
    charSpacing: 1.5,
  });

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
    x: 10.35,
    y: 0.33,
    w: 2.28,
    h: 0.36,
    fill: { color: speakerBg },
    line: { color: speakerFg, width: 0.75 },
    rectRadius: 0.18,
  });
  slide.addText(`SPEAKER: ${speaker}`, {
    x: 10.35,
    y: 0.35,
    w: 2.28,
    h: 0.32,
    align: "center",
    valign: "middle",
    fontFace: FONT_BODY,
    fontSize: 9.2,
    bold: true,
    color: speakerFg,
  });

  slide.addText(title, {
    x: 0.7,
    y: 0.68,
    w: 11.9,
    h: 0.62,
    fontFace: FONT_HEAD,
    fontSize: 26,
    bold: true,
    color: COLORS.slateDark,
  });

  slide.addShape(pptx.ShapeType.line, {
    x: 0.7,
    y: 7.02,
    w: 11.93,
    h: 0,
    line: { color: COLORS.border, width: 0.75 },
  });
  slide.addText(
    `Formal & Academic Writing · Ylias & Wout${timeTag ? `  ·  ${timeTag}` : ""}`,
    {
      x: 0.7,
      y: 7.08,
      w: 8.5,
      h: 0.28,
      fontFace: FONT_BODY,
      fontSize: 9.5,
      color: COLORS.slateMid,
    }
  );
  slide.addText(`${slideNum} / ${TOTAL_SLIDES}`, {
    x: 11.3,
    y: 7.08,
    w: 1.33,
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
      y: y + 0.18,
      w: 0.45,
      h: 0.06,
      fill: { color: accent },
      line: { color: accent, width: 0 },
    });
  }
  slide.addText(title, {
    x: x + 0.2,
    y: y + 0.32,
    w: w - 0.4,
    h: 0.38,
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
        y: y + 0.78,
        w: w - 0.4,
        h: h - 0.94,
        fontFace: FONT_BODY,
        fontSize: 12.2,
        color: COLORS.slateMid,
        valign: "top",
      }
    );
  } else {
    slide.addText(body, {
      x: x + 0.2,
      y: y + 0.78,
      w: w - 0.4,
      h: h - 0.94,
      fontFace: FONT_BODY,
      fontSize: 12.2,
      color: COLORS.slateMid,
      valign: "top",
    });
  }
}

// ============================================================================
// SLIDE 1 — TITLE (YLIAS & WOUT · 0:00–0:01 · 1.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: COLORS.slateDark };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.22, h: 7.5, fill: { color: COLORS.formal }, line: { color: COLORS.formal, width: 0 } });
  s.addShape(pptx.ShapeType.rect, { x: 0.22, y: 0, w: 0.1, h: 7.5, fill: { color: COLORS.academic }, line: { color: COLORS.academic, width: 0 } });

  s.addText("90-MINUTE INTERACTIVE LECTURE & WORKSHOP", {
    x: 1.0, y: 1.45, w: 10, h: 0.4, fontFace: FONT_BODY, fontSize: 12, bold: true, color: "A5B4FC", charSpacing: 2.5,
  });
  s.addText("Formal & Academic\nWriting", {
    x: 1.0, y: 1.95, w: 10.5, h: 2.1, fontFace: FONT_HEAD, fontSize: 52, bold: true, color: COLORS.white, lineSpacingMultiple: 1.05,
  });
  s.addText(
    "From workplace emails to APA 7th research papers — with 2 live auto-scored writing rounds and a real-time class dashboard.",
    { x: 1.0, y: 4.18, w: 9.2, h: 0.95, fontFace: FONT_BODY, fontSize: 18.5, color: "CBD5E1" }
  );
  s.addShape(pptx.ShapeType.roundRect, {
    x: 1.0, y: 5.5, w: 6.1, h: 0.72, fill: { color: "1E293B" }, line: { color: "334155", width: 1 }, rectRadius: 0.14,
  });
  s.addText("Presented by Ylias & Wout  ·  formal-academic-writing.vercel.app", {
    x: 1.2, y: 5.58, w: 5.7, h: 0.55, valign: "middle", fontFace: FONT_BODY, fontSize: 13.5, bold: true, color: COLORS.white,
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 0:00–0:01 (1:00)]\n` +
      `- YLIAS: "Welcome everyone! We have a full 90-minute block today on Formal and Academic Writing—and we designed it so you're NOT just staring at slides for an hour and a half."\n` +
      `- WOUT: "You'll get two crisp teaching blocks plus two hands-on live rounds on our workshop website with instant auto-scoring and a live class dashboard."\n` +
      `- HANDOFF: Ylias opens with the Icebreaker on Slide 2.`
  );
}

// ============================================================================
// SLIDE 2 — ICEBREAKER (YLIAS · 0:01–0:03:30 · 2.5 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Warm-Up · Class Vote",
    title: "Icebreaker: Would You Reply to This Email?",
    speaker: "YLIAS",
    accent: COLORS.amber,
    slideNum: 2,
    timeTag: "0:01 – 0:03:30",
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.7, y: 1.65, w: 7.4, h: 4.9, fill: { color: COLORS.roseSoft }, line: { color: "FECDD3", width: 1.4 }, rectRadius: 0.16,
  });
  s.addText("REALISTIC STUDENT / INTERNSHIP HORROR EMAIL", {
    x: 1.0, y: 1.9, w: 6.8, h: 0.32, fontFace: FONT_BODY, fontSize: 11, bold: true, color: COLORS.rose,
  });
  s.addText(
    "From: xx_shadowfox99@gmail.com\nSubject: URGENT QUESTION!!!!\n\nyo,\n\ni saw u guys had a cybersecurity internship opening. can u send me the info?? im really good with linux and stuff lol. also i might be busy fridays idk yet. let me know asap!!\n\nthx\n- Sent from my iPhone",
    { x: 1.0, y: 2.38, w: 6.8, h: 3.9, fontFace: "Consolas", fontSize: 13.2, color: "881337" }
  );

  addCard(s, {
    x: 8.45, y: 1.65, w: 4.18, h: 4.9, accent: COLORS.amber,
    title: "Quick Class Discussion (2 min)",
    body: [
      "Hands up: if you're a busy tech lead getting 80 emails a day, do you invite this person to an interview?",
      "Call out the flaws! How many can the room spot in 30 seconds?",
      "Key lesson: Great technical skills don't save sloppy communication.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:01–0:03:30 (2:30)]\n` +
      `- Read the email aloud dramatically (it gets an instant laugh and wakes up the room!).\n` +
      `- Ask the class to shout out 4–5 problems: spammy subject, 'yo', lowercase 'i', slang ('u', 'lol', 'thx', 'asap'), vague request, zero name/signature.\n` +
      `- Tie it to their reality: internship applications, client emails, and bachelor theses.\n` +
      `- HANDOFF: "Wout will walk us through our 90-minute game plan so you know what's coming."`
  );
}

// ============================================================================
// SLIDE 3 — 90-MINUTE ROADMAP (WOUT · 0:03:30–0:05:30 · 2.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Agenda",
    title: "Today's 90-Minute Lecture & Workshop Plan",
    speaker: "WOUT",
    accent: COLORS.slateDark,
    slideNum: 3,
    timeTag: "0:03:30 – 0:05:30",
  });

  const blocks = [
    { x: 0.7, title: "0:00 – 0:25", sub: "Act 1: Formal Writing", accent: COLORS.formal, body: ["All 15 Canvas formal terms", "Real IT & internship examples", "Live email dissection"] },
    { x: 3.74, title: "0:25 – 0:40", sub: "Round 1 Lab (50 pts)", accent: COLORS.amber, body: ["8 Formal Quiz Qs (24 pts)", "Email Makeover + Tact msg", "Live /dashboard debrief"] },
    { x: 6.78, title: "0:40 – 1:07", sub: "Break + Act 2: Academic", accent: COLORS.academic, body: ["5-min stretch break", "All 15 Academic terms", "Thesis Clinic + APA 7th"] },
    { x: 9.82, title: "1:07 – 1:30", sub: "Round 2 Lab + Finale", accent: COLORS.green, body: ["8 Academic Qs + 2 APA tasks", "Live /dashboard spotlight", "Leaderboard & Q&A"] },
  ];

  for (const b of blocks) {
    addCard(s, {
      x: b.x, y: 1.75, w: 2.82, h: 4.75, accent: b.accent,
      title: `${b.title}\n${b.sub}`,
      body: b.body,
    });
  }

  s.addNotes(
    `[SPEAKER: Wout | TIME: 0:03:30–0:05:30 (2:00)]\n` +
      `- Walk through the 4 timeline cards so students see they get a hands-on round after each theory sprint AND a 5-minute break right in the middle.\n` +
      `- Mention that Round 1 (50 pts) + Round 2 (50 pts) combine automatically into 100 pts on the live leaderboard.\n` +
      `- HANDOFF: "Before zooming into email rules, Ylias will map out how Formal and Academic writing compare."`
  );
}

// ============================================================================
// SLIDE 4 — FORMAL VS ACADEMIC AT A GLANCE (YLIAS · 0:05:30–0:08:00 · 2.5 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Big Picture",
    title: "Formal vs. Academic Writing at a Glance",
    speaker: "YLIAS",
    accent: COLORS.slateDark,
    slideNum: 4,
    timeTag: "0:05:30 – 0:08:00",
  });

  const rows = [
    [
      { text: "Dimension", options: { bold: true, fill: COLORS.slateDark, color: COLORS.white } },
      { text: "Formal / Professional Writing", options: { bold: true, fill: COLORS.formal, color: COLORS.white } },
      { text: "Academic Writing", options: { bold: true, fill: COLORS.academic, color: COLORS.white } },
    ],
    [
      { text: "Primary Goal", options: { bold: true, fill: COLORS.white } },
      { text: "Inform, request, or trigger a clear action fast", options: { fill: COLORS.formalSoft } },
      { text: "Investigate, argue, and contribute evidence-based knowledge", options: { fill: COLORS.academicSoft } },
    ],
    [
      { text: "Common Formats", options: { bold: true, fill: COLORS.white } },
      { text: "Emails, cover letters, incident reports, client updates", options: { fill: COLORS.white } },
      { text: "Research papers, literature reviews, bachelor theses, lab reports", options: { fill: COLORS.white } },
    ],
    [
      { text: "Voice & Pronouns", options: { bold: true, fill: COLORS.white } },
      { text: "Polite, direct, respectful ('I am writing to request...')", options: { fill: COLORS.formalSoft } },
      { text: "Objective, cautious/hedged ('Findings suggest that...')", options: { fill: COLORS.academicSoft } },
    ],
    [
      { text: "Evidence Style", options: { bold: true, fill: COLORS.white } },
      { text: "Concrete facts, dates, tickets, attachments", options: { fill: COLORS.white } },
      { text: "Peer-reviewed studies, tables/graphs, APA 7th citations", options: { fill: COLORS.white } },
    ],
    [
      { text: "Macro Structure", options: { bold: true, fill: COLORS.white } },
      { text: "Subject -> Salutation -> Purpose -> Details -> CTA -> Signature", options: { fill: COLORS.formalSoft } },
      { text: "Intro (Thesis) -> Literature / Body -> Critical Analysis -> Conclusion", options: { fill: COLORS.academicSoft } },
    ],
  ];

  s.addTable(rows, {
    x: 0.7, y: 1.65, w: 11.93, colW: [2.3, 4.81, 4.82], rowH: [0.58, 0.85, 0.85, 0.85, 0.85, 0.92],
    border: { type: "solid", color: COLORS.border, pt: 1 }, fontFace: FONT_BODY, fontSize: 13, color: COLORS.slateDark, valign: "middle", margin: [6, 10, 6, 10],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:05:30–0:08:00 (2:30)]\n` +
      `- Clarify the #1 misconception: students think Formal and Academic are identical. Both require clean grammar and no slang, BUT their goals and pronouns differ!\n` +
      `- In a formal email, 'I' and 'We' are normal and clear. In an academic paper, you step back and let evidence drive the claims.\n` +
      `- HANDOFF: "Now let's kick off Act 1: Formal Writing. Wout starts with the first 3 seconds of any email."`
  );
}

// ============================================================================
// SLIDE 5 — FORMAL: SUBJECT LINE & PURPOSE STATEMENT (WOUT · 0:08:00–0:10:30 · 2.5 min)
// Terms: Subject Line Clarity, Purpose Statement
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 1 · Formal Writing (Terms 1–2 / 15)",
    title: "The 3-Second Inbox Test: Subject Line & Purpose",
    speaker: "WOUT",
    accent: COLORS.formal,
    slideNum: 5,
    timeTag: "0:08:00 – 0:10:30",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, accent: COLORS.formal,
    title: "Subject Line Clarity",
    body: [
      "Formula: [Action / Topic] — [Course, Project, or Group] (5–10 words).",
      "Weak: 'Question', 'Cloud lab', 'URGENT HELP!!!'",
      "Strong: 'Lab 3 GitLab Runner Timeout — Cloud Platforms (Group 2B)'",
      "Never write your entire email inside the subject line.",
      "Bonus: Good subject lines make your email easy to search 3 weeks later.",
    ],
  });

  addCard(s, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, accent: COLORS.formal,
    title: "Purpose Statement (Sentence #1)",
    body: [
      "State WHY you are writing in the very first sentence.",
      "Skip long small talk ('Hope your weekend was amazing, crazy weather right...').",
      "Weak: 'I was thinking about our project and wanted to reach out about something.'",
      "Strong: 'I am writing to request a 3-day extension on the Cloud Security report due Friday.'",
      "Mobile preview rule: most people read only the first 100 characters before deciding when to reply.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 0:08:00–0:10:30 (2:30)]\n` +
      `- Canvas terms: Subject Line Clarity, Purpose Statement.\n` +
      `- Explain the mobile notification preview: Subject + Sentence 1 are ALL a lecturer sees on their phone lock screen.\n` +
      `- Quick check with class: ask someone to turn 'Hey quick question about exam' into a strong subject line on the spot (15 seconds).\n` +
      `- HANDOFF: "Once they open your email, how do you address them and set the right tone? Over to Ylias."`
  );
}

// ============================================================================
// SLIDE 6 — FORMAL: SALUTATIONS, TONE & FORMAL LANGUAGE (YLIAS · 0:10:30–0:13:00 · 2.5 min)
// Terms: Appropriate Salutations, Professional Tone, Use of Formal Language
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 1 · Formal Writing (Terms 3–5 / 15)",
    title: "Salutations, Professional Tone & Formal Register",
    speaker: "YLIAS",
    accent: COLORS.formal,
    slideNum: 6,
    timeTag: "0:10:30 – 0:13:00",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Appropriate Salutations",
    body: [
      "Match title + surname: 'Dear Prof. Peeters,' / 'Dear Dr. Janssens,'",
      "Unknown recipient? Use role: 'Dear Hiring Team,' / 'Dear IT Support,'",
      "Avoid 'Yo prof', 'Hey guys', or outdated 'To Whom It May Concern' when you know their name.",
      "Rule: Stay formal until they reply signing their first name.",
    ],
  });

  addCard(s, {
    x: 4.78, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Professional Tone",
    body: [
      "Calm, respectful, and objective—even when stressed or frustrated.",
      "No sarcasm, venting, ALL CAPS, or '??' / '!!'.",
      "Read it aloud: if it sounds like a Discord DM, tighten the register.",
      "Keep emotional reactions out of written records.",
    ],
  });

  addCard(s, {
    x: 8.86, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Use of Formal Language",
    body: [
      "Cut text-speak & slang ('u', 'cuz', 'tmrw', 'thx', 'lol', 'asap', 'gonna').",
      "Expand contractions in formal requests ('cannot', 'I am', 'will not').",
      "Upgrade verbs: 'get' -> 'receive', 'fix' -> 'resolve', 'need' -> 'require'.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:10:30–0:13:00 (2:30)]\n` +
      `- Canvas terms: Appropriate Salutations, Professional Tone, Use of Formal Language.\n` +
      `- Belgian university nuance: even if Dutch classes feel informal in person, formal English emails to international clients, recruiters, or external jury members still expect 'Dear Prof. / Dr.' and expanded contractions.\n` +
      `- Remind them: our Round 1 auto-scorer actually checks for slang & contractions!\n` +
      `- HANDOFF: "Wout will now show how courtesy phrases and active vs. passive voice change how your message lands."`
  );
}

// ============================================================================
// SLIDE 7 — FORMAL: POLITENESS & ACTIVE VS PASSIVE (WOUT · 0:13:00–0:15:30 · 2.5 min)
// Terms: Politeness & Courtesy Phrases, Active vs. Passive Voice
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 1 · Formal Writing (Terms 6–7 / 15)",
    title: "Diplomacy & Clarity: Courtesy Phrases & Voice",
    speaker: "WOUT",
    accent: COLORS.formal,
    slideNum: 7,
    timeTag: "0:13:00 – 0:15:30",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, accent: COLORS.formal,
    title: "Politeness & Courtesy Phrases",
    body: [
      "Command (harsh): 'Send me the updated slides by 5 PM.'",
      "Modal request (polite): 'Could you please share the updated slides by 17:00?'",
      "High-stakes ask: 'Would it be possible to schedule a brief 10-minute review?'",
      "Gratitude: 'Thank you for your time and assistance.'",
      "Avoid over-apologizing ('Sorry to bother you, I'm so stupid for asking...').",
    ],
  });

  addCard(s, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, accent: COLORS.amber,
    title: "Active vs. Passive Voice (Strategic Choice!)",
    body: [
      "ACTIVE = Clear ownership & energy (default 80% of the time):\n'Our team identified the firewall error and restored service at 14:30.'",
      "PASSIVE = Diplomatic or process-focused (use intentionally):\n'An error was introduced during deployment' (avoids pointing fingers at one junior dev).",
      "Bad passive (evasive): 'Mistakes were made and the database was wiped.'",
      "Tip: Use active for your own actions; passive when softening bad news.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 0:13:00–0:15:30 (2:30)]\n` +
      `- Canvas terms: Politeness & Courtesy Phrases, Active vs. Passive Voice.\n` +
      `- Highlight the subtle power of modal verbs ('Could you', 'Would it be possible').\n` +
      `- Explain the IT incident post-mortem trick: Active voice shows accountability when YOU fix something; Passive voice avoids publicly blaming a colleague in a client email.\n` +
      `- HANDOFF: "Next, Ylias covers keeping emails short, structured, and easy to scan."`
  );
}

// ============================================================================
// SLIDE 8 — FORMAL: CONCISENESS, PARAGRAPHS & FORMATTING (YLIAS · 0:15:30–0:18:00 · 2.5 min)
// Terms: Conciseness, Paragraph Structure, Proper Formatting (line breaks, spacing)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 1 · Formal Writing (Terms 8–10 / 15)",
    title: "Scannable Writing: Conciseness, Paragraphs & Spacing",
    speaker: "YLIAS",
    accent: COLORS.formal,
    slideNum: 8,
    timeTag: "0:15:30 – 0:18:00",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Conciseness (Cut Filler)",
    body: [
      "'Due to the fact that' -> 'Because'",
      "'In order to be able to' -> 'To'",
      "'At this point in time' -> 'Currently'",
      "'Please do not hesitate to' -> 'Feel free to'",
      "Formal does NOT mean bloated—clarity beats word count.",
    ],
  });

  addCard(s, {
    x: 4.78, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Paragraph Structure",
    body: [
      "1 idea = 1 short paragraph (2–4 sentences max).",
      "P1: Purpose statement (why you're writing).",
      "P2: Context / bullet points.",
      "P3: Specific Call to Action + closing.",
      "Never trap 3 different questions in one giant block.",
    ],
  });

  addCard(s, {
    x: 8.86, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Proper Formatting",
    body: [
      "Always leave blank lines between greeting, paragraphs, and signature.",
      "Use bullet points whenever listing 3+ items, dates, or deliverables.",
      "Bold key deadlines sparingly so busy readers spot them in 3 seconds.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:15:30–0:18:00 (2:30)]\n` +
      `- Canvas terms: Conciseness, Paragraph Structure, Proper Formatting (line breaks, spacing).\n` +
      `- Quick interactive prompt: read 'Due to the fact that the server was restarted by our team, downtime was experienced' and ask the class how to cut it in half -> 'Because our team restarted the server, users experienced downtime.'\n` +
      `- Point out how visual whitespace makes readers WANT to reply.\n` +
      `- HANDOFF: "Wout shows how to close the loop so your email actually gets an answer."`
  );
}

// ============================================================================
// SLIDE 9 — FORMAL: CTA, GRAMMAR & SIGNATURE (WOUT · 0:18:00–0:20:30 · 2.5 min)
// Terms: Clear Call to Action, Grammar and Spelling, Email Signature
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 1 · Formal Writing (Terms 11–13 / 15)",
    title: "Closing Strong: Call to Action, Grammar & Signature",
    speaker: "WOUT",
    accent: COLORS.formal,
    slideNum: 9,
    timeTag: "0:18:00 – 0:20:30",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Clear Call to Action (CTA)",
    body: [
      "Spell out WHO does WHAT and BY WHEN.",
      "Weak: 'Let me know what you think whenever.'",
      "Strong: 'Could you confirm by Thursday at 12:00 whether submitting on Friday at 23:59 is acceptable?'",
      "Propose concrete options instead of leaving an open-ended puzzle.",
    ],
  });

  addCard(s, {
    x: 4.78, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Grammar & Spelling",
    body: [
      "One sloppy typo can tank an internship email.",
      "Top traps: their/there/they're, your/you're, its/it's, lowercase 'i'.",
      "Always verify spelling of the recipient's name and exact dates/times.",
      "15-second rule: re-read from bottom to top before clicking Send.",
    ],
  });

  addCard(s, {
    x: 8.86, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "Email Signature",
    body: [
      "Formal closing ('Kind regards,' / 'Sincerely,') + blank/next line + full name.",
      "Add identifying context:\nWout De Smet\n2ITF Cloud & Cybersecurity | r0912345",
      "Turn off 'Sent from my iPhone'—it signals rushed writing.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 0:18:00–0:20:30 (2:30)]\n` +
      `- Canvas terms: Clear Call to Action, Grammar and Spelling, Email Signature.\n` +
      `- Explain why 'whenever you have time' kills response rates—giving two specific time slots ('Thursday 14:00 or Friday 10:00') gets a 1-word 'Thursday works!' reply in 2 minutes.\n` +
      `- Remind students to add their class group / student ID to their university signature.\n` +
      `- HANDOFF: "Now Ylias covers the final two Formal terms—speed and handling tough conversations with tact."`
  );
}

// ============================================================================
// SLIDE 10 — FORMAL: PROMPT RESPONSES & TACT (YLIAS · 0:20:30–0:23:00 · 2.5 min)
// Terms: Responding Promptly and Appropriately, Handling Sensitive Topics with Tact
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 1 · Formal Writing (Terms 14–15 / 15)",
    title: "Workplace Etiquette: Prompt Replies & Tact",
    speaker: "YLIAS",
    accent: COLORS.formal,
    slideNum: 10,
    timeTag: "0:20:30 – 0:23:00",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, accent: COLORS.formal,
    title: "Responding Promptly & Appropriately",
    body: [
      "Target window: 24–48 business hours.",
      "Can't finish the full answer yet? Send a 2-sentence HOLDING REPLY:",
      "\"Thank you for your email. I am investigating the firewall logs now and will send a complete report by Thursday at 15:00.\"",
      "Use Reply vs. Reply-All thoughtfully—don't spam 30 people with 'Thanks!'",
      "Radio silence creates anxiety; setting an ETA builds instant trust.",
    ],
  });

  addCard(s, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, accent: COLORS.amber,
    title: "Handling Sensitive Topics with Tact",
    body: [
      "Scenario: A teammate missed two deadlines before Friday's demo.",
      "Hostile (backfires): 'You ALWAYS drop the ball! Fix it tonight or we're telling the prof.'",
      "Tactful (gets results): 'Hi Jordan, I noticed the API module is still open and our demo is in 48 hours. Are you hitting any blockers? Let's do a 10-min sync at 17:00 to divide what's left.'",
      "Formula: Neutral Observation + Shared Impact + Blocker Check + Concrete Next Step.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:20:30–0:23:00 (2:30)]\n` +
      `- Canvas terms: Responding Promptly and Appropriately, Handling Sensitive Topics with Tact.\n` +
      `- Stress the 4-part Tact Formula on the right—students will literally use this exact formula in Round 1 Task B in 5 minutes!\n` +
      `- Ask the class: "Which message actually gets Jordan to push code tonight—the threat or the 10-minute sync?"\n` +
      `- HANDOFF: "Before we launch Round 1 on the website, Wout has a quick live Before/After dissection."`
  );
}

// ============================================================================
// SLIDE 11 — LIVE EMAIL MAKEOVER (WOUT · 0:23:00–0:26:00 · 3.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 1 · Live Synthesis",
    title: "Live Makeover: Applying All 15 Formal Rules",
    speaker: "WOUT",
    accent: COLORS.formal,
    slideNum: 11,
    timeTag: "0:23:00 – 0:26:00",
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.7, y: 1.68, w: 5.65, h: 4.9, fill: { color: COLORS.roseSoft }, line: { color: "FECDD3", width: 1.2 }, rectRadius: 0.14,
  });
  s.addText("BEFORE — INFORMAL & VAGUE", {
    x: 0.95, y: 1.9, w: 5.1, h: 0.32, fontFace: FONT_BODY, fontSize: 11, bold: true, color: COLORS.rose,
  });
  s.addText(
    "Subject: URGENT!!!\n\nhey prof,\nme and my group cant demo our project tmrw cuz our docker server crashed lol. can we move it?? thx\n- Sent from my iPhone",
    { x: 0.95, y: 2.35, w: 5.15, h: 2.6, fontFace: "Consolas", fontSize: 12.5, color: "881337" }
  );
  s.addText(
    "Missing: Clear subject · Proper salutation · Formal register · Specific new slot · Full signature",
    { x: 0.95, y: 5.55, w: 5.15, h: 0.8, fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: COLORS.rose }
  );

  s.addShape(pptx.ShapeType.roundRect, {
    x: 6.95, y: 1.68, w: 5.68, h: 4.9, fill: { color: COLORS.greenSoft }, line: { color: "A7F3D0", width: 1.2 }, rectRadius: 0.14,
  });
  s.addText("AFTER — CLEAR, FORMAL & ACTIONABLE", {
    x: 7.2, y: 1.9, w: 5.1, h: 0.32, fontFace: FONT_BODY, fontSize: 11, bold: true, color: COLORS.green,
  });
  s.addText(
    "Subject: Request to Reschedule Demo — Cloud Project (Group 4)\n\nDear Prof. Peeters,\n\nI am writing to request moving our Group 4 demo from tomorrow to Thursday. An unexpected container host failure disrupted our staging environment, and we are currently restoring the backup.\n\nWould Thursday at 14:00 or 15:30 work for you? We apologize for the short notice and appreciate your flexibility.\n\nKind regards,\nWout De Smet · 2ITF Cloud & Cybersecurity",
    { x: 7.2, y: 2.32, w: 5.2, h: 4.1, fontFace: FONT_BODY, fontSize: 12.2, color: "064E3B" }
  );

  s.addNotes(
    `[SPEAKER: Wout | TIME: 0:23:00–0:26:00 (3:00)]\n` +
      `- Give the class 30 seconds to call out upgrades between Before and After: specific subject, 'Dear Prof.', purpose in line 1, active/accountable explanation, proposed Thursday slots (CTA), clean spacing, full signature.\n` +
      `- Now transition directly into Round 1 on the live website!\n` +
      `- HANDOFF: "Laptops & phones out! Let's launch Workshop Round 1 together."`
  );
}

// ============================================================================
// SLIDE 12 — WORKSHOP ROUND 1: FORMAL LAB + DEBRIEF (JOINT · 0:26–0:41 · 15.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Workshop Round 1 · Live Website Activity",
    title: "Round 1: Formal Writing Challenge (50 Points)",
    speaker: "YLIAS & WOUT",
    accent: COLORS.amber,
    slideNum: 12,
    timeTag: "0:26 – 0:41 (10m Lab + 5m Debrief)",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 6.65, h: 4.9, accent: COLORS.formal,
    title: "Your Mission — Round 1 Only (~10 Minutes)",
    body: [
      "1. Scan the QR code (or visit formal-academic-writing.vercel.app).",
      "2. Enter your name/nickname + Session Code: CLASS1.",
      "3. Complete Section 1A: 8 Formal Quiz Scenarios (24 pts).",
      "4. Complete Section 1B: Task A Email Makeover (16 pts) + Task B Tactful Team Message (10 pts).",
      "5. Hit 'Submit Round 1 · Formal (50 pts)' — stop there! (Save Round 2 for after the break.)",
      "We'll review live class results & anonymous writing highlights together in 10 minutes!",
    ],
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.68, y: 1.68, w: 4.95, h: 4.9, fill: { color: COLORS.slateDark }, line: { color: COLORS.slateDark, width: 1 }, rectRadius: 0.16,
  });
  s.addText("SCAN TO JOIN ROUND 1", {
    x: 7.95, y: 1.98, w: 4.4, h: 0.35, align: "center", fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: "FCD34D", charSpacing: 1.5,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 8.86, y: 2.48, w: 2.6, h: 2.6, fill: { color: COLORS.white }, line: { color: COLORS.white, width: 1 }, rectRadius: 0.14,
  });
  s.addImage({ data: qrDataUrl, x: 9.01, y: 2.63, w: 2.3, h: 2.3 });
  s.addText("Session Code: CLASS1", {
    x: 7.95, y: 5.26, w: 4.4, h: 0.38, align: "center", fontFace: "Consolas", fontSize: 16.5, bold: true, color: COLORS.white,
  });
  s.addText("formal-academic-writing.vercel.app", {
    x: 7.95, y: 5.76, w: 4.4, h: 0.36, align: "center", fontFace: "Consolas", fontSize: 11.8, bold: true, color: "93C5FD",
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 0:26–0:41 (15:00 total: 10m lab + 5m live debrief)]\n` +
      `- PROJECTOR MOVE: Switch to https://formal-academic-writing.vercel.app/dashboard and start the built-in '10m Lab' countdown timer!\n` +
      `- Walk around the room answering questions while watching Round 1 submissions stream in.\n` +
      `- AT MINUTE 0:36 (5-MIN LIVE DEBRIEF ON /dashboard):\n` +
      `  * YLIAS: Review the Round 1 Formal average & the 1–2 lowest-accuracy questions in Q1–Q8.\n` +
      `  * WOUT: Toggle 'Hide Names', open 'Writing Lab Spotlight -> Round 1 · Formal', and highlight 1 strong Email Makeover + 1 great Tactful Message!\n` +
      `- Remind students their browser auto-saves their session—leave the tab open for Round 2.`
  );
}

// ============================================================================
// SLIDE 13 — 5-MINUTE STRETCH BREAK (JOINT · 0:41–0:46 · 5.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  s.background = { color: COLORS.slateDark };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.14, fill: { color: COLORS.academic }, line: { color: COLORS.academic, width: 0 } });

  s.addText("MID-LECTURE RESET", {
    x: 1.0, y: 2.0, w: 11.3, h: 0.4, align: "center", fontFace: FONT_BODY, fontSize: 13, bold: true, color: "5EEAD4", charSpacing: 2.5,
  });
  s.addText("5-Minute Stretch Break", {
    x: 1.0, y: 2.55, w: 11.3, h: 1.1, align: "center", fontFace: FONT_HEAD, fontSize: 48, bold: true, color: COLORS.white,
  });
  s.addText(
    "Grab water, stretch, and keep your workshop tab open.\nComing up next: Act 2 — Academic Writing, Critical Analysis & APA 7th!",
    { x: 1.5, y: 3.9, w: 10.3, h: 1.1, align: "center", fontFace: FONT_BODY, fontSize: 19, color: "CBD5E1" }
  );
  s.addText("Tip: Switch to /dashboard and hit '5m Break' on the projector timer", {
    x: 1.5, y: 5.7, w: 10.3, h: 0.4, align: "center", fontFace: "Consolas", fontSize: 12, color: "94A3B8",
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 0:41–0:46 (5:00)]\n` +
      `- Short 5-minute reset keeps energy high for the second half of a 90-minute block.\n` +
      `- Optional: put the '/dashboard' 5-minute countdown timer on screen so everyone sees when Act 2 starts.\n` +
      `- AT 0:46: Bring everyone back; Ylias starts Act 2 (Slide 14).`
  );
}

// ============================================================================
// SLIDE 14 — ACADEMIC: RQ, HYPOTHESIS & THESIS (YLIAS · 0:46–0:49 · 3.0 min)
// Terms: Research Question / Hypothesis, Thesis Statement
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Academic Writing (Terms 1–2 / 15)",
    title: "Starting Strong: Research Question, Hypothesis & Thesis",
    speaker: "YLIAS",
    accent: COLORS.academic,
    slideNum: 14,
    timeTag: "0:46 – 0:49",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, accent: COLORS.academic,
    title: "Research Question (RQ) & Hypothesis",
    body: [
      "RQ = A focused, researchable, open-ended question guiding your investigation.",
      "Hypothesis (H1) = A testable prediction (common in empirical/quantitative studies).",
      "Weak RQ: 'Is AI good for programmers?' (too broad, yes/no).",
      "Strong RQ: 'To what extent does CI/CD static analysis reduce critical OWASP flaws in student web projects?'",
      "Strong H1: 'Automated SAST reduces high-severity findings by at least 25%.'",
    ],
  });

  addCard(s, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, accent: COLORS.academic,
    title: "Thesis Statement",
    body: [
      "Your central, ARGUABLE claim—typically the final sentence of your Introduction.",
      "NOT a topic announcement ('This paper discusses cybersecurity').",
      "NOT an undisputed fact ('Many people use passwords').",
      "Strong Thesis: 'Mandatory hardware-key MFA reduces university phishing takeovers significantly more than SMS verification, justifying its higher upfront cost.'",
      "Litmus test: Could an expert reasonably argue the opposite?",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:46–0:49 (3:00)]\n` +
      `- Canvas terms: Research Question / Hypothesis, Thesis Statement.\n` +
      `- Analogy: RQ is the GPS destination; Thesis is the route you defend with evidence.\n` +
      `- Point out how relevant this is for their upcoming bachelor thesis proposal!\n` +
      `- HANDOFF: "Let's test the room right now—Wout has a quick 3-round Thesis Clinic."`
  );
}

// ============================================================================
// SLIDE 15 — LIVE CLASS POLL: THESIS CLINIC (WOUT · 0:49–0:51:30 · 2.5 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Quick Class Vote",
    title: "Thesis Clinic: Weak, Fact, or Arguable Thesis?",
    speaker: "WOUT",
    accent: COLORS.amber,
    slideNum: 15,
    timeTag: "0:49 – 0:51:30",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.rose,
    title: "Candidate A",
    body: [
      "\"In this paper, I will explore cloud computing and container security in small companies.\"",
      "Ask the class: Strong or Weak?",
      "Verdict: WEAK — just a topic announcement ('table of contents'), makes zero claim!",
    ],
  });

  addCard(s, {
    x: 4.78, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.amber,
    title: "Candidate B",
    body: [
      "\"Ransomware attacks have increased dramatically across European hospitals since 2020.\"",
      "Ask the class: Strong or Weak?",
      "Verdict: FACT — great opening hook for your intro, NOT an arguable thesis!",
    ],
  });

  addCard(s, {
    x: 8.86, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.green,
    title: "Candidate C",
    body: [
      "\"Zero-trust micro-segmentation limits hospital ransomware spread more effectively than perimeter firewalls, even under tight IT budgets.\"",
      "Ask the class: Strong or Weak?",
      "Verdict: STRONG THESIS — specific, scoped, debatable, and provable with evidence!",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 0:49–0:51:30 (2:30)]\n` +
      `- Quick show-of-hands vote on A, B, and C! Takes 2 minutes and locks the concept into everyone's brain.\n` +
      `- Ask one volunteer: "How would you turn Candidate A into a real thesis?"\n` +
      `- HANDOFF: "Once you have a sharp thesis, how do you build the whole paper around it? Over to Ylias."`
  );
}

// ============================================================================
// SLIDE 16 — ACADEMIC: STRUCTURE & LITERATURE REVIEW (YLIAS · 0:51:30–0:54:30 · 3.0 min)
// Terms: Structure (Intro, Body, Conclusion), Literature Review
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Academic Writing (Terms 3–4 / 15)",
    title: "Architecture of a Paper: Structure & Literature Review",
    speaker: "YLIAS",
    accent: COLORS.academic,
    slideNum: 16,
    timeTag: "0:51:30 – 0:54:30",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, accent: COLORS.academic,
    title: "Structure: Intro, Body & Conclusion",
    body: [
      "INTRODUCTION (Funnel): Broad context -> specific problem/gap -> RQ & Thesis.",
      "BODY (PEEL Paragraphs):\n• Point (topic sentence)\n• Evidence (data / citation)\n• Explanation (critical analysis)\n• Link (bridge to thesis / next paragraph)",
      "CONCLUSION (Reverse Funnel): Synthesize answer -> limitations -> broader implications (NO brand-new data!).",
    ],
  });

  addCard(s, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, accent: COLORS.academic,
    title: "Literature Review (Synthesize, Don't List!)",
    body: [
      "Weak ('Laundry List'): 'Smith (2022) found X. Patel (2023) found Y. Kim (2024) found Z.'",
      "Strong (Synthesis): 'While Smith (2022) and Patel (2023) confirm automated triage speeds up detection, neither evaluates memory limits on IoT edge devices—the exact gap this study addresses.'",
      "Organize by THEME, METHOD, or DEBATE—not one paragraph per article.",
      "Goal: Prove you know the field and expose the gap your work fills.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:51:30–0:54:30 (3:00)]\n` +
      `- Canvas terms: Structure (Introduction, Body, Conclusion), Literature Review.\n` +
      `- Emphasize PEEL paragraphs: if every body paragraph has a clear Point + Evidence + Explanation + Link, your paper practically grades itself.\n` +
      `- Call out the 'Laundry List' Literature Review trap—lecturers hate isolated summary paragraphs that never talk to each other.\n` +
      `- HANDOFF: "Now Wout covers Evidence, Paraphrasing vs. Quoting, and how to dodge accidental plagiarism."`
  );
}

// ============================================================================
// SLIDE 17 — ACADEMIC: EVIDENCE, PARAPHRASING & PLAGIARISM (WOUT · 0:54:30–0:57:30 · 3.0 min)
// Terms: Use of Evidence & Citations, Paraphrasing vs. Quoting, Avoiding Plagiarism
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Academic Writing (Terms 5–7 / 15)",
    title: "Research Integrity: Evidence, Paraphrasing & Plagiarism",
    speaker: "WOUT",
    accent: COLORS.academic,
    slideNum: 17,
    timeTag: "0:54:30 – 0:57:30",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.academic,
    title: "Use of Evidence & Citations",
    body: [
      "Every non-obvious claim needs credible backing (peer-reviewed papers, NIST/OWASP, empirical datasets).",
      "Weak: 'Most breaches happen because staff are careless.'",
      "Strong: 'Human-element incidents accounted for 68% of recorded breaches (Verizon, 2024).'",
      "Uncited claim = personal opinion.",
    ],
  });

  addCard(s, {
    x: 4.78, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.academic,
    title: "Paraphrasing vs. Quoting",
    body: [
      "PARAPHRASE (~85% of the time): Rebuild the idea in your own sentence structure & words—AND STILL CITE!",
      "QUOTE sparingly: Only when exact wording or a technical definition matters (use \"...\" + page #).",
      "Pro trick: Read the source, close the tab, write it from memory, then add the citation.",
    ],
  });

  addCard(s, {
    x: 8.86, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.rose,
    title: "Avoiding Plagiarism",
    body: [
      "Copy-paste without quotes = plagiarism (even WITH a citation!).",
      "PATCHWRITING = keeping the original sentence skeleton and swapping 3 synonyms—STILL plagiarism!",
      "Also avoid uncredited AI text, uncredited code/figures, and self-plagiarism.",
      "Rule: Cite every borrowed idea, number, or chart.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 0:54:30–0:57:30 (3:00)]\n` +
      `- Canvas terms: Use of Evidence & Citations, Paraphrasing vs. Quoting, Avoiding Plagiarism.\n` +
      `- Pause on PATCHWRITING for 30 seconds: most students don't realize swapping 'rapidly' -> 'fast' and 'frequently' -> 'commonly' is still flagged as plagiarism!\n` +
      `- Hint: "We put a sneaky patchwriting trap in Round 2 Question 12—watch out for it!"\n` +
      `- HANDOFF: "Ylias will now show how to polish your academic voice and glue paragraphs together smoothly."`
  );
}

// ============================================================================
// SLIDE 18 — ACADEMIC: TONE, FLOW & TRANSITIONS (YLIAS · 0:57:30–1:00:00 · 2.5 min)
// Terms: Formal Academic Tone, Logical Flow & Coherence, Transition Sentences
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Academic Writing (Terms 8–10 / 15)",
    title: "Academic Voice, Coherence & Transition Sentences",
    speaker: "YLIAS",
    accent: COLORS.academic,
    slideNum: 18,
    timeTag: "0:57:30 – 1:00:00",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.academic,
    title: "Formal Academic Tone",
    body: [
      "Objective, precise, and calm—ban hype ('obviously', 'awesome', 'proves forever').",
      "Use academic HEDGING: 'suggests', 'indicates', 'appears to', 'may'.",
      "Avoid contractions and 'I think / in my opinion'.",
      "Refer to researchers by SURNAME only ('Vermeer (2024)', never 'Sarah says').",
    ],
  });

  addCard(s, {
    x: 4.78, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.academic,
    title: "Logical Flow & Coherence",
    body: [
      "Given-before-new: anchor the start of each sentence to a concept the reader already saw.",
      "Keep one logical progression: general -> specific, problem -> solution, or pros -> cons.",
      "Self-check: Read ONLY your topic sentences—do they tell the whole story?",
    ],
  });

  addCard(s, {
    x: 8.86, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.academic,
    title: "Transition Sentences",
    body: [
      "Signpost exact logical relationships between paragraphs:",
      "• Contrast: 'Despite these cost efficiencies, serverless adds cold-start latency...'",
      "• Consequence: 'Consequently, organizations must weigh...'",
      "• Extension: 'Building on this finding...'",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 0:57:30–1:00:00 (2:30)]\n` +
      `- Canvas terms: Formal Academic Tone, Logical Flow & Coherence, Transition Sentences.\n` +
      `- Highlight 'Hedging': students think 'proves' sounds smarter than 'suggests', when in reality scientists trust cautious, calibrated language way more.\n` +
      `- Highlight 'Vermeer (2024)' vs 'Sarah says'—key detail for Round 2 Task C!\n` +
      `- HANDOFF: "Next, Wout tackles the #1 difference between a 10/20 paper and an 18/20 paper: Critical Analysis."`
  );
}

// ============================================================================
// SLIDE 19 — ACADEMIC: ARGUMENT & CRITICAL ANALYSIS (WOUT · 1:00–1:03 · 3.0 min)
// Terms: Argument Development, Critical Analysis vs. Summary
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Academic Writing (Terms 11–12 / 15)",
    title: "From Summary to High Marks: Arguments & Critical Analysis",
    speaker: "WOUT",
    accent: COLORS.academic,
    slideNum: 19,
    timeTag: "1:00 – 1:03",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, accent: COLORS.academic,
    title: "Argument Development",
    body: [
      "3-part engine: CLAIM -> EVIDENCE -> WARRANT (explain WHY the evidence proves the claim).",
      "Address the strongest counterargument honestly—cherry-picking destroys credibility.",
      "State boundary conditions (when does your claim hold, and when does it break down?).",
      "Example: 'Although hardware MFA costs more upfront, reduced incident-response hours offset licensing within 12 months.'",
    ],
  });

  addCard(s, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, accent: COLORS.amber,
    title: "Critical Analysis vs. Plain Summary",
    body: [
      "SUMMARY (describes WHAT):\n'Kowalski (2024) ran a phishing test on 15 students and 60% clicked.'",
      "CRITICAL ANALYSIS (evaluates HOW WELL & SO WHAT):\n'Although Kowalski (2024) reports a 60% click rate, the small sample of 15 first-year students limits generalizability to experienced IT engineers.'",
      "Ask 3 questions after every source:\n1. How reliable is the method/sample?\n2. What trade-offs or biases exist?\n3. What does this imply for practice?",
    ],
  });

  s.addNotes(
    `[SPEAKER: Wout | TIME: 1:00–1:03 (3:00)]\n` +
      `- Canvas terms: Argument Development, Critical Analysis vs. Summary.\n` +
      `- Read both Kowalski sentences side by side and ask: "Why does the second one earn way higher marks?" Because the student is THINKING, not copy-summarizing!\n` +
      `- Connect to Round 2 Task C: when you get a study with both a +14% gain and a -22% drop, critical analysis means balancing BOTH.\n` +
      `- HANDOFF: "Ylias covers Data Presentation and how to stick the landing in your Conclusion."`
  );
}

// ============================================================================
// SLIDE 20 — ACADEMIC: DATA PRESENTATION & CONCLUSION (YLIAS · 1:03–1:06 · 3.0 min)
// Terms: Data Presentation (Tables and Graphs), Conclusion & Implications
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Academic Writing (Terms 13–14 / 15)",
    title: "Presenting Data Clearly & Writing Strong Conclusions",
    speaker: "YLIAS",
    accent: COLORS.academic,
    slideNum: 20,
    timeTag: "1:03 – 1:06",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, accent: COLORS.academic,
    title: "Data Presentation (Tables & Graphs)",
    body: [
      "Use TABLES for exact numbers & benchmarks; GRAPHS for trends & comparisons.",
      "Every visual MUST have: Number (Table 1 / Figure 2), descriptive caption, labeled axes, and units (ms, %, GB).",
      "NEVER drop an unlabeled screenshot with 'See graph below.'",
      "Always interpret the key takeaway in the body text: 'As shown in Figure 2, p95 latency fell 38% after enabling edge caching.'",
    ],
  });

  addCard(s, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, accent: COLORS.academic,
    title: "Conclusion & Implications",
    body: [
      "1. Synthesize how your findings answer the original Research Question (don't copy-paste the intro!).",
      "2. State PRACTICAL IMPLICATIONS: what should engineers, schools, or companies actually change?",
      "3. Acknowledge LIMITATIONS honestly (sample size, lab constraints).",
      "4. Suggest FUTURE RESEARCH directions.",
      "Hard rule: NEVER introduce brand-new statistics or fresh uncited claims in the conclusion.",
    ],
  });

  s.addNotes(
    `[SPEAKER: Ylias | TIME: 1:03–1:06 (3:00)]\n` +
      `- Canvas terms: Data Presentation (Tables and Graphs), Conclusion & Implications.\n` +
      `- Joke every IT student relates to: pasting a dark-mode Grafana screenshot with unreadable 6px axes and writing 'See below'—instant grade killer!\n` +
      `- Highlight the 4-step conclusion recipe: Answer RQ -> Practical Implications -> Limitations -> Future Work.\n` +
      `- HANDOFF: "Last theory stop before Round 2—Wout takes us through the APA 7th Masterclass."`
  );
}

// ============================================================================
// SLIDE 21 — ACADEMIC: APA 7TH MASTERCLASS (WOUT · 1:06–1:09 · 3.0 min)
// Term: Proper APA Referencing Styles (in text & in bibliography)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Act 2 · Academic Writing (Term 15 / 15)",
    title: "APA 7th Masterclass: In-Text & Reference List",
    speaker: "WOUT",
    accent: COLORS.academic,
    slideNum: 21,
    timeTag: "1:06 – 1:09",
  });

  // Left: In-Text
  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.7, y: 1.68, w: 5.75, h: 4.9, fill: { color: COLORS.white }, line: { color: COLORS.academic, width: 1.2 }, rectRadius: 0.14,
  });
  s.addText("1. In-Text Citations (Author-Date)", {
    x: 0.95, y: 1.9, w: 5.2, h: 0.38, fontFace: FONT_HEAD, fontSize: 16, bold: true, color: COLORS.academic,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.95, y: 2.38, w: 5.25, h: 1.65, fill: { color: COLORS.academicSoft }, line: { color: "99F6E4", width: 1 }, rectRadius: 0.1,
  });
  s.addText(
    "Parenthetical: ...output rose 14% (Vermeer, 2024).\n" +
      "Narrative:     Vermeer (2024) reported a 14% rise.\n" +
      "2 authors:     (Janssens & Vermeulen, 2024)\n" +
      "3+ authors:    (Patel et al., 2023)\n" +
      "Direct quote:  (Vermeer, 2024, p. 48)",
    { x: 1.12, y: 2.48, w: 4.95, h: 1.48, fontFace: "Consolas", fontSize: 11.2, color: "134E4A" }
  );
  s.addText(
    "Common Traps to Avoid:\n• Never put first names: (Sarah Vermeer, 2024) ❌\n• Use '&' inside parentheses, 'and' in prose\n• Never paste raw URLs inside parentheses ❌",
    { x: 0.95, y: 4.25, w: 5.25, h: 2.0, fontFace: FONT_BODY, fontSize: 12.2, color: COLORS.slateMid }
  );

  // Right: Reference List Entry Anatomy
  s.addShape(pptx.ShapeType.roundRect, {
    x: 6.85, y: 1.68, w: 5.78, h: 4.9, fill: { color: COLORS.white }, line: { color: COLORS.academic, width: 1.2 }, rectRadius: 0.14,
  });
  s.addText("2. Reference List Entry (Journal Article)", {
    x: 7.1, y: 1.9, w: 5.3, h: 0.38, fontFace: FONT_HEAD, fontSize: 16, bold: true, color: COLORS.academic,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.1, y: 2.38, w: 5.28, h: 1.45, fill: { color: "F8FAFC" }, line: { color: COLORS.border, width: 1 }, rectRadius: 0.1,
  });
  s.addText(
    "Vermeer, S. (2024). Hybrid engineering workflows\n" +
      "    and team mentoring. Journal of Applied IT,\n" +
      "    12(3), 45–61. https://doi.org/10.xxxx/jait",
    { x: 7.28, y: 2.5, w: 4.95, h: 1.25, fontFace: "Consolas", fontSize: 11.2, color: COLORS.slateDark }
  );
  s.addText(
    "4 Rules to Nail Task D in Round 2:\n• Author: Surname, Initial. (e.g., Janssens, P.)\n• Year: (2024).\n• Article title: SENTENCE CASE + period (capitalize 1st word & proper nouns only!)\n• Journal Name, Vol(Issue), pages. https://doi.org/...\n• Golden rule: 1-to-1 match between in-text & References.",
    { x: 7.1, y: 4.02, w: 5.28, h: 2.4, fontFace: FONT_BODY, fontSize: 12, color: COLORS.slateMid }
  );

  s.addNotes(
    `[SPEAKER: Wout | TIME: 1:06–1:09 (3:00)]\n` +
      `- Canvas term: Proper APA Referencing Styles (in-text & bibliography).\n` +
      `- Explicitly walk through the 4 parts of the Reference List entry on the right—because Round 2 Task D asks students to assemble one from raw metadata!\n` +
      `- Emphasize SENTENCE CASE for article titles (e.g., 'Zero-trust adoption in European hospitals.'—only 'Zero-trust' and 'European' capitalized).\n` +
      `- HANDOFF: "All 30 Canvas terms covered! Time for Workshop Round 2—let's see who tops the leaderboard!"`
  );
}

// ============================================================================
// SLIDE 22 — WORKSHOP ROUND 2: ACADEMIC LAB + DEBRIEF (JOINT · 1:09–1:24 · 15.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Workshop Round 2 · Live Website Activity",
    title: "Round 2: Academic & APA 7th Challenge (50 Points)",
    speaker: "YLIAS & WOUT",
    accent: COLORS.academic,
    slideNum: 22,
    timeTag: "1:09 – 1:24 (10m Lab + 5m Debrief)",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 6.65, h: 4.9, accent: COLORS.academic,
    title: "Your Mission — Round 2 (~10 Minutes)",
    body: [
      "1. Reopen your workshop tab (or scan the QR code -> Session: CLASS1).",
      "2. Click the 'Round 2 · Academic (50 pts)' tab.",
      "3. Complete Section 2A: 8 Academic & APA Scenarios (24 pts).",
      "4. Complete Section 2B: Task C Academic Paragraph + In-Text APA (16 pts) + Task D Build an APA 7th Reference Entry (10 pts).",
      "5. Hit 'Submit Round 2 · Academic (50 pts)' — your Round 1 & Round 2 scores combine automatically out of 100!",
    ],
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.68, y: 1.68, w: 4.95, h: 4.9, fill: { color: COLORS.slateDark }, line: { color: COLORS.slateDark, width: 1 }, rectRadius: 0.16,
  });
  s.addText("ROUND 2 · ACADEMIC & APA", {
    x: 7.95, y: 1.98, w: 4.4, h: 0.35, align: "center", fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: "5EEAD4", charSpacing: 1.5,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 8.86, y: 2.48, w: 2.6, h: 2.6, fill: { color: COLORS.white }, line: { color: COLORS.white, width: 1 }, rectRadius: 0.14,
  });
  s.addImage({ data: qrDataUrl, x: 9.01, y: 2.63, w: 2.3, h: 2.3 });
  s.addText("Session Code: CLASS1", {
    x: 7.95, y: 5.26, w: 4.4, h: 0.38, align: "center", fontFace: "Consolas", fontSize: 16.5, bold: true, color: COLORS.white,
  });
  s.addText("formal-academic-writing.vercel.app", {
    x: 7.95, y: 5.76, w: 4.4, h: 0.36, align: "center", fontFace: "Consolas", fontSize: 11.8, bold: true, color: "93C5FD",
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 1:09–1:24 (15:00 total: 10m lab + 5m live debrief)]\n` +
      `- Switch projector back to https://formal-academic-writing.vercel.app/dashboard and start the '10m Lab' timer!\n` +
      `- Walk around helping students with APA sentence-case or balancing the Vermeer (2024) trade-off.\n` +
      `- AT MINUTE 1:19 (5-MIN ROUND 2 DEBRIEF ON /dashboard):\n` +
      `  * WOUT: Check Q9–Q16 heatmap—unpack Patchwriting (Q12) and Critical Analysis (Q14) if accuracy dipped.\n` +
      `  * YLIAS: Switch 'Writing Lab Spotlight' to 'Round 2 · Academic' (with Hide Names on) and showcase 1 strong Academic Paragraph + 1 spotless APA Reference Entry!`
  );
}

// ============================================================================
// SLIDE 23 — FINAL LEADERBOARD & CLASS DEBRIEF (JOINT · 1:24–1:27 · 3.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Live Results Review",
    title: "Class Dashboard Debrief: Formal vs. Academic Insights",
    speaker: "YLIAS & WOUT",
    accent: COLORS.slateDark,
    slideNum: 23,
    timeTag: "1:24 – 1:27",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.formal,
    title: "1. Compare the Tracks",
    body: [
      "Look at Formal Avg % vs. Academic Avg % on /dashboard.",
      "Which felt more intuitive to our class?",
      "Where did students drop the most rubric points (contractions? APA sentence-case?)?",
    ],
  });

  addCard(s, {
    x: 4.78, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.amber,
    title: "2. Top 3 Misconceptions",
    body: [
      "Review the 'Top Discussion Topics' box on /dashboard.",
      "Walk through why the wrong distractors look tempting.",
      "Give anyone who wants to revise & resubmit a final shoutout!",
    ],
  });

  addCard(s, {
    x: 8.86, y: 1.68, w: 3.78, h: 4.9, accent: COLORS.green,
    title: "3. Leaderboard Shoutout",
    body: [
      "Celebrate top scorers across the full 100-point challenge!",
      "Highlight the biggest score jump between Round 1 and Round 2.",
      "Remind everyone: the goal is building habits before exams & internships.",
    ],
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 1:24–1:27 (3:00)]\n` +
      `- Spend most of these 3 minutes LIVE on /dashboard (only use this slide as a visual anchor/prompt if needed).\n` +
      `- Ylias compares Formal vs Academic class averages; Wout announces the top 3 on the leaderboard (only un-hide names if the class wants the reveal!).`
  );
}

// ============================================================================
// SLIDE 24 — 4 GOLDEN RULES, 30-TERM GUIDE & Q&A (JOINT · 1:27–1:30 · 3.0 min)
// ============================================================================
{
  const s = pptx.addSlide();
  addHeader(s, {
    section: "Wrap-Up & Q&A",
    title: "4 Rules to Remember + Bookmark Your 30-Term Guide",
    speaker: "YLIAS & WOUT",
    accent: COLORS.slateDark,
    slideNum: 24,
    timeTag: "1:27 – 1:30",
  });

  addCard(s, {
    x: 0.7, y: 1.68, w: 4.15, h: 2.3, accent: COLORS.formal,
    title: "1. Respect Time (Formal)",
    body: "Specific subject, purpose in line #1, clean paragraph breaks, unmistakable Call to Action.",
  });
  addCard(s, {
    x: 5.05, y: 1.68, w: 4.15, h: 2.3, accent: COLORS.formal,
    title: "2. Stay Courteous & Tactful",
    body: "Expand contractions, use polite modals, send holding replies, solve conflicts blame-free.",
  });
  addCard(s, {
    x: 0.7, y: 4.25, w: 4.15, h: 2.3, accent: COLORS.academic,
    title: "3. Analyze, Don't Summarize",
    body: "Arguable thesis, synthesized literature, balanced trade-offs, cautious hedging, smooth transitions.",
  });
  addCard(s, {
    x: 5.05, y: 4.25, w: 4.15, h: 2.3, accent: COLORS.academic,
    title: "4. Cite Every Borrowed Idea",
    body: "Paraphrase in your own syntax (no patchwriting), (Surname, Year) in-text, 1-to-1 APA References.",
  });

  // Right QR card for /reference cheat sheet
  s.addShape(pptx.ShapeType.roundRect, {
    x: 9.48, y: 1.68, w: 3.15, h: 4.87, fill: { color: COLORS.slateDark }, line: { color: COLORS.slateDark, width: 1 }, rectRadius: 0.16,
  });
  s.addText("30-TERM STUDY GUIDE", {
    x: 9.65, y: 1.95, w: 2.8, h: 0.35, align: "center", fontFace: FONT_BODY, fontSize: 10.5, bold: true, color: "A5B4FC", charSpacing: 1.3,
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 9.95, y: 2.45, w: 2.2, h: 2.2, fill: { color: COLORS.white }, line: { color: COLORS.white, width: 1 }, rectRadius: 0.12,
  });
  s.addImage({ data: refQrDataUrl, x: 10.07, y: 2.57, w: 1.96, h: 1.96 });
  s.addText("Scan to bookmark all\n30 Canvas terms with\nWeak vs. Strong examples", {
    x: 9.65, y: 4.82, w: 2.8, h: 0.9, align: "center", fontFace: FONT_BODY, fontSize: 11, color: "CBD5E1",
  });
  s.addText("/reference", {
    x: 9.65, y: 5.9, w: 2.8, h: 0.35, align: "center", fontFace: "Consolas", fontSize: 12, bold: true, color: "5EEAD4",
  });

  s.addNotes(
    `[SPEAKERS: Ylias & Wout | TIME: 1:27–1:30 (3:00)]\n` +
      `- YLIAS recaps Rules 1 & 2 (Formal Writing).\n` +
      `- WOUT recaps Rules 3 & 4 (Academic Writing) and points to the QR code for '/reference' so classmates can bookmark all 30 Canvas terms for exams.\n` +
      `- TOGETHER: "Thank you for participating! Any questions on Formal Writing, APA 7th, or the workshop?"`
  );
}

const outDir = path.resolve(process.cwd(), "slides");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "Formal-and-Academic-Writing-Ylias-Wout.pptx");

await pptx.writeFile({ fileName: outFile });
console.log(`Generated 24-slide 90-minute deck: ${outFile}`);
