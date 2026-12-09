import { QUIZ_QUESTIONS } from "./curriculum";
import {
  GradedSubmission,
  RubricCriterionResult,
  StudentSubmissionInput,
  WritingTaskScore,
} from "./types";

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function findMatches(text: string, patterns: { label: string; regex: RegExp }[]): string[] {
  const hits: string[] = [];
  for (const p of patterns) {
    if (p.regex.test(text)) {
      hits.push(p.label);
    }
  }
  return hits;
}

const SLANG_PATTERNS = [
  { label: "'yo'", regex: /\byo\b/i },
  { label: "'u'", regex: /\bu\b/i },
  { label: "'ur'", regex: /\bur\b/i },
  { label: "'cuz'", regex: /\bcuz\b/i },
  { label: "'tmrw'", regex: /\btmrw\b/i },
  { label: "'lol'", regex: /\blol\b/i },
  { label: "'thx'", regex: /\bthx\b/i },
  { label: "'pls'/'plz'", regex: /\bpl[sz]\b/i },
  { label: "'gonna'", regex: /\bgonna\b/i },
  { label: "'wanna'", regex: /\bwanna\b/i },
  { label: "'tbh'", regex: /\btbh\b/i },
  { label: "'btw'", regex: /\bbtw\b/i },
  { label: "'asap'", regex: /\basap\b/i },
  { label: "'super'", regex: /\bsuper\b/i },
  { label: "'awesome'", regex: /\bawesome\b/i },
  { label: "'cool'", regex: /\bcool\b/i },
  { label: "'stuff'", regex: /\bstuff\b/i },
  { label: "'hey'", regex: /\bhey\b/i },
  { label: "'bro'/'dude'", regex: /\b(bro|dude)\b/i },
];

const CONTRACTION_PATTERNS = [
  { label: "can't/cant", regex: /\bcan'?t\b/i },
  { label: "won't/wont", regex: /\bwon'?t\b/i },
  { label: "don't/dont", regex: /\bdon'?t\b/i },
  { label: "I'm/im", regex: /\bi'm\b/i },
  { label: "it's", regex: /\bit's\b/i },
  { label: "didn't", regex: /\bdidn'?t\b/i },
  { label: "isn't", regex: /\bisn'?t\b/i },
  { label: "I've", regex: /\bi've\b/i },
  { label: "I'd", regex: /\bi'd\b/i },
  { label: "wouldn't", regex: /\bwouldn'?t\b/i },
];

// ============================================================================
// TASK A: FORMAL EMAIL MAKEOVER (16 pts)
// ============================================================================
export function scoreEmailTask(subjectRaw: string, bodyRaw: string): WritingTaskScore {
  const subject = subjectRaw.trim();
  const body = bodyRaw.trim();
  const bodyWords = countWords(body);
  const subjectWords = countWords(subject);
  const criteria: RubricCriterionResult[] = [];

  // 1. Subject Line Clarity (3 pts)
  const subjectHasTopic =
    /(extension|deadline|cloud|security|report|submission|request|assignment|lab)/i.test(subject);
  const subjectHasSpam =
    /!!+|\?\?+|\burgent\b|\bhelp\b/i.test(subject) ||
    (subject.length >= 6 && subject === subject.toUpperCase());
  const subjectGoodLength = subjectWords >= 3 && subjectWords <= 14;
  let subjectPts = 0;
  let subjectFeedback = "";
  if (!subject) {
    subjectFeedback = "Missing subject line — add a concise summary (5–10 words).";
  } else if (subjectHasTopic && subjectGoodLength && !subjectHasSpam) {
    subjectPts = 3;
    subjectFeedback = "Clear, specific subject line with appropriate length and tone.";
  } else {
    subjectPts = Math.min(
      2,
      Math.max(
        1,
        (subjectHasTopic ? 1 : 0) + (subjectGoodLength ? 1 : 0) + (!subjectHasSpam ? 1 : 0)
      )
    );
    const issues: string[] = [];
    if (!subjectHasTopic) issues.push("name the report/extension clearly");
    if (!subjectGoodLength) issues.push("keep it between 3 and 14 words");
    if (subjectHasSpam) issues.push("avoid ALL CAPS, 'URGENT', or repeated punctuation");
    subjectFeedback = `Partial credit: ${issues.join("; ")}.`;
  }
  criteria.push({
    id: "email-subject",
    label: "Subject Line Clarity",
    maxPoints: 3,
    points: subjectPts,
    passed: subjectPts >= 3,
    feedback: subjectFeedback,
  });

  // 2. Appropriate Salutation (2 pts)
  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] ?? "";
  const hasFormalSalutation =
    /^(dear|hello|good\s+(morning|afternoon|evening))\s+(prof\.?|professor|dr\.?|mr\.?|ms\.?|mrs\.?|peeters)/i.test(
      firstLine
    ) || /^dear\s+[a-z]+/i.test(firstLine);
  const hasInformalGreeting = /^(yo|hey|hi\s+prof|sup|hiya)/i.test(firstLine);

  let salutationPts = 0;
  let salutationFeedback = "";
  if (hasFormalSalutation && !hasInformalGreeting) {
    salutationPts = 2;
    salutationFeedback = "Appropriate formal salutation addressing the professor respectfully.";
  } else if (/^hi\s+(prof|professor|dr\.?\s*peeters)/i.test(firstLine)) {
    salutationPts = 1;
    salutationFeedback = "'Hi' is semi-formal — prefer 'Dear Prof. Peeters,' for an official request.";
  } else {
    salutationPts = 0;
    salutationFeedback = "Start with a formal greeting on its own line (e.g., 'Dear Prof. Peeters,').";
  }
  criteria.push({
    id: "email-salutation",
    label: "Appropriate Salutation",
    maxPoints: 2,
    points: salutationPts,
    passed: salutationPts >= 2,
    feedback: salutationFeedback,
  });

  // 3. Professional Tone & Formal Language (3 pts)
  const combined = `${subject}\n${body}`;
  const slangHits = findMatches(combined, SLANG_PATTERNS);
  const contractionHits = findMatches(body, CONTRACTION_PATTERNS);
  const hasExcessivePunct = /[!?]{2,}/.test(combined);
  const hasLowercaseI = /\bi\b/.test(body);

  let tonePts = 3;
  const toneIssues: string[] = [];
  if (slangHits.length > 0) {
    tonePts -= Math.min(2, slangHits.length);
    toneIssues.push(`remove informal slang (${slangHits.slice(0, 3).join(", ")})`);
  }
  if (contractionHits.length > 0) {
    tonePts -= 1;
    toneIssues.push(`expand contractions (${contractionHits.slice(0, 3).join(", ")})`);
  }
  if (hasExcessivePunct) {
    tonePts -= 1;
    toneIssues.push("avoid repeated punctuation like '??' or '!!'");
  }
  if (hasLowercaseI) {
    tonePts -= 1;
    toneIssues.push("capitalize the pronoun 'I'");
  }
  if (bodyWords < 15) {
    tonePts = Math.min(tonePts, 1);
    toneIssues.push("write a complete formal message");
  }
  tonePts = Math.max(0, tonePts);

  criteria.push({
    id: "email-tone",
    label: "Professional Tone & Formal Language",
    maxPoints: 3,
    points: tonePts,
    passed: tonePts >= 3,
    feedback:
      toneIssues.length === 0
        ? "Clean, professional vocabulary with no slang, contractions, or text-speak."
        : `To improve tone: ${toneIssues.join("; ")}.`,
  });

  // 4. Purpose Statement & Courtesy Phrases (3 pts)
  const hasPurpose =
    /(extension|deadline|report|submission|submit|cloud\s*security|assignment)/i.test(body) &&
    /(ill|illness|sick|flu|unwell|medical|health|recover)/i.test(body);
  const hasCourtesy =
    /(please|kindly|would\s+(appreciate|be\s+grateful|it\s+be\s+possible)|could\s+you|thank\s+you|apologize|apologies|inconvenience|understanding|grateful)/i.test(
      body
    );

  let purposePts = 0;
  if (hasPurpose && hasCourtesy) purposePts = 3;
  else if (hasPurpose || hasCourtesy) purposePts = 1;

  criteria.push({
    id: "email-purpose-politeness",
    label: "Purpose Statement & Courtesy Phrases",
    maxPoints: 3,
    points: purposePts,
    passed: purposePts >= 3,
    feedback:
      purposePts === 3
        ? "Clearly states the reason and request while using polite courtesy phrasing."
        : "State your purpose clearly (Cloud Security report extension due to illness) and add courtesy phrasing ('Would it be possible...', 'Thank you for your understanding').",
  });

  // 5. Clear Call to Action & Formatting (3 pts)
  const hasSpecificCTA =
    /(three|3)\s*(-|\s)?(day|days)|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\b\d{1,2}\s*(dec|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|\d{1,2}\/\d{1,2})|confirm|let\s+me\s+know\s+(if|whether)|acceptable|possible|feasible/i.test(
      body
    );
  const hasParagraphBreaks = body.includes("\n") && lines.length >= 3;
  const goodLength = bodyWords >= 35 && bodyWords <= 185;

  let ctaPts = 0;
  if (hasSpecificCTA) ctaPts += 1;
  if (hasParagraphBreaks) ctaPts += 1;
  if (goodLength) ctaPts += 1;
  const ctaIssues: string[] = [];
  if (!hasSpecificCTA) ctaIssues.push("propose a specific 3-day timeframe/date or ask for confirmation");
  if (!hasParagraphBreaks) ctaIssues.push("separate greeting, body, and sign-off with line breaks");
  if (!goodLength)
    ctaIssues.push(
      bodyWords < 35 ? "add slightly more context (40–150 words)" : "keep it concise (under 180 words)"
    );

  criteria.push({
    id: "email-cta-formatting",
    label: "Clear Call to Action & Formatting",
    maxPoints: 3,
    points: ctaPts,
    passed: ctaPts >= 3,
    feedback:
      ctaIssues.length === 0
        ? "Clear next step, concise length, and clean visual line breaks."
        : `Polish structure: ${ctaIssues.join("; ")}.`,
  });

  // 6. Email Signature & Sign-Off (2 pts)
  const tailLines = lines.slice(-3).join("\n");
  const hasFormalClosing =
    /(kind\s+regards|best\s+regards|warm\s+regards|sincerely|yours\s+(sincerely|faithfully)|respectfully|with\s+kind\s+regards|regards,)/i.test(
      tailLines
    );
  const lastLine = lines[lines.length - 1] ?? "";
  const closingIndex = lines.findIndex((l) =>
    /(kind\s+regards|best\s+regards|warm\s+regards|sincerely|yours\s+(sincerely|faithfully)|respectfully|regards,?)/i.test(
      l
    )
  );
  const hasNameAfterClosing =
    closingIndex !== -1 && closingIndex < lines.length - 1 && lastLine.length >= 2;

  let sigPts = 0;
  let sigFeedback = "";
  if (hasFormalClosing && hasNameAfterClosing) {
    sigPts = 2;
    sigFeedback = "Includes a professional sign-off and name on its own line.";
  } else if (hasFormalClosing) {
    sigPts = 1;
    sigFeedback = "Good closing phrase — place your name (and class/ID) on the line below it.";
  } else {
    sigPts = 0;
    sigFeedback = "End with a formal sign-off (e.g., 'Kind regards,' followed by your name).";
  }
  criteria.push({
    id: "email-signature",
    label: "Email Signature & Sign-Off",
    maxPoints: 2,
    points: sigPts,
    passed: sigPts >= 2,
    feedback: sigFeedback,
  });

  return {
    taskId: "email",
    totalPoints: criteria.reduce((s, c) => s + c.points, 0),
    maxPoints: 16,
    wordCount: bodyWords,
    criteria,
  };
}

// ============================================================================
// TASK B: TACTFUL TEAM MESSAGE (10 pts)
// ============================================================================
export function scoreTactTask(messageRaw: string): WritingTaskScore {
  const text = messageRaw.trim();
  const words = countWords(text);
  const criteria: RubricCriterionResult[] = [];

  // 1. Blame-Free & Non-Hostile Framing (3 pts)
  const hostileHits = findMatches(text, [
    { label: "'lazy'/'useless'/'incompetent'", regex: /\b(lazy|useless|incompetent|stupid|pathetic)\b/i },
    { label: "'you always'/'you never'", regex: /\byou\s+(always|never)\b/i },
    { label: "'drop the ball'/'fault'", regex: /\b(drop\s+the\s+ball|your\s+fault|telling\s+the\s+prof)\b/i },
    { label: "ALL CAPS shouting", regex: /\b[A-Z]{5,}\b/ },
  ]);
  const hasNeutralFraming =
    /\b(i\s+noticed|checking\s+in|wanted\s+to\s+check|looks\s+like|still\s+open|pending|remaining|progress|status)\b/i.test(
      text
    );

  let blamePts = 0;
  if (words < 15) {
    blamePts = 0;
  } else if (hostileHits.length === 0 && hasNeutralFraming) {
    blamePts = 3;
  } else if (hostileHits.length === 0) {
    blamePts = 2;
  } else {
    blamePts = 0;
  }
  criteria.push({
    id: "tact-blame-free",
    label: "Blame-Free Neutral Framing",
    maxPoints: 3,
    points: blamePts,
    passed: blamePts >= 3,
    feedback:
      blamePts === 3
        ? "Neutral, respectful framing with zero personal attacks or accusations."
        : hostileHits.length > 0
          ? `Remove accusatory wording (${hostileHits.join(", ")}) and use neutral 'I noticed...' framing.`
          : "Lead with an objective observation (e.g., 'I noticed the API module is still open...').",
  });

  // 2. Clear Factual Context & Shared Deadline (2 pts)
  const mentionsContext =
    /(api|auth|module|endpoint|task)/i.test(text) &&
    /(48\s*hours?|demo|deadline|friday|submission|due|two\s+days)/i.test(text);
  criteria.push({
    id: "tact-context",
    label: "Objective Impact & Deadline",
    maxPoints: 2,
    points: mentionsContext ? 2 : 0,
    passed: mentionsContext,
    feedback: mentionsContext
      ? "Clearly references the open API module and the upcoming 48-hour demo deadline."
      : "Reference the specific open deliverable (API/authentication module) and the 48-hour demo deadline.",
  });

  // 3. Constructive Question / Actionable Solution (3 pts)
  const asksBlockersOrOffersHelp =
    /(blocker|stuck|issue|problem|help|support|need\s+anything|how\s+are\s+you\s+doing|everything\s+okay)/i.test(
      text
    );
  const proposesNextStep =
    /(call|sync|meet|chat|pair|split|divide|plan|today|tonight|\b\d{1,2}:\d{2}\b|let'?s|could\s+we|can\s+we)/i.test(
      text
    );
  let solutionPts = 0;
  if (asksBlockersOrOffersHelp && proposesNextStep) solutionPts = 3;
  else if (asksBlockersOrOffersHelp || proposesNextStep) solutionPts = 2;

  criteria.push({
    id: "tact-solution",
    label: "Constructive Blockers Check & Next Step",
    maxPoints: 3,
    points: solutionPts,
    passed: solutionPts >= 3,
    feedback:
      solutionPts === 3
        ? "Checks for blockers and proposes a concrete, collaborative next step."
        : "Ask whether Jordan is hitting blockers AND propose a quick concrete next step (e.g., a 10-minute call or splitting remaining work).",
  });

  // 4. Professional Tone & Concise Length (2 pts)
  const slangHits = findMatches(text, SLANG_PATTERNS);
  const goodLength = words >= 30 && words <= 130;
  const toneOk = slangHits.length === 0 && !/[!?]{2,}/.test(text) && goodLength;
  criteria.push({
    id: "tact-tone-length",
    label: "Calm Tone & Concise Length",
    maxPoints: 2,
    points: toneOk ? 2 : words >= 20 && slangHits.length === 0 ? 1 : 0,
    passed: toneOk,
    feedback: toneOk
      ? "Calm, professional register with a crisp, scannable length."
      : !goodLength
        ? "Aim for 35–110 words—direct, respectful, and easy to respond to."
        : "Keep the message calm and free from slang or repeated exclamation marks.",
  });

  return {
    taskId: "tact",
    totalPoints: criteria.reduce((s, c) => s + c.points, 0),
    maxPoints: 10,
    wordCount: words,
    criteria,
  };
}

// ============================================================================
// TASK C: ACADEMIC PARAGRAPH + APA IN-TEXT (16 pts)
// ============================================================================
export function scoreAcademicTask(paragraphRaw: string): WritingTaskScore {
  const text = paragraphRaw.trim();
  const words = countWords(text);
  const criteria: RubricCriterionResult[] = [];

  // 1. Formal Academic Tone & Objectivity (3 pts)
  const firstPersonHits = findMatches(text, [
    { label: "'I think'/'I believe'", regex: /\bi\s+(think|believe|feel|guess)\b/i },
    { label: "'in my opinion'", regex: /\bin\s+my\s+opinion\b/i },
    { label: "'obviously'", regex: /\bobviously\b/i },
    { label: "'everyone knows'", regex: /\beveryone\s+knows\b/i },
    { label: "'definitely'/'forever'", regex: /\b(definitely|forever|totally)\b/i },
  ]);
  const slangHits = findMatches(text, SLANG_PATTERNS);
  const contractionHits = findMatches(text, CONTRACTION_PATTERNS);
  const informalAuthorRef = /\bsarah\s+(says|said|wrote|shows|found)\b/i.test(text);

  let tonePts = 3;
  const toneIssues: string[] = [];
  if (firstPersonHits.length > 0) {
    tonePts -= Math.min(2, firstPersonHits.length);
    toneIssues.push(`remove subjective/absolute language (${firstPersonHits.slice(0, 2).join(", ")})`);
  }
  if (slangHits.length > 0) {
    tonePts -= 2;
    toneIssues.push(`replace casual words (${slangHits.slice(0, 2).join(", ")})`);
  }
  if (contractionHits.length > 0) {
    tonePts -= 1;
    toneIssues.push(`expand contractions (${contractionHits.slice(0, 2).join(", ")})`);
  }
  if (informalAuthorRef) {
    tonePts -= 1;
    toneIssues.push("refer to scholars by surname ('Vermeer'), not first name ('Sarah')");
  }
  if (words < 20) {
    tonePts = Math.min(tonePts, 1);
    toneIssues.push("write a complete academic paragraph");
  }
  tonePts = Math.max(0, tonePts);

  criteria.push({
    id: "acad-tone",
    label: "Formal Academic Tone & Objectivity",
    maxPoints: 3,
    points: tonePts,
    passed: tonePts >= 3,
    feedback:
      toneIssues.length === 0
        ? "Objective, formal academic voice free from personal opinion and casual filler."
        : `Tighten academic tone: ${toneIssues.join("; ")}.`,
  });

  // 2. Accurate Evidence / Data Integration (3 pts)
  const mentionsGain =
    /14\s*%|fourteen\s+percent/i.test(text) &&
    /(task|complet|productiv|output|increas|rise|gain|improv)/i.test(text);
  const mentionsLoss =
    /22\s*%|twenty-?two\s+percent/i.test(text) &&
    /(mentor|coach|cross-?team|declin|drop|decreas|reduc|fell)/i.test(text);
  const mentionsHybrid = /(hybrid|remote|engineering|team)/i.test(text);

  let evidencePts = 0;
  if (mentionsGain && mentionsLoss) evidencePts = 3;
  else if (mentionsGain || mentionsLoss) evidencePts = 2;
  else if (mentionsHybrid && words >= 25) evidencePts = 1;

  criteria.push({
    id: "acad-evidence",
    label: "Accurate Evidence Integration",
    maxPoints: 3,
    points: evidencePts,
    passed: evidencePts >= 3,
    feedback:
      evidencePts === 3
        ? "Accurately incorporates both quantitative findings (14% completion gain and 22% mentoring decline)."
        : "Include BOTH specific figures from the source: the 14% rise in task completion AND the 22% drop in cross-team mentoring.",
  });

  // 3. Critical Analysis, Transitions & Hedging (4 pts)
  const hasContrastTransition =
    /\b(however|although|though|while|whereas|despite|yet|nevertheless|conversely|on\s+the\s+other\s+hand|trade-?off|simultaneously|at\s+the\s+same\s+time)\b/i.test(
      text
    );
  const hasHedgingOrImplication =
    /\b(suggests?|indicates?|implies?|demonstrates?|highlights?|therefore|consequently|thus|may|might|should\s+consider|balance|caution|weigh|nuanced|not\s+universally|limitations?)\b/i.test(
      text
    );

  let criticalPts = 0;
  if (hasContrastTransition) criticalPts += 2;
  if (hasHedgingOrImplication) criticalPts += 2;
  criteria.push({
    id: "acad-critical",
    label: "Critical Balance, Transitions & Hedging",
    maxPoints: 4,
    points: criticalPts,
    passed: criticalPts >= 4,
    feedback:
      criticalPts === 4
        ? "Balances benefits against trade-offs with clear contrast signposting and cautious academic hedging."
        : "Connect the benefit and drawback with a transition ('Although', 'However') and draw a hedged conclusion ('suggests', 'indicates', 'therefore').",
  });

  // 4. Proper APA 7th In-Text Citation (4 pts)
  const hasParentheticalAPA = /\(Vermeer,\s*2024(?:,\s*p+\.\s*\d+(?:[-–]\d+)?)?\)/.test(text);
  const hasNarrativeAPA = /\bVermeer\s*\(2024\)/.test(text);
  const hasWrongFirstNameAPA = /\(Sarah\s+Vermeer,\s*2024\)|\(Sarah,\s*2024\)/i.test(text);
  const mentionsVermeerAndYear = /\bvermeer\b/i.test(text) && /\b2024\b/.test(text);

  let apaPts = 0;
  let apaFeedback = "";
  if (hasParentheticalAPA || hasNarrativeAPA) {
    apaPts = 4;
    apaFeedback = "Spot-on APA 7th edition in-text citation using author surname and year.";
  } else if (hasWrongFirstNameAPA) {
    apaPts = 2;
    apaFeedback =
      "Almost! APA 7th in-text citations use the surname only — write (Vermeer, 2024) or Vermeer (2024), without 'Sarah'.";
  } else if (mentionsVermeerAndYear) {
    apaPts = 2;
    apaFeedback =
      "You named Vermeer and 2024, but fix the exact APA syntax: use (Vermeer, 2024) or Vermeer (2024).";
  } else {
    apaPts = 0;
    apaFeedback =
      "Missing APA 7th in-text citation — cite the source as (Vermeer, 2024) or Vermeer (2024).";
  }
  criteria.push({
    id: "acad-apa",
    label: "APA 7th In-Text Citation",
    maxPoints: 4,
    points: apaPts,
    passed: apaPts >= 4,
    feedback: apaFeedback,
  });

  // 5. Coherence, Length & Mechanics (2 pts)
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);
  const goodSentenceCount = sentences.length >= 2 && sentences.length <= 6;
  const goodWordRange = words >= 35 && words <= 145;
  const properEndPunct = /[.!?]$/.test(text) && /^[A-Z]/.test(text);

  const mechPts = (goodSentenceCount && properEndPunct ? 1 : 0) + (goodWordRange ? 1 : 0);
  criteria.push({
    id: "acad-coherence",
    label: "Coherence, Length & Mechanics",
    maxPoints: 2,
    points: mechPts,
    passed: mechPts >= 2,
    feedback:
      mechPts === 2
        ? "Well-paced multi-sentence paragraph with clean mechanics."
        : "Aim for 2–5 distinct sentences (40–130 words) with proper capitalization and ending punctuation.",
  });

  return {
    taskId: "academic",
    totalPoints: criteria.reduce((s, c) => s + c.points, 0),
    maxPoints: 16,
    wordCount: words,
    criteria,
  };
}

// ============================================================================
// TASK D: APA 7TH REFERENCE LIST ENTRY (10 pts)
// Expected: Janssens, P. (2024). Zero-trust adoption in European hospitals. Journal of Cybersecurity Practice, 8(2), 112–129. https://doi.org/10.5555/jcp.2024.082
// ============================================================================
export function scoreApaReferenceTask(refRaw: string): WritingTaskScore {
  const text = refRaw.trim();
  const words = countWords(text);
  const criteria: RubricCriterionResult[] = [];

  // 1. Author Surname & Initial (3 pts)
  const exactAuthor = /^Janssens,\s*P\./.test(text);
  const partialAuthor = /Janssens/i.test(text);
  const authorPts = exactAuthor ? 3 : partialAuthor ? 1 : 0;
  criteria.push({
    id: "apa-ref-author",
    label: "Author Format (Janssens, P.)",
    maxPoints: 3,
    points: authorPts,
    passed: authorPts >= 3,
    feedback: exactAuthor
      ? "Correct APA 7th author inversion: Surname, Initial."
      : "Start the reference with 'Janssens, P.' (surname, comma, first initial + period — never full first name).",
  });

  // 2. Publication Year (2 pts)
  const exactYear = /\(2024\)\./.test(text);
  const hasYear = /2024/.test(text);
  const yearPts = exactYear ? 2 : hasYear ? 1 : 0;
  criteria.push({
    id: "apa-ref-year",
    label: "Year Format ((2024).)",
    maxPoints: 2,
    points: yearPts,
    passed: yearPts >= 2,
    feedback: exactYear
      ? "Year correctly placed in parentheses followed by a period."
      : "Place the publication year right after the author in parentheses with a period: (2024).",
  });

  // 3. Sentence-Case Article Title (2 pts)
  const exactSentenceCase = /Zero-trust adoption in European hospitals\./.test(text);
  const hasTitle = /zero-trust adoption in european hospitals/i.test(text);
  const titlePts = exactSentenceCase ? 2 : hasTitle ? 1 : 0;
  criteria.push({
    id: "apa-ref-title",
    label: "Sentence-Case Article Title",
    maxPoints: 2,
    points: titlePts,
    passed: titlePts >= 2,
    feedback: exactSentenceCase
      ? "Accurate APA 7th sentence-case title (only first word and proper noun 'European' capitalized)."
      : hasTitle
        ? "APA 7th article titles use sentence case + period: 'Zero-trust adoption in European hospitals.' (lowercase 'adoption', 'hospitals')."
        : "Include the sentence-case article title followed by a period: 'Zero-trust adoption in European hospitals.'",
  });

  // 4. Journal, Volume(Issue), Pages & DOI (3 pts)
  const hasJournal = /Journal of Cybersecurity Practice,\s*8\(2\),\s*112[-–]129\./.test(text);
  const hasDoi = /https:\/\/doi\.org\/10\.5555\/jcp\.2024\.082/.test(text);
  let sourcePts = 0;
  if (hasJournal && hasDoi) sourcePts = 3;
  else if (hasJournal || hasDoi) sourcePts = 2;
  else if (/Journal of Cybersecurity Practice/i.test(text) && /112/.test(text)) sourcePts = 1;

  criteria.push({
    id: "apa-ref-source",
    label: "Journal, Vol(Issue), Pages & DOI",
    maxPoints: 3,
    points: sourcePts,
    passed: sourcePts >= 3,
    feedback:
      sourcePts === 3
        ? "Complete journal metadata, volume(issue), page range, and active https://doi.org/ URL."
        : "Format the source block as: Journal of Cybersecurity Practice, 8(2), 112–129. https://doi.org/10.5555/jcp.2024.082",
  });

  return {
    taskId: "apaRef",
    totalPoints: criteria.reduce((s, c) => s + c.points, 0),
    maxPoints: 10,
    wordCount: words,
    criteria,
  };
}

export function gradeSubmission(input: StudentSubmissionInput): GradedSubmission {
  const quizBreakdown: Record<string, boolean> = {};
  let formalQuizScore = 0;
  let formalQuizMax = 0;
  let academicQuizScore = 0;
  let academicQuizMax = 0;

  let anyFormalQuiz = false;
  let anyAcademicQuiz = false;

  for (const q of QUIZ_QUESTIONS) {
    const selected = input.quizAnswers[q.id];
    const isCorrect = selected === q.correctOptionId;
    quizBreakdown[q.id] = isCorrect;
    if (q.track === "formal") {
      formalQuizMax += q.points;
      if (selected) anyFormalQuiz = true;
      if (isCorrect) formalQuizScore += q.points;
    } else {
      academicQuizMax += q.points;
      if (selected) anyAcademicQuiz = true;
      if (isCorrect) academicQuizScore += q.points;
    }
  }

  const emailScore = scoreEmailTask(input.emailSubject || "", input.emailBody || "");
  const tactScore = scoreTactTask(input.tactMessage || "");
  const academicScore = scoreAcademicTask(input.academicParagraph || "");
  const apaRefScore = scoreApaReferenceTask(input.apaReference || "");

  const formalTotal = formalQuizScore + emailScore.totalPoints + tactScore.totalPoints;
  const formalMax = formalQuizMax + emailScore.maxPoints + tactScore.maxPoints; // 24 + 16 + 10 = 50
  const academicTotal = academicQuizScore + academicScore.totalPoints + apaRefScore.totalPoints;
  const academicMax = academicQuizMax + academicScore.maxPoints + apaRefScore.maxPoints; // 24 + 16 + 10 = 50

  const round1Done =
    input.roundCompleted === "round1" ||
    input.roundCompleted === "both" ||
    anyFormalQuiz ||
    Boolean((input.emailBody || "").trim()) ||
    Boolean((input.tactMessage || "").trim());

  const round2Done =
    input.roundCompleted === "round2" ||
    input.roundCompleted === "both" ||
    anyAcademicQuiz ||
    Boolean((input.academicParagraph || "").trim()) ||
    Boolean((input.apaReference || "").trim());

  return {
    studentId: input.studentId,
    studentName: input.studentName.trim() || "Anonymous Student",
    sessionCode: input.sessionCode.trim().toUpperCase() || "CLASS1",
    submittedAt: new Date().toISOString(),
    round1Done,
    round2Done,
    quizAnswers: input.quizAnswers,
    quizBreakdown,
    formalQuizScore,
    formalQuizMax,
    academicQuizScore,
    academicQuizMax,
    emailSubject: (input.emailSubject || "").trim(),
    emailBody: (input.emailBody || "").trim(),
    emailScore,
    tactMessage: (input.tactMessage || "").trim(),
    tactScore,
    academicParagraph: (input.academicParagraph || "").trim(),
    academicScore,
    apaReference: (input.apaReference || "").trim(),
    apaRefScore,
    formalTotal,
    formalMax,
    academicTotal,
    academicMax,
    totalScore: formalTotal + academicTotal,
    maxScore: formalMax + academicMax,
  };
}
