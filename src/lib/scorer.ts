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
    subjectPts = (subjectHasTopic ? 1 : 0) + (subjectGoodLength ? 1 : 0) + (!subjectHasSpam ? 1 : 0);
    subjectPts = Math.min(2, Math.max(1, subjectPts));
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

  // 2. Appropriate Salutation (3 pts)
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
    salutationPts = 3;
    salutationFeedback = "Appropriate formal salutation addressing the professor respectfully.";
  } else if (/^hi\s+(prof|professor|dr\.?\s*peeters)/i.test(firstLine)) {
    salutationPts = 2;
    salutationFeedback = "'Hi' is semi-formal — prefer 'Dear Prof. Peeters,' for an official request.";
  } else {
    salutationPts = 0;
    salutationFeedback = "Start with a formal greeting on its own line (e.g., 'Dear Prof. Peeters,').";
  }
  criteria.push({
    id: "email-salutation",
    label: "Appropriate Salutation",
    maxPoints: 3,
    points: salutationPts,
    passed: salutationPts >= 3,
    feedback: salutationFeedback,
  });

  // 3. Professional Tone & Formal Language (4 pts)
  const combined = `${subject}\n${body}`;
  const slangHits = findMatches(combined, SLANG_PATTERNS);
  const contractionHits = findMatches(body, CONTRACTION_PATTERNS);
  const hasExcessivePunct = /[!?]{2,}/.test(combined);
  const hasLowercaseI = /\bi\b/.test(body);

  let tonePts = 4;
  const toneIssues: string[] = [];
  if (slangHits.length > 0) {
    tonePts -= Math.min(3, slangHits.length * 2);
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
    maxPoints: 4,
    points: tonePts,
    passed: tonePts >= 3,
    feedback:
      toneIssues.length === 0
        ? "Clean, professional vocabulary with no slang, contractions, or text-speak."
        : `To improve tone: ${toneIssues.join("; ")}.`,
  });

  // 4. Purpose Statement & Politeness / Tact (4 pts)
  const hasPurpose =
    /(extension|deadline|report|submission|submit|cloud\s*security|assignment)/i.test(body) &&
    /(ill|illness|sick|flu|unwell|medical|health|recover)/i.test(body);
  const hasCourtesy =
    /(please|kindly|would\s+(appreciate|be\s+grateful|it\s+be\s+possible)|could\s+you|thank\s+you|apologize|apologies|inconvenience|understanding|grateful)/i.test(
      body
    );

  let purposePts = 0;
  if (hasPurpose && hasCourtesy) {
    purposePts = 4;
  } else if (hasPurpose || hasCourtesy) {
    purposePts = 2;
  }
  criteria.push({
    id: "email-purpose-politeness",
    label: "Purpose Statement & Courtesy Phrases",
    maxPoints: 4,
    points: purposePts,
    passed: purposePts >= 4,
    feedback:
      purposePts === 4
        ? "Clearly states the reason and request while using polite courtesy phrasing."
        : !hasPurpose && !hasCourtesy
          ? "State your purpose clearly (extension for the Cloud Security report due to illness) and include polite phrasing ('Could you please...', 'Thank you for your understanding')."
          : !hasPurpose
            ? "Make your purpose and context explicit (mention the Cloud Security report, illness, and extension request)."
            : "Add polite courtesy phrasing (e.g., 'Would it be possible...', 'Thank you for your understanding').",
  });

  // 5. Clear Call to Action & Formatting / Conciseness (3 pts)
  const hasSpecificCTA =
    /(three|3)\s*(-|\s)?(day|days)|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\b\d{1,2}\s*(dec|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|\d{1,2}\/\d{1,2})|confirm|let\s+me\s+know\s+(if|whether)|acceptable|possible|would\s+this\s+be\s+feasible/i.test(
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
      bodyWords < 35 ? "add a bit more context (aim for 40–150 words)" : "keep the email concise (under 180 words)"
    );

  criteria.push({
    id: "email-cta-formatting",
    label: "Clear Call to Action & Proper Formatting",
    maxPoints: 3,
    points: ctaPts,
    passed: ctaPts >= 3,
    feedback:
      ctaIssues.length === 0
        ? "Clear next step, concise length, and clean visual line breaks."
        : `Polish structure: ${ctaIssues.join("; ")}.`,
  });

  // 6. Email Signature / Sign-off (3 pts)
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
    sigPts = 3;
    sigFeedback = "Includes a professional sign-off and name on its own line.";
  } else if (hasFormalClosing) {
    sigPts = 2;
    sigFeedback = "Good closing phrase — place your name (and class/student ID) on the line below it.";
  } else {
    sigPts = 0;
    sigFeedback = "End with a formal sign-off (e.g., 'Kind regards,' followed by your name).";
  }
  criteria.push({
    id: "email-signature",
    label: "Email Signature & Sign-Off",
    maxPoints: 3,
    points: sigPts,
    passed: sigPts >= 3,
    feedback: sigFeedback,
  });

  const totalPoints = criteria.reduce((sum, c) => sum + c.points, 0);
  return {
    taskId: "email",
    totalPoints,
    maxPoints: 20,
    wordCount: bodyWords,
    criteria,
  };
}

export function scoreAcademicTask(paragraphRaw: string): WritingTaskScore {
  const text = paragraphRaw.trim();
  const words = countWords(text);
  const criteria: RubricCriterionResult[] = [];

  // 1. Formal Academic Tone & Objectivity (4 pts)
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

  let tonePts = 4;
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
    maxPoints: 4,
    points: tonePts,
    passed: tonePts >= 3,
    feedback:
      toneIssues.length === 0
        ? "Objective, formal academic voice free from personal opinion and casual filler."
        : `Tighten academic tone: ${toneIssues.join("; ")}.`,
  });

  // 2. Accurate Evidence / Data Integration (4 pts)
  const mentionsGain = /14\s*%|fourteen\s+percent/i.test(text) && /(task|complet|productiv|output|increas|rise|gain|improv)/i.test(text);
  const mentionsLoss = /22\s*%|twenty-?two\s+percent/i.test(text) && /(mentor|coach|cross-?team|declin|drop|decreas|reduc|fell)/i.test(text);
  const mentionsHybrid = /(hybrid|remote|engineering|team)/i.test(text);

  let evidencePts = 0;
  if (mentionsGain && mentionsLoss) {
    evidencePts = 4;
  } else if (mentionsGain || mentionsLoss) {
    evidencePts = 2;
  } else if (mentionsHybrid && words >= 25) {
    evidencePts = 1;
  }
  criteria.push({
    id: "acad-evidence",
    label: "Accurate Evidence Integration",
    maxPoints: 4,
    points: evidencePts,
    passed: evidencePts >= 4,
    feedback:
      evidencePts === 4
        ? "Accurately incorporates both quantitative findings (14% completion gain and 22% mentoring decline)."
        : "Include BOTH specific figures from the source: the 14% rise in task completion AND the 22% drop in cross-team mentoring.",
  });

  // 3. Critical Analysis, Balance & Hedging (4 pts)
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
    label: "Critical Analysis, Transitions & Hedging",
    maxPoints: 4,
    points: criticalPts,
    passed: criticalPts >= 4,
    feedback:
      criticalPts === 4
        ? "Balances benefits against trade-offs with clear contrast signposting and cautious academic hedging."
        : !hasContrastTransition && !hasHedgingOrImplication
          ? "Connect the benefit and drawback with a transition ('Although...', 'However...') and draw a measured conclusion ('suggests', 'indicates', 'therefore')."
          : !hasContrastTransition
            ? "Add an explicit contrast transition ('Although', 'While', 'However') to show critical balance."
            : "Add academic hedging or an implication ('suggests', 'indicates', 'therefore') instead of an unqualified claim.",
  });

  // 4. Proper APA 7th In-Text Citation (5 pts)
  const hasParentheticalAPA = /\(Vermeer,\s*2024(?:,\s*p+\.\s*\d+(?:[-–]\d+)?)?\)/.test(text);
  const hasNarrativeAPA = /\bVermeer\s*\(2024\)/.test(text);
  const hasWrongFirstNameAPA = /\(Sarah\s+Vermeer,\s*2024\)|\(Sarah,\s*2024\)/i.test(text);
  const mentionsVermeerAndYear = /\bvermeer\b/i.test(text) && /\b2024\b/.test(text);

  let apaPts = 0;
  let apaFeedback = "";
  if (hasParentheticalAPA || hasNarrativeAPA) {
    apaPts = 5;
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
    maxPoints: 5,
    points: apaPts,
    passed: apaPts >= 5,
    feedback: apaFeedback,
  });

  // 5. Coherence, Length & Mechanics (3 pts)
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);
  const goodSentenceCount = sentences.length >= 2 && sentences.length <= 6;
  const goodWordRange = words >= 35 && words <= 145;
  const properEndPunct = /[.!?]$/.test(text) && /^[A-Z]/.test(text);

  let mechPts = 0;
  if (goodSentenceCount) mechPts += 1;
  if (goodWordRange) mechPts += 1;
  if (properEndPunct) mechPts += 1;
  const mechIssues: string[] = [];
  if (!goodSentenceCount) mechIssues.push("structure as 2–5 distinct sentences");
  if (!goodWordRange)
    mechIssues.push(words < 35 ? "develop your explanation to ~40–120 words" : "tighten to under 140 words");
  if (!properEndPunct) mechIssues.push("check opening capitalization and closing punctuation");

  criteria.push({
    id: "acad-coherence",
    label: "Coherence, Length & Mechanics",
    maxPoints: 3,
    points: mechPts,
    passed: mechPts >= 3,
    feedback:
      mechIssues.length === 0
        ? "Well-paced multi-sentence paragraph with clean mechanics."
        : `Structure tip: ${mechIssues.join("; ")}.`,
  });

  const totalPoints = criteria.reduce((sum, c) => sum + c.points, 0);
  return {
    taskId: "academic",
    totalPoints,
    maxPoints: 20,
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

  for (const q of QUIZ_QUESTIONS) {
    const selected = input.quizAnswers[q.id];
    const isCorrect = selected === q.correctOptionId;
    quizBreakdown[q.id] = isCorrect;
    if (q.track === "formal") {
      formalQuizMax += q.points;
      if (isCorrect) formalQuizScore += q.points;
    } else {
      academicQuizMax += q.points;
      if (isCorrect) academicQuizScore += q.points;
    }
  }

  const emailScore = scoreEmailTask(input.emailSubject, input.emailBody);
  const academicScore = scoreAcademicTask(input.academicParagraph);

  const totalScore =
    formalQuizScore + academicQuizScore + emailScore.totalPoints + academicScore.totalPoints;
  const maxScore = formalQuizMax + academicQuizMax + emailScore.maxPoints + academicScore.maxPoints;

  return {
    studentId: input.studentId,
    studentName: input.studentName.trim() || "Anonymous Student",
    sessionCode: input.sessionCode.trim().toUpperCase() || "CLASS1",
    submittedAt: new Date().toISOString(),
    quizAnswers: input.quizAnswers,
    quizBreakdown,
    formalQuizScore,
    formalQuizMax,
    academicQuizScore,
    academicQuizMax,
    emailSubject: input.emailSubject.trim(),
    emailBody: input.emailBody.trim(),
    emailScore,
    academicParagraph: input.academicParagraph.trim(),
    academicScore,
    totalScore,
    maxScore,
  };
}
