import { QUIZ_QUESTIONS } from "./curriculum";
import {
  CriterionStat,
  DashboardSummary,
  GradedSubmission,
  QuestionStat,
} from "./types";

const SHORT_QUESTION_TITLES: Record<string, string> = {
  q1: "Q1 · Subject Line Clarity",
  q2: "Q2 · Salutation & Courtesy",
  q3: "Q3 · Active Voice & Conciseness",
  q4: "Q4 · Formatting & Call to Action",
  q5: "Q5 · Handling Sensitive Topics",
  q6: "Q6 · Formal Register & Grammar",
  q7: "Q7 · Arguable Thesis Statement",
  q8: "Q8 · Literature Review Purpose",
  q9: "Q9 · Paraphrasing vs. Plagiarism",
  q10: "Q10 · Transition & Coherence",
  q11: "Q11 · Critical Analysis vs. Summary",
  q12: "Q12 · APA 7th & Data Referencing",
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function buildDashboardSummary(
  sessionCode: string,
  storageMode: "redis" | "memory",
  requiresPinToReset: boolean,
  submissions: GradedSubmission[]
): DashboardSummary {
  const count = submissions.length;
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
    count === 0
      ? 0
      : Math.round(
          (submissions.reduce(
            (sum, s) => sum + (s.formalQuizScore + s.emailScore.totalPoints) / 50,
            0
          ) /
            count) *
            100
        );

  const averageAcademicPct =
    count === 0
      ? 0
      : Math.round(
          (submissions.reduce(
            (sum, s) => sum + (s.academicQuizScore + s.academicScore.totalPoints) / 50,
            0
          ) /
            count) *
            100
        );

  const averageWritingPct =
    count === 0
      ? 0
      : Math.round(
          (submissions.reduce(
            (sum, s) =>
              sum + (s.emailScore.totalPoints + s.academicScore.totalPoints) / 40,
            0
          ) /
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
    const correctCount = submissions.filter((s) => s.quizBreakdown[q.id]).length;
    return {
      questionId: q.id,
      track: q.track,
      shortTitle: SHORT_QUESTION_TITLES[q.id] || q.id.toUpperCase(),
      topicTags: q.topicTags,
      correctCount,
      totalAttempts: count,
      accuracyPct: count === 0 ? 0 : Math.round((correctCount / count) * 100),
    };
  });

  // Aggregate rubric criteria across both writing tasks
  const criterionMap = new Map<
    string,
    {
      taskId: "email" | "academic";
      criterionId: string;
      label: string;
      passCount: number;
      pointsSum: number;
      maxPoints: number;
      attempts: number;
    }
  >();

  for (const sub of submissions) {
    for (const c of sub.emailScore.criteria) {
      const existing = criterionMap.get(c.id) || {
        taskId: "email" as const,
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
    for (const c of sub.academicScore.criteria) {
      const existing = criterionMap.get(c.id) || {
        taskId: "academic" as const,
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
      totalScore: s.totalScore,
      formalQuizScore: s.formalQuizScore,
      academicQuizScore: s.academicQuizScore,
      emailPoints: s.emailScore.totalPoints,
      academicPoints: s.academicScore.totalPoints,
      submittedAt: s.submittedAt,
    }));

  const writingSamples = [...submissions]
    .sort(
      (a, b) =>
        b.emailScore.totalPoints +
        b.academicScore.totalPoints -
        (a.emailScore.totalPoints + a.academicScore.totalPoints)
    )
    .slice(0, 12)
    .map((s) => ({
      studentId: s.studentId,
      studentName: s.studentName,
      emailSubject: s.emailSubject,
      emailBody: s.emailBody,
      emailPoints: s.emailScore.totalPoints,
      emailCriteria: s.emailScore.criteria,
      academicParagraph: s.academicParagraph,
      academicPoints: s.academicScore.totalPoints,
      academicCriteria: s.academicScore.criteria,
      submittedAt: s.submittedAt,
    }));

  return {
    sessionCode,
    storageMode,
    requiresPinToReset,
    updatedAt: new Date().toISOString(),
    participantCount: count,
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
