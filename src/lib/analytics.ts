import { QUIZ_QUESTIONS } from "./curriculum";
import {
  CriterionStat,
  DashboardSummary,
  GradedSubmission,
  QuestionStat,
  WritingTaskId,
} from "./types";

const SHORT_QUESTION_TITLES: Record<string, string> = {
  q1: "Q1 · Subject Line Clarity",
  q2: "Q2 · Salutation & Courtesy",
  q3: "Q3 · Active Voice & Conciseness",
  q4: "Q4 · Formatting & Call to Action",
  q5: "Q5 · Tact & Sensitive Topics",
  q6: "Q6 · Formal Language & Grammar",
  q7: "Q7 · Prompt Holding Replies",
  q8: "Q8 · Professional Signature",
  q9: "Q9 · Arguable Thesis Statement",
  q10: "Q10 · Scoped Research Question",
  q11: "Q11 · Literature Review Purpose",
  q12: "Q12 · Paraphrasing vs. Plagiarism",
  q13: "Q13 · Transitions & Coherence",
  q14: "Q14 · Critical Analysis vs. Summary",
  q15: "Q15 · APA 7th & Data Referencing",
  q16: "Q16 · Academic Conclusion Rules",
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function buildDashboardSummary(
  sessionCode: string,
  storageMode: "redis" | "memory",
  llmGraderEnabled: boolean,
  llmModel: string,
  requiresPinToReset: boolean,
  submissions: GradedSubmission[]
): DashboardSummary {
  const count = submissions.length;
  const round1Subs = submissions.filter((s) => s.round1Done);
  const round2Subs = submissions.filter((s) => s.round2Done);

  const totals = submissions.map((s) => s.totalScore).sort((a, b) => a - b);

  const averageTotal =
    count === 0 ? 0 : round1(totals.reduce((sum, v) => sum + v, 0) / count);

  const medianTotal =
    count === 0
      ? 0
      : count % 2 === 1
        ? totals[Math.floor(count / 2)]
        : round1((totals[count / 2 - 1] + totals[count / 2]) / 2);

  const averageFormalPct =
    round1Subs.length === 0
      ? 0
      : Math.round(
          (round1Subs.reduce((sum, s) => sum + s.formalTotal / s.formalMax, 0) /
            round1Subs.length) *
            100
        );

  const averageAcademicPct =
    round2Subs.length === 0
      ? 0
      : Math.round(
          (round2Subs.reduce((sum, s) => sum + s.academicTotal / s.academicMax, 0) /
            round2Subs.length) *
            100
        );

  const averageWritingPct =
    count === 0
      ? 0
      : Math.round(
          (submissions.reduce((sum, s) => {
            const earned =
              (s.round1Done ? s.emailScore.totalPoints + s.tactScore.totalPoints : 0) +
              (s.round2Done ? s.academicScore.totalPoints + s.apaRefScore.totalPoints : 0);
            const possible =
              (s.round1Done ? s.emailScore.maxPoints + s.tactScore.maxPoints : 0) +
              (s.round2Done ? s.academicScore.maxPoints + s.apaRefScore.maxPoints : 0);
            return sum + (possible > 0 ? earned / possible : 0);
          }, 0) /
            count) *
            100
        );

  const buckets = [
    { label: "Needs Practice", range: "0–49", min: 0, max: 49, count: 0 },
    { label: "Developing", range: "50–69", min: 50, max: 69, count: 0 },
    { label: "Proficient", range: "70–84", min: 70, max: 84, count: 0 },
    { label: "Mastery", range: "85–100", min: 85, max: 100, count: 0 },
  ];
  for (const s of submissions) {
    const b = buckets.find((x) => s.totalScore >= x.min && s.totalScore <= x.max);
    if (b) b.count += 1;
  }

  const questionStats: QuestionStat[] = QUIZ_QUESTIONS.map((q) => {
    const relevant = q.track === "formal" ? round1Subs : round2Subs;
    const correctCount = relevant.filter((s) => s.quizBreakdown[q.id]).length;
    return {
      questionId: q.id,
      track: q.track,
      shortTitle: SHORT_QUESTION_TITLES[q.id] || q.id.toUpperCase(),
      topicTags: q.topicTags,
      correctCount,
      totalAttempts: relevant.length,
      accuracyPct:
        relevant.length === 0 ? 0 : Math.round((correctCount / relevant.length) * 100),
    };
  });

  const criterionMap = new Map<
    string,
    {
      taskId: WritingTaskId;
      criterionId: string;
      label: string;
      passCount: number;
      pointsSum: number;
      maxPoints: number;
      attempts: number;
    }
  >();

  function collectCriteria(
    taskId: WritingTaskId,
    criteria: GradedSubmission["emailScore"]["criteria"]
  ) {
    for (const c of criteria) {
      const existing = criterionMap.get(c.id) || {
        taskId,
        criterionId: c.id,
        label: c.label,
        passCount: 0,
        pointsSum: 0,
        maxPoints: c.maxPoints,
        attempts: 0,
      };
      if (c.passed) existing.passCount += 1;
      existing.pointsSum += c.points;
      existing.attempts += 1;
      criterionMap.set(c.id, existing);
    }
  }

  for (const sub of submissions) {
    if (sub.round1Done) {
      collectCriteria("email", sub.emailScore.criteria);
      collectCriteria("tact", sub.tactScore.criteria);
    }
    if (sub.round2Done) {
      collectCriteria("academic", sub.academicScore.criteria);
      collectCriteria("apaRef", sub.apaRefScore.criteria);
    }
  }

  const criterionStats: CriterionStat[] = Array.from(criterionMap.values()).map(
    (entry) => ({
      taskId: entry.taskId,
      criterionId: entry.criterionId,
      label: entry.label,
      passCount: entry.passCount,
      totalAttempts: entry.attempts,
      passRatePct:
        entry.attempts === 0
          ? 0
          : Math.round((entry.passCount / entry.attempts) * 100),
      avgPoints: entry.attempts === 0 ? 0 : round1(entry.pointsSum / entry.attempts),
      maxPoints: entry.maxPoints,
    })
  );

  const leaderboard = [...submissions]
    .sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      return a.submittedAt.localeCompare(b.submittedAt);
    })
    .map((s) => ({
      studentId: s.studentId,
      studentName: s.studentName,
      round1Done: s.round1Done,
      round2Done: s.round2Done,
      totalScore: s.totalScore,
      formalTotal: s.formalTotal,
      academicTotal: s.academicTotal,
      formalQuizScore: s.formalQuizScore,
      academicQuizScore: s.academicQuizScore,
      writingTotal:
        s.emailScore.totalPoints +
        s.tactScore.totalPoints +
        s.academicScore.totalPoints +
        s.apaRefScore.totalPoints,
      submittedAt: s.submittedAt,
    }));

  const writingSamples = [...submissions]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 12)
    .map((s) => ({
      studentId: s.studentId,
      studentName: s.studentName,
      emailSubject: s.emailSubject,
      emailBody: s.emailBody,
      emailPoints: s.emailScore.totalPoints,
      emailMax: s.emailScore.maxPoints,
      emailCriteria: s.emailScore.criteria,
      tactMessage: s.tactMessage,
      tactPoints: s.tactScore.totalPoints,
      tactMax: s.tactScore.maxPoints,
      tactCriteria: s.tactScore.criteria,
      academicParagraph: s.academicParagraph,
      academicPoints: s.academicScore.totalPoints,
      academicMax: s.academicScore.maxPoints,
      academicCriteria: s.academicScore.criteria,
      apaReference: s.apaReference,
      apaRefPoints: s.apaRefScore.totalPoints,
      apaRefMax: s.apaRefScore.maxPoints,
      apaRefCriteria: s.apaRefScore.criteria,
      submittedAt: s.submittedAt,
    }));

  return {
    sessionCode,
    storageMode,
    llmGraderEnabled,
    llmModel,
    requiresPinToReset,
    updatedAt: new Date().toISOString(),
    participantCount: count,
    round1Count: round1Subs.length,
    round2Count: round2Subs.length,
    averageTotal,
    medianTotal,
    averageFormalPct,
    averageAcademicPct,
    averageWritingPct,
    scoreBuckets: buckets.map(({ label, range, count: c }) => ({
      label,
      range,
      count: c,
    })),
    questionStats,
    criterionStats,
    leaderboard,
    writingSamples,
  };
}
