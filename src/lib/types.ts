export type Track = "formal" | "academic";
export type WritingTaskId = "email" | "tact" | "academic" | "apaRef";

export interface ReferenceTerm {
  id: string;
  track: Track;
  term: string;
  summary: string;
  weakExample: string;
  strongExample: string;
  quickTip: string;
}

export interface QuizQuestion {
  id: string;
  track: Track;
  topicTags: string[];
  prompt: string;
  snippet?: string;
  options: {
    id: string;
    label: string;
  }[];
  correctOptionId: string;
  explanation: string;
  points: number;
}

export interface RubricCriterionResult {
  id: string;
  label: string;
  maxPoints: number;
  points: number;
  passed: boolean;
  feedback: string;
}

export type GradingEngine = "gemini" | "rubric" | "rubric-fallback";

export interface WritingTaskScore {
  taskId: WritingTaskId;
  totalPoints: number;
  maxPoints: number;
  wordCount: number;
  gradingEngine?: GradingEngine;
  coachNote?: string;
  criteria: RubricCriterionResult[];
}

export interface StudentSubmissionInput {
  studentId: string;
  studentName: string;
  sessionCode: string;
  roundCompleted?: "round1" | "round2" | "both";
  quizAnswers: Record<string, string>;
  emailSubject: string;
  emailBody: string;
  tactMessage: string;
  academicParagraph: string;
  apaReference: string;
}

export interface GradedSubmission {
  studentId: string;
  studentName: string;
  sessionCode: string;
  submittedAt: string;
  round1Done: boolean;
  round2Done: boolean;
  quizAnswers: Record<string, string>;
  quizBreakdown: Record<string, boolean>;
  formalQuizScore: number;
  formalQuizMax: number;
  academicQuizScore: number;
  academicQuizMax: number;
  emailSubject: string;
  emailBody: string;
  emailScore: WritingTaskScore;
  tactMessage: string;
  tactScore: WritingTaskScore;
  academicParagraph: string;
  academicScore: WritingTaskScore;
  apaReference: string;
  apaRefScore: WritingTaskScore;
  formalTotal: number;
  formalMax: number;
  academicTotal: number;
  academicMax: number;
  totalScore: number;
  maxScore: number;
}

export interface QuestionStat {
  questionId: string;
  track: Track;
  shortTitle: string;
  topicTags: string[];
  correctCount: number;
  totalAttempts: number;
  accuracyPct: number;
}

export interface CriterionStat {
  taskId: WritingTaskId;
  criterionId: string;
  label: string;
  passCount: number;
  totalAttempts: number;
  passRatePct: number;
  avgPoints: number;
  maxPoints: number;
}

export interface DashboardSummary {
  sessionCode: string;
  storageMode: "redis" | "memory";
  llmGraderEnabled: boolean;
  llmModel: string;
  requiresPinToReset: boolean;
  updatedAt: string;
  participantCount: number;
  round1Count: number;
  round2Count: number;
  averageTotal: number;
  medianTotal: number;
  averageFormalPct: number;
  averageAcademicPct: number;
  averageWritingPct: number;
  scoreBuckets: {
    label: string;
    range: string;
    count: number;
  }[];
  questionStats: QuestionStat[];
  criterionStats: CriterionStat[];
  leaderboard: {
    studentId: string;
    studentName: string;
    round1Done: boolean;
    round2Done: boolean;
    totalScore: number;
    formalTotal: number;
    academicTotal: number;
    formalQuizScore: number;
    academicQuizScore: number;
    writingTotal: number;
    submittedAt: string;
  }[];
  writingSamples: {
    studentId: string;
    studentName: string;
    emailSubject: string;
    emailBody: string;
    emailPoints: number;
    emailMax: number;
    emailCriteria: RubricCriterionResult[];
    tactMessage: string;
    tactPoints: number;
    tactMax: number;
    tactCriteria: RubricCriterionResult[];
    academicParagraph: string;
    academicPoints: number;
    academicMax: number;
    academicCriteria: RubricCriterionResult[];
    apaReference: string;
    apaRefPoints: number;
    apaRefMax: number;
    apaRefCriteria: RubricCriterionResult[];
    submittedAt: string;
  }[];
}
